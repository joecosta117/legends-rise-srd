// Exercise saved equipment through the production UI. Capture both outbound
// events and ClipboardItems without sending chat or changing the clipboard.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { preview } from "vite";

const browser = await chromium.launch({ channel: "chrome" });
const site = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4354 },
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 960 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    window.requests = [];
    document.addEventListener("Beyond20_SendMessage", (e) =>
      window.requests.push(e.detail[0]),
    );
    Object.defineProperty(navigator, "clipboard", {
      value: {
        async write(items) {
          window.copied = items[0];
        },
      },
    });
  });
  const button = (name) => page.getByRole("button", { name, exact: true });
  const visit = (path) => page.goto(site.resolvedUrls.local[0] + path);
  const key = "legends-rise:hero:vesper-vale";
  await visit("character-sheet");
  await button("Fiend Form · Ready").click();
  const draft = await page.evaluate(
    (k) => JSON.parse(localStorage.getItem(k)),
    key,
  );
  draft.name = "Thorne Saltbright";
  draft.sheet.statistics.weaponTraining = ["All melee weapons"];
  const target =
    "1 engaged creature or 1 creature within 1 zone (gains the ranged keyword instead of melee)";
  const storm = {
    id: "storm",
    name: "Stormcall",
    active: false,
    customRelic: {
      category: "Weapons",
      tier: 1,
      properties: "Can be thrown.",
      grants: [],
    },
    weaponType: "item.weapons.heavy-melee",
    weaponGroup: "item.groups.polearms",
    strikeOverrides: { target },
  };
  const { weapons, armor } = draft.sheet.equipment;
  weapons.push(
    storm,
    {
      id: "fist",
      name: "Fist",
      weaponType: "item.weapons.natural-melee",
      weaponGroup: "item.groups.unarmed",
    },
    {
      ...weapons[0],
      id: "ember",
      name: "Ember",
      contentId: "item.relicweapons.energy-weapon",
      active: true,
      attunement: "fire",
    },
  );
  armor.push({ id: "shield", name: "Buckler", armorType: "item.armor.shield" });
  async function load(mode) {
    await page.evaluate(
      ([k, hero, m]) => {
        localStorage.setItem(k, JSON.stringify(hero));
        localStorage.setItem("legends-rise.roll20", m);
        localStorage.setItem(
          "legends-rise.roll20.includeCharacterName",
          String(m === "card"),
        );
      },
      [key, draft, mode],
    );
    await visit("character-sheet?hero=vesper-vale");
    await button("Roll attack for Stormcall").waitFor();
    await page.evaluate(() => {
      Math.random = () => 0.45;
      document.dispatchEvent(new CustomEvent("Beyond20_Loaded"));
    });
  }
  function includes(text, values) {
    for (const value of values)
      assert(
        text.replace(/\s+/g, " ").includes(value.replace(/\s+/g, " ")),
        value + " missing from " + text,
      );
  }
  async function combat(name, values, chat = values) {
    const header = button(name + " Strike");
    const card = page.locator(".sheetPower:visible").filter({ has: header });
    await header.click();
    includes(await card.innerText(), values);
    const copy = button("Copy Ability for " + name);
    await copy.click();
    await copy.filter({ hasText: "Copied!" }).waitFor();
    const { html, text, words } = await page.evaluate(async () => {
      const read = async (t) => (await window.copied.getType(t)).text();
      const html = await read("text/html");
      const doc = new DOMParser().parseFromString(html, "text/html");
      for (const br of doc.querySelectorAll("br")) br.replaceWith("\n");
      return {
        html,
        text: await read("text/plain"),
        words: doc.body.textContent,
      };
    });
    includes(text, values);
    includes(words, values);
    await button("Roll attack for " + name).click();
    await card
      .getByRole("button", { name: "Share Ability", exact: true })
      .click();
    const [roll, full] = await page.evaluate(() => window.requests.slice(-2));
    for (const payload of [roll, full]) {
      assert.equal(payload.character.name, draft.name);
      assert.equal(payload.name, name);
      includes(payload.message, chat);
    }
    assert.doesNotMatch(full.message, /Result[=:]/);
    assert.doesNotMatch(roll.message, /Frequency[=:]|Description[=:]/);
    return { roll: roll.message, full: full.message, html, text };
  }
  async function editors(items) {
    await button("Gear").click();
    for (const editor of [false, true]) {
      if (editor) {
        await visit("hero-editor?hero=vesper-vale");
        await page
          .getByRole("navigation", { name: "Hero editor sections" })
          .getByRole("button", { name: /^\d+\. Equipment/ })
          .first()
          .click();
      }
      for (const [name, success, ...details] of items) {
        includes(
          await page.getByRole("group", { name, exact: true }).innerText(),
          [success],
        );
        await button("Edit " + name).click();
        includes(await page.locator(".gear-form .strike-preview").innerText(), [
          success,
          ...details,
        ]);
        await button("Cancel").click();
      }
    }
  }
  const reference = (id) =>
    page.locator('.reference [data-power="' + id + '"]');
  async function print() {
    await visit("printable-character-sheets?hero=vesper-vale");
    await page.locator(".reference").waitFor();
  }
  async function table(name, cells, details = []) {
    const row = page
      .locator(".paper-attacks tbody")
      .filter({ has: page.getByRole("rowheader", { name, exact: true }) });
    assert.deepEqual(
      await row.locator("tr:first-child td").allTextContents(),
      cells,
    );
    includes(await row.innerText(), details);
  }

  await load("card");
  const base = [
    "4 physical damage",
    "6 physical damage",
    "target is hindered (next turn ends)",
    "2 physical damage",
    "Weapon, Melee",
    target,
    "Guard",
  ];
  const first = await combat("Stormcall", base);
  assert.equal(
    first.roll,
    `&{template:default} {{name=Thorne Saltbright • Stormcall}} {{Result=**12** (d20 [10] + 2)}} {{Keywords=Weapon, Melee}} {{Target=${target}}} {{Defense=Guard}} {{Critical=6 physical damage · target is hindered (next turn ends)}} {{Success=4 physical damage}} {{Failure=2 physical damage}}`,
  );
  assert.match(first.html, /conditions#hindered/);
  const items = [
    [
      "Scimitar",
      "3 physical damage",
      "6 physical damage",
      "Weapon, Melee",
      "1 engaged creature",
    ],
    [
      "Long Ranged Bow",
      "3 physical damage",
      "Weapon, Range",
      "1 creature · 4 zones",
    ],
    ["Fist", "2 physical damage", "target is dazed"],
    ["Ember", "3 fire damage", "6 fire damage"],
    ["Buckler", "2 physical damage", "4 physical damage"],
  ];
  for (const [name, ...values] of items) {
    const { roll } = await combat(name, values);
    assert(
      roll.includes(
        name === "Long Ranged Bow"
          ? "Result=**10** (d20 [10])"
          : "Result=**12** (d20 [10] + 2)",
      ),
      roll,
    );
  }
  await editors([["Stormcall", ...base], ...items]);
  await print();
  await table(
    "Stormcall",
    [target, "physical", "6", "4", "2"],
    ["1d20 + 2 vs Guard", "target is hindered"],
  );
  await table(
    "Long Ranged Bow",
    ["1 creature · 4 zones", "physical", "5", "3", "1"],
    ["1d20 vs Guard", "Untrained"],
  );
  for (const [name, type, crit, success] of [
    ["Scimitar", "physical", "6", "3"],
    ["Ember", "fire", "6", "3"],
    ["Fist", "physical", "4", "2"],
    ["Buckler", "physical", "4", "2"],
  ])
    await table(name, ["1 engaged creature", type, crit, success, "1"]);
  includes(await reference("strike:storm").innerText(), base);
  for (const id of [
    "strike-scimitar",
    "strike:bow",
    "strike:fist",
    "strike:ember",
    "strike:shield",
  ])
    assert.equal(await reference(id).count(), 0, id);

  // Wrecker increases base heavy damage before tier scaling. Both flat
  // adjustments then apply once. A saved outcome still wins on the blade.
  draft.level = 5;
  draft.sheet.tier = 2;
  draft.sheet.proficiencyBonus = 4;
  draft.sources.push({
    id: "wreck",
    kind: "Heroic Archetype",
    name: "Wrecker",
    contentId: "archetype.wrecker",
    archetype: { gm: false, picks: {} },
  });
  draft.adjustments = { strikeDamage: 1 };
  draft.sheet.attacks[0].card.success = "Fixed damage";
  storm.flavorText = "Storm glass.\n<Thunder> & rain.";
  storm.strikeOverrides = {
    target,
    damageAdjustment: 1,
    damageType: "lightning",
    defense: "Spirit",
    keywords: "Weapon, Range",
    criticalEffect: "Target falls prone.",
    additionalEffect: "Signal <east> & wait.\n/roll [[2d6]] {{x=1}}",
  };
  weapons[1].strikeOverrides = {
    damageType: "cold",
    damageAdjustment: 1,
    defense: "Guard",
  };
  // Exercise each reason for a full reference independently of flavor.
  const standalone = {
    keywords: "Weapon, Magical, Melee",
    defense: "Spirit",
    criticalEffect: "The target falls.",
    additionalEffect: "A bell rings.",
  };
  for (const [id, value] of Object.entries(standalone))
    weapons.push({
      ...weapons[0],
      id,
      name: "Blade " + id,
      strikeOverrides: { [id]: value },
    });
  await load("text");
  const values = [
    "12 lightning damage",
    "16 lightning damage",
    "6 lightning damage",
    "Target falls prone.",
    "Spirit",
    "Weapon, Range",
    target,
  ];
  const raw = [...values, storm.strikeOverrides.additionalEffect];
  const safe = [
    ...values,
    "Signal ＜east＞ ＆ wait. ／roll ［［2d6］］ ｛｛x=1｝｝",
  ];
  const changed = await combat("Stormcall", raw, safe);
  assert.match(
    changed.roll,
    /^Legends Rise • Stormcall • Result: 14 \(d20 \[10\] \+ 4\) • Keywords: .* • Target: .* • Defense: Spirit • Critical: .* • Success: .* • Failure: .* • Effect: /,
  );
  assert.doesNotMatch(changed.roll, /Thunder|hindered|[\n{}]|\[\[/);
  assert.match(
    changed.full,
    /Frequency: At-will.*Description: Storm glass. ＜Thunder＞ ＆ rain.*Requirement: Stormcall/,
  );
  assert.match(
    changed.html,
    /<em>Storm glass\.<br>&lt;Thunder&gt; &amp; rain\.<\/em>/,
  );
  assert.match(changed.html, /Signal &lt;east&gt; &amp; wait\.<br>/);
  assert(changed.text.includes(storm.flavorText));
  await combat("Scimitar", [
    "Fixed damage",
    "13 physical damage",
    "3 physical damage",
  ]);
  await editors([
    ["Stormcall", ...values, storm.strikeOverrides.additionalEffect],
    ["Scimitar", "Fixed damage"],
  ]);
  await print();
  for (const label of ["One Column", "Two Columns"]) {
    await button(label).click();
    await table(
      "Stormcall",
      [target, "lightning", "16", "12", "6"],
      [
        "1d20 + 4 vs Spirit",
        "Target falls prone.",
        storm.strikeOverrides.additionalEffect,
      ],
    );
    includes(await reference("strike:storm").innerText(), [
      ...values,
      storm.flavorText,
      storm.strikeOverrides.additionalEffect,
    ]);
    includes(await reference("strike-scimitar").innerText(), ["Fixed damage"]);
    await table("Scimitar", [
      "1 engaged creature",
      "See outcomes",
      "13 physical damage including the blade critical effect",
      "Fixed damage",
      "3 physical damage",
    ]);
    await table("Long Ranged Bow", [
      "1 creature · 4 zones",
      "cold",
      "12",
      "8",
      "4",
    ]);
    assert.equal(await reference("strike:bow").count(), 0);
    for (const [id, value] of Object.entries(standalone))
      includes(await reference("strike:" + id).innerText(), [value]);
  }
  await load("card");
  const template = await combat("Stormcall", raw, safe);
  assert.match(template.roll, /{{Failure=6 lightning damage}} {{Effect=Signal/);
  assert.doesNotMatch(
    template.roll + template.full,
    /\[\[|\/roll|{{x=1}}|<east>/,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Strike previews, Gear, Combat, clipboard, Beyond20 and print passed",
  );
} finally {
  await browser.close();
  await site.close();
}
