// Run against a production build with the same Chrome setup as check-sheet-recovery.mjs.
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { createServer, preview } from "vite";

async function fixtures() {
  const vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    ssr: {
      noExternal: ["react-router-dom", "react-router"],
      resolve: { conditions: ["module", "import"] },
    },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const load = (name) => vite.ssrLoadModule("/src/character/" + name + ".ts");
    const { changeClass, changePaths } = await load("classes");
    const { newDraft } = await load("drafts");
    const { catalog, selectPath } = await load("archetypes");
    const heroic = await catalog("heroic"),
      legendary = await catalog("legendary");
    async function hero(id, level, path, subclassId) {
      const { updated } = await changeClass(
        { ...newDraft(), name: "Vale" },
        { id, subclassId, picks: {} },
        level,
      );
      const roots = [selectPath(heroic.find((o) => o.id === path))];
      if (level === 9)
        roots.push(
          selectPath(legendary.find((o) => o.id === "archetype.saint")),
        );
      return (await changePaths(updated, roots)).updated;
    }
    const warrior = (
      await changeClass(
        { ...newDraft(), name: "Vale", experiences: ["Scout", "Guide"] },
        {
          id: "class.warrior",
          subclassId: "subclass.warrior.slayer",
          picks: {},
        },
        4,
      )
    ).updated;
    warrior.sheet.equipment.armor.push({
      id: "mail",
      contentId: "item.armor.light-armor",
    });
    warrior.sheet.equipment.items.push({
      id: "boots",
      contentId: "item.relicother.dimensional-boots",
      active: false,
    });
    warrior.state.campaignNotes = "Before advancement";
    warrior.state.hp = 3;
    return {
      warrior,
      rogue: await hero(
        "class.rogue",
        6,
        "archetype.chronomancer",
        "subclass.rogue.shadow",
      ),
      archer: await hero("class.arcanist", 6, "archetype.archer"),
      both: await hero("class.arcanist", 9, "archetype.archer"),
    };
  } finally {
    await vite.close();
  }
}

const heroes = await fixtures();
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const browser = await chromium.launch({ channel: "chrome" });
const server = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4333 },
});
const url = server.resolvedUrls.local[0];
try {
  await Promise.all([320, 360, 375, 390, 768, 1280].map(check));
} finally {
  await browser.close();
  await server.close();
}

async function check(width) {
  const errors = [];
  const context = await browser.newContext({
    viewport: { width, height: 960 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  page.on("pageerror", (e) => errors.push(e.message));
  const main = page.locator("main.hero-editor"),
    btn = (name) => main.getByRole("button", { name, exact: true });
  const fit = async () =>
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
  for (const [slug, anchor, label] of [
    ["commander", "constant-helper", "Prerequisite: Quick Aid"],
    ["warrior", "greater-interrupt", "Prerequisite: Interrupt Attack"],
    ["furyspawn", "accelerated-fury", "Prerequisite: Fury"],
    [
      "cleric",
      "opening-condemnation",
      "Prerequisite: Opening Prayer · Requirement: invoker subclass",
    ],
    [
      "ranger",
      "diverse-pathfinder",
      "Prerequisite: Favored Environment or Monster Bestiary",
    ],
  ]) {
    await page.goto(url + "classes/" + slug + "#talents/" + anchor);
    const panel = page.locator('[id="talents/' + anchor + '"]');
    const toggle = panel.locator(".spell-accordion__button").first();
    const gate = toggle.locator(".power-header__prerequisite");
    await gate.waitFor();
    assert.equal(await toggle.getAttribute("aria-expanded"), "true", anchor);
    assert.equal(await gate.innerText(), label);
    await fit();
    await toggle.press("Space");
    assert.equal(await toggle.getAttribute("aria-expanded"), "false");
    assert(await gate.isVisible());
    assert.equal(await gate.innerText(), label);
    await toggle.tap();
    assert.equal(await toggle.getAttribute("aria-expanded"), "true");
    await fit();
  }
  const dropdown = (key) =>
    main.locator('[data-type="' + key + '"] .dropdown-button');
  async function choose(key, label) {
    await dropdown(key).click();
    await main
      .locator('[data-type="' + key + '"]')
      .getByRole("button", { name: label, exact: true })
      .tap();
  }
  async function jump(label) {
    if (width < 741) await main.locator("nav .dropdown-button").tap();
    await main
      .locator("nav")
      .getByRole("button", { name: new RegExp("^" + label) })
      .tap();
    await fit();
  }
  const box = main.locator(".talent-editor .allowance");
  async function open(file) {
    await page.goto(url + "hero-editor");
    await main.locator('input[type="file"][accept*="json"]').setInputFiles({
      name: file + ".json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(heroes[file])),
    });
    await main
      .getByText(/Vale · Level/)
      .first()
      .waitFor();
  }
  const reading = () =>
    page.evaluate(() =>
      JSON.parse(
        localStorage.getItem(
          "legends-rise:hero:" +
            new URL(location.href).searchParams.get("hero"),
        ),
      ),
    );
  const magic = "Learn Magic",
    styles = "Learn Fighting Styles or Techniques";
  const group = (n) =>
    main.getByRole("group", { name: "Show " + n, exact: true });
  const tab = (n, v) =>
    group(n)
      .getByRole("button", { name: new RegExp("^" + v) })
      .tap();
  const active = async (n, v) =>
    assert.ok(
      (await group(n).locator("[aria-pressed=true]").innerText()).startsWith(v),
      n + " " + v,
    );
  const card = (n) =>
    main.locator(".spell-accordion__button").filter({ hasText: n }).first();
  const expanded = async (n) =>
    assert.equal(await card(n).getAttribute("aria-expanded"), "true", n);
  const search = (n) => main.getByRole("searchbox", { name: "Search " + n });
  const remove = async (n) => {
    await btn("Remove " + n).tap();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Confirm" })
      .tap();
    await btn("Remove " + n).waitFor({ state: "detached" });
    await fit();
  };
  const checkFilter = async (id, label) =>
    assert.ok((await dropdown(id).innerText()).includes(label), id);
  const navigate = async (n, dest) => {
    const prior = await reading();
    assert.ok(prior);
    await btn(n).press("Enter");
    await group(dest).waitFor();
    assert.deepEqual(await reading(), prior);
    await fit();
  };
  // Keep the Time card expanded while editing a spell in another list.
  await open("rogue");
  await jump("7. Class");
  await btn(magic).waitFor();
  assert.equal(await btn(styles).count(), 0);
  assert.match(await box.innerText(), /Chronomancer · Level 6/);
  await navigate(magic, "Magic Traditions");
  await tab("Magic Traditions", "Acquired");
  await card("Time Tradition").tap();
  await tab("Battle Spells", "All");
  await choose("tradition-filter", "Time");
  await choose("spell-tier", "1");
  await search("Battle Spells").fill("Haste");
  await card("Haste").tap();
  await btn("Learn Haste").evaluate((el) =>
    el.scrollIntoView({ block: "center" }),
  );
  const y = await page.evaluate(() => scrollY);
  assert.ok(y > 0);
  await btn("Learn Haste").tap();
  await btn("Remove Haste").waitFor();
  const after = await page.evaluate(() => scrollY);
  // The summary above can shrink. The action must remain in the viewport.
  assert.ok(after > 0);
  const position = await btn("Remove Haste").boundingBox();
  assert.ok(
    position.y >= 0 &&
      position.y + position.height <= page.viewportSize().height,
  );
  async function verifyMagic() {
    await active("Magic Traditions", "Acquired");
    await active("Battle Spells", "All");
    await checkFilter("tradition-filter", "Time");
    await checkFilter("spell-tier", "1");
    assert.equal(await search("Battle Spells").inputValue(), "Haste");
    await expanded("Time Tradition");
    await expanded("Haste");
    await fit();
  }
  await verifyMagic();
  await remove("Haste");
  await verifyMagic();
  await tab("Battle Spells", "Eligible");
  await btn("Learn Haste").tap();
  await btn("Learn Haste").waitFor({ state: "detached" });
  await active("Magic Traditions", "Acquired");
  await expanded("Time Tradition");
  await active("Battle Spells", "Eligible");
  await checkFilter("tradition-filter", "Time");
  await checkFilter("spell-tier", "1");
  await tab("Battle Spells", "Acquired");
  await expanded("Haste");
  await tab("Magic Traditions", "All");
  await card("Nature Tradition").tap();
  await btn("Spend Class Talent to Learn Nature Tradition").tap();
  await btn("Remove Nature Tradition").waitFor();
  await expanded("Nature Tradition");
  await remove("Nature Tradition");
  await active("Magic Traditions", "All");
  await active("Battle Spells", "Acquired");
  await expanded("Nature Tradition");
  await expanded("Haste");
  await checkFilter("tradition-filter", "Time");
  await jump("7. Class");
  for (const [section, name] of [
    ["7. Class", "Low Blow"],
    ["8. Themes", "Mighty Deed"],
  ]) {
    if (section !== "7. Class") await jump(section);
    await tab("Talents", "All");
    await choose("talent-tier", "2");
    await search("Talents").fill(name);
    await card(name).tap();
    await btn("Learn " + name).tap();
    await btn("Remove " + name).waitFor();
    await active("Talents", "All");
    await expanded(name);
    await checkFilter("talent-tier", "2");
    if (section === "7. Class") assert.equal(await btn(magic).count(), 0);
    await remove(name);
    await active("Talents", "All");
    assert.equal(await search("Talents").inputValue(), name);
    await expanded(name);
    if (section === "7. Class") await btn(magic).waitFor();
  }
  await open("archer");
  await jump("7. Class");
  await btn(styles).waitFor();
  assert.equal(await btn(magic).count(), 0);
  await navigate(styles, "Fighting Styles");
  await tab("Fighting Styles", "Acquired");
  await card("Archery").tap();
  await tab("Techniques", "All");
  await choose("style-filter", "Archery");
  await search("Techniques").fill("Assisting");
  await card("Assisting Shot").tap();
  await btn("Learn Assisting Shot").tap();
  await btn("Remove Assisting Shot").waitFor();
  await active("Fighting Styles", "Acquired");
  await active("Techniques", "All");
  await expanded("Archery");
  await expanded("Assisting Shot");
  await remove("Assisting Shot");
  await checkFilter("style-filter", "Archery");
  await expanded("Archery");
  await expanded("Assisting Shot");
  await tab("Fighting Styles", "All");
  await card("Bastion").tap();
  await btn("Spend Class Talent to Learn Bastion").tap();
  await btn("Remove Bastion").waitFor();
  await expanded("Bastion");
  await remove("Bastion");
  await active("Fighting Styles", "All");
  await expanded("Bastion");
  assert.equal(await search("Techniques").inputValue(), "Assisting");
  await open("both");
  await jump("7. Class");
  await btn(styles).waitFor();
  await btn(magic).waitFor();
  await navigate(magic, "Magic Traditions");
  await btn("Spend Class Talent to Learn Nature Tradition").tap();
  await box.filter({ hasText: "Nature" }).waitFor();
  await jump("7. Class");
  await box.filter({ hasText: "3 selections remaining" }).waitFor();
  assert.equal(await btn(magic).count(), 0);
  await navigate(styles, "Fighting Styles");
  await btn("Spend Class Talent to Learn Bastion").tap();
  await box.filter({ hasText: "Bastion" }).waitFor();
  await jump("7. Class");
  await box.filter({ hasText: "2 selections remaining" }).waitFor();
  assert.equal(await btn(styles).count(), 0);
  assert.equal(await btn(magic).count(), 0);
  assert.match(await box.innerText(), /2 of 4 class talent selections spent/);
  const levelUp = page.getByRole("button", { name: "Level Up", exact: true });
  const sheet = () =>
    main.getByRole("link", { name: "Open Sheet" }).first().tap();
  const confirm = page.getByRole("button", { name: "Confirm", exact: true });
  const heading = (name) =>
    main.getByRole("heading", { name, exact: true }).first().waitFor();
  await sheet();
  await levelUp.tap();
  await page.getByRole("dialog", { name: "Advance to Level 10?" }).waitFor();
  await confirm.tap();
  await main
    .getByText(/Vale · Level 10/)
    .first()
    .waitFor();
  await sheet();
  await page.getByRole("link", { name: "Edit Hero" }).waitFor();
  await levelUp.press("Enter");
  const mythic = page.getByRole("dialog", { name: "Advance to Level 11?" });
  await mythic.waitFor();
  assert.match(await mythic.innerText(), /GM's permission/);
  assert.match(await mythic.innerText(), /1 mythical talent/);
  await confirm.tap();
  await heading("Mythical Talents");
  assert.equal((await reading()).level, 11);

  await page.goto(url + "character-sheet");
  await levelUp.waitFor();
  await fit();
  const sample = () =>
    page.evaluate(() => localStorage.getItem("legends-rise:hero:vesper-vale"));
  if (process.env.SHOT_DIR)
    await page.screenshot({
      path: process.env.SHOT_DIR + "/sheet-" + width + ".png",
    });
  await levelUp.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Advance to Level 2?" });
  await dialog.waitFor();
  assert.match(await dialog.innerText(), /Class Talents/);
  assert.equal(
    await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    true,
  );
  if (process.env.SHOT_DIR)
    await page.screenshot({
      path: process.env.SHOT_DIR + "/advance-" + width + ".png",
    });
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await sample(), null);
  await page.getByRole("button", { name: "Edit Hero" }).tap();
  await jump("6. Defenses");
  const pager = (name) =>
    main.locator(".pager").getByRole("button", { name, exact: true }).tap();
  await pager("Next");
  await heading("Fighting Styles and Techniques");
  await pager("Back");
  await heading("Defenses");
  await jump("10. Magic");
  await pager("Next");
  await heading("Review");
  await jump("11. Heroic");
  await heading("Heroic Archetype");
  await sheet();
  await levelUp.tap();
  await confirm.tap();
  await heading("Class Talents");
  await fit();
  const saved = await reading();
  assert.equal(saved.level, 2);
  assert.equal(saved.state.miscellaneousGear, "Rope, lantern, journal");
  assert.ok(
    saved.sheet.abilities.some(
      (a) => a.contentId === "spell.air.lightning-bolt",
    ),
  );
  const button = (name) => page.getByRole("button", { name, exact: true });
  const center = async (locator) =>
    locator.evaluate((el) => {
      el.scrollIntoView({ block: "center" });
      return window.scrollY;
    });
  await page.setViewportSize({ width, height: 620 });
  await page.goto(url + "hero-editor");
  await jump("3. Class");
  const trigger = dropdown("class");
  await trigger.evaluate((el) =>
    window.scrollBy(0, el.getBoundingClientRect().bottom - innerHeight + 44),
  );
  await trigger.tap();
  const menu = main.locator('[data-type="class"] .dropdown-content');
  const bounds = await menu.boundingBox();
  assert.ok(
    bounds.y >= 56 && bounds.y + bounds.height <= 620,
    JSON.stringify(bounds),
  );
  await menu.evaluate((el) => (el.scrollTop = el.scrollHeight));
  const warrior = btn("Warrior");
  const last = await warrior.boundingBox();
  assert.ok(
    last.y >= bounds.y && last.y + last.height <= bounds.y + bounds.height,
  );
  await warrior.tap();
  await page.getByRole("radio", { name: "Custom Build" }).check();
  await dropdown("subclass").waitFor();
  await trigger.press("ArrowUp");
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Warrior",
  );
  await page.keyboard.press("Escape");
  assert.equal(await trigger.getAttribute("aria-expanded"), "false");

  // Custom Wardens see the substitution in both places and choose their
  // own equipment. A shield keeps its identity when used as an implement.
  await page.goto(url + "hero-editor");
  await jump("3. Class");
  await choose("class", "Ranger");
  await page.getByRole("radio", { name: "Custom Build" }).check();
  await choose("subclass", "Warden");
  const option = "a shield instead of one of your weapons";
  await main.locator(".starting-gear").filter({ hasText: option }).waitFor();
  await jump("5. Equipment");
  await main
    .locator(".starting-equipment")
    .filter({ hasText: option })
    .waitFor();
  await btn("Add Armor").tap();
  await choose("armor-type", "Shield");
  const implement = main.getByRole("checkbox", {
    name: "Also Used as an Implement",
  });
  await implement.press("Space");
  await btn("Add to Inventory").press("Enter");
  const shield = main.getByRole("group", { name: "Shield", exact: true });
  await shield.filter({ hasText: "Implement" }).waitFor();
  await btn("Equip Shield").tap();
  await main.getByText(/Equipped bonuses · Guard \+1/).waitFor();
  const equipment = (await reading()).sheet.equipment;
  assert.equal(equipment.armor.length, 1);
  assert.equal(equipment.items.length, 0);
  await page.reload();
  await jump("5. Equipment");
  await btn("Edit Shield").tap();
  assert.ok(await implement.isChecked());
  assert.deepEqual((await reading()).sheet.equipment, equipment);
  await fit();

  await open("warrior");
  await jump("5. Equipment");
  async function gear(editor) {
    const preview = button("Relic Properties");
    const properties = page.locator(".gear-row").getByRole("link", {
      name: "dimensional step",
      exact: true,
    });
    if (editor) await preview.tap();
    else {
      await page
        .getByRole("heading", { name: "Relic Properties", exact: true })
        .waitFor();
      assert.equal(await preview.count(), 0);
    }
    await properties.waitFor();
    assert.equal(
      await properties.getAttribute("href"),
      "/battle-spells#teleportation-dimensional-step",
    );
    await button("Add Relic").tap();
    const category = page.locator(
      '[data-type="relic-category"] .dropdown-button',
    );
    await category.tap();
    await page
      .locator('[data-type="relic-category"]')
      .getByRole("button", { name: "Other", exact: true })
      .tap();
    for (const [from, to] of [
      ["Align", "Unalign"],
      ["Unalign", "Align"],
      ["Equip Armor", "Unequip Armor"],
      ["Unequip Armor", "Equip Armor"],
    ]) {
      const y = await center(button(from));
      await button(from).tap();
      await button(to).waitFor();
      const now = await page.evaluate(() => window.scrollY);
      assert.ok(
        y > 0 && Math.abs(now - y) < 48,
        [width, from, y, now].join(" "),
      );
      if (editor)
        assert.equal(await preview.getAttribute("aria-expanded"), "true");
      assert(await properties.isVisible());
      assert.equal(await category.innerText(), "Other");
    }
  }
  await gear(true);
  await jump("13. Review");
  const bottom = main.locator(".hero-review");
  const manual = bottom.getByRole("button", { name: "Save Hero" });
  const beforeSave = await center(manual);
  await manual.tap();
  await bottom.getByText("Saved!").waitFor();
  assert.ok(
    beforeSave > 0 &&
      Math.abs((await page.evaluate(() => window.scrollY)) - beforeSave) < 2,
  );
  await bottom.getByRole("link", { name: "Open Sheet" }).tap();
  await button("Gear").tap();
  await gear(false);
  await button("Align").tap();
  await button("Unalign").waitFor();
  await button("Combat").tap();
  await button("Dimensional Step · Ready").tap();
  await button("Comeback Attack · Ready").tap();
  if (process.env.SHOT_DIR)
    await page.screenshot({
      path: process.env.SHOT_DIR + "/scene-" + width + ".png",
    });
  await page.reload();
  await button("Comeback Attack · Expended").waitFor();
  await button("Dimensional Step · Expended").waitFor();
  await button("Reset Powers").tap();
  await button("Comeback Attack · Ready").waitFor();
  await button("Dimensional Step · Ready").waitFor();
  await levelUp.tap();
  await confirm.tap();
  await heading("Experiences");
  await pager("Next");
  await heading("Heroic Archetype");
  await pager("Back");
  await heading("Experiences");
  await btn("Add Experience").tap();
  await main.getByLabel("Experience 3", { exact: true }).fill("Sage");
  await pager("Next");
  await btn("Choose Pyromancer").tap();
  await main.locator(".path-editor [aria-current=true]").waitFor();
  await pager("Next");
  await heading("Magic");
  await pager("Next");
  await heading("Review");
  await pager("Back");
  await heading("Magic");
  await jump("1. Identity");
  const fifth = await reading();
  await choose("level", "4");
  const reduce = page.getByRole("dialog", { name: "Reduce to Level 4?" });
  await reduce.waitFor();
  assert.equal(await reduce.evaluate((el) => el.scrollTop), 0);
  if (process.env.SHOT_DIR)
    await page.screenshot({
      path: process.env.SHOT_DIR + "/reduce-" + width + ".png",
    });
  assert.match(await reduce.innerText(), /Tier · 2 → 1/);
  assert.match(await reduce.innerText(), /Flame Magic/);
  assert.match(await reduce.innerText(), /Pyromancer/);
  await page.keyboard.press("Escape");
  assert.deepEqual(await reading(), fifth);
  await choose("level", "4");
  await confirm.tap();
  await main
    .getByText(/Vale · Level 4/)
    .first()
    .waitFor();
  const fourth = await reading();
  assert.equal(fourth.state.hp, 3);
  assert.equal(fourth.state.campaignNotes, "Before advancement");
  assert.deepEqual(fourth.sheet.equipment.items, fifth.sheet.equipment.items);
  assert.ok(
    !fourth.sources.some((s) => s.contentId === "archetype.pyromancer"),
  );
  await fit();
  console.log(
    width,
    "dropdown, scroll, gear, scene use, advancement and reduction passed",
  );
  console.log(
    width,
    "sheet advancement, guided steps and manual navigation passed",
  );
  console.log(width, "learning context and class talent navigation passed");
  await context.close();
  assert.deepEqual(errors, []);
}
