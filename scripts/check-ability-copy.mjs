// Check the button's actual ClipboardItem without replacing the user's clipboard.
import assert from "node:assert/strict";
import { preview } from "vite";
import { chromium } from "playwright";

const browser = await chromium.launch({ channel: "chrome" });
const site = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4343 },
});
try {
  for (const width of [320, 360, 375, 390, 768, 1280]) await check(width);
} finally {
  await browser.close();
  await site.close();
}

async function check(width) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        async write(items) {
          window.items = items;
        },
        async writeText(text) {
          window.fallback = text;
        },
      },
    });
  });
  const visit = (path) => page.goto(site.resolvedUrls.local[0] + path);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const control = (name) => button("Copy Ability for " + name);
  const fit = async () =>
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      page.url(),
    );
  async function copy(name, accent) {
    const target = control(name);
    await target.waitFor();
    assert.equal(
      await target.evaluate(
        (el) => !!el.closest("[inert], .spell-accordion__button"),
      ),
      false,
    );
    await page.evaluate(() => {
      window.items = [];
    });
    if (width < 768) await target.tap();
    else await target.press("Enter");
    await target.filter({ hasText: "Copied!" }).waitFor();
    const data = await page.evaluate(async () => {
      const [item] = window.items;
      const read = async (type) => (await item.getType(type)).text();
      const html = await read("text/html");
      const text = await read("text/plain");
      const doc = new DOMParser().parseFromString(html, "text/html");
      const cells = [...doc.querySelectorAll("td")];
      const links = [...doc.links].map((el) => el.getAttribute("href"));
      // Read actual block and line breaks without the rulebook styles.
      const host = document.body.appendChild(document.createElement("div"));
      const table = doc.querySelector("table");
      host.attachShadow({ mode: "open" }).append(table);
      const words = table.innerText;
      host.remove();
      return {
        count: window.items.length,
        text,
        html,
        links,
        words,
        colors: cells.map((cell) => [
          cell.getAttribute("bgcolor"),
          cell.style.backgroundColor,
          cell.style.color,
        ]),
      };
    });
    assert.equal(data.count, 1);
    assert(data.text.startsWith(name), data.text);
    assert.doesNotMatch(
      data.html,
      /<button|<svg|<img|<script|class=|var\(--|Copy Ability|Copied!/i,
    );
    const normalize = (s) => s.replace(/\s+/g, " ").trim();
    assert.equal(normalize(data.words), normalize(data.text), name);
    assert.equal(data.colors.length, 2);
    for (const [bg, background, color] of data.colors) {
      assert(background && color && background !== color);
      assert(data.html.includes("background-color:" + bg));
    }
    assert.equal(data.colors[0][0], accent);
    assert.equal(data.colors[1][0], "#292929");
    for (const href of data.links) assert.match(href, /^https?:\/\//);
    await fit();
    return data;
  }

  await visit("combat-abilities");
  const toggle = page.locator("#rally .spell-accordion__button");
  // Non-lazy accordions keep their children mounted while inert.
  async function checkCollapsed() {
    assert.equal(await toggle.getAttribute("aria-expanded"), "false");
    assert(
      await page.locator("#rally .spell-accordion__panel").evaluate((panel) => {
        const copy = panel.querySelector(".ability-copy button");
        copy?.focus();
        return (
          panel.inert && !panel.offsetHeight && document.activeElement !== copy
        );
      }),
    );
  }
  await toggle.waitFor();
  await checkCollapsed();
  await toggle.press("Space");
  const rally = await copy("Rally", "#733737");
  assert.match(rally.text, /\+1 Misfortune/);
  assert(rally.links.some((url) => url.endsWith("/rules/combat#attack-roll")));
  assert.equal(await toggle.getAttribute("aria-expanded"), "true");
  await toggle.tap();
  await checkCollapsed();

  await visit("battle-spells#fire-fireball");
  const fireball = await copy("Fireball", "#733737");
  assert.match(
    fireball.text,
    /Spell 1.*Attack vs Guard.*Escalation · Round 3\+/s,
  );
  assert.equal(fireball.text.match(/Escalation/g).length, 1);
  assert.match(fireball.html, /<em>.+<\/em>/);
  if (width === 1280)
    await control("Fireball").filter({ hasText: "Copy Ability" }).waitFor();
  if (process.argv[3])
    await page
      .locator("#fire-fireball")
      .screenshot({ path: process.argv[3] + "/fireball-" + width + ".png" });
  await page.evaluate(() => {
    navigator.clipboard.write = async () => {
      throw Error("Rich format unavailable");
    };
  });
  await control("Fireball").press("Space");
  assert.equal(await page.evaluate(() => window.fallback), fireball.text);

  await visit("character-sheet");
  const weapon = page
    .locator(".sheetPower:visible")
    .filter({ hasText: "Scimitar" })
    .first();
  await weapon.locator(".spell-accordion__button").tap();
  const strike = await copy("Scimitar", "#733737");
  assert.match(strike.text, /You attack with a weapon\./);
  for (const row of await weapon
    .locator("[data-outcome]")
    .evaluateAll((labels) =>
      labels.map((label) => label.parentElement.innerText.trim()),
    ))
    assert(strike.text.includes(row), row);
  assert.match(
    strike.text,
    /Requirement:.*Scimitar.*Critical:.*Success:.*Failure:/s,
  );

  if (width === 1280) {
    // The demo hero is persisted on the first edit.
    await button("Fiend Form · Ready").click();
    await page.evaluate(() => {
      const key = "legends-rise:hero:vesper-vale";
      const draft = JSON.parse(localStorage.getItem(key));
      draft.sheet.attacks[0].card.success = "Custom weapon outcome";
      draft.sheet.equipment.weapons[1].flavorText =
        "A silver arc.\n<arrow> & wind.";
      draft.customFeatures = [
        {
          id: "custom:trial",
          custom: {
            name: "Trial",
            type: "Reaction",
            encounter: true,
            body: {
              descriptor: "A <trial>",
              trigger: "Test signal",
              partialOrLower: "Mixed",
              effect: "A & B\nLine two",
            },
          },
        },
      ];
      localStorage.setItem(key, JSON.stringify(draft));
    });
    await page.reload();
    await page
      .locator(".sheetPower:visible .spell-accordion__button")
      .filter({ hasText: "Long Ranged Bow" })
      .click();
    const bow = await copy("Long Ranged Bow", "#733737");
    assert.match(bow.text, /A silver arc\.\n<arrow> & wind\./);
    assert.match(
      bow.html,
      /<em>A silver arc\.<br>&lt;arrow&gt; &amp; wind\.<\/em>/,
    );
    assert.doesNotMatch(bow.text, /You attack with a weapon/);
    await weapon.locator(".spell-accordion__button").click();
    assert.match(
      (await copy("Scimitar", "#733737")).text,
      /Success: Custom weapon outcome/,
    );
    await page
      .locator(".sheetPower:visible .spell-accordion__button")
      .filter({ hasText: "Trial" })
      .click();
    const trial = await copy("Trial", "#88521f");
    assert.match(
      trial.text,
      /Encounter.*Trigger: Test signal.*Partial Success: Mixed.*A & B\nLine two/s,
    );
    assert.match(trial.html, /A &lt;trial&gt;.*A &amp; B<br>Line two/);

    await visit("battle-spells#fire-summon-fire-elemental");
    const summon = await copy("Summon Fire Elemental", "#733737");
    assert.match(summon.text, /HP:.*Guard:.*Spirit:.*Actions.*Slam.*Success:/s);
    await visit("classes/paladin");
    const touch = await copy("Restorative Touch", "#36582e");
    assert.match(touch.text, /heal.*shaken value/);
    assert.doesNotMatch(
      touch.text + touch.html,
      /Ability Upgrades|Communal Restoration|Cleansing Touch|Rejuvenating Touch/,
    );
    await visit("classes/arcanist");
    assert.match((await copy("High Magic", "#604477")).text, /Free Action/);
    await visit("fighting-styles#archery/assisting-shot");
    assert.match((await copy("Assisting Shot", "#733737")).text, /\+1 Fortune/);
    await visit("theme-talents#arcane/arcane-improviser");
    assert.match(
      (await copy("Arcane Improviser", "#484848")).text,
      /\+1 Misfortune/,
    );
    await visit("heroic-archetypes#knave");
    assert.match(
      (await copy("Blinding Attack", "#733737")).text,
      /Effect:.*Critical:.*Success:/s,
    );
    await visit("ancestries#cambion");
    await copy("Fiend Form", "#36582e");
    await visit("relics#weapons/animated-weapon");
    await copy("Animate Weapon", "#36582e");
    await visit("rules/magic#ritual-create-sanctuary");
    assert.match(
      (await copy("Create Sanctuary", "#344f80")).text,
      /Cast:.*Effect:.*Ritual Skill Roll\nSuccess:.*Partial Success:.*Failure:/s,
    );
    await page.emulateMedia({ media: "print" });
    assert.equal(await page.locator(".ability-copy:visible").count(), 0);
    await visit("printable-character-sheets?page=combat");
    await page.locator(".paper .power-card").first().waitFor();
    assert.equal(await page.locator(".ability-copy").count(), 0);
  }
  assert.deepEqual(errors, []);
  await page.close();
  console.log(width, "ability copy passed");
}
