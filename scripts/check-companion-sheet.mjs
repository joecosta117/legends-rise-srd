// Run against a production build with the same Chrome setup as check-sheet-dice.mjs.
// An optional second argument is an existing directory for review screenshots.
import assert from "node:assert/strict";
import { createServer, preview } from "vite";
import { readFile } from "node:fs/promises";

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
    const load = (name) => vite.ssrLoadModule("/src/character/" + name);
    const { newDraft } = await load("drafts.ts");
    const { changeClass, applyClass, changePaths } = await load("classes.ts");
    const { loadClass } = await load("abilities.tsx");
    const { catalog, selectPath } = await load("archetypes.ts");
    async function create(name, owner, sub, picks, ...talents) {
      const id = "class." + owner;
      const content = await loadClass(id);
      let d = (
        await changeClass(
          { ...newDraft(), name },
          { id, subclassId: "subclass." + owner + "." + sub, picks },
          9,
        )
      ).updated;
      for (const talent of talents) {
        const [slug, choice] = talent.split(":");
        d = applyClass(d, d.classChoice, content, undefined, d.level, content, {
          learn: id + "." + slug,
          choice,
          exception: true,
        }).updated;
      }
      return d;
    }
    const summoner = await create(
      "Sera Ashfall",
      "summoner",
      "elementals",
      { "subclass.summoner.elementals.elemental-alignment": ["fire"] },
      "double-conjuring",
      "ranged-combatant",
      "explosive-sacrifice",
    );
    summoner.adjustments = { proficiencyBonus: 1 };
    summoner.customFeatures = [
      {
        id: "custom:hero-test",
        custom: {
          name: "Hero Test",
          type: "Action",
          body: { descriptor: "", defense: "Guard", damage: "1 physical" },
        },
      },
    ];
    const beast = await create(
      "Orin",
      "ranger",
      "beastheart",
      { "subclass.ranger.beastheart.primal-beast": ["land"] },
      "dual-predators",
      "undying-companion",
    );
    const binder = await create(
      "Kestrel",
      "occultist",
      "binder",
      { "subclass.occultist.binder.binders-familiar": ["fiend"] },
      "defensive-sacrifice",
      "greater-familiar",
    );
    const root = selectPath(
      (await catalog("heroic")).find((o) => o.title === "Summoner Multiclass"),
    );
    root.archetype.picks = { subclass: "subclass.summoner.angels" };
    const mixed = (await changePaths(beast, [root])).updated;
    const other = await create("Vale", "ranger", "hunter", {});
    const invalid = await create("Granite", "summoner", "constructs", {});
    invalid.adjustments = { proficiencyBonus: -37 };
    invalid.state.companions = { major: { hp: 12, temporaryHP: 2 } };
    const { loadClassInput } = await load("dualClass.tsx");
    const choice = {
      id: "class.ranger",
      picks: {},
      dual: {
        classId: "class.summoner",
        defenseClassId: "class.ranger",
        equipmentClassId: "class.summoner",
        summonerSubclassId: "subclass.summoner.angels",
        thirdLevelFeatureId: "class.summoner.summons-enhancement",
      },
    };
    const starting = (
      await changeClass({ ...newDraft(), name: "Iris" }, choice, 9)
    ).updated;
    const owner = await loadClassInput(choice, 9, starting);
    const dual = applyClass(starting, choice, owner, undefined, 9, owner, {
      learn: "class.summoner.double-conjuring",
      slotId: "Class:9",
    }).updated;
    const fire = await create(
      "Elaine",
      "summoner",
      "elementals",
      { "subclass.summoner.elementals.elemental-alignment": ["fire"] },
      "damning-summons",
      "invigorating-summons",
      "destructive-aura:Fire",
      "double-conjuring",
      "elemental-throes",
      "loyal-defender",
      "spell-conduit",
    );
    const pending = structuredClone(fire);
    pending.id = "pending-aura";
    const key = Object.keys(pending.classChoice.picks).find(
      (k) => pending.classChoice.picks[k][0] === "Fire",
    );
    delete pending.classChoice.picks[key];
    const stale = structuredClone(pending);
    stale.id = "stale-aura";
    stale.classChoice.picks[key] = ["Retired"];
    const construct = await create(
      "Rowan",
      "summoner",
      "constructs",
      {},
      "loyal-defender",
    );
    const shadow = await create("Mira", "summoner", "shadows", {});
    return {
      summoner,
      mixed,
      binder,
      other,
      invalid,
      dual,
      fire,
      pending,
      stale,
      construct,
      shadow,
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
  preview: { host: "127.0.0.1", port: 4336 },
});
const url = server.resolvedUrls.local[0];
try {
  await Promise.all([320, 360, 375, 390, 768, 1280].map(check));
} finally {
  await browser.close();
  await server.close();
}
async function check(width) {
  const page = await browser.newPage({
    viewport: { width, height: 960 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(13000);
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
  const counter = (name) => page.getByRole("spinbutton", { name, exact: true });
  const nav = page.getByRole("navigation", { name: "Character sections" });
  const panel = page.locator(".companions");
  const fit = async () =>
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "overflow " + width,
    );
  async function open(hero) {
    await page.goto(url + "character-sheet?hero=" + hero.id);
    await nav.waitFor();
    const eligible = hero !== heroes.other;
    assert.deepEqual(await nav.locator("button").allTextContents(), [
      "Combat",
      ...(eligible ? ["Companions"] : []),
      "Hero",
      "Gear",
      "Notes",
    ]);
    if (!eligible) return;
    await btn("Companions").press("Enter");
    await panel.waitFor();
    assert.doesNotMatch(await panel.innerText(), /glancing (blow|damage)/i);
    await fit();
  }
  const shot = async (name) => {
    if (process.argv[3] && [375, 1280].includes(width)) {
      await page.evaluate(() =>
        document.fonts.ready.then(() => window.scrollTo(0, 0)),
      );
      await page.screenshot({
        path: process.argv[3] + "/" + name + "-" + width + ".png",
        fullPage: true,
      });
    }
  };
  await page.goto(url + "character-sheet?hero=" + heroes.summoner.id);
  const printLink = page.getByRole("link", {
    name: "Print Character Sheet",
    exact: true,
  });
  await printLink.waitFor();
  const storageSnapshot = () =>
    page.evaluate(() =>
      JSON.stringify(
        Object.entries(localStorage).filter(([key]) =>
          key.startsWith("legends-rise:hero:"),
        ),
      ),
    );
  const before = await storageSnapshot();
  const opened = page.waitForEvent("popup");
  if (width === 1280) await printLink.press("Enter");
  else await printLink.tap();
  const paper = await opened;
  paper.setDefaultTimeout(10000);
  paper.on("pageerror", (e) => errors.push(e.message));
  const checkPaper = async (name, expected) => {
    await paper
      .locator(".paper")
      .filter({ hasText: expected })
      .first()
      .waitFor();
    assert.match(await paper.locator("main").innerText(), expected);
    assert(
      await paper.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name + width,
    );
    if (width === 1280 && process.argv[3]) {
      for (const format of ["Letter", "A4"]) {
        await paper.pdf({
          format,
          path: process.argv[3] + "/" + name + "-" + format + ".pdf",
          printBackground: true,
        });
      }
    }
  };
  async function compareReferences(name, expected) {
    await paper.locator('.reference[data-columns="2"]').waitFor();
    await paper.getByRole("button", { name: "One Column" }).press("Enter");
    await paper.locator('.reference[data-columns="1"]').waitFor();
    await checkPaper(name + "-single", expected);
    const text = await paper.locator(".reference").innerText();
    await paper.getByRole("button", { name: "Two Columns" }).press("Enter");
    await paper.locator('.reference[data-columns="2"]').waitFor();
    assert.equal(await paper.locator(".reference").innerText(), text);
    await checkPaper(name + "-double", expected);
  }
  await compareReferences("level9", /Major Summon/i);
  const profiles = paper.locator(".paper-companion");
  assert.equal(await profiles.count(), 2);
  assert.equal(await profiles.first().locator(".companion-track").count(), 0);
  assert.match(await profiles.first().innerText(), /7 HP each/);
  assert.equal(await profiles.last().locator(".companion-track").count(), 2);
  assert.equal(await profiles.last().locator(".use-box").count(), 1);
  assert.equal(await paper.locator(".print-power .monster:visible").count(), 0);
  assert.match(
    await paper.locator(".reference").innerText(),
    /You beckon a powerful creature/,
  );
  await paper.evaluate(() => {
    window.print = () => document.body.setAttribute("data-printed", "true");
  });
  await paper
    .getByRole("button", { name: "Print / Save as PDF" })
    .press("Space");
  assert.equal(
    await paper.locator("body").getAttribute("data-printed"),
    "true",
  );
  assert.equal(await storageSnapshot(), before);
  await paper.goto(url + "printable-character-sheets?hero=vesper-vale");
  await compareReferences("vesper", /Scimitar/);
  const coreText = await paper.locator(".paper.core").innerText();
  assert.match(coreText, /Skirmish/);
  assert.match(coreText, /arcane weapon and implement/);
  assert.match(coreText, /MAGIC TRADITIONS\s*Air/);
  assert.doesNotMatch(
    await paper.locator(".reference").innerText(),
    /Scimitar|Long Ranged Bow|Equipment & Relics|Hero Details/,
  );
  assert.deepEqual(
    await paper
      .locator(".paper-attacks tbody")
      .first()
      .locator("tr")
      .first()
      .locator("td")
      .allTextContents(),
    ["1 engaged creature", "physical", "6", "3", "1"],
  );
  assert.match(
    await paper.locator(".paper-attacks").innerText(),
    /1d20 \+ 2 vs Guard.*speed is halved/,
  );
  assert.match(await paper.locator(".combat-strip").innerText(), /SHAKEN\s*6/);
  await paper
    .getByRole("link", { name: "Blank Character Sheet", exact: true })
    .tap();
  await paper
    .locator('nav[aria-label="Printable pages"] a[aria-current="page"]')
    .waitFor();
  await checkPaper("blank", /Target \/ Range/i);
  await paper
    .getByRole("link", { name: "Ability Reference", exact: true })
    .press("Enter");
  await checkPaper("abilities", /Ability Reference/);
  await paper.getByRole("link", { name: "Companion", exact: true }).tap();
  await checkPaper("companion", /Companion Statistics/);
  assert.equal(await paper.locator(".combat-strip").count(), 1);
  await paper
    .getByRole("link", { name: "Basic Combat Reference", exact: true })
    .tap();
  await checkPaper("combat", /Disrupt/);
  assert.equal(await paper.locator(".print-power").count(), 10);
  const modifiers = (name) =>
    paper
      .locator(".print-power")
      .filter({ hasText: name })
      .locator(".paper-modifier")
      .allTextContents();
  assert.deepEqual(await modifiers("Rally"), ["+1 Misfortune"]);
  assert.deepEqual(await modifiers("Help"), ["+1 Fortune"]);
  assert.deepEqual(await modifiers("Overpower"), [
    "+1 Fortune",
    "+1 Misfortune",
  ]);
  assert.equal(await paper.locator(".paper img.icon").count(), 0);
  if (width === 1280) {
    await paper.goto(url + "combat-abilities#overpower");
    await paper.locator('#overpower img[alt="misfortune icon"]').waitFor();
    assert.equal(
      await paper.locator('#overpower img[alt="fortune icon"]').count(),
      1,
    );
    assert.equal(await paper.locator(".paper-modifier").count(), 0);
    for (const [hero, label] of [
      [heroes.mixed, "Primal Beast"],
      [heroes.binder, "Empowered Familiar"],
    ]) {
      await paper.goto(url + "printable-character-sheets?hero=" + hero.id);
      const profile = profiles.filter({ hasText: label });
      await profile.waitFor();
      assert.equal(await profile.locator(".companion-track").count(), 1);
      assert.equal(
        await paper
          .locator(".print-power[data-calculated] .monster:visible")
          .count(),
        0,
      );
    }
  }
  await paper.goto(url + "printable-character-sheets?hero=" + heroes.fire.id);
  const throes = paper
    .locator(".print-power")
    .filter({ hasText: "Elemental Throes" });
  await throes.waitFor();
  const printed = await throes.innerText();
  assert.match(printed, /dies,.*all engaged enemies/);
  assert.match(printed, /Minor Summons · 3 fire damage/);
  assert.match(printed, /Major Summons · 6 fire damage/);
  assert.doesNotMatch(printed, /physical|cold|Ability Upgrades/);
  if (width === 1280) {
    await checkPaper("fire", /Elemental Throes/);
    if (process.argv[3])
      await throes.screenshot({ path: process.argv[3] + "/throes.png" });
    for (const [hero, action] of [
      [heroes.construct, "Sentry's Slam"],
      [heroes.shadow, "Draining Touch"],
    ]) {
      await paper.goto(url + "printable-character-sheets?hero=" + hero.id);
      const power = paper.locator(".print-power").filter({ hasText: action });
      await power.waitFor();
      assert.equal(
        (await power.innerText()).split("temporary hit points").length,
        2,
      );
    }
  }
  await paper.close();
  await page.goto(url + "rules/combat#rules/glancing-blows");
  const rule = page.locator('[id="rules/glancing-blows"] + p');
  assert(
    (await rule.innerText()).includes(
      "Creatures controlled or summoned by heroes also benefit from glancing damage.",
    ),
  );
  await open(heroes.summoner);
  assert.equal(await panel.locator("section").count(), 2);
  assert.equal(
    await panel.locator("section").first().locator("input").count(),
    0,
  );
  assert.equal(await panel.locator(".quickRoll").count(), 7);
  assert.equal(await panel.locator(".shareAbility").count(), 0);
  const first = counter("Major Summon 1 HP"),
    second = counter("Major Summon 2 HP");
  assert.equal(await first.inputValue(), "30");
  await first.fill("0");
  const temp = counter("Major Summon 1 Temp HP");
  await temp.fill(String(Number.MAX_SAFE_INTEGER + 1));
  assert.equal(await temp.inputValue(), String(Number.MAX_SAFE_INTEGER));
  assert(await btn("Increase Major Summon 1 Temp HP").isDisabled());
  await btn("Decrease Major Summon 1 Temp HP").press("Space");
  assert.equal(await temp.inputValue(), String(Number.MAX_SAFE_INTEGER - 1));
  await btn("Increase Major Summon 1 Temp HP").press("Enter");
  assert.equal(await temp.inputValue(), String(Number.MAX_SAFE_INTEGER));
  await temp.fill("5");
  await second.fill("18");
  await counter("Major Summon 2 Temp HP").fill("3");
  await btn("Restore Major Summon 1 to Full HP").tap();
  assert.equal(await first.inputValue(), "30");
  assert.equal(await counter("Major Summon 1 Temp HP").inputValue(), "5");
  await btn("Decrease Major Summon 1 HP").press("Space");
  assert.equal(await first.inputValue(), "29");
  const safe = panel.getByRole("checkbox");
  await safe.check();
  await btn("Conjure Summons · Ready").tap();
  await shot("summoner");
  const card = panel
    .locator(".spell-accordion__button")
    .filter({ hasText: "Conjure Summons" });
  await card.press("Enter");
  assert.equal(await card.getAttribute("aria-expanded"), "true");
  await fit();
  await first.focus();
  const scroll = () => page.evaluate(() => window.scrollY);
  const y = await scroll();
  await first.fill("0");
  assert.equal(await scroll(), y);
  await btn("Combat").tap();
  await btn("Conjure Summons · Expended").waitFor();
  await btn("Reset Powers").tap();
  await btn("Companions").tap();
  await btn("Conjure Summons · Ready").waitFor();
  assert.equal(await card.getAttribute("aria-expanded"), "true");
  await card.press("Space");
  assert.equal(await card.getAttribute("aria-expanded"), "false");
  assert(await safe.isChecked());
  assert.equal(await first.inputValue(), "0");
  await page.reload();
  await btn("Companions").tap();
  assert.equal(await second.inputValue(), "18");
  assert(await safe.isChecked());
  const pending = page.waitForEvent("download");
  await btn("Export JSON").last().tap();
  const exported = JSON.parse(
    await readFile(await (await pending).path(), "utf8"),
  );
  assert.deepEqual(exported.state.companions, {
    major: { hp: 0, temporaryHP: 5 },
    secondMajor: { hp: 18, temporaryHP: 3 },
    doubleConjuringUsed: true,
  });
  if (width === 375 || width === 1280) {
    await page.goto(url + "hero-editor");
    await page
      .locator('main.hero-editor input[type="file"][accept*="json"]')
      .setInputFiles(await (await pending).path());
    const name = page.getByRole("textbox", { name: "Hero Name" });
    await page
      .getByText(heroes.summoner.name + " · Level 9", { exact: true })
      .first()
      .waitFor();
    assert.equal(await name.inputValue(), heroes.summoner.name);
    await name.fill("Imported Sera");
    await btn("Save Hero").first().tap();
    await page.getByRole("link", { name: "Open Sheet" }).first().tap();
    await btn("Companions").tap();
    assert.equal(await first.inputValue(), "0");
    assert.equal(await second.inputValue(), "18");
    assert(await safe.isChecked());
    assert(!page.url().includes(heroes.summoner.id));
  }
  await open(heroes.other);
  await open(heroes.invalid);
  assert.match(await panel.innerText(), /Recorded HP is unchanged/);
  assert.equal(await panel.locator("input").count(), 0);
  await open(heroes.mixed);
  assert.equal(await panel.locator("section").count(), 3);
  assert.equal(await counter("Major Summons HP").inputValue(), "30");
  assert.match(
    await panel.innerText(),
    /marked prey · \+3 damage. When you use mark prey, you can command your primal beast/,
  );
  assert.doesNotMatch(await panel.innerText(), /Dual Predators/);
  await shot("predators");
  await counter("Primal Beast HP").fill("9");
  await btn("Undying Companion · Ready").tap();
  await btn("Hero").tap();
  await btn("Undying Companion · Expended").waitFor();
  await open(heroes.binder);
  assert.equal(await panel.locator("section").count(), 1);
  await counter("Empowered Familiar HP").fill("13");
  await btn("Defensive Sacrifice · Ready").tap();
  assert.match(await panel.innerText(), /Fly 1/);
  assert.match(await panel.innerText(), /Against a Hex target · \+3 damage/);
  assert.doesNotMatch(await panel.innerText(), /aberration|undead|fly speed/i);
  await shot("binder");
  await btn("Combat").tap();
  await btn("Defensive Sacrifice · Expended").tap();
  await btn("Companions").tap();
  await btn("Defensive Sacrifice · Ready").waitFor();
  await open(heroes.summoner);
  assert.equal(await first.inputValue(), "0");
  assert.equal(await second.inputValue(), "18");
  // Simulate the extension boundary, never a live campaign.
  const mobile = width < 900;
  const roller = page.locator(".roller");
  const requests = () => page.evaluate(() => window.requests);
  const last = async () => (await requests()).at(-1);
  const show = async () => {
    if (mobile) await btn("Open dice roller").tap();
  };
  const close = async () => {
    if (mobile) await btn("Close dice roller").tap();
  };
  async function detect() {
    await page.evaluate(() => {
      window.requests = [];
      document.addEventListener("Beyond20_SendMessage", (e) =>
        window.requests.push(...e.detail),
      );
      document.dispatchEvent(new CustomEvent("Beyond20_Loaded"));
      Math.random = () => 0.5;
    });
  }
  async function quick(name, expected) {
    await btn("Roll attack for " + name).press("Enter");
    await roller.waitFor();
    assert.equal(await roller.locator("output").textContent(), expected);
    assert.equal(await roller.locator(".rollOrigin").textContent(), name);
    await fit();
    await close();
  }
  await detect();
  await show();
  await roller.getByText("Companion modifiers").waitFor();
  await btn("Increase Misfortune").tap();
  await roller.getByRole("button", { name: "Roll d20", exact: true }).tap();
  assert.equal(
    await roller.locator("output").textContent(),
    "8d20 (11) − d4 (3)",
  );
  await close();
  const minor = "Minor Summons - ",
    major = "Major Summons - ";
  const hit = "15d20 (11) + 7 − d4 (3)";
  await quick(minor + "Melee Strike", hit);
  assert.deepEqual(await requests(), []);
  await btn("Combat").tap();
  await show();
  await roller.getByText("Hero modifiers").waitFor();
  assert.equal(await counter("Misfortune").inputValue(), "0");
  await counter("Fortune").fill("2");
  await roller.getByLabel("Share Rolls with Roll20").check();
  await roller.locator("summary").tap();
  await roller.getByLabel("Include Character Name").uncheck();
  await roller.locator("summary").tap();
  await close();
  await quick("Hero Test", "22d20 (11) + 7 + d6 (4)");
  await quick(major + "Elemental Burst", hit);
  assert.match((await last()).message, /Defense=Guard.*Attack=3 fire damage/);
  assert.doesNotMatch((await last()).message, /Critical/);
  await quick("Minor Summons or Major Summons - Explosive Sacrifice", hit);
  assert.match(
    (await last()).message,
    /Defense=Spirit.*Minor Summons · 3 arcane damage\nMajor Summons · 6 arcane damage/,
  );
  await btn("Companions").tap();
  await show();
  assert.equal(await counter("Misfortune").inputValue(), "1");
  assert.equal(await counter("Fortune").inputValue(), "0");
  await close();
  await quick(minor + "Far Strike", hit);
  assert.equal((await last()).character.name, heroes.summoner.name);
  assert.match(
    (await last()).message,
    /3 fire damage per attacking minion.*Same zone and target.*Multiply base damage/,
  );
  assert.match((await last()).message, /{{name=Minor Summons - Far Strike}}/);
  assert(
    (await last()).message.includes(
      "{{Result=**15** (d20 [11] + 7 − d4 [3])}} {{Keywords=Magical, Ranged}} {{Target=1 creature within 3 zones}} {{Defense=Guard}}",
    ),
  );
  const snapshot = await requests();
  await btn("Share Ability for " + minor + "Far Strike").tap();
  assert.equal((await requests()).length, snapshot.length + 1);
  assert.match((await last()).message, /{{name=Minor Summons - Far Strike}}/);
  assert.match(
    (await last()).message,
    /Frequency=At-will.*Keywords=Magical, Ranged.*Target=1 creature within 3 zones.*Defense=Guard.*Group attack/,
  );
  assert.doesNotMatch((await last()).message, /Total=|Dice=|Result=|glancing/i);
  await quick(major + "Explosive Sacrifice", hit);
  assert.match(
    (await last()).message,
    /Defense=Spirit.*Attack=6 arcane damage.*immediately dies/,
  );
  await quick(minor + "Explosive Sacrifice", hit);
  assert.match((await last()).message, /Attack=3 arcane damage/);
  await quick(major + "Far Strike", hit);
  assert.match(
    (await last()).message,
    /Critical=3 ongoing fire damage.*Attack=7 fire damage/,
  );
  await show();
  await counter("Misfortune").fill("3");
  await close();
  await btn("Hero").tap();
  await show();
  assert.equal(await counter("Fortune").inputValue(), "2");
  await page.evaluate(() => {
    Math.random = () => 0.9;
  });
  await roller.locator(".reroll").tap();
  assert.equal(
    await roller.locator("output").textContent(),
    "23d20 (11, 19) → 19 + 7 − d4 (3)",
  );
  assert.match(
    (await last()).message,
    /Major Summons - Far Strike • Hero Point.*Critical=3 ongoing fire damage/,
  );
  assert(
    (await last()).message.includes(
      "{{Result=**23** (d20 [11, 19] → 19 + 7 − d4 [3])}}",
    ),
  );
  await page.evaluate(() => {
    Math.random = () => 0.5;
  });
  await close();
  await quick(major + "Elemental Burst", "13d20 (11) + 7 − d8 (5)");
  await btn("Companions").tap();
  const burst = panel
    .locator(".sheetPower")
    .filter({ hasText: "Elemental Burst" });
  await burst.locator(".spell-accordion__button").tap();
  if (width === 1280) {
    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: async (text) => {
            window.copiedBurst = text;
          },
        },
      });
    });
    const beforeCopy = await requests();
    await btn("Copy Ability for " + major + "Elemental Burst").click();
    assert.match(
      await page.evaluate(() => window.copiedBurst),
      /Major Summons - Elemental Burst.*Attack vs Guard: 3 fire damage/s,
    );
    assert.deepEqual(await requests(), beforeCopy);
  }
  await burst.getByRole("button", { name: "Share Ability", exact: true }).tap();
  assert.match(
    (await last()).message,
    /Elemental Burst.*Target=1d4\+1 enemies.*Attack=3 fire damage/,
  );
  await burst.getByRole("button", { name: "Roll d20", exact: true }).tap();
  assert.equal(
    await roller.locator("output").textContent(),
    "13d20 (11) + 7 − d8 (5)",
  );
  await close();
  await fit();
  if (width === 1280) {
    await page.setViewportSize({ width: 390, height: 960 });
    await btn("Open dice roller").tap();
    await roller.getByText("Companion modifiers").waitFor();
    assert.equal(await counter("Misfortune").inputValue(), "3");
    await page.setViewportSize({ width, height: 960 });
    await btn("Open dice roller").waitFor({ state: "detached" });
    await roller.waitFor();
    assert.equal(
      await roller.locator("output").textContent(),
      "13d20 (11) + 7 − d8 (5)",
    );
    assert.equal(await counter("Misfortune").inputValue(), "3");
  }
  await shot("attacks");
  await show();
  await roller.locator("summary").tap();
  await roller.getByLabel("Use Plain Text").check();
  await close();
  await quick(major + "Melee Strike", "13d20 (11) + 7 − d8 (5)");
  assert.match(
    (await last()).message,
    /^Legends Rise • Major Summons - Melee Strike • Result: 13 \(d20 \[11\] \+ 7 − d8 \[5\]\) • Keywords: Melee • Target: 1 engaged creature • Defense: Guard.*Critical: 3 ongoing fire damage/,
  );
  assert.doesNotMatch((await last()).message, /[\r\n{}]/);
  for (const [hero, name, recipient, type] of [
    [
      heroes.construct,
      "Sentry's Slam",
      "choose an ally within the same zone to gain",
      "physical",
    ],
    [heroes.shadow, "Draining Touch", "your major summons gains", "necrotic"],
  ]) {
    await open(hero);
    await detect();
    const expected =
      "On a success or higher, " +
      recipient +
      " 3 temporary hit points (scene ends).";
    const once = (text) => {
      assert.equal(text.split("temporary hit points").length, 2, text);
      assert(text.includes(expected), text);
      assert(text.includes("6 " + type + " damage"), text);
      assert.doesNotMatch(text, /temporary HP|temp HP for|equal to your tier/);
    };
    const hp = counter("Major Summons Temp HP");
    const initial = await hp.inputValue();
    await panel
      .locator(".spell-accordion__button")
      .filter({ hasText: name })
      .press("Enter");
    const action = panel.locator(".sheetPower").filter({ hasText: name });
    once(await action.innerText());
    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", {
        value: {
          async write([item]) {
            window.copied = await (await item.getType("text/plain")).text();
          },
        },
      });
    });
    await action.locator(".ability-copy button").click();
    await page.waitForFunction(() => window.copied);
    once(await page.evaluate(() => window.copied));
    await action
      .getByRole("button", { name: "Share Ability", exact: true })
      .tap();
    once((await last()).message);
    await quick(major + name, "17d20 (11) + 6");
    once((await last()).message);
    assert.match((await last()).message, /Result: 17/);
    await show();
    const settings = roller.locator("summary");
    await settings.tap();
    await roller.getByLabel("Use Plain Text").uncheck();
    await settings.tap();
    await close();
    await quick(major + name, "17d20 (11) + 6");
    once((await last()).message);
    assert.match((await last()).message, /Result=\*\*17/);
    assert.equal(await hp.inputValue(), initial);
    await show();
    await settings.tap();
    await roller.getByLabel("Use Plain Text").check();
    await settings.tap();
    await close();
  }
  await open(heroes.fire);
  await detect();
  const majorSection = panel.locator("section").last();
  const minorSection = panel.locator("section").first();
  assert.equal(await safe.count(), 1);
  assert.match(await minorSection.innerText(), /3 fire damage on death/);
  assert.match(await majorSection.innerText(), /6 fire damage on death/);
  assert.equal(await first.inputValue(), "36");
  assert.equal(await second.inputValue(), "36");
  assert.match(
    await majorSection.innerText(),
    /dangerous zone \(3 fire damage\).*free action/,
  );
  assert.match(await majorSection.innerText(), /one maneuver to command both/);
  assert.doesNotMatch(
    await minorSection.innerText(),
    /Destructive Aura|Double Conjuring/,
  );
  await card.press("Enter");
  const upgrades = majorSection.locator(".abilityUpgrades");
  const toggle = upgrades.getByRole("button", { name: "Ability Upgrades (4)" });
  assert.equal(await toggle.getAttribute("aria-expanded"), "false");
  await toggle.tap();
  await upgrades.locator("h5").first().waitFor();
  assert.deepEqual(await upgrades.locator("h5").allTextContents(), [
    "Damning Summons",
    "Destructive Aura",
    "Invigorating Summons",
    "Double Conjuring",
  ]);
  assert.equal(
    await majorSection
      .locator(".spell-accordion__button")
      .filter({
        hasText:
          /Damning Summons|Invigorating Summons|Destructive Aura|Double Conjuring/,
      })
      .count(),
    0,
  );
  await fit();
  await shot("conjure");
  if (process.argv[3] && width === 1280) {
    await majorSection
      .locator(".companionStats")
      .screenshot({ path: process.argv[3] + "/aura.png" });
    await upgrades.screenshot({ path: process.argv[3] + "/upgrades.png" });
  }
  await toggle.press("Space");
  assert.equal(await toggle.getAttribute("aria-expanded"), "false");
  for (const section of [minorSection, majorSection]) {
    for (const name of ["Loyal Defender", "Spell Conduit"]) {
      const ref = section.locator(".sheetPower").filter({ hasText: name });
      await ref.locator(".spell-accordion__button").tap();
      await ref
        .getByRole("button", { name: "Share Ability", exact: true })
        .click();
      const text = (await last()).message;
      if (name === "Loyal Defender") {
        assert.match(text, /reaction.*Misfortune.*attack roll.*engaged/);
        assert.doesNotMatch(text, /hit points increase/);
        assert.equal(await ref.locator('a[href$="#engaged"]').count(), 1);
      } else {
        assert.match(text, /minor and major summons’ place/);
        assert.equal(text.includes("Furthermore"), section === majorSection);
      }
    }
  }
  for (const hero of [heroes.pending, heroes.stale]) {
    await open(hero);
    assert.match(
      await majorSection.innerText(),
      /Choose a damage type in the Hero Editor/,
    );
    assert.doesNotMatch(
      await majorSection.innerText(),
      /dangerous zone|Retired/,
    );
    assert.doesNotMatch(await minorSection.innerText(), /Choose a damage type/);
  }
  await open(heroes.mixed);
  await detect();
  await show();
  assert.equal(
    await roller.getByLabel("Include Character Name").isChecked(),
    false,
  );
  await counter("Fortune").fill("1");
  await close();
  await quick("Primal Beast - Melee Strike", "20d20 (11) + 6 + d4 (3)");
  assert.match(
    (await last()).message,
    /^Legends Rise • Primal Beast - Melee Strike .*knocked prone.*Attack: 6 physical damage.*marked prey · \+3 damage/,
  );
  await quick(major + "Celestial Challenge", "20d20 (11) + 6 + d4 (3)");
  assert.match(
    (await last()).message,
    /Defense: Guard.*6 holy damage.*taunted/,
  );
  await open(heroes.binder);
  await detect();
  await quick("Empowered Familiar - Melee Strike", "17d20 (11) + 6");
  assert.match(
    (await last()).message,
    /Attack: 6 physical damage.*Against a Hex target · \+3 damage/,
  );
  await show();
  await roller.getByLabel("Share Rolls with Roll20").uncheck();
  await close();
  await quick("Empowered Familiar - Melee Strike", "17d20 (11) + 6");
  assert.equal((await requests()).length, 1);
  assert.equal(await panel.locator(".shareAbility").count(), 0);
  await open(heroes.dual);
  assert.equal(await panel.locator("section").count(), 2);
  assert.doesNotMatch(await panel.innerText(), /Master Conjurer|Primal Beast/);
  await first.fill("6");
  await second.fill("3");
  await safe.check();
  await btn("Conjure Summons · Ready").click();
  await btn("Combat").tap();
  await btn("Reset Powers").tap();
  await page.reload();
  await btn("Companions").tap();
  await btn("Conjure Summons · Ready").waitFor();
  assert(await safe.isChecked());
  assert.equal(await first.inputValue(), "6");
  assert.equal(await second.inputValue(), "3");
  await fit();

  // Editing temporary HP must not write the display cap back over recorded HP.
  const surplus = structuredClone(heroes.summoner);
  surplus.state.companions = { major: { hp: 31 } };
  await page.evaluate(
    (hero) =>
      localStorage.setItem(
        "legends-rise:hero:" + hero.id,
        JSON.stringify(hero),
      ),
    surplus,
  );
  await open(surplus);
  assert.equal(await first.inputValue(), "30");
  await temp.fill("2");
  const record = await page.evaluate(
    (id) => JSON.parse(localStorage.getItem("legends-rise:hero:" + id)),
    surplus.id,
  );
  assert.deepEqual(record.state.companions.major, { hp: 31, temporaryHP: 2 });
  assert.deepEqual(errors, []);
  await page.close();
  console.log(width, "companion sheet passed");
}
