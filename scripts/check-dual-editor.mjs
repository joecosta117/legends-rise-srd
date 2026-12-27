import { checkSheet } from "./check-dual-sheets.mjs";
import { slipperyHero } from "./check-saved-compatibility.mjs";
import { createServer, preview } from "vite";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
// Reverse the package change in the saved JSON so production assets stay
// untouched. Low Blow depends on Cheap Shot as Vanish does on Slippery.
const loader = await createServer({
  ssr: {
    noExternal: ["react-router-dom", "react-router"],
    resolve: { conditions: ["module", "import"] },
  },
  server: { middlewareMode: true, watch: null, ws: false },
  optimizeDeps: { noDiscovery: true },
});
let json;
try {
  json = JSON.stringify(await slipperyHero(loader)).replaceAll(
    "class.rogue.vanish",
    "class.rogue.low-blow",
  );
} finally {
  await loader.close();
}
const browser = await chromium.launch({ channel: "chrome" });
const server = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4494 },
});
const url = server.resolvedUrls.local[0] + "hero-editor";
const widths = [320, 360, 375, 390, 768, 1280];
const captures = process.argv[3];
const cases = [
  ["Swordmage", "", 1],
  ["Magesmith", "", 1],
  ["Bard", "", 1],
  ["Arcanist", "Druid", 1],
  ["Paladin", "Rogue", 1],
  ["Swordmage", "Warrior", 1],
  ["Arcanist", "Druid", 8],
  ["Bard", "Magesmith", 5],
  ["Summoner", "Occultist", 2],
  ["Furyspawn", "Seeker", 3],
  ["Warrior", "Rogue", 8],
  ["Rogue", "Paladin", 11],
  ["Warrior", "", 5],
  ["Swordmage", "", 1, undefined, 375],
  ["Warrior", "", 5, undefined, 375],
  [
    "Magesmith",
    "Druid",
    4,
    ["Heroic Archetype", "Magesmith upgrade", "Mana · 1 → 3"],
  ],
  [
    "Magesmith",
    "Druid",
    7,
    ["Legendary Archetype", "Magesmith upgrade", "Mana · 3 → 5"],
  ],
  ["Druid", "Arcanist", 7, ["Shared class magic · Level 8", "Mana · 5 → 8"]],
  ["Druid", "Ranger", 8, ["Class Talents", "Magic", "Level 9"]],
  ["Ranger", "Occultist", 10, ["Mythical Talents"]],
];
async function exercise([a, b, level, preview, width = 1280, historical]) {
  const p = await browser.newPage({
    viewport: { width, height: 900 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (err) => errors.push(String(err)));
  p.setDefaultTimeout(6000);
  const button = (name, root = p) =>
    root.getByRole("button", { name, exact: typeof name === "string" });
  const click = async (name) => button(name).first().click();
  const dd = (type) => p.locator('[data-type="' + type + '"]');
  async function pick(type, name) {
    const box = dd(type);
    await box.locator(".dropdown-button").click();
    await box
      .locator(".dropdown-item")
      .filter({ hasText: name })
      .first()
      .click();
  }
  const section = async (title) => {
    const nav = p.getByRole("navigation", {
      name: "Hero editor sections",
    });
    const step = nav
      .locator("button.button:visible")
      .filter({ hasText: title })
      .first();
    const dropdown = dd("section").locator(".dropdown-button:visible");
    await step.or(dropdown).click();
    if (await dropdown.isVisible())
      await dd("section")
        .locator(".dropdown-item")
        .filter({ hasText: title })
        .first()
        .click();
  };
  async function importHero(hero, name) {
    await click("New Hero");
    await p.waitForURL(url);
    await p.locator('input[type="file"][accept*="json"]').setInputFiles({
      name,
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(hero)),
    });
    // File selection can finish while the blank draft's nav is still visible.
    await p.waitForURL(({ searchParams }) => {
      const id = searchParams.get("hero");
      return !!id && id !== hero.id;
    });
    const id = new URL(p.url()).searchParams.get("hero");
    await p
      .locator('.library a[href="/character-sheet?hero=' + id + '"]')
      .waitFor();
    assert.equal(await p.getByLabel("Hero Name").inputValue(), hero.name);
  }
  const classes = () => section("Class and Subclass");
  const toggle = p.getByRole("checkbox", { name: "Dual Classing" });
  const editor = p.locator(".hero-editor");
  const text = () => editor.innerText();
  const saved = async () => {
    const event = p.waitForEvent("download");
    await click("Export JSON");
    return JSON.parse(await readFile(await (await event).path(), "utf8"));
  };
  async function capture(name, locator, end) {
    const { width } = p.viewportSize();
    if (!captures || ![375, 1280].includes(width)) return;
    await locator.evaluate((el) =>
      window.scrollBy(0, el.getBoundingClientRect().top - 100),
    );
    const box = await locator.boundingBox();
    const margin = Math.min(14, box.x);
    const clip = {
      x: box.x - margin,
      y: box.y - margin,
      width: box.width + 2 * margin,
      height:
        (end
          ? (await end.evaluate((e) => e.getBoundingClientRect().bottom)) -
            box.y
          : box.height) +
        2 * margin,
    };
    await p.screenshot({
      path: captures + "/" + name + "-" + width + ".png",
      clip,
      animations: "disabled",
    });
  }
  async function checkScroll(control, apply, done) {
    await control.evaluate((el) => el.scrollIntoView({ block: "center" }));
    const before = await p.evaluate(() => scrollY);
    assert(before > 300);
    await apply();
    await done.waitFor();
    const after = await p.evaluate(() => scrollY);
    console.log(a, b, p.viewportSize().width, "scroll", before, after);
    assert(
      Math.abs(before - after) < 135,
      "Lost scroll position: " + before + " -> " + after,
    );
  }
  async function performance() {
    const trigger = dd("performance-1").locator(".dropdown-button");
    await checkScroll(
      trigger,
      () => pick("performance-1", /./),
      trigger.filter({ hasNotText: "Choose Performance" }),
    );
  }
  async function upgrades() {
    const root = p.locator(".upgrade-editor");
    const all = button("All", root);
    await all.click();
    const keen = button(/^Keen Upgrade/, root);
    await keen.click();
    const learn = button("Learn Keen Upgrade");
    const remove = button("Remove Keen Upgrade");
    for (const width of b ? widths : [375, 1280]) {
      await p.setViewportSize({ width, height: 1100 });
      await checkScroll(learn, () => learn.click(), remove);
      assert.equal(await keen.getAttribute("aria-expanded"), "true");
      assert.equal(await all.getAttribute("aria-pressed"), "true");
      assert(await keen.evaluate((el) => el === document.activeElement));
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await checkScroll(
        remove,
        async () => {
          await remove.click();
          await click("Confirm");
        },
        learn,
      );
      assert.equal(await keen.getAttribute("aria-expanded"), "true");
      assert.equal(await all.getAttribute("aria-pressed"), "true");
    }
    await button("Eligible", root).click();
    await checkScroll(
      learn,
      () => learn.click(),
      root.locator(".allowance").filter({ hasText: "Keen Upgrade" }),
    );
    await all.click();
    if (!b || !captures) return;
    for (const width of [375, 1280]) {
      await p.setViewportSize({ width, height: 1360 });
      await capture(
        "upgrades",
        root,
        root
          .locator(".spell-accordion")
          .filter({ has: button(/^Keen Upgrade/) }),
      );
    }
  }
  try {
    await p.goto(url);
    if (historical) {
      await p.getByLabel("Hero Name").waitFor();
      await importHero(historical, "retired.json");
      const key =
        "legends-rise:hero:" + new URL(p.url()).searchParams.get("hero");
      const stored = () => p.evaluate((k) => localStorage.getItem(k), key);
      const original = await stored();
      await classes();
      const options = p.locator(".third-level input:enabled");
      await options.last().waitFor();
      assert.equal(await options.count(), 2);
      assert.equal(await p.locator(".third-level input:checked").count(), 0);
      const select = p.getByRole("radio", { name: new RegExp(b) });
      await select.click();
      const review = p.locator("dialog").filter({ hasText: "Low Blow" });
      await review.waitFor();
      assert.equal(await stored(), original);
      await click("Cancel");
      await review.waitFor({ state: "hidden" });
      assert.equal(await stored(), original);
      assert.equal(await select.isChecked(), false);
      assert.deepEqual(await saved(), JSON.parse(original));
      await select.click();
      await click("Confirm");
      await p.locator(".third-level input:checked").waitFor();
      const repaired = await saved();
      assert.equal(
        repaired.classChoice.dual.thirdLevelFeatureId,
        b === "Slippery" ? "class.rogue.slippery" : "class.warrior.indomitable",
      );
      assert(
        !repaired.sheet.abilities.some((x) =>
          [
            historical.classChoice.dual.thirdLevelFeatureId,
            "class.rogue.low-blow",
          ].includes(x.contentId),
        ),
      );
      assert(
        repaired.sheet.abilities.some(
          (x) => x.contentId === "class.warrior.tough",
        ),
      );
      assert.deepEqual(repaired.customFeatures, historical.customFeatures);
      assert.equal(repaired.state.hp, 4);
      assert.equal(
        JSON.parse(await stored()).classChoice.dual.thirdLevelFeatureId,
        repaired.classChoice.dual.thirdLevelFeatureId,
      );
      await importHero(repaired, "repaired.json");
      assert.deepEqual((await saved()).sheet, repaired.sheet);
      assert.deepEqual(errors, []);
      console.log(a, b, width, "passed");
      return;
    }

    await p.getByLabel("Hero Name").fill(a + " " + b);
    if (level > 1)
      await pick(
        "level",
        new RegExp("^" + level + (level > 10 ? "\\+" : "") + "$"),
      );
    if (level > 10) await p.locator(".mythic-level button").click();
    if (a === "Paladin") {
      await section("Ancestry");
      await pick("parent", "Human");
    }
    await classes();
    await toggle.waitFor();
    assert(!(await toggle.isChecked()));
    if (b) {
      await toggle.press("Space");
      await pick("class-0", a);
      if (a === "Paladin") {
        await p.reload();
        await classes();
        await dd("class-0")
          .locator(".dropdown-button")
          .filter({ hasText: a })
          .waitFor();
      }
      await dd("class-1").locator("button.dropdown-button").click();
      assert.equal(
        await dd("class-1")
          .locator(".dropdown-item")
          .filter({ hasText: a })
          .count(),
        0,
      );
      await dd("class-1")
        .locator(".dropdown-item")
        .filter({ hasText: b })
        .click();
      await pick("defenseClassId", a);
      await pick("equipmentClassId", b);
      await dd("equipmentClassId")
        .locator(".dropdown-button")
        .filter({ hasText: b })
        .waitFor();
      const hero = await saved();
      assert.equal(
        hero.classChoice.dual.defenseClassId,
        "class." + a.toLowerCase(),
      );
      assert.equal(
        hero.classChoice.dual.equipmentClassId,
        "class." + b.toLowerCase(),
      );
      assert.equal(
        await p.getByRole("radio", { name: / · / }).count(),
        level >= 3 ? 2 : 0,
      );
    } else {
      await pick("class", a);
      if (level === 1)
        await p.getByRole("radio", { name: "Custom Build" }).check();
      await pick("subclass", /./);
      // Wait for the selected subclass and its layout before measuring scroll.
      const trigger = dd("subclass").locator(".dropdown-button");
      await trigger.filter({ hasNotText: "Choose Subclass" }).waitFor();
      if (level === 1)
        assert(await trigger.evaluate((el) => el === document.activeElement));
    }
    const shown = async (value) =>
      editor.getByText(value, { exact: true }).first().waitFor();
    const third = (name) => p.getByRole("radio", { name: new RegExp(name) });
    const selectThird = async (name) => {
      await third(name).click();
      await p.locator('input[name="third-level"]:checked').waitFor();
      assert(await third(name).isChecked());
    };
    const fits = async () =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        a + " overflow at " + p.viewportSize().width,
      );
    async function inspectChoices(name) {
      const field = p.locator(".third-level");
      for (const width of widths) {
        await p.setViewportSize({ width, height: 1200 });
        await fits();
        assert.equal(await field.locator(".third-candidate").count(), 2);
        await field.locator(".third-candidate:has(input:checked) label").tap();
        await capture(name, field);
      }
    }
    if (preview) {
      await p
        .getByRole("link", { name: "Open Sheet", exact: true })
        .first()
        .click();
      await button("Reorder Abilities").waitFor();
      assert.equal(await button("Companions").count(), 0);
      await click("Level Up");
      const dialog = p.locator(".confirmation-dialog");
      await dialog.waitFor();
      const summary = await dialog.innerText();
      for (const item of preview) assert(summary.includes(item), summary);
      await click("Cancel");
    } else if (!b && a === "Swordmage") {
      await section("Magic");
      await click("Learn Fire Tradition");
      await click("Learn Flame Bolt");
      await button("Learn Flame Bolt").waitFor({ state: "detached" });
      await button("Learn Fireball").waitFor();
      assert.equal(await button("Learn Fire Burst").count(), 0);
      await click("Learn Fireball");
      await button("Learn Fireball").waitFor({ state: "detached" });
      const legacy = await saved();
      const start = legacy.sheet.abilities.find(
        (a) => a.contentId === "spell.fire.fireball",
      );
      start.contentId = "spell.fire.fire-burst";
      await importHero(legacy, "old-spell.json");
      await section("Review");
      await p
        .locator(".hero-review")
        .filter({ hasText: "Fire Burst · Saved tier 0 starting spell" })
        .waitFor();
      await p.reload();
      await section("Magic");
      await p
        .locator(".training-editor")
        .filter({ hasText: "Fire Burst · Saved tier 0 starting spell" })
        .waitFor();
      assert.deepEqual((await saved()).sheet.abilities, legacy.sheet.abilities);
      await click("Remove Fire Burst");
      await click("Cancel");
      await click("Remove Fire Burst");
      await click("Confirm");
      await p
        .locator(".magic-choice")
        .filter({ hasText: "Choose 1 tier 1 Fire spell." })
        .waitFor();
      await button(
        "Eligible",
        p.getByRole("group", { name: "Show Battle Spells" }),
      ).click();
      await click("Learn Fireball");
      await button("Learn Fireball").waitFor({ state: "detached" });
      assert(
        (await saved()).sheet.abilities.some(
          (a) =>
            a.contentId === "spell.fire.fireball" &&
            a.magicSlot === start.magicSlot,
        ),
      );
    } else if (!b && a === "Magesmith") await upgrades();
    else if (!b && a === "Bard") await performance();
    else if (a === "Arcanist" && level === 1) {
      const rows = p.locator(".opportunities li");
      await rows.first().waitFor();
      for (const tradition of ["Arcane", "Nature"]) {
        for (const tier of [0, 1])
          assert.equal(
            await rows
              .filter({ hasText: tradition + " battle spell · Tier " + tier })
              .count(),
            1,
          );
      }
      for (const width of widths) {
        await p.setViewportSize({ width, height: 900 });
        await fits();
        await capture("learning", p.locator(".learning-opportunities"));
      }
    } else if (a === "Paladin") {
      await click("Save Hero");
      await shown("Saved!");
      await p.reload();
      await classes();
      await shown("Paladin Features");
      await shown("Rogue Features");
      for (const width of widths) {
        await p.setViewportSize({ width, height: 900 });
        await fits();
        const defense = dd("defenseClassId").locator(".dropdown-button");
        await defense.tap();
        await fits();
        await defense.press("Escape");
        await section("Review");
        await p.locator(".hero-review").waitFor();
        assert.match(await text(), /Paladin \/ Rogue/);
        await fits();
        await classes();
        await toggle.waitFor();
      }
      await checkSheet(p, await saved(), widths, captures);
      await section("Identity");
      await pick("level", /^1$/);
      await click("Confirm");
      await section("Themes and Theme Talents");
      await p
        .locator(".theme-list")
        .filter({ hasText: "Divine" })
        .filter({ hasText: "Martial" })
        .waitFor();
      await p
        .locator(".allowance")
        .filter({ hasText: "Expertise · Tier 1 · Cunning" })
        .waitFor();
      await click("Learn Chameleon");
      await section("Class Talents");
      await click("All");
      await pick("class-filter", "Paladin");
      const card = button(/^Cleansing Touch/);
      await card.press("Enter");
      assert.equal(await card.getAttribute("aria-expanded"), "true");
      await card.press("Space");
      assert.equal(await card.getAttribute("aria-expanded"), "false");
      await shown("Requires Restorative Touch");
      assert.equal(await button("Learn Cleansing Touch").count(), 0);
      await section("Equipment");
      await p
        .locator(".starting-equipment strong")
        .filter({ hasText: "Rogue" })
        .waitFor();
      await classes();
      await click("Swap Classes");
      await dd("class-0")
        .locator(".dropdown-button")
        .filter({ hasText: "Rogue" })
        .waitFor();
      const data = await saved();
      assert(data.state.expended.includes("grant:class.paladin.divine-smite"));
      assert.equal(
        data.abilityOrder.Action[0],
        "grant:class.paladin.divine-smite",
      );
      assert.equal(data.classChoice.dual.defenseClassId, "class.paladin");
      await click("Manage Heroes");
      await click("Duplicate");
      assert.equal(await button("Duplicate").count(), 2);
      const openCopy = p
        .getByRole("dialog")
        .getByRole("link", { name: "Open Sheet", exact: true });
      await openCopy.first().click();
      await button("Divine Smite · Expended").waitFor();
      assert.notEqual(new URL(p.url()).searchParams.get("hero"), data.id);
      assert.match(
        await p.locator("main.sheet header").first().innerText(),
        /Rogue \/ Paladin/,
      );
      await p.getByRole("link", { name: "Edit Hero" }).click();
      await click("Manage Heroes");
      await button("Load").last().click();
      assert.deepEqual((await saved()).classChoice, data.classChoice);
      assert.deepEqual((await saved()).state, data.state);
      assert.deepEqual((await saved()).abilityOrder, data.abilityOrder);
      await importHero(data, "dual.json");
      await classes();
      await shown("Rogue Features");
      assert.deepEqual((await saved()).classChoice, data.classChoice);
      assert.deepEqual((await saved()).state, data.state);
      assert.deepEqual((await saved()).abilityOrder, data.abilityOrder);
      await toggle.click();
      await p
        .locator(".confirmation-dialog")
        .filter({ hasText: /Expended use/i })
        .waitFor();
      await click("Confirm");
      await dd("subclass").waitFor();
      assert.equal((await saved()).classChoice.id, "class.rogue");
      await toggle.click();
      await pick("class-1", "Paladin");
      await shown("Paladin Features");
    } else if (a === "Swordmage") {
      await section("Equipment");
      await click("Add Weapon");
      await p.getByLabel(/Weapon Name/).fill("Test Blade");
      await pick("weapon-type", /./);
      await pick("weapon-group", /./);
      await click("Add to Inventory");
      await classes();
      await pick("arcane-weapon", "Test Blade");
      await section("Fighting Styles");
      await click("Learn Archery");
      await p.locator(".allowance").filter({ hasText: "Archery" }).waitFor();
      await section("Magic");
      await p.locator(".magic-choice").first().waitFor();
      await classes();
      await click("Swap Classes");
      await shown("Warrior Features");
      const switched = await saved();
      assert(switched.sources.some((s) => s.contentId?.includes("archery")));
      assert.equal(
        switched.classChoice.picks["class.swordmage.arcane-weapon"][0],
        switched.sheet.equipment.weapons[0].id,
      );
    } else if (a === "Arcanist") {
      await selectThird("Countermagic");
      await section("Magic");
      await shown("Druid Magic");
      assert.equal(
        await p
          .locator(".magic-limit")
          .filter({ hasText: "Shared class magic" })
          .count(),
        4,
      );
      for (const name of [
        "Arcane Dart",
        "Arcane Barrage",
        "Savage Claw",
        "Entangle",
      ])
        await click("Learn " + name);
      await click("Learn Air Tradition");
      await p
        .locator(".magic-choice")
        .filter({ hasText: "Air" })
        .first()
        .waitFor();
    } else if (a === "Bard") {
      await p
        .locator(".class-editor")
        .filter({ hasText: "Performance of Courage" })
        .waitFor();
      await selectThird("Expanded Performances");
      await inspectChoices("bard-magesmith");
      await performance();
      await upgrades();
      await click("Learn Climb Upgrade");
      await p
        .locator(".upgrade-editor .allowance")
        .filter({ hasText: "Climb Upgrade" })
        .waitFor();
      await third("Expert Relic User").click();
      await click("Cancel");
      assert(await third("Expanded Performances").isChecked());
      await third("Expert Relic User").click();
      await click("Confirm");
      await dd("performance-1").waitFor({ state: "detached" });
      assert((await saved()).sheet.abilities.some((e) => e.upgradeSlot));
    } else if (a === "Summoner") {
      await pick("summoner-subclass", "Elementals");
      await pick("elemental-alignment", "Fire");
      await dd("elemental-alignment")
        .locator(".dropdown-button")
        .filter({ hasText: "Fire" })
        .waitFor();
      assert(
        !(await saved()).sources.some(
          (s) => s.kind === "Magic Tradition" && s.contentId === "fire",
        ),
      );
      await pick("summoner-subclass", "Fiends");
      await click("Confirm");
      await shown("Fell Alignment");
      assert(!/Master Conjurer/.test(await text()));
      await section("Magic");
      await click("Learn Unholy Tradition");
      await click("Learn Bane");
      await section("Class Talents");
      await click("Learn Expanded Summoner Magic");
      await section("Magic");
      await click("Learn Profane Weapon");
      assert(
        (await saved()).sheet.abilities.some(
          (e) => e.contentId === "spell.unholy.profane-weapon",
        ),
      );
      await section("Identity");
      await pick("level", /^3$/);
      await classes();
      const enhancement = third("Summons Enhancement");
      await enhancement.press("Space");
      await p.locator(".third-level input:checked").waitFor();
      assert(await enhancement.isChecked());
      assert.equal(
        await p
          .locator(".third-level a")
          .locator("xpath=ancestor::label")
          .count(),
        0,
      );
      await inspectChoices("summoner-occultist");
      const link = p
        .locator(".third-candidate:has(input:not(:checked)) a")
        .first();
      await link.evaluate((a) =>
        a.addEventListener("click", (e) => e.preventDefault(), { once: true }),
      );
      await link.click();
      assert(await enhancement.isChecked());
    } else if (a === "Furyspawn") {
      assert(await third("Monstrous Regeneration").isDisabled());
      await selectThird("Seeker Speed");
      await fits();
    } else if (a === "Warrior") {
      await section("Heroic Archetype");
      await button("Choose Paladin Multiclass").waitFor();
      assert.equal(await button("Choose Warrior Multiclass").count(), 0);
      assert.equal(await button("Choose Rogue Multiclass").count(), b ? 0 : 1);
      await click(b ? "Choose Paladin Multiclass" : "Choose Rogue Multiclass");
      await click("Change Archetype");
      if (b) {
        await section("Legendary Archetype");
        await click("Choose Archmage");
        await button("Change Archetype").waitFor();
        await checkSheet(p, await saved(), widths, captures);
        await classes();
        await pick("class-1", "Paladin");
        await p
          .locator("dialog")
          .filter({ hasText: "Paladin Multiclass" })
          .waitFor();
        await click("Cancel");
        await shown("Rogue Features");
        await pick("class-0", "Paladin");
        await click("Confirm");
        await shown("Paladin Features");
        const replaced = await saved();
        assert.equal(replaced.classChoice.dual.defenseClassId, "");
        assert.equal(replaced.classChoice.dual.equipmentClassId, "class.rogue");
        assert(replaced.sources.some((s) => s.name === "Archmage"));
        assert(!replaced.sources.some((s) => s.name === "Paladin Multiclass"));
      } else {
        const legacy = await saved();
        legacy.classChoice = { id: "class.rogue", picks: {} };
        await importHero(legacy, "legacy.json");
        await section("Review");
        await p
          .locator(".hero-review")
          .filter({ hasText: "Incompatible with a starting class" })
          .waitFor();
        assert.deepEqual((await saved()).sources, legacy.sources);
        await section("Heroic Archetype");
        await click("Remove Rogue Multiclass");
        await click("Cancel");
      }
    } else if (a === "Rogue") {
      await section("Mythical Talents");
      await click("Choose Mythical Hero");
      await click("Class Talents");
      await pick("class-filter", "Paladin");
      await p
        .locator(".talent-editor button[aria-label^='Learn ']")
        .first()
        .waitFor();
      await pick("class-filter", "Rogue");
      await click("Learn Cunning Precision");
      assert(
        (await saved()).sheet.abilities.some(
          (e) => e.talentSlot === "mythical:11",
        ),
      );
    }
    await fits();
    if (!preview && b && a !== "Warrior" && a !== "Paladin")
      await checkSheet(p, await saved(), widths, captures);
    assert.deepEqual(errors, []);
    console.log(a, b, level, width, "passed");
  } catch (e) {
    console.log(
      a,
      errors,
      (
        await p
          .locator("main")
          .innerText({ timeout: 500 })
          .catch(() => "")
      ).slice(-450),
      e.stack.slice(0, 550),
    );
    process.exitCode = 1;
  } finally {
    await p.close();
  }
}
try {
  for (const [width, former, target] of [
    [375, "cheap-shot", "Slippery"],
    [1280, "removed", "Indomitable"],
  ])
    await exercise([
      "Historical",
      target,
      6,
      undefined,
      width,
      JSON.parse(
        json.replaceAll("class.rogue.slippery", "class.rogue." + former),
      ),
    ]);
  for (let i = 0; i < cases.length; i += 3)
    await Promise.all(cases.slice(i, i + 3).map(exercise));
} finally {
  await browser.close();
  await server.close();
}
