// Run against a production build. Optional second argument collects screenshots and PDFs.
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { createServer, preview } from "vite";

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
    const { changeClass } = await server.ssrLoadModule(
      "/src/character/classes.ts",
    );
    const { newDraft } = await server.ssrLoadModule("/src/character/drafts.ts");
    const start = async (name, id, sub, level) =>
      (
        await changeClass(
          { ...newDraft(), name },
          {
            id: "class." + id,
            subclassId: "subclass." + id + "." + sub,
            picks: {},
          },
          level,
        )
      ).updated;
    return [
      await start("Rowan", "warrior", "slayer", 10),
      await start("Lyra", "arcanist", "wizard", 24),
      await start("Rhea", "cleric", "shepherd", 10),
    ];
  } finally {
    await server.close();
  }
}
const [warrior, mage, cleric] = await fixtures();
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const browser = await chromium.launch({ channel: "chrome" });
const server = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4343 },
});
const url = server.resolvedUrls.local[0],
  dir = process.argv[3];
try {
  await Promise.all([1280, 390, 320, 360, 375, 768].map(check));
} finally {
  await browser.close();
  await server.close();
}
async function check(width) {
  const page = await browser.newPage({
    viewport: { width, height: 950 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(9000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const button = (name) => page.getByRole("button", { name, exact: true });
  const editor = page.locator(".mythical-editor"),
    picks = editor.locator(".mythical-pick");
  const shot = async (name, anchor) => {
    if (anchor)
      await anchor.evaluate((e) =>
        window.scrollBy(0, e.getBoundingClientRect().top - 94),
      );
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
      name,
    );
    if (dir && [390, 1280].includes(width))
      await page.screenshot({ path: dir + "/" + name + "-" + width + ".png" });
  };
  const open = async (draft) => {
    await page.goto(url + "hero-editor");
    await page.locator('input[type="file"][accept*="json"]').setInputFiles({
      name: "hero.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(draft)),
    });
    await page
      .locator(".hero-summary")
      .filter({ hasText: draft.name })
      .waitFor();
  };
  const saved = () =>
    page.evaluate(() =>
      JSON.parse(
        localStorage.getItem(
          "legends-rise:hero:" +
            new URL(location.href).searchParams.get("hero"),
        ),
      ),
    );
  async function jump(n) {
    const nav = page.locator(".hero-editor nav");
    if (width <= 740) await nav.locator(".dropdown-button").tap();
    await nav.getByRole("button", { name: new RegExp("^" + n + "\\. ") }).tap();
  }
  async function choose(type, name, index = 0) {
    const drop = page.locator('[data-type="' + type + '"]').nth(index);
    await drop.locator(".dropdown-button").tap();
    await drop.getByRole("button", { name, exact: true }).tap();
  }
  const level = async (n) => {
    await page.getByLabel("Mythic Level", { exact: true }).fill(String(n));
    await button("Apply Level").press("Enter");
  };
  const add = async (name) => {
    const n = await picks.count();
    await button("Choose Mythical " + name).tap();
    await picks.nth(n).waitFor();
  };
  const sheet = () =>
    page.getByRole("link", { name: "Open Sheet" }).first().tap();
  try {
    await open(warrior);
    await sheet();
    await button("Level Up").press("Enter");
    const dialog = page.locator(".confirmation-dialog");
    await dialog.getByText(/1 mythical talent/).waitFor();
    assert.match(await dialog.innerText(), /GM's permission/);
    await button("Cancel").press("Shift+Tab");
    assert.equal(
      await dialog
        .getByRole("link")
        .evaluate((el) => el === document.activeElement),
      true,
    );
    await page.keyboard.press("Tab");
    await shot("advance");
    await button("Confirm").tap();
    await editor.waitFor();
    assert.equal((await saved()).level, 11);
    assert.equal(await button("Choose Mythical Mana").count(), 0);
    await editor.locator(".spell-accordion__button").first().press("Space");
    await shot("editor", page.locator(".hero-editor h2").first());
    await add("Magic");
    await jump(14);
    await page
      .getByText(/Level 11 · Battle spell/)
      .first()
      .waitFor();
    await jump(13);
    await choose("mythical-tradition", "Fire Tradition");
    await button("Choose Meteor Fall").waitFor();
    await shot("spell", picks.first());
    await button("Choose Meteor Fall").tap();
    await picks.getByText(/Once per scene · Tier 3/).waitFor();
    await jump(10);
    await page
      .getByRole("group", { name: "Show Battle Spells" })
      .getByRole("button", { name: /Acquired/ })
      .tap();
    const meteorSource = page
      .locator(".spell-accordion")
      .filter({
        has: page
          .locator(".power-header__name")
          .filter({ hasText: /^Meteor Fall/ }),
      })
      .locator(".selection-footer");
    assert.match(await meteorSource.innerText(), /Mythical Magic · Level 11/);
    await shot("acquired", meteorSource.locator(".."));
    await sheet();
    await button("Combat").tap();
    const card = (name) =>
      page.locator(".sheetPower:visible").filter({
        has: page
          .locator(".power-header__name")
          .filter({ hasText: new RegExp("^" + name) }),
      });
    const meteor = card("Meteor Fall");
    const header = meteor.locator(".spell-accordion__button").first();
    await header.waitFor();
    assert.match(
      await header.innerText(),
      /Mythical Magic · Once per scene · No mana/,
    );
    assert.doesNotMatch(await header.innerText(), /Base/);
    await shot("meteor", meteor);
    await header.press("Enter");
    await meteor
      .getByText(/3 fire damage per spell tier/)
      .first()
      .waitFor();
    await shot("published", meteor);
    await header.press("Space");
    await button("Meteor Fall · Mythical Magic · Ready").tap();
    await button("Mythical Magic · Expended").waitFor();
    assert.deepEqual((await saved()).state.expended, ["mythical:11:power"]);
    await shot("spent", meteor);
    await page.reload();
    await button("Combat").tap();
    await button("Mythical Magic · Expended").waitFor();
    await button("Meteor Fall · Mythical Magic · Expended").waitFor();
    await button("Reset Powers").tap();
    await button("Meteor Fall · Mythical Magic · Ready").waitFor();
    await button("Mythical Magic · Ready").waitFor();
    await button("Level Up").tap();
    await dialog.getByText(/1 mythical talent/).waitFor();
    assert.doesNotMatch(await dialog.innerText(), /GM's permission/);
    await button("Cancel").tap();
    for (const [ancestry, name, trait] of [
      [
        { primary: "ancestry.elementalkin", soul: "air", size: "Medium" },
        "Lightning Bolt",
        "Elemental Magic",
      ],
      [
        { primary: "ancestry.umbraling", size: "Small" },
        "Darkness",
        "Umbral Magic",
      ],
    ]) {
      await open({ ...warrior, ancestry });
      await sheet();
      await button("Combat").tap();
      await button(name + " · " + trait + " · Ready").waitFor();
      const text = await card(name).innerText();
      assert.ok(text.includes(trait + " · Once per scene · No mana"), text);
      assert.doesNotMatch(text, /Base/);
      await shot(ancestry.soul ? "elemental" : "umbral", card(name));
      await button(name + " · " + trait + " · Ready").press("Space");
      await button(trait + " · Expended").tap();
      await button(name + " · " + trait + " · Ready").waitFor();
    }
    await open({
      ...warrior,
      level: 11,
      ancestry: {
        primary: "ancestry.elementalkin",
        soul: "air",
        size: "Medium",
      },
      mythicalTalents: [
        {
          slot: "mythical:11",
          contentId: "mythical.magic",
          spellId: "spell.air.lightning-bolt",
        },
      ],
    });
    await sheet();
    await button("Combat").tap();
    const bolt = card("Lightning Bolt");
    await button("Lightning Bolt · Elemental Magic · Ready").tap();
    await button("Lightning Bolt · Mythical Magic · Ready").waitFor();
    assert.equal(await bolt.count(), 1);
    assert.doesNotMatch(await bolt.innerText(), /Base/);
    await shot("two-grants", bolt);
    await button("Lightning Bolt · Mythical Magic · Ready").tap();
    assert.equal((await saved()).state.expended.length, 2);
    await button("Reset Powers").tap();
    assert.deepEqual((await saved()).state.expended, []);
    await open({ ...cleric, state: { ...cleric.state, mana: 0 } });
    await sheet();
    await button("Combat").tap();
    await button("Quick Heal · Prayer of Healing · Ready").waitFor();
    assert.match(await card("Quick Heal").innerText(), /Base 1 mana/);
    await shot("cleric", card("Quick Heal"));
    await button("Quick Heal · Prayer of Healing · Ready").tap();
    await button("Prayer of Healing · Expended").waitFor();
    assert.equal((await saved()).state.mana, 0);
    await page.goto(url + "hero-editor");
    await page.getByLabel("Hero Name").fill("Kestrel");
    await choose("level", "11+");
    await page.getByText(/With your GM's permission/).waitFor();
    const input = page.getByLabel("Mythic Level", { exact: true });
    await input.fill("15");
    const field = await input.boundingBox(),
      apply = await button("Apply Level").boundingBox();
    assert.equal(field.y, apply.y);
    assert.equal(field.height, apply.height);
    assert.equal(apply.x - field.x - field.width, 12);
    await shot("create", page.locator(".identity").first());
    await level(15);
    await page
      .locator(".hero-summary")
      .filter({ hasText: "Level 15" })
      .waitFor();
    await jump(13);
    await editor.getByText("0 selected · 5 available").waitFor();
    await add("Resistance");
    await choose("resistance-0", "Fire");
    await choose("resistance-1", "Cold");
    await add("Hero");
    await shot("choices", page.locator(".hero-editor h2").first());
    await jump(14);
    await page
      .getByText(/3 mythical talents/)
      .first()
      .waitFor();
    await open(mage);
    await jump(13);
    await add("Hero");
    await button("Class Talents").tap();
    await button("Learn Far Spell").waitFor();
    await shot("class", page.locator(".hero-editor h2").first());
    await button("Learn Far Spell").tap();
    await button("Back to Mythical Talents").tap();
    await picks.filter({ hasText: "Far Spell" }).waitFor();
    await add("Hero");
    await button("Theme Talents").tap();
    await button("Learn Arcane Message").waitFor();
    await shot("theme", page.locator(".hero-editor h2").first());
    await button("Learn Arcane Message").tap();
    await button("Back to Mythical Talents").tap();
    await picks.filter({ hasText: "Arcane Message" }).waitFor();
    for (const name of [
      "Mana",
      "Proficiency",
      "Fortitude",
      "Luck",
      "Speed",
      "Flight",
      "Sight",
      "Relic User",
      "Relic User",
      "Resistance",
      "Resistance",
      "Magic",
    ])
      await add(name);
    await choose("resistance-0", "Fire");
    await choose("resistance-1", "Cold");
    await choose("resistance-0", "Fire (resistant)", 1);
    await choose("resistance-1", "Holy", 1);
    await choose("mythical-tradition", "Air Tradition");
    await button("Choose Lightning Bolt").tap();
    await picks.getByText(/Once per scene · Tier 3/).waitFor();
    await shot("resistance", picks.nth(11));
    await button("Save Hero").first().tap();
    const full = await saved();
    assert.deepEqual(
      full.sheet.abilities
        .filter((a) => a.talentSlot)
        .map((a) => a.talentSlot)
        .sort(),
      ["mythical:11", "mythical:12"],
    );
    assert.equal(full.mythicalTalents.length, 14);
    const download = page.waitForEvent("download");
    await button("Export JSON").tap();
    const path = await (await download).path();
    await button("Manage Heroes").tap();
    await page
      .getByRole("group", { name: "Lyra", exact: true })
      .getByText("Duplicate")
      .tap();
    await page.getByText(/Created Lyra/).waitFor();
    const copy = await page.evaluate(() =>
      Object.keys(localStorage)
        .filter((k) => k.startsWith("legends-rise:hero:"))
        .map((k) => JSON.parse(localStorage[k]))
        .find((d) => d.name === "Lyra (Copy)"),
    );
    assert.deepEqual(copy.mythicalTalents, full.mythicalTalents);
    await page.goto(url + "hero-editor");
    await page
      .locator('input[type="file"][accept*="json"]')
      .setInputFiles(path);
    await page.locator(".hero-summary").filter({ hasText: "Lyra" }).waitFor();
    await page.reload();
    await jump(13);
    await picks.nth(13).waitFor();
    assert.deepEqual((await saved()).mythicalTalents, full.mythicalTalents);
    await sheet();
    await button("Hero").tap();
    const heading = page.getByRole("heading", {
      name: "Mythical Talents",
      exact: true,
    });
    await heading.waitFor();
    await shot("sheet", heading);
    const spell = page
      .locator(".sheetPower:visible")
      .filter({ has: button("Mythical Magic · Ready") });
    await spell.locator(".spell-accordion__button").first().tap();
    await shot("casting", spell);
    await shot("stats", page.locator(".identityActions").first());
    await button("Combat").tap();
    await button("Lightning Bolt · Mythical Magic · Ready").waitFor();
    assert.match(await card("Lightning Bolt").innerText(), /Base 1 mana/);
    await shot("caster", card("Lightning Bolt"));
    await page.getByRole("link", { name: "Edit Hero" }).tap();
    await jump(13);
    await button("Remove Mythical Hero Level 11").tap();
    await dialog
      .getByText(/Far Spell/)
      .first()
      .waitFor();
    await button("Cancel").tap();
    await jump(1);
    // Navigation focuses the section on the next frame. Let it finish before
    // focusing Apply Level so Enter reaches the button.
    await page
      .locator(".workspace h2:focus")
      .filter({ hasText: "Identity" })
      .waitFor();
    await level(11);
    await dialog
      .getByText(/Arcane Message/)
      .first()
      .waitFor();
    await shot("reduce");
    await button("Confirm").tap();
    await page
      .locator(".hero-summary")
      .filter({ hasText: "Level 11" })
      .waitFor();
    assert.deepEqual(
      (await saved()).mythicalTalents,
      full.mythicalTalents.slice(0, 1),
    );
    await jump(13);
    await button("Replace Mythical Hero Level 11").tap();
    await button("Choose Mythical Flight").tap();
    await button("Confirm").tap();
    await button("Remove Mythical Flight Level 11").waitFor();
    await button("Remove Mythical Flight Level 11").tap();
    await editor.getByText("0 selected · 1 available").waitFor();
    await open({
      ...mage,
      level: Number.MAX_SAFE_INTEGER,
      mythicalTalents: [
        {
          slot: "mythical:" + Number.MAX_SAFE_INTEGER,
          contentId: "mythical.hero",
        },
      ],
    });
    await jump(13);
    await editor
      .getByText(
        "1 selected · " + (Number.MAX_SAFE_INTEGER - 11) + " available",
      )
      .waitFor();
    assert.equal(await picks.count(), 1);
    assert.equal(await editor.locator(".spell-accordion").count(), 12);
    await shot("sparse", editor);
    if (width === 1280) {
      await page.goto(url + "printable-character-sheets?hero=" + full.id);
      const reference = page.locator(".reference");
      await reference.waitFor();
      const text = await reference.innerText();
      for (const name of [
        "Mythical Mana",
        "Mythical Hero",
        "Far Spell",
        "Arcane Message",
        "Lightning Bolt",
        "Fire · Holy",
        "No mana",
      ])
        assert.ok(text.includes(name), name);
      assert.equal(
        await reference
          .locator('[data-power="mythical:24:power"] .use-box')
          .count(),
        1,
      );
      for (const columns of [2, 1]) {
        if (columns === 1) await button("One Column").tap();
        await page
          .locator('.reference[data-columns="' + columns + '"]')
          .waitFor();
        if (dir)
          for (const format of ["Letter", "A4"])
            await page.pdf({
              path: dir + "/Lyra-" + columns + "-" + format + ".pdf",
              format,
              printBackground: true,
            });
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      width,
      "mythical editor, advancement, persistence and sheet passed",
    );
  } catch (error) {
    console.error(
      width,
      errors,
      (await page.locator("body").innerText()).slice(-1250),
    );
    throw error;
  }
}
