// Optional arguments specify a production build and screenshot directory.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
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
    const smite = await fixtures.edit(singles[0], {
      learn: "class.paladin.burning-smite",
    });
    // Unknown keys in a custom save must never supply a learned upgrade.
    smite.customFeatures = [
      {
        id: "custom:borrowed",
        custom: {
          name: "Borrowed",
          type: "Action",
          body: { descriptor: "", effect: "<test> }} {{Extra=1}} **literal**" },
          upgrades: [{ name: "Forged", body: "Not learned" }],
        },
      },
    ];
    let conjure = fixtures.summoner;
    for (const [slug, choice] of [
      ["double-conjuring"],
      ["invigorating-summons"],
      ["destructive-aura", "Fire"],
    ])
      conjure = await fixtures.edit(conjure, {
        learn: "class.summoner." + slug,
        choice,
        exception: true,
      });
    // Successive edits of one hero need distinct local saves for comparison.
    return Object.fromEntries(
      Object.entries({ ...fixtures, single: singles[0], smite, conjure })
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
  const mode = width === 1280 ? "card" : width === 390 ? "text" : undefined;
  const examples = {};
  if (mode)
    await page.addInitScript((mode) => {
      localStorage.setItem("legends-rise.roll20", mode);
      window.requests = [];
      document.addEventListener("Beyond20_SendMessage", (event) =>
        window.requests.push(...event.detail),
      );
      Object.defineProperty(navigator, "clipboard", {
        value: {
          async write([item]) {
            window.copied = {
              html: await (await item.getType("text/html")).text(),
              text: await (await item.getType("text/plain")).text(),
            };
          },
        },
      });
    }, mode);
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
  async function capture(power, expected) {
    await page.evaluate(() => {
      window.copied = null;
      document.dispatchEvent(new CustomEvent("Beyond20_Loaded"));
    });
    const before = await page.evaluate(() => window.requests.length);
    const copy = power.locator(".ability-copy button");
    if (await copy.count()) {
      await copy.click();
      await page.waitForFunction(() => window.copied);
    }
    await activate(
      power.getByRole("button", { name: "Share Ability", exact: true }),
    );
    const { requests, copied } = await page.evaluate(() => ({
      requests: window.requests,
      copied: window.copied,
    }));
    assert.equal(requests.length, before + 1);
    const { message, character } = requests.at(-1);
    assert.equal(character.name, "Alina Vale");
    assert.doesNotMatch(message, /Result[=:]/);
    const template = mode === "card";
    if (!template) assert.doesNotMatch(message, /[{}\r\n]|\*\*/);
    const delimiter = template ? "{{Upgrades=" : " • Upgrades: ";
    const parts = message.split(delimiter);
    assert.equal(parts.length, expected.length ? 2 : 1, message);
    if (expected.length) {
      if (template) {
        assert(parts[1].endsWith("}}"));
        assert.doesNotMatch(parts[1].slice(0, -2), /[{}]/);
        assert.deepEqual(
          Array.from(parts[1].matchAll(/\*\*([^*]+)\*\*/g), (m) => m[1]),
          expected,
        );
      }
      for (const output of [
        parts[1],
        ...(copied
          ? [
              copied.text.split("Ability Upgrades\n")[1],
              copied.html.split("Ability Upgrades</strong>")[1],
            ]
          : []),
      ]) {
        let previous = -1;
        for (const name of expected) {
          const index = output.indexOf(name);
          assert(index > previous, name + " in " + output);
          previous = index;
        }
      }
    } else if (copied)
      assert.doesNotMatch(copied.html + copied.text, /Ability Upgrades/);
    return { message, copied };
  }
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
    const collapsed = mode && (await capture(card, names.slice(0, count)));
    if (collapsed) {
      assert.match(collapsed.copied.text, /Expend a recovery/);
      assert.match(
        collapsed.copied.html,
        /href="https?:\/\/[^"]+\/rules\/combat#overcome"/,
      );
    }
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
    if (mode) {
      assert.deepEqual(await capture(card, names.slice(0, count)), collapsed);
      if (count === 3) {
        examples.restorative = collapsed;
        for (const text of [collapsed.message, collapsed.copied.text]) {
          assert.match(
            text,
            /heal equal to half your shaken value.*immediately end one condition.*temporary hit points equal to your tier/s,
          );
        }
        assert.match(
          collapsed.copied.html,
          /Ability Upgrades.*<strong>Communal Restoration<\/strong>.*heal equal to half your shaken value/s,
        );
      }
    }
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
    await page.goto(url + "character-sheet?hero=" + id);
    await activate(base);
    assert.deepEqual(await capture(card, names), examples.restorative);
    await activate(toggle);
    assert.deepEqual(await upgrades.locator("h5").allTextContents(), names);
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
    if (mode) {
      const output = await capture(power, expected);
      if (label) examples[label] = output;
      if (title === "Warden Training")
        assert.match(output.message, /recoveries/);
      if (title === "Dual Predators")
        assert.match(output.message, /damage bonus/);
      if (label === "mark-prey-warden") {
        for (const text of [output.message, output.copied.text]) {
          assert.match(
            text,
            /The target of your mark prey is also taunted by you/,
          );
          assert.doesNotMatch(text, /recoveries|armor|equipment/);
        }
        assert.match(
          output.copied.html,
          /href="https?:\/\/[^"]+\/conditions#taunted"/,
        );
      }
      if (label === "mark-prey-beast") {
        assert.match(
          output.message,
          /When you use mark prey, you can command your primal beast/,
        );
        assert.doesNotMatch(output.message, /damage bonus/);
      }
      if (title.startsWith("Performance of "))
        assert.match(
          output.message,
          /damage dealt by performance of rock equals double your tier/,
        );
      if (title === "Fury" || title === "Monstrous Form")
        assert.match(
          output.message,
          /Frightening Howl.*• Critical:.*• Success:/s,
        );
    }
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
  if (mode) {
    const four = [
      "Damning Summons",
      "Destructive Aura",
      "Invigorating Summons",
      "Double Conjuring",
    ];
    await open(heroes.conjure);
    await inspect("Conjure Summons", four, "hero-conjure");
    await activate(btn("Companions"));
    await inspect("Conjure Summons", four, "companion-conjure");
    const conjure = examples["companion-conjure"];
    assert.equal(conjure.message, examples["hero-conjure"].message);
    for (const text of [
      conjure.message,
      conjure.copied.text,
      examples["hero-conjure"].copied.text,
    ]) {
      assert.match(
        text,
        /Damning Summons.*6 targets.*Destructive Aura.*3 fire damage.*Invigorating Summons.*6 temporary HP/s,
      );
    }
    await open(heroes.smite);
    await inspect("Divine Smite", ["Burning Smite"]);
    await page.evaluate(() => {
      Math.random = () => 0.5;
    });
    const roller = page.locator(".roller");
    const last = () => page.evaluate(() => window.requests.at(-1).message);
    const close = async () => {
      if (touch) await btn("Close dice roller").tap();
    };
    if (touch) await btn("Open dice roller").tap();
    await roller.getByLabel("Fortune", { exact: true }).fill("1");
    await close();
    await activate(btn("Roll attack for Divine Smite"));
    examples.attack = await last();
    await close();
    await activate(base);
    await capture(card, names.slice(0, 1));
    await page.evaluate(() => {
      Math.random = () => 0.9;
    });
    if (touch) await btn("Open dice roller").tap();
    await activate(roller.locator(".reroll"));
    examples.reroll = await last();
    for (const message of [examples.attack, examples.reroll]) {
      assert.match(
        message,
        /Divine Smite.*Result.*Keywords.*Effect.*Escalation · Round 3\+.*Upgrades.*Burning Smite.*ongoing damage/s,
      );
      assert.doesNotMatch(message, /Communal Restoration|Total[=:]|Dice[=:]/);
      assert.equal(message.split("Burning Smite").length, 2);
    }
    assert.match(examples.attack, /20(\*\*)? \(d20 \[11\] \+ 6 \+ d4 \[3\]\)/);
    assert.match(
      examples.reroll,
      /Hero Point.*28(\*\*)? \(d20 \[11, 19\] → 19 \+ 6 \+ d4 \[3\]\)/,
    );
    await activate(
      roller.getByRole("button", { name: "Roll d20", exact: true }),
    );
    assert.doesNotMatch(await last(), /Burning Smite|Upgrades/);
    await close();
    await inspect("Borrowed", [], "custom");
    assert.doesNotMatch(
      examples.custom.message,
      /Forged|\{\{Extra=|\*\*literal/,
    );
    assert.match(examples.custom.copied.html, /&lt;test&gt;/);
    if (process.argv[3])
      await writeFile(
        process.argv[3] + "/" + mode + ".json",
        JSON.stringify(examples, null, 2),
      );
  }
  assert.deepEqual(errors, []);
  console.log(width, "Active and passive upgrades passed");
  await page.close();
}
