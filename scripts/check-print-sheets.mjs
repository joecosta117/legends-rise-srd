// Run against a production build. Optional second argument is a PDF output directory.
import assert from "node:assert/strict";
import { createServer, preview } from "vite";
import { checkPrintLinks } from "./check-print-links.mjs";

async function fixtures(server) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name);
  const { newDraft, parseDraft } = await load("drafts.ts");
  const classes = await load("classes.ts");
  const { loadClass, loadStyles, loadAncestry } = await load("abilities.tsx");
  const { changeAncestry } = await load("ancestry.ts");
  const { checkAncestry } = await load("references.ts");
  const { catalog, selectPath } = await load("archetypes.ts");
  const { experienceAllowance, experienceGrants } =
    await load("experiences.ts");
  const { classSummary, sectionProgress } = await server.ssrLoadModule(
    "/src/pages/HeroEditor/progress.ts",
  );
  const { learnMagic } = await load("magic.ts");
  const { learnTraining } = await load("training.ts");
  const { changeItem } = await load("inventory.ts");
  const { resolveHero } = await load("resolve.ts");
  const dwarf = await loadAncestry("ancestry.dwarf");
  const styles = await loadStyles();
  const { default: tiers } = await server.ssrLoadModule("virtual:spell-tiers");
  const spells = Object.keys(tiers).sort((a, b) => tiers[b] - tiers[a]);
  const traditions = [...new Set(spells.map((id) => id.split(".")[1]))];
  const paths = [...(await catalog("heroic")), ...(await catalog("legendary"))];
  async function hero(name, kind, sub, archetypes, talents, theme, choices) {
    const id = "class." + kind;
    const owner = await loadClass(id);
    const picks =
      kind === "summoner"
        ? { "subclass.summoner.elementals.elemental-alignment": ["fire"] }
        : {};
    const choice = { id, subclassId: "subclass." + kind + "." + sub, picks };
    const ancestry = changeAncestry({ ...newDraft(), name }, [dwarf], {
      primary: dwarf.id,
    }).updated;
    const origin = await checkAncestry(ancestry.ancestry);
    let d = (
      await classes.changeClass(
        ancestry,
        choice,
        10,
        archetypes.map((title) =>
          selectPath(paths.find((p) => p.title === title)),
        ),
      )
    ).updated;
    for (const learn of [
      ...talents.split(" ").map((slug) => id + "." + slug),
      ...choices.split(" ").map((slug) => "theme." + theme + "." + slug),
    ]) {
      try {
        d = classes.applyClass(
          d,
          d.classChoice,
          owner,
          origin.details,
          10,
          owner,
          { learn },
        ).updated;
      } catch (error) {
        throw new Error(learn, { cause: error });
      }
    }
    const count = experienceAllowance(
      10,
      await experienceGrants(d.sheet.abilities),
    );
    d.sheet.experiences = [
      "Royal Scout",
      "Mountain Guide",
      "Siege Engineer",
      "Court Historian",
      "Envoy",
      "Miner",
    ].slice(0, count);
    const progress = () =>
      sectionProgress(
        d,
        classSummary(d, { classes, owner }, d.classChoice),
        origin.pending,
        count - d.sheet.experiences.length,
      );
    for (let n = 0; n < 50; n++) {
      const { training, magic, requiredMagic } = progress();
      const candidates = styles.flatMap((style) =>
        [undefined, ...style.techniques.map((t) => t.id)].map((tech) => ({
          style,
          tech,
        })),
      );
      const next = candidates.find(
        ({ style, tech }) =>
          training.outstanding.includes(training.offer(style.id, !!tech)) &&
          (tech
            ? training.styles.some((s) => s.contentId === style.id) &&
              !training.techniques.some((t) => t.contentId === tech)
            : !training.styles.some((s) => s.contentId === style.id)),
      );
      if (next) {
        d = learnTraining(d, training, next.style, next.tech);
        continue;
      }
      const spell = [...spells, ...traditions].find((key) =>
        requiredMagic.includes(magic.offer(key)),
      );
      if (!spell) break;
      d = learnMagic(d, magic, spell);
    }
    if (kind === "arcanist")
      d = learnMagic(d, progress().magic, "ritual.dimensional-travel", "study");
    const p = progress();
    assert.deepEqual(
      [...Object.values(p.pending).flat(), ...p.shared, ...p.prerequisites],
      [],
      name,
    );
    const gear = d.sheet.equipment;
    const martial = kind === "warrior";
    gear.armor = [
      {
        id: "worn",
        contentId: martial
          ? "item.armor.heavy-armor"
          : "item.armor.mystic-robes",
      },
    ];
    gear.equippedIds = ["worn"];
    if (martial) {
      gear.weapons = [
        {
          id: "bow",
          name: "Hawk's Reach",
          weaponType: "item.weapons.long-ranged",
          weaponGroup: "item.groups.bows",
        },
        {
          id: "blade",
          name: "the last promise",
          description: "Forged at Dawnwatch.",
          weaponType: "item.weapons.standard-melee",
          weaponGroup: "item.groups.blades",
        },
      ];
      gear.equippedIds.push("bow");
      d.sheet.attacks = [
        {
          id: "blade-strike",
          weaponId: "blade",
          properties: "Silvered edge",
          card: {},
        },
      ];
      d.adjustments = { maxHP: 2, notes: "Veteran of the northern campaign." };
      d.overrides.spirit = 19;
    }
    gear.items = [
      {
        id: "relic",
        active: true,
        contentId: martial
          ? "item.relicother.belt-of-vitality"
          : kind === "arcanist"
            ? "item.relicimplements.rod-of-piercing"
            : "item.relicimplements.staff-of-summoning",
      },
      { id: "potion", contentId: "item.consumables.potion-of-healing" },
      {
        id: "kit",
        name: "Survey kit",
        description: "Compass, waxed maps and charcoal.",
      },
    ];
    d.state.gold = 47;
    d = parseDraft(JSON.stringify(d));
    const resolved = await resolveHero(d);
    assert.deepEqual(resolved.missing, []);
    return d;
  }
  const martial = await hero(
    "Mira Stone",
    "warrior",
    "slayer",
    ["Archer", "Avatar of War"],
    "tough greater-interrupt unerring-accuracy mega-critical",
    "martial",
    "mercenary protector mighty-deed legendary-athlete",
  );
  const caster = await hero(
    "Lyra Emberglass",
    "arcanist",
    "wizard",
    ["Pyromancer", "Archangel"],
    "far-spell safe-spell effortless-spell master-arcanist",
    "arcane",
    "arcane-message sense-magic scry legendary-scholar",
  );
  const summoner = await hero(
    "Sera Ashfall",
    "summoner",
    "elementals",
    ["Pyromancer", "Archangel"],
    "ranged-combatant explosive-sacrifice loyal-defender elemental-link double-conjuring",
    "nature",
    "apothecary consult-spirits speak-with-nature legendary-naturalist",
  );
  // Start from complete level 10 builds. Exercise the same previews as Level Up
  // with spent counters and stable purchases, then print the completed heroes.
  const { preview } = await server.ssrLoadModule(
    "/src/pages/CharacterSheet/advancement.ts",
  );
  async function mythic(base, last) {
    const round = (d) => parseDraft(JSON.stringify(d));
    const start = structuredClone(base);
    start.id += "-mythic";
    Object.assign(start.state, {
      hp: 4,
      temporaryHP: 2,
      heroPoints: 0,
      campaignNotes: "Beyond the mountains.",
    });
    if (base === summoner)
      start.state.companions = {
        major: { hp: 3, temporaryHP: 2 },
        secondMajor: { hp: 0 },
        doubleConjuringUsed: true,
      };
    const original = await resolveHero(start);
    let d = start;
    for (const level of [11, 12, 13, 14, 15]) {
      const change = await preview(d);
      assert.deepEqual(change.stats, []);
      assert.deepEqual(change.lost, []);
      d = round(change.updated);
      assert.deepEqual(d, { ...start, level });
    }
    const picks = ["proficiency", "fortitude", "relic-user", "magic", last].map(
      (slug, i) => ({
        slot: "mythical:" + (11 + i),
        contentId: "mythical." + slug,
      }),
    );
    picks[3].spellId =
      base === caster
        ? base.sheet.abilities.find(
            (a) => a.magicSlot && tiers[a.contentId] > 0,
          ).contentId
        : "spell.fire.meteor-fall";
    d = round((await classes.changeMythicalTalents(d, picks)).updated);
    if (base === martial) {
      const owner = await loadClass(d.classChoice.id);
      d = round(
        classes.applyClass(
          d,
          d.classChoice,
          owner,
          original.d,
          15,
          owner,
          { learn: "class.warrior.swift-interrupt", slotId: "mythical:15" },
          undefined,
          original.active,
        ).updated,
      );
    }
    const resolved = await resolveHero(d);
    assert.deepEqual(resolved.missing, []);
    assert.equal(
      resolved.progression.proficiencyBonus,
      original.progression.proficiencyBonus + 1,
    );
    assert.equal(resolved.progression.tier, 3);
    assert.deepEqual(d.state.companions, start.state.companions);
    assert.equal(d.state.hp, 4);
    assert.equal(d.state.heroPoints, 0);
    const boots = changeItem(d, "boots", "items", {
      id: "boots",
      contentId: "item.relicother.boots-of-speed",
      active: true,
    });
    const equipped = await resolveHero(round(boots));
    assert.equal(
      equipped.hero.statistics.movement.find((m) => m.type === "Land").speed,
      resolved.hero.statistics.movement.find((m) => m.type === "Land").speed +
        1,
    );
    assert.deepEqual(round(changeItem(boots, "boots", "items")), d);
    if (base === martial) {
      const swapped = round(
        (await classes.changeClass(d, caster.classChoice)).updated,
      );
      assert.deepEqual(swapped.mythicalTalents, d.mythicalTalents);
      assert.deepEqual(swapped.sheet.equipment, d.sheet.equipment);
      assert.deepEqual(swapped.adjustments, d.adjustments);
      const { resources, abilities } = (await resolveHero(swapped)).hero;
      assert.deepEqual(swapped.state, {
        ...d.state,
        recoveries: resources.recoveries,
        mana: resources.mana,
      });
      assert(
        !swapped.sheet.abilities.some((a) => a.talentSlot === "mythical:15"),
      );
      assert(abilities.some((a) => a.contentId === picks[3].spellId));
    }
    const reduced = round((await preview(d, 10)).updated);
    assert.deepEqual(reduced.state, start.state);
    assert.deepEqual(reduced.sheet.equipment, start.sheet.equipment);
    assert.deepEqual(
      reduced.sheet.abilities.map((a) => a.id).sort(),
      start.sheet.abilities.map((a) => a.id).sort(),
    );
    return d;
  }
  const stress = structuredClone(martial);
  stress.id = "long-hero";
  stress.name =
    "Ilya of the Winter Court, Keeper of the Mountains and Ambassador to the Western Isles";
  stress.customFeatures = [
    {
      id: "custom:long",
      custom: {
        name: "A Chronicle of " + "Winter".repeat(25),
        body: "Over the hills and far away. ".repeat(480) + "Final passage.",
      },
    },
    {
      id: "custom:spell",
      custom: {
        name: "Beacon",
        type: "Action",
        body: {
          descriptor: "A flare.",
          frequency: "Encounter",
          effect: "Signal the scouts.",
        },
      },
    },
  ];
  stress.sheet.equipment.items.push(
    ...Array.from({ length: 42 }, (_, i) => ({
      id: "gear" + i,
      name: "Travel Pack " + i,
      description: "Inventory description " + i,
    })),
    {
      id: "custom-relic",
      active: true,
      name: "Evergreen",
      customRelic: {
        tier: 2,
        category: "Other",
        properties: "Never wilts.",
        grants: [
          {
            id: "custom:grant",
            custom: {
              name: "Leaf Dance",
              type: "Maneuver",
              body: "Summon autumn leaves.",
            },
          },
        ],
      },
    },
  );
  stress.state.campaignNotes = "Last journal entry.";
  stress.state.miscellaneousGear = "Extra gear. ".repeat(70) + "Final item.";
  stress.sheet.attacks[0].card.success = "Custom Strike outcome";
  return {
    martial,
    caster,
    summoner,
    stress: parseDraft(JSON.stringify(stress)),
    "martial-mythic": await mythic(martial, "hero"),
    "caster-mythic": await mythic(caster, "mana"),
    "summoner-mythic": await mythic(summoner, "speed"),
  };
}

const server = await createServer({
  server: { middlewareMode: true, ws: false, watch: null },
  ssr: {
    noExternal: ["react-router-dom", "react-router"],
    resolve: { conditions: ["module", "import"] },
  },
  optimizeDeps: { noDiscovery: true },
});
let heroes;
try {
  heroes = await fixtures(server);
} finally {
  await server.close();
}
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const browser = await chromium.launch({ channel: "chrome" });
const site = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4347 },
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const url = site.resolvedUrls.local[0] + "printable-character-sheets";
  await page.goto(url);
  await page.evaluate((heroes) => {
    for (const hero of Object.values(heroes))
      localStorage.setItem(
        "legends-rise:hero:" + hero.id,
        JSON.stringify(hero),
      );
  }, heroes);
  const snapshot = () =>
    page.evaluate(() =>
      JSON.stringify(
        Object.entries(localStorage)
          .filter(([key]) => key.startsWith("legends-rise:hero:"))
          .sort(),
      ),
    );
  const before = await snapshot();
  const reference = page.locator(".reference");
  page.setDefaultTimeout(12000);
  for (const [fixture, d] of Object.entries(heroes)) {
    const name = fixture.split("-")[0];
    if (d.mythicalTalents) {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(site.resolvedUrls.local[0] + "hero-editor?hero=" + d.id);
      await page
        .locator(".hero-editor nav")
        .getByRole("button", { name: /Review/ })
        .click();
      await page.locator(".review-complete").waitFor();
      await page.getByRole("link", { name: "Open Sheet" }).first().click();
      await page.getByRole("button", { name: "Hero", exact: true }).click();
      await page
        .getByRole("heading", { name: "Mythical Talents", exact: true })
        .waitFor();
    }
    await page.goto(url + "?hero=" + d.id);
    await page.locator('.reference[data-columns="2"]').waitFor();
    await checkPrintLinks(page);
    const text = await page.locator(".print-sheets").innerText();
    for (const expected of [
      d.name,
      ...d.sheet.experiences,
      ...d.sources
        .filter((s) =>
          [
            "Ancestry",
            "Class",
            "Subclass",
            "Heroic Archetype",
            "Legendary Archetype",
            "Theme",
            "Magic Tradition",
            "Fighting Style",
          ].includes(s.kind),
        )
        .map((s) => s.name),
      "Potion of Healing",
      "Compass, waxed maps and charcoal.",
    ])
      assert(text.includes(expected), name + " missing " + expected);
    const ids = await reference
      .locator("[data-power]")
      .evaluateAll((nodes) => nodes.map((node) => node.dataset.power));
    assert.equal(ids.length, new Set(ids).size);
    const missing = d.sheet.abilities
      .filter((a) => !ids.includes(a.id))
      .map((a) => a.contentId);
    // Only reviewed acquisition summaries and the generic enhancement parent
    // may be absent. Their choices and actual abilities are printed instead.
    const omitted =
      name === "summoner"
        ? [
            "class.summoner.summoner-magic",
            "class.summoner.summons-adaptation",
            "class.summoner.summons-enhancement",
          ]
        : name === "caster"
          ? ["class.arcanist.arcanist-magic"]
          : ["class.warrior.fighting-style", "archetype.archer.archer-tactics"];
    if (name === "caster" || name === "summoner")
      omitted.push("archetype.pyromancer.flame-magic");
    assert.deepEqual(missing.sort(), omitted.sort());
    const core = await page.locator(".paper.core").innerText();
    assert.match(core, /GOLD\s*47/);
    if (d.mythicalTalents) {
      assert.match(core, /LEVEL\s*15/);
      assert.match(core, /RELIC ALIGNMENT\s*[12] \/ 4/);
      assert.match(text, /Mythical Magic Level 14 .*Once per scene/);
      assert.equal(
        await reference
          .locator('[data-power="mythical:14:power"] .use-box')
          .count(),
        1,
      );
      if (name === "martial")
        assert.match(
          text,
          /Swift Interrupt Class Talent · Mythical Hero · Level 15/,
        );
    } else assert.match(core, /RELIC ALIGNMENT\s*[12] \/ 3/);
    for (const source of d.sources.filter(
      (s) => s.kind === "Magic Tradition" || s.kind === "Fighting Style",
    ))
      assert(core.includes(source.name), source.name);
    assert.equal(
      await reference
        .locator("h2")
        .filter({ hasText: /Fighting Styles|Magic Traditions/ })
        .count(),
      0,
    );
    assert.match(await reference.innerText(), /When you drink this/);
    if (name === "summoner") {
      assert.match(text, /Elemental Burst.*Summons Enhancement/);
      const elemental = reference
        .locator(".monster:visible")
        .filter({ hasText: "Fire Elemental" });
      assert.match(await elemental.innerText(), /10 per spell tier/);
      assert.match(await elemental.innerText(), /triple ST fire/);
    }
    assert.equal((await reference.locator(".use-box").count()) > 0, true);
    console.log(fixture, ids.length, "printed powers");
    assert.equal(
      await reference.locator("[data-calculated] .monster:visible").count(),
      0,
    );
    if (name === "caster") {
      assert.match(text, /Dimensional Travel/);
      assert.match(text, /per spell tier/i);
      assert.match(text, /Pierce Resistances/);
    }
    if (name === "martial") {
      assert.match(text, /Spirit fixed at 19/);
      assert.match(text, /Silvered edge/);
      assert.match(core, /the last promise/);
      assert.match(core, /Forged at Dawnwatch/);
      assert.match(core, /Tier 1 · Aligned/);
      assert.match(core, /Guard \+2 · Trained/);
      assert.match(await reference.innerText(), /While wearing this belt/);
      assert.doesNotMatch(
        await reference.innerText(),
        /Hawk's Reach|the last promise|Heavy armor|Survey kit/,
      );
    }
    if (name === "summoner")
      assert.equal(await reference.locator(".companion-track").count(), 2);
    if (name === "stress") {
      assert.match(await reference.innerText(), /Custom Strike outcome/);
      for (const line of [
        "Custom Strike outcome",
        "Never wilts.",
        "Leaf Dance",
        "Final passage.",
        "Last journal entry.",
        "Final item.",
        "Inventory description 41",
        "Signal the scouts.",
      ])
        assert(text.includes(line), line);
      for (const width of [320, 360, 375, 390, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          "overflow " + width,
        );
      }
    }
    assert.equal(
      await page
        .locator(
          '.paper img[alt$="fortune icon"], .paper img[alt="modifier icon"]',
        )
        .count(),
      0,
    );
    if (name === "martial") {
      assert((await reference.locator(".paper-modifier").count()) > 0);
    }
    const contents = await reference.textContent();
    for (const [columns, label] of [
      [2, "double"],
      [1, "single"],
    ]) {
      if (columns === 1) {
        await page.getByRole("button", { name: "One Column" }).click();
        await page.reload();
        await page.locator('.reference[data-columns="1"]').waitFor();
      }
      assert.equal(await reference.textContent(), contents);
      if (process.argv[3])
        for (const format of ["Letter", "A4"]) {
          await page.pdf({
            format,
            path:
              process.argv[3] +
              "/" +
              fixture +
              "-" +
              label +
              "-" +
              format +
              ".pdf",
            printBackground: true,
          });
        }
    }
    await page.getByRole("button", { name: "Two Columns" }).click();
    assert.equal(await snapshot(), before);
  }
  assert.deepEqual(errors, []);
  console.log("Print checks passed");
} finally {
  await site.close();
  await browser.close();
}
