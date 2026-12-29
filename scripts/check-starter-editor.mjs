// Exercise real cards, persisted drafts and the existing section editors.
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { readFile } from "node:fs/promises";
import { createServer, preview } from "vite";

const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const vite = await createServer({
  server: { middlewareMode: true, ws: false, watch: null },
  ssr: {
    noExternal: ["react-router-dom", "react-router"],
    resolve: { conditions: ["module", "import"] },
  },
  optimizeDeps: { noDiscovery: true },
});
const load = (name) => vite.ssrLoadModule("/src/character/" + name);
const { starterBuilds } = await load("starterBuilds.ts");
const { pregeneratedHeroes } = await load("pregeneratedHeroes.ts");
const { createPregeneratedHero } = await load("createPregeneratedHero.ts");
const { loadClass } = await load("abilities.tsx");
const { applyStarterBuild } = await load("applyStarterBuild.ts");
const { parseDraft } = await load("drafts.ts");
const browser = await chromium.launch({ channel: "chrome" });
const server = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4515 },
});
const url = server.resolvedUrls.local[0] + "hero-editor";
const shots = process.argv[3];
const widths = [320, 360, 375, 390, 768, 1280];
try {
  assert.equal(starterBuilds.length, 30);
  await Promise.all(widths.map(check));
} finally {
  await browser.close();
  await server.close();
  await vite.close();
}

async function check(width, index) {
  const page = await browser.newPage({
    viewport: { width, height: width >= 390 ? 960 : 844 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem;
    window.heroWrites = 0;
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith("legends-rise:hero:")) {
        window.heroWrites++;
        if (window.failSave)
          throw new DOMException("Full", "QuotaExceededError");
      }
      return original.call(this, key, value);
    };
  });
  const button = (name, root = page) =>
    root.getByRole("button", { name, exact: true });
  const field = (name) => page.getByRole("textbox", { name, exact: true });
  const radio = (name) => page.getByRole("radio", { name, exact: true });
  const pager = page.locator(".pager");
  const step = (name = "Next") => button(name, pager).tap();
  const heading = (name) =>
    page
      .locator(".workspace > section > h2")
      .filter({ hasText: name })
      .waitFor();
  const fit = async () =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      width + " overflow",
    );
  const read = () =>
    page.evaluate(() =>
      JSON.parse(
        localStorage.getItem(
          "legends-rise:hero:" +
            new URL(location.href).searchParams.get("hero"),
        ),
      ),
    );
  const writes = () => page.evaluate(() => window.heroWrites);
  const box = (type) => page.locator('[data-type="' + type + '"]');
  async function pick(type, name) {
    const group = box(type);
    await group.locator(".dropdown-button").click();
    await button(name, group).click();
  }
  async function jump(name) {
    const nav = page.getByRole("navigation", { name: "Hero editor sections" });
    if (width <= 740) await box("section").locator(".dropdown-button").tap();
    await nav
      .getByRole("button", { name: new RegExp("^\\d+\\. " + name) })
      .first()
      .tap();
    await heading(name);
    // Navigation moves focus on the next frame. Let that finish before
    // sending Enter or Space to a control in the destination section.
    await page.locator(".workspace > section > h2:focus").waitFor();
  }
  async function capture(label) {
    if (!shots || ![390, 1280].includes(width)) return;
    await page
      .locator(".workspace")
      .evaluate((el) =>
        window.scrollBy(
          0,
          el.getBoundingClientRect().top - (innerWidth > 740 ? 215 : 72),
        ),
      );
    await page.screenshot({ path: shots + "/" + label + "-" + width + ".png" });
  }
  async function begin(
    name,
    ancestry = "Dwarf",
    choices = [],
    portrait = false,
  ) {
    await page.goto(url);
    await field("Hero Name").fill(name);
    await page.waitForURL(/\?hero=/);
    if (portrait) {
      await page
        .locator('.portrait-editor input[type="file"]')
        .setInputFiles("src/assets/fortune-icon-v2.png");
      await button("Use Portrait").tap();
      await page.locator(".portrait-editor img.portrait").waitFor();
    }
    await step();
    await pick("parent", ancestry);
    for (const [type, value] of choices) await pick(type, value);
    await step();
    await heading("Class");
  }
  async function cards(owner) {
    await pick("class", owner.name);
    await checkCards(owner);
  }
  async function checkCards(owner) {
    const builds = starterBuilds.filter((b) => b.classId === owner.id);
    await radio(builds[0].title).waitFor();
    assert.equal(await page.getByRole("radio").count(), 3);
    assert.equal(await page.locator('input[name="build"]:checked').count(), 0);
    assert.ok(await button("Next", pager).isDisabled());
    for (const b of builds) {
      const sub = owner.subclasses.find((s) => s.id === b.subclassId);
      const label = page
        .locator(".build-options label")
        .filter({ has: radio(b.title) });
      assert.equal(await label.locator("small").innerText(), sub.name);
      assert.ok((await label.textContent()).includes(b.description));
    }
    await radio("Custom Build").waitFor();
    await fit();
  }
  async function confirm(build) {
    const before = await read();
    assert.equal(before.classChoice.subclassId, undefined);
    const previous = await writes();
    await step();
    await field("Experience 2").waitFor();
    await page.locator(".workspace > section > h2:focus").waitFor();
    assert.equal(await writes(), previous + 1);
    assert.equal(await field("Experience 1").inputValue(), build.experience);
    assert.equal(await field("Experience 2").inputValue(), "");
    const after = await read();
    const expected = await applyStarterBuild(
      parseDraft(JSON.stringify(before)),
      build.subclassId,
    );
    assert.equal(after.id, before.id);
    assert.equal(after.name, before.name);
    assert.deepEqual(after.ancestry, before.ancestry);
    assert.equal(after.sheet.portrait, before.sheet.portrait);
    assert.equal(after.classChoice.subclassId, build.subclassId);
    if (build.classId === "class.swordmage") {
      const { armor, weapons, items } = after.sheet.equipment;
      assert.deepEqual([armor.length, weapons.length, items.length], [1, 2, 0]);
      assert.equal(weapons[0].implement, true);
      assert.equal(weapons[1].name, "Longbow");
      assert.equal(weapons[1].weaponType, "item.weapons.long-ranged");
      assert.equal(weapons[1].weaponGroup, "item.groups.bows");
    }
    assert.deepEqual(
      after.classChoice.picks,
      build.arcaneWeaponIndex === undefined
        ? (build.picks ?? {})
        : {
            "class.swordmage.arcane-weapon": [
              after.sheet.equipment.weapons[build.arcaneWeaponIndex].id,
            ],
          },
    );
    const ids = (entries) => entries.map((a) => a.contentId ?? a.kind);
    assert.deepEqual(ids(after.sources), ids(expected.sources));
    assert.deepEqual(ids(after.sheet.abilities), ids(expected.sheet.abilities));
    assert.deepEqual(after.sheet.statistics, expected.sheet.statistics);
    assert.deepEqual(after.sheet.experiences, [build.experience, ""]);
    assert.deepEqual(
      Object.keys(after).sort(),
      Object.keys(JSON.parse(JSON.stringify(expected))).sort(),
    );
    await fit();
    return after;
  }
  async function finish() {
    await step("Review Hero");
    await page.locator(".hero-review .review-complete").waitFor();
    await fit();
  }
  async function origin() {
    await step();
    await heading("Class and Subclass");
    const input = page.getByRole("textbox", { name: /Divine Origin/ });
    assert.equal(await input.inputValue(), "");
    const before = await read();
    await input.fill("Player choice");
    const after = await read();
    assert.deepEqual(
      after.classChoice.picks.faith,
      before.classChoice.picks.faith,
    );
    const byId = (a, b) => a.id.localeCompare(b.id);
    assert.deepEqual(
      after.sheet.abilities.sort(byId),
      before.sheet.abilities.sort(byId),
    );
  }

  // Each viewport completes five builds. The mechanics suite checks each
  // purchase and allowance independently of this live integration comparison.
  for (let i = index; i < starterBuilds.length; i += widths.length) {
    const build = starterBuilds[i];
    const owner = await loadClass(build.classId);
    const portrait = i === 5;
    await begin("Mira Vale", "Dwarf", [], portrait);
    await cards(owner);
    const before = await read();
    if (portrait) assert.match(before.sheet.portrait, /^data:image\//);
    await radio(build.title).tap();
    assert.ok(await radio(build.title).isChecked());
    assert.equal(await box("subclass").count(), 0);
    assert.deepEqual(await read(), before);
    await confirm(build);
    await field("Experience 2").fill("Royal Scout");
    if (owner.name === "Cleric") await origin();
    await finish();
    if (build.subclassId === "subclass.warrior.juggernaut") {
      await jump("Fighting Styles");
      await button("Remove Knockdown Attack").tap();
      await button("Confirm").tap();
      await button("Remove Knockdown Attack").waitFor({ state: "detached" });
      await jump("Experiences");
      await step();
      await heading("Fighting Styles");
      await button("Learn Cleave").tap();
      await button("Learn Cleave").waitFor({ state: "detached" });
      await finish();
    }
    console.log(width, build.title, "passed");
  }

  const arcanist = await loadClass("class.arcanist");
  const warmage = starterBuilds.find(
    (b) => b.subclassId === "subclass.arcanist.warmage",
  );
  // Reconsidering an applied starter keeps the saved hero intact until
  // confirmation. Exercise the same picker with keyboard and touch.
  const changeBuild = button("Change Build");
  const preview = page.getByRole("dialog", { name: "Change Build?" });
  const bardClass = await loadClass("class.bard");
  await begin("Forge", "Forgeborn", [["size", "Medium"]], true);
  await jump("Experiences");
  await button("Add Experience").tap();
  await field("Experience 1").fill("First Test Subject");
  await jump("Class and Subclass");
  await cards(bardClass);
  await radio("Battle Skald").tap();
  await step();
  assert.equal(await field("Experience 1").inputValue(), "First Test Subject");
  assert.equal(await field("Experience 2").inputValue(), "War Chronicler");
  const skald = await read();
  await finish();
  await jump("Class and Subclass");
  await fit();
  await capture("change-build");
  await changeBuild.press("Enter");
  await checkCards(bardClass);
  await radio("Battle Skald").tap();
  await step("Cancel");
  await box("subclass").waitFor();
  assert.deepEqual(await read(), skald);
  await changeBuild.tap();
  await radio("Keeper of Legends").tap();
  await page.reload();
  assert.ok(await radio("Keeper of Legends").isChecked());
  await step();
  await preview.waitFor();
  assert.match(await preview.innerText(), /War Chronicler/);
  assert.doesNotMatch(await preview.innerText(), /First Test Subject/);
  await button("Cancel", preview).tap();
  assert.equal(await writes(), 0);
  assert.deepEqual(await read(), skald);
  await step();
  await button("Confirm", preview).tap();
  await field("Experience 2").waitFor();
  const keeper = await read();
  assert.equal(await writes(), 1);
  assert.equal(keeper.id, skald.id);
  assert.equal(keeper.name, skald.name);
  assert.deepEqual(keeper.ancestry, skald.ancestry);
  assert.equal(keeper.sheet.portrait, skald.sheet.portrait);
  assert.deepEqual(keeper.sheet.experiences, [
    "First Test Subject",
    "Loremaster",
  ]);
  assert.equal(keeper.classChoice.subclassId, "subclass.bard.muse-of-lore");
  assert.deepEqual(
    keeper.sheet.equipment.items.map((i) => i.name),
    ["Flute"],
  );
  const powers = keeper.sheet.abilities.map((a) => a.contentId);
  assert.ok(powers.includes("spell.arcane.summon-dragon-spirit"));
  assert.ok(!powers.includes("spell.enchantment.terrify"));
  assert.equal(new Set(powers).size, powers.length);
  await finish();
  await jump("Class and Subclass");
  await changeBuild.tap();
  await radio("Custom Build").tap();
  await step();
  await box("subclass").waitFor();
  assert.deepEqual(await read(), keeper);
  assert.equal(await writes(), 1);
  await step();
  await heading("Experiences");
  await step();
  await heading("Equipment");
  if (width === 390 || width === 1280) {
    await jump("Experiences");
    await field("Experience 2").fill("Archivist");
    await jump("Class and Subclass");
    await changeBuild.tap();
    await radio("Battle Skald").tap();
    await step();
    await preview.waitFor();
    assert.doesNotMatch(
      await preview.innerText(),
      /First Test Subject|Archivist/,
    );
    await button("Confirm", preview).tap();
    await field("Experience 2").waitFor();
    assert.deepEqual((await read()).sheet.experiences, [
      "First Test Subject",
      "Archivist",
    ]);
    await finish();
  }
  console.log(
    width,
    "same-class starter, cancellation and Custom Build passed",
  );
  if (width === 320 || width === 768) {
    const bard = width === 320;
    await begin("Ambitious", "Human", [
      ["size", "Medium"],
      ["talent", bard ? "Class Talent" : "Theme Talent"],
    ]);
    await cards(await loadClass(bard ? "class.bard" : "class.druid"));
    if (!bard) {
      await radio("Caller of Wild Spirits").tap();
      await step();
      await field("Experience 2").waitFor();
    }
    const section = bard ? "Class Talents" : "Themes and Theme Talents";
    await jump(section);
    const talent = button(
      bard ? "Learn Many Performances" : "Learn Extreme Survivalist",
    );
    await talent.tap();
    await talent.waitFor({ state: "detached" });
    const prior = (await read()).sheet.abilities.find(
      (a) => a.talentSlot === "ancestry.human.ambitious",
    );
    assert.ok(prior);
    await jump(bard ? "Class and Starter Build" : "Class and Subclass");
    if (!bard) {
      await pick("class", "Ranger");
      await button("Confirm", page.getByRole("dialog")).tap();
      await checkCards(await loadClass("class.ranger"));
    }
    await radio(bard ? "Battle Skald" : "Protector of the Wilds").tap();
    await step();
    await field("Experience 2").fill("Explorer");
    assert.deepEqual(
      (await read()).sheet.abilities.filter(
        (a) => a.contentId === prior.contentId,
      ),
      [prior],
    );
    await step();
    if (bard) {
      await heading("Class and Subclass");
      await box("performance-1")
        .locator(".dropdown-button")
        .filter({ hasText: "Performance of Dread" })
        .waitFor();
      await box("performance-2")
        .locator(".dropdown-button")
        .filter({ hasText: "Choose Performance" })
        .waitFor();
      await pick("performance-2", "Performance of Alacrity");
      await box("performance-2")
        .locator(".dropdown-button")
        .filter({ hasText: "Performance of Alacrity" })
        .waitFor();
    } else {
      await heading(section);
      await button("Learn Apothecary").tap();
      await button("Learn Apothecary").waitFor({ state: "detached" });
      assert.ok(
        (await read()).sheet.abilities.some(
          (a) => a.talentSlot === "class.ranger.survivalist",
        ),
      );
    }
    await finish();
    console.log(width, "Ambitious starter overlap passed");
  }
  if (width === 375) {
    await begin("Nonlinear");
    await jump("Experiences");
    await button("Add Experience").tap();
    await field("Experience 1").fill("Cartographer");
    await jump("Equipment");
    await button("Add Armor").tap();
    await pick("armor-type", "Mystic Robes");
    await button("Add to Inventory").tap();
    await button("Edit Mystic Robes").waitFor();
    const robes = (await read()).equipment.armor;
    await page.reload();
    await jump("Class and Subclass");
    await cards(arcanist);
    await radio(warmage.title).tap();
    await page.reload();
    assert.ok(await radio(warmage.title).isChecked());
    await step();
    assert.equal(await field("Experience 1").inputValue(), "Cartographer");
    assert.deepEqual((await read()).sheet.equipment.armor, robes);
    await field("Experience 2").fill("Scout");
    await finish();
    console.log(width, "early personal experience and equipment passed");
  }
  if (width === 360) {
    await begin("Delayed");
    await cards(arcanist);
    await radio(warmage.title).tap();
    const before = await read();
    const previous = await writes();
    // Hold the application module until a different section owns the editor.
    const gate = Promise.withResolvers();
    const module = "**/assets/applyStarterBuild-*.js";
    await page.route(
      module,
      async (route) => {
        await gate.promise;
        await route.continue();
      },
      { times: 1 },
    );
    await Promise.all([page.waitForRequest(module), step()]);
    await jump("Ancestry");
    gate.resolve();
    await page.locator('.hero-editor[aria-busy="false"]').waitFor();
    assert.equal(await writes(), previous);
    assert.deepEqual(await read(), before);
    await heading("Ancestry");
    console.log(width, "stale application discarded");
  }
  if ([320, 375, 768].includes(width)) {
    await begin("Session");
    await cards(arcanist);
    await radio(warmage.title).tap();
    const original = await confirm(warmage);
    const sheetEdit = width === 768;
    if (sheetEdit) {
      await page
        .getByRole("link", { name: "Open Sheet", exact: true })
        .first()
        .tap();
      await button("Gear").tap();
      await button("Edit Wand").tap();
      await page.getByLabel(/Implement Name/).fill("Ember Wand");
      await button("Save Changes").tap();
      await button("Edit Ember Wand").waitFor();
      await page.goBack();
      await jump("Class and Subclass");
    } else if (width === 320) {
      await jump("Class and Subclass");
      const dual = page.getByRole("checkbox", { name: "Dual Classing" });
      await dual.press("Space");
      await box("class-1").waitFor();
      await dual.press("Space");
      await box("subclass").waitFor();
    } else {
      await jump("Identity");
      await pick("level", "2");
      await box("level")
        .locator(".dropdown-button")
        .filter({ hasText: "2" })
        .waitFor();
      await pick("level", "1");
      await button("Confirm", page.getByRole("dialog")).tap();
      await box("level")
        .locator(".dropdown-button")
        .filter({ hasText: "1" })
        .waitFor();
      await jump("Class and Subclass");
    }
    await pick("class", "Warrior");
    const dialog = page.getByRole("dialog", { name: "Change Class?" });
    await dialog.waitFor();
    assert.doesNotMatch(await dialog.innerText(), /Ember Wand/);
    await button("Confirm", dialog).tap();
    await box("class")
      .locator(".dropdown-button")
      .filter({ hasText: "Warrior" })
      .waitFor();
    if (sheetEdit) {
      await checkCards(await loadClass("class.warrior"));
      await radio("Unstoppable Force").tap();
      await step();
      await field("Experience 1").waitFor();
      assert.deepEqual((await read()).sheet.equipment.items, [
        { ...original.sheet.equipment.items[0], name: "Ember Wand" },
      ]);
    } else {
      await box("subclass").waitFor();
      assert.equal(await changeBuild.count(), 0);
      assert.equal(await radio("Custom Build").count(), 0);
      assert.deepEqual(
        (await read()).sheet.equipment,
        original.sheet.equipment,
      );
      assert.deepEqual(
        (await read()).sheet.experiences,
        original.sheet.experiences,
      );
    }
    console.log(
      width,
      sheetEdit ? "sheet edit preserved" : "creation stayed closed",
    );
  }
  if (index < 5) {
    const parents = ["Human", "Human", "Gnome", "Elementalkin", "Human"];
    const ancestry = parents[index];
    const talent = index === 0 ? "Class Talent" : "Theme Talent";
    const choices = [];
    if (index === 4) choices.push(["second-parent", "Gnome"]);
    if (ancestry !== "Gnome") choices.push(["size", "Medium"]);
    if (ancestry === "Human") choices.push(["talent", talent]);
    if (ancestry === "Elementalkin") choices.push(["soul", "Fire"]);
    await begin("Vale", ancestry, choices);
    await cards(arcanist);
    await radio(warmage.title).tap();
    const hero = await confirm(warmage);
    await field("Experience 2").fill("Scout");
    if (ancestry === "Human") {
      assert.ok(!hero.sheet.abilities.some((a) => a.talentSlot));
      await step();
      await heading(index === 0 ? "Class Talents" : "Themes and Theme Talents");
      const selection = index === 0 ? "Far Spell" : "Arcane Improviser";
      await button("Learn " + selection).tap();
      await button("Learn " + selection).waitFor({ state: "detached" });
      assert.ok(
        (await read()).sheet.abilities.some(
          (a) => a.talentSlot === "ancestry.human.ambitious",
        ),
      );
    }
    if (index >= 2) {
      const overlap = ancestry === "Elementalkin";
      if (overlap) {
        assert.ok(hero.ancestry.grantIds.includes("spell.fire.fireball"));
        assert.ok(
          !hero.sheet.abilities.some(
            (a) => a.contentId === "spell.fire.fireball",
          ),
        );
      }
      await step();
      await heading("Magic");
      // A skipped choice is still reachable from Review.
      await step("Review Hero");
      await page
        .locator(".review-choices button")
        .filter({ hasText: "Magic" })
        .tap();
      const learn = button(overlap ? "Learn Lava Field" : "Learn Distraction");
      await learn.tap();
      await learn.waitFor({ state: "detached" });
      await finish();
    } else await finish();
    console.log(width, ancestry, choices, "outstanding choices passed");
  }

  if (width === 390 || width === 1280) {
    const warrior = await loadClass("class.warrior");
    const juggernaut = starterBuilds.find(
      (b) => b.subclassId === "subclass.warrior.juggernaut",
    );
    await begin("Tamar", "Gnome", [], true);
    await cards(warrior);
    await radio(juggernaut.title).tap();
    await cards(arcanist);
    await radio(warmage.title).tap();
    await confirm(warmage);
    await field("Experience 2").fill("Sailor");
    await step();
    await button("Learn Distraction").tap();
    await button("Learn Distraction").waitFor({ state: "detached" });
    await finish();
    await jump("Class and Subclass");
    await page.reload();
    await box("subclass").waitFor();
    const beforeChange = await read();
    const beforeWrites = await writes();
    await pick("class", "Arcanist");
    assert.equal(await radio("Custom Build").count(), 0);
    const change = page.getByRole("dialog", { name: "Change Class?" });
    await pick("class", "Warrior");
    await change.waitFor();
    const losses = await change.innerText();
    for (const name of ["Wand", "Fireball", warmage.experience])
      assert.ok(losses.includes(name), losses);
    assert.doesNotMatch(losses, /Sailor|Distraction/);
    await button("Cancel", change).tap();
    assert.equal(await writes(), beforeWrites);
    assert.deepEqual(await read(), beforeChange);
    await pick("class", "Warrior");
    if (width === 390) await page.evaluate(() => (window.failSave = true));
    await button("Confirm", change).tap();
    await checkCards(warrior);
    assert.equal(await writes(), beforeWrites + 1);
    if (width === 390) {
      assert.deepEqual(await read(), beforeChange);
      await page.evaluate(() => (window.failSave = false));
      await button("Retry Save").tap();
      await button("Saved!").waitFor();
      assert.equal((await read()).classChoice.id, warrior.id);
    }
    await radio(juggernaut.title).tap();
    await page.reload();
    assert.ok(await radio(juggernaut.title).isChecked());
    await step();
    await field("Experience 2").waitFor();
    assert.equal(await writes(), 1);
    const swapped = await read();
    assert.equal(swapped.id, beforeChange.id);
    assert.equal(swapped.name, "Tamar");
    assert.deepEqual(swapped.ancestry, beforeChange.ancestry);
    assert.match(swapped.sheet.portrait, /^data:image\//);
    assert.equal(swapped.sheet.portrait, beforeChange.sheet.portrait);
    assert.deepEqual(swapped.sheet.experiences, [
      juggernaut.experience,
      "Sailor",
    ]);
    assert.deepEqual(swapped.sheet.equipment.items, []);
    assert.deepEqual(
      swapped.sheet.equipment.weapons.map((i) => i.name),
      ["Greatsword", "Bow"],
    );
    assert.deepEqual(
      swapped.sheet.equipment.armor.map((i) => i.contentId),
      [juggernaut.armor],
    );
    const spells = (d) => d.sheet.abilities.filter((a) => a.magicSlot);
    assert.deepEqual(
      spells(swapped),
      spells(beforeChange).filter((a) =>
        a.magicSlot.startsWith("zero:origin:"),
      ),
    );
    assert.equal(spells(swapped).length, 1);
    await finish();

    // A separate visit edits this same level 1 hero normally.
    const savedUrl = page.url();
    await page.goto(url);
    await page.goto(savedUrl);
    await jump("Class and Subclass");
    await box("subclass").waitFor();
    assert.equal(await changeBuild.count(), 0);
    await pick("class", "Arcanist");
    await button("Confirm", change).tap();
    await box("class")
      .locator(".dropdown-button")
      .filter({ hasText: "Arcanist" })
      .waitFor();
    await box("subclass").waitFor();
    assert.equal(await radio("Custom Build").count(), 0);
    const ordinary = await read();
    assert.deepEqual(ordinary.sheet.experiences, swapped.sheet.experiences);
    assert.deepEqual(ordinary.sheet.equipment, swapped.sheet.equipment);
    console.log(
      width,
      "class change, cancellation, refresh and established editing passed",
    );

    await begin("Mira Vale");
    await cards(arcanist);
    const first = radio("Scholar of the Arcane");
    await first.press("Space");
    await page.keyboard.press("ArrowRight");
    assert.ok(await radio(warmage.title).isChecked());
    await first.press("Enter");
    assert.ok(await first.isChecked());
    await first.tap();
    await capture("builds");
    await step("Back");
    await step();
    assert.ok(await first.isChecked());
    await radio(warmage.title).tap();
    await page.reload();
    assert.ok(await radio(warmage.title).isChecked());
    const applied = await confirm(warmage);
    await capture("experiences");
    await field("Experience 1").fill("Fire Warden");
    await field("Experience 2").fill("Scout");
    await step("Back");
    await box("subclass").waitFor();
    assert.equal(await first.count(), 0);
    await step();
    assert.equal(await field("Experience 1").inputValue(), "Fire Warden");
    await page.reload();
    assert.equal(await field("Experience 2").inputValue(), "Scout");
    await finish();
    await capture("review");
    await jump("Equipment");
    await button("Edit Wand").tap();
    await page.getByLabel(/Implement Name/).fill("Ember Wand");
    await button("Save Changes").tap();
    await button("Edit Ember Wand").waitFor();
    await jump("Magic");
    await button("Remove Fireball").tap();
    await button("Confirm").tap();
    await button("Remove Fireball").waitFor({ state: "detached" });
    await jump("Experiences");
    await step();
    await heading("Magic");
    await button("Learn Lava Field").tap();
    await button("Learn Lava Field").waitFor({ state: "detached" });
    await finish();
    const edited = await read();
    assert.equal(
      edited.sheet.equipment.items[0].id,
      applied.sheet.equipment.items[0].id,
    );
    assert.equal(edited.sheet.equipment.items[0].name, "Ember Wand");
    assert.deepEqual(edited.sheet.experiences, ["Fire Warden", "Scout"]);
    assert.ok(
      !edited.sheet.abilities.some(
        (a) => a.contentId === "spell.fire.fireball",
      ),
    );
    if (width === 1280) {
      await jump("Ancestry");
      await pick("parent", "Gnome");
      await box("parent")
        .locator(".dropdown-button")
        .filter({ hasText: "Gnome" })
        .waitFor();
      await step();
      await box("subclass").waitFor();
      await step();
      assert.equal(await field("Experience 1").inputValue(), "Fire Warden");
      await step();
      await heading("Magic");
      await button("Learn Distraction").tap();
      await button("Learn Distraction").waitFor({ state: "detached" });
      await finish();
      const changed = await read();
      assert.deepEqual(changed.sheet.equipment, edited.sheet.equipment);
      assert.ok(
        !changed.sheet.abilities.some(
          (a) => a.contentId === "spell.fire.fireball",
        ),
      );
    }
    await page
      .locator(".hero-review")
      .getByRole("link", { name: "Open Sheet" })
      .tap();
    await button("Level Up").tap();
    await button("Confirm").tap();
    await heading("Class Talents");
    await jump("Class and Subclass");
    await box("subclass").waitFor();
    assert.equal(await first.count(), 0);
    assert.equal((await read()).level, 2);
    console.log(
      width,
      "editing, keyboard, Back, refresh, sheet and advancement passed",
    );
  }

  if (width === 768) {
    await begin("Custom");
    await cards(arcanist);
    await radio("Custom Build").tap();
    await pick("subclass", "Wizard");
    await box("subclass")
      .locator(".dropdown-button")
      .filter({ hasText: "Wizard" })
      .waitFor();
    await step();
    await heading("Experiences");
    assert.deepEqual((await read()).sheet.equipment.items, []);
    await step();
    await heading("Equipment");
    await step();
    await heading("Defenses");
    await jump("Class and Subclass");
    assert.equal(await radio("Custom Build").count(), 0);
    await jump("Experiences");
    await button("Add Experience").tap();
    await field("Experience 1").fill("Cartographer");
    await page.reload();
    await step("Back");
    await cards(await loadClass("class.warrior"));
    await radio("Unstoppable Force").tap();
    await step();
    assert.equal(await field("Experience 1").inputValue(), "Cartographer");
    await field("Experience 2").fill("Scout");
    await finish();
    await page.goto(url);
    await pick("level", "2");
    await step();
    await step();
    await pick("class", "Arcanist");
    await box("subclass").waitFor();
    assert.equal(await changeBuild.count(), 0);
    assert.equal(await radio("Custom Build").count(), 0);
    await page.getByRole("checkbox", { name: "Dual Classing" }).press("Space");
    await box("class-1").waitFor();
    assert.equal(await changeBuild.count(), 0);
    assert.equal(await radio("Custom Build").count(), 0);
    console.log(width, "custom and advanced creation passed");
  }
  if (width === 360) {
    await begin("Interrupted");
    await cards(arcanist);
    await radio(warmage.title).tap();
    const before = await read();
    // The helper is lazy. A failed load must leave the saved hero intact.
    await page.route(
      "**/assets/applyStarterBuild-*.js",
      (route) => route.abort(),
      { times: 1 },
    );
    await step();
    await page
      .getByRole("alert")
      .filter({ hasText: "Couldn’t apply this build" })
      .waitFor();
    assert.deepEqual(await read(), before);
    await radio("Custom Build").tap();
    await box("subclass").waitFor();
    await page.getByRole("checkbox", { name: "Dual Classing" }).press("Space");
    await box("class-1").waitFor();
    assert.equal(await radio("Custom Build").count(), 0);
  }
  if (width === 320) {
    await begin("Recovery");
    await cards(arcanist);
    await radio(warmage.title).tap();
    const before = await read();
    await page.evaluate(() => (window.failSave = true));
    await step();
    await field("Experience 2").waitFor();
    assert.deepEqual(await read(), before);
    await button("New Hero").tap();
    await page
      .getByRole("dialog", { name: "Discard Unsaved Changes?" })
      .waitFor();
    await button("Cancel").tap();
    const event = page.waitForEvent("download");
    await button("Export JSON").tap();
    const backup = JSON.parse(
      await readFile(await (await event).path(), "utf8"),
    );
    assert.equal(backup.classChoice.subclassId, warmage.subclassId);
    await page.evaluate(() => (window.failSave = false));
    await button("Retry Save").tap();
    await button("Saved!").waitFor();
    const restored = await read();
    assert.deepEqual(restored.sheet, backup.sheet);
    await button("New Hero").tap();
    await field("Hero Name").fill("Other");
    await jump("Class and Subclass");
    await cards(arcanist);
    await radio("Scholar of the Arcane").tap();
    await button("Manage Heroes").tap();
    await button(
      "Load",
      page.getByRole("group", { name: "Recovery", exact: true }),
    ).tap();
    await heading("Identity");
    assert.deepEqual(await read(), restored);
    await jump("Class and Subclass");
    await box("subclass").waitFor();
    assert.equal(await radio("Custom Build").count(), 0);
    console.log(width, "save failure, backup, retry and hero switching passed");
  }
  if (width === 390 || width === 1280) {
    // Custom Swordmages can carry a separate implement or use a weapon as one.
    const secondWeapon = width === 390;
    await begin("Custom Swordmage");
    await cards(await loadClass("class.swordmage"));
    await radio("Custom Build").tap();
    await pick("subclass", "Aegis");
    await step();
    await heading("Experiences");
    await jump("Equipment");
    await button("Add Armor").tap();
    await pick("armor-type", "Light Armor");
    await button("Add to Inventory").tap();
    await button("Add Weapon").tap();
    await field("Weapon Name").fill("Sword");
    await pick("weapon-type", "Standard Melee");
    await pick("weapon-group", "Blades");
    if (secondWeapon)
      await page.getByLabel("Also Used as an Implement").check();
    await button("Add to Inventory").tap();
    if (secondWeapon) {
      await button("Add Weapon").tap();
      await field("Weapon Name").fill("Longbow");
      await pick("weapon-type", "Long Ranged");
      await pick("weapon-group", "Bows");
    } else await button("Add Implement").tap();
    await button("Add to Inventory").tap();
    await page.locator(".gear-form").waitFor({ state: "detached" });
    const { armor, weapons, items } = (await read()).sheet.equipment;
    assert.equal(armor.length + weapons.length + items.length, 3);
    assert.equal(armor[0].contentId, "item.armor.light-armor");
    assert.equal(weapons[0].implement, secondWeapon);
    if (secondWeapon) assert.equal(weapons[1].weaponGroup, "item.groups.bows");
    else assert.equal(items[0].contentId, "item.goods.magic-implement");
    await fit();
    console.log(width, "custom Swordmage starting equipment passed");
  }
  // Import one complete hero per viewport through the ordinary editor.
  const { id, name } = pregeneratedHeroes[index];
  const draft = await createPregeneratedHero(id);
  await page.goto(url);
  await page.locator('input[accept*="json"]').setInputFiles({
    name: id + ".json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(draft)),
  });
  await page.waitForURL(/\?hero=/);
  assert.notEqual((await read()).id, draft.id);
  await jump("Review");
  await page.locator(".hero-review .review-complete").waitFor();
  await page
    .locator(".hero-review")
    .getByRole("link", { name: "Open Sheet" })
    .tap();
  const usage = page.locator(".sheetPower button.usage");
  await usage.first().waitFor();
  assert.equal(await page.locator(".sheet h1").innerText(), name);
  assert.equal(await page.locator('.sheetPower[data-used="true"]').count(), 0);
  await fit();
  await usage.first().tap();
  assert.equal((await read()).state.expended.length, 1);
  await button("Notes").tap();
  assert.equal(await field("Backstory").inputValue(), draft.state.backstory);
  await button("Level Up").tap();
  await button("Confirm").tap();
  await heading("Class Talents");
  const advanced = await read();
  assert.equal(advanced.level, 2);
  assert.equal(advanced.state.expended.length, 1);
  console.log(width, name, "import, Review, sheet and advancement passed");
  assert.deepEqual(errors, []);
  await page.close();
}
