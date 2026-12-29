// Optional arguments specify a production build and screenshot directory.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
import { createServer, preview } from "vite";
import { upgradeFixtures } from "./check-ability-upgrades.mjs";

async function fixtures() {
  const server = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    ssr: {
      noExternal: ["react-router-dom", "react-router"],
      resolve: { conditions: ["module", "import"] },
    },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { singles, ...fixtures } = await upgradeFixtures(server);
    // Successive edits of one hero need distinct local saves for comparison.
    return Object.fromEntries(
      Object.entries({ ...fixtures, single: singles[0] })
        .filter(([, hero]) => hero.sheet)
        .map(([key, hero]) => [key, { ...hero, id: "upgrade-" + key }]),
    );
  } finally {
    await server.close();
  }
}
const heroes = await fixtures();
const browser = await chromium.launch({ channel: "chrome" });
const server = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4357 },
});
const url = server.resolvedUrls.local[0];
try {
  await Promise.all([320, 360, 375, 390, 768, 1280].map(check));
} finally {
  await browser.close();
  await server.close();
}

async function check(width) {
  const touch = width < 768;
  const page = await browser.newPage({
    viewport: { width, height: touch ? 844 : 960 },
    hasTouch: touch,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript((heroes) => {
    for (const d of Object.values(heroes)) {
      const key = "legends-rise:hero:" + d.id;
      if (!localStorage.getItem(key))
        localStorage.setItem(key, JSON.stringify(d));
    }
  }, heroes);
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const base = page.getByRole("button", { name: /^Restorative Touch/ });
  const card = page.locator(".sheetPower").filter({ has: base });
  const upgrades = card.locator(".abilityUpgrades");
  const toggle = upgrades.getByRole("button");
  const activate = (el, key = "Enter") => (touch ? el.tap() : el.press(key));
  const names = [
    "Communal Restoration",
    "Cleansing Touch",
    "Rejuvenating Touch",
  ];
  async function checkLayout(label, target = card) {
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      width + " " + label,
    );
    assert(await target.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
    if (process.argv[3] && [390, 1280].includes(width)) {
      await page.evaluate(() => document.fonts.ready);
      await target.evaluate((el) => el.scrollIntoView({ block: "center" }));
      await page.screenshot({
        path: process.argv[3] + "/" + label + "-" + width + ".png",
      });
    }
  }
  const open = (hero) => page.goto(url + "character-sheet?hero=" + hero.id);
  for (const [hero, count] of [
    [heroes.none, 0],
    [heroes.single, 1],
    [heroes.all, 3],
  ]) {
    await open(hero);
    await activate(base);
    assert.equal(await card.locator(".usage").count(), 0);
    assert.equal(
      await card.locator('a[href="/rules/combat#overcome"]').count(),
      1,
    );
    assert.equal(await upgrades.count(), count ? 1 : 0);
    await checkLayout(count ? "touch-" + count + "-collapsed" : "touch-0");
    if (!count) continue;
    assert.equal(await toggle.innerText(), "Ability Upgrades (" + count + ")");
    assert.equal(await toggle.getAttribute("aria-expanded"), "false");
    const panel = page.locator(
      '[id="' + (await toggle.getAttribute("aria-controls")) + '"]',
    );
    assert(await panel.evaluate((el) => el.inert));
    await activate(toggle, "Space");
    assert.equal(await toggle.getAttribute("aria-expanded"), "true");
    assert.deepEqual(
      await upgrades.locator("h5").allTextContents(),
      names.slice(0, count),
    );
    await checkLayout("touch-" + count + "-expanded");
    for (const [j, name] of names.slice(0, count).entries()) {
      const original = page.getByRole("button", {
        name: new RegExp("^" + name),
      });
      await activate(original);
      const rules = page
        .locator(".sheetPower")
        .filter({ has: original })
        .locator(".sheet-rules");
      assert.equal(
        await upgrades.locator(".power-card__body p").nth(j).innerText(),
        await rules.innerText(),
      );
    }
    const tip = upgrades.locator(".tooltip-container").first();
    await tip.focus();
    await page.getByRole("tooltip").waitFor();
    await tip.press("Escape");
    await activate(toggle);
    assert(await panel.evaluate((el) => el.inert));
    await activate(btn("Divine Smite · Ready"));
    await activate(btn("Divine Smite · Expended"));
    await activate(btn("Hero"));
    await activate(base);
    assert.equal(await toggle.getAttribute("aria-expanded"), "false");
    await activate(toggle);
    assert.deepEqual(
      await upgrades.locator("h5").allTextContents(),
      names.slice(0, count),
    );
  }
  if (width === 1280) {
    await page.getByRole("link", { name: "Edit Hero", exact: true }).click();
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      btn("Export JSON").click(),
    ]);
    const buffer = await readFile(await file.path());
    const exported = JSON.parse(buffer.toString());
    assert.equal(exported.version, 1);
    assert.deepEqual(exported.sheet.abilities, heroes.all.sheet.abilities);
    assert.doesNotMatch(
      buffer.toString(),
      /upgradesAbilityIds|Ability Upgrades/,
    );
    await page.locator('input[type="file"][accept*="json"]').setInputFiles({
      name: "paladin.json",
      mimeType: "application/json",
      buffer,
    });
    await page.waitForURL(
      (u) =>
        u.searchParams.has("hero") &&
        u.searchParams.get("hero") !== exported.id,
    );
    const id = new URL(page.url()).searchParams.get("hero");
    // Capture the base card's output without touching the clipboard or Roll20.
    await page.addInitScript(() => {
      localStorage.setItem("legends-rise.roll20", "card");
      document.addEventListener("Beyond20_SendMessage", (event) => {
        window.shared = event.detail[0].message;
      });
      Object.defineProperty(navigator, "clipboard", {
        value: {
          async write([item]) {
            window.copied = await (await item.getType("text/plain")).text();
          },
        },
      });
    });
    await page.goto(url + "character-sheet?hero=" + id);
    await activate(base);
    await activate(toggle);
    assert.deepEqual(await upgrades.locator("h5").allTextContents(), names);
    await page.evaluate(() =>
      document.dispatchEvent(new CustomEvent("Beyond20_Loaded")),
    );
    await btn("Copy Ability for Restorative Touch").click();
    await card
      .getByRole("button", { name: "Share Ability", exact: true })
      .click();
    await page.waitForFunction(() => window.copied && window.shared);
    for (const text of await page.evaluate(() => [
      window.copied,
      window.shared,
    ])) {
      assert.match(text, /Expend a recovery/);
      assert.doesNotMatch(
        text,
        /Ability Upgrades|Communal Restoration|Cleansing Touch|Rejuvenating Touch/,
      );
    }
    await page.goto(url + "printable-character-sheets?hero=" + id);
    await page.locator(".reference").waitFor();
    assert.doesNotMatch(
      await page.locator(".reference").innerText(),
      /Ability Upgrades/,
    );
  }
  async function inspect(title, expected, label) {
    const header = page
      .getByRole("button", {
        name: new RegExp("^" + title + "( |$)"),
      })
      .and(page.locator(".spell-accordion__button"));
    const power = page.locator(".sheetPower").filter({ has: header });
    await activate(header);
    const group = power.locator(".abilityUpgrades");
    if (!expected.length) {
      assert.equal(await group.count(), 0, title);
      return power;
    }
    const button = group.getByRole("button", {
      name: "Ability Upgrades (" + expected.length + ")",
      exact: true,
    });
    assert.equal(await button.getAttribute("aria-expanded"), "false");
    if (label === "divine-inspiration")
      await checkLayout(label + "-collapsed", power);
    await activate(button, "Space");
    await group.locator("h5").first().waitFor();
    assert.deepEqual(
      await group.locator("h5").allTextContents(),
      expected,
      title,
    );
    if (label) await checkLayout(label, power);
    return power;
  }
  await open(heroes.commander);
  await inspect(
    "Quick Aid",
    ["Expert Helper", "Uplifting Aid", "Constant Helper"],
    "quick-aid",
  );
  await inspect("Tactical Assistance", []);
  await inspect("Natural Leader", ["Commanding Presence"]);
  await open(heroes.bard);
  const rock = await inspect(
    "Performance of Rock",
    ["Greater Performance"],
    "performance-of-rock",
  );
  assert.match(
    await rock.innerText(),
    /The damage dealt by performance of rock equals double your tier\./,
  );
  await inspect("Performance of Courage", ["Greater Performance"]);
  await open(heroes.fury);
  const fury = await inspect(
    "Fury",
    ["Accelerated Fury", "Frightening Howl"],
    "fury",
  );
  assert.equal(await fury.locator(".abilityUpgrades .quickRoll").count(), 0);
  const form = await inspect("Monstrous Form", [
    "Frightening Howl",
    "Strength of the Hunter",
  ]);
  const heading = form.locator(".abilityUpgrades .power-header");
  const color = await heading.evaluate((el) => getComputedStyle(el).color);
  await activate(btn("Monstrous Form · Ready"));
  assert.equal(
    await heading.evaluate((el) => getComputedStyle(el).color),
    color,
  );
  assert.equal(
    await heading.evaluate((el) => getComputedStyle(el).paddingRight),
    "10px",
  );
  await activate(btn("Monstrous Form · Expended"));
  await inspect("Monstrous Regeneration", []);
  await activate(btn("Roll attack for Frightening Howl"));
  await open(heroes.warden);
  const warden = await inspect(
    "Mark Prey",
    ["Relentless Hunter", "Warden Training"],
    "mark-prey-warden",
  );
  const taunt = warden.locator(".abilityUpgrades .power-card__body").last();
  assert.equal(
    await taunt.locator('a[href="/conditions#taunted"]').innerText(),
    "taunted",
  );
  assert.doesNotMatch(await taunt.innerText(), /recoveries|armor|equipment/);
  assert.match(
    await (await inspect("Warden Training", [])).innerText(),
    /recoveries/,
  );
  await open(heroes.beast);
  const prey = await inspect(
    "Mark Prey",
    ["Dual Predators"],
    "mark-prey-beast",
  );
  assert.doesNotMatch(
    await prey.locator(".abilityUpgrades").innerText(),
    /damage bonus/,
  );
  assert.match(
    await (await inspect("Dual Predators", [])).innerText(),
    /damage bonus/,
  );
  await activate(btn("Companions"));
  await page.getByText(/Against marked prey/).waitFor();
  assert.equal(await page.locator(".companions .abilityUpgrades").count(), 0);
  for (const [hero, expected] of [
    [heroes.cleric, []],
    [heroes.mass, ["Mass Inspiration"]],
    [heroes.greater, ["Mass Inspiration", "Greater Inspiration"]],
  ]) {
    await open(hero);
    await inspect(
      "Divine Inspiration",
      expected,
      expected.length === 2 ? "divine-inspiration" : undefined,
    );
    await inspect("Quick Heal", []);
    await activate(btn("Hero"));
    await inspect("Divine Inspiration", expected);
  }
  await open(heroes.summoner);
  await inspect("Conjure Summons", ["Damning Summons"]);
  await activate(btn("Companions"));
  await inspect("Conjure Summons", ["Damning Summons"]);
  assert.equal(
    await page.getByRole("button", { name: /^Damning Summons/ }).count(),
    0,
  );
  assert.deepEqual(errors, []);
  console.log(width, "Active and passive upgrades passed");
  await page.close();
}
