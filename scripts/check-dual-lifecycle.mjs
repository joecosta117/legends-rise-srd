import assert from "node:assert/strict";

export async function checkDualLifecycle(server) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name);
  const { newDraft, parseDraft, fromCharacter, sheetConfig } =
    await load("drafts.ts");
  const classes = await load("classes.ts");
  const { changeClass, applyClass, changePaths, changeMythicalTalents } =
    classes;
  const { loadClassInput } = await load("dualClass.tsx");
  const { loadStyles } = await load("abilities.tsx");
  const { resolveHero } = await load("resolve.ts");
  const { selections, catalog, selectPath, eligiblePath } =
    await load("archetypes.ts");
  const { classSummary, sectionProgress, outstanding } =
    await server.ssrLoadModule("/src/pages/HeroEditor/progress.ts");
  const { preview, newBenefits } = await server.ssrLoadModule(
    "/src/pages/CharacterSheet/advancement.ts",
  );
  const { checkAncestry } = await load("references.ts");
  const { experienceAllowance, experienceGrants } =
    await load("experiences.ts");
  const { changeAncestry } = await load("ancestry.ts");
  const { ancestries } = await server.ssrLoadModule(
    "/src/content/ancestries/index.ts",
  );
  const { themeOptions, themeOffer } = await load("themeTalents.ts");
  const { remainingSlots, talentOffer } = await load("talents.ts");
  const { learnTraining } = await load("training.ts");
  const { learnMagic } = await load("magic.ts");
  const { learnUpgrade } = await load("upgrades.ts");
  const { changeItem, alignmentLimit } = await load("inventory.ts");
  const { default: tiers } = await server.ssrLoadModule("virtual:spell-tiers");
  const { dualPackages } = await server.ssrLoadModule(
    "/src/content/dualClass.ts",
  );
  const styles = await loadStyles();
  const spells = Object.keys(tiers);
  const traditions = [...new Set(spells.map((id) => id.split(".")[1]))];
  const paths = [...(await catalog("heroic")), ...(await catalog("legendary"))];
  const path = (name) => selectPath(paths.find((p) => p.title === name));
  const round = (d) => parseDraft(JSON.stringify(d));
  const member = (name) => "class." + name;
  const third = (name) =>
    dualPackages.find((p) => p.id === member(name)).thirdLevelFeatureId;
  const pair = (a, b, extra = {}, picks = {}) => ({
    id: member(a),
    picks,
    dual: {
      classId: member(b),
      defenseClassId: member(a),
      equipmentClassId: member(b),
      ...extra,
    },
  });
  const reverse = (c) => ({
    ...c,
    id: c.dual.classId,
    dual: { ...c.dual, classId: c.id },
  });
  const start = async (c, n = 10, d = newDraft()) =>
    round((await changeClass(d, c, n)).updated);
  const ownerOf = (d) => loadClassInput(d.classChoice, d.level, d);
  const choose = async (d, ...roots) =>
    round((await changePaths(d, roots)).updated);
  const myth = async (d, ...picks) =>
    round((await changeMythicalTalents(d, picks)).updated);
  const pick = (n, slug, fields = {}) => ({
    slot: "mythical:" + n,
    contentId: "mythical." + slug,
    ...fields,
  });
  const details = async (d) => (await resolveHero(d)).defense.classDetails;
  async function purchase(d, learn, slotId, exception = false) {
    const owner = await ownerOf(d),
      r = await resolveHero(d);
    const change = applyClass(
      d,
      d.classChoice,
      owner,
      r.d,
      d.level,
      owner,
      { learn, slotId, exception },
      selections(d.sources),
      r.active,
    );
    assert.deepEqual(change.lost, []);
    return round(change.updated);
  }
  async function statusOf(d) {
    const owner = await ownerOf(d);
    const summary = classSummary(d, { owner, classes }, d.classChoice);
    const ancestry = d.ancestry && (await checkAncestry(d.ancestry));
    const grants = await experienceGrants([
      ...d.sheet.abilities,
      ...(ancestry?.details?.abilities ?? []),
    ]);
    const count =
      experienceAllowance(d.level, grants) - d.sheet.experiences.length;
    return {
      ...sectionProgress(d, summary, ancestry?.pending, Math.max(0, count)),
      owner,
      slots: summary.slots,
    };
  }
  const has = (d, id) => d.sheet.abilities.some((a) => a.contentId === id);
  for (const row of dualPackages) {
    const key = row.id.split(".")[1];
    const c = pair(key, key === "warrior" ? "rogue" : "warrior");
    const low = await start(c, 2);
    assert.equal((await details(low)).thirdLevel, undefined);
    const at = round((await preview(low)).updated);
    const progress = await statusOf(at);
    assert.equal(
      progress.pending.class.filter((n) => n === "Third-level feature").length,
      1,
    );
    assert.equal(
      progress.details.thirdLevel.options.length,
      row.requires ? 1 : 2,
    );
    assert.deepEqual(
      classes
        .opportunities(progress.details, at)
        .filter((s) => s.kind === "Third-level feature")
        .map((s) => s.count),
      [1],
    );
    assert(!has(at, row.thirdLevelFeatureId));
    const selected = {
      ...c,
      dual: { ...c.dual, thirdLevelFeatureId: row.thirdLevelFeatureId },
    };
    if (row.requires) {
      await assert.rejects(changeClass(at, selected));
      assert.deepEqual((await resolveHero(at)).hero.resources.extras, []);
      at.sources.push({
        kind: "Custom",
        id: "independent",
        name: "Official grant",
      });
      at.sheet.abilities.push({
        id: "gift",
        sourceId: "independent",
        contentId: row.requires,
      });
    }
    const active = await start(selected, 3, at);
    assert(has(active, row.thirdLevelFeatureId));
    if (row.requires) {
      const hero = (await resolveHero(active)).hero;
      assert.deepEqual(hero.resources.extras, [
        { id: "grant:class.furyspawn.fury", label: "Fury" },
      ]);
      assert.deepEqual(active.sheet.resources.extras, []);
      const back = await start({ id: "class.furyspawn", picks: {} }, 3, active);
      assert.equal((await resolveHero(back)).hero.resources.extras.length, 1);
    }
    assert.equal(
      (await statusOf(active)).pending.class.includes("Third-level feature"),
      false,
    );
    const later = await start(selected, 10, active);
    assert(has(later, row.thirdLevelFeatureId));
    const reduced = await preview(later, 2);
    assert.match(reduced.lost.join(), /Third-level feature/);
    assert(!has(round(reduced.updated), row.thirdLevelFeatureId));
  }
  const limited = await start(
    pair("summoner", "ranger", {
      summonerSubclassId: "subclass.summoner.fiends",
    }),
    5,
  );
  const master = "class.summoner.master-conjurer";
  const companion = async (draft) =>
    (await resolveHero(round(draft))).companions.minor.group;
  assert.equal((await companion(limited)).masterConjurer, false);
  limited.sources.push({ kind: "Custom", id: "gift", name: "Independent" });
  limited.sheet.abilities.push({
    id: "gm-master",
    contentId: master,
    sourceId: "gift",
  });
  assert.equal((await companion(limited)).masterConjurer, true);
  limited.sheet.abilities.pop();
  assert.equal((await companion(limited)).masterConjurer, false);
  for (const a of dualPackages)
    for (const b of dualPackages) {
      if (a === b) continue;
      const c = pair(a.id.slice(6), b.id.slice(6));
      assert.deepEqual(
        paths
          .filter((p) => !eligiblePath(p, c))
          .map((p) => p.secondClass)
          .sort(),
        [a.id, b.id].sort(),
      );
    }
  const cleric = await purchase(
    await start(
      pair("cleric", "warrior", { thirdLevelFeatureId: third("cleric") }),
    ),
    "class.cleric.invigorating-prayer",
  );
  const changed = await changeClass(
    cleric,
    pair("cleric", "warrior", { thirdLevelFeatureId: third("warrior") }),
  );
  assert.match(changed.lost.join(), /Invigorating Prayer/);
  assert(!has(changed.updated, "class.cleric.opening-prayer"));
  for (const { id } of dualPackages) {
    const single = { id, picks: {} };
    assert.deepEqual(
      paths.filter((p) => !eligiblePath(p, single)).map((p) => p.secondClass),
      [id],
    );
  }
  const ordinaryWarrior = await start({ id: member("warrior"), picks: {} });
  await assert.rejects(
    choose(ordinaryWarrior, path("Warrior Multiclass")),
    /Unavailable multiclass/,
  );
  const withRogue = await choose(ordinaryWarrior, path("Rogue Multiclass"));
  const conflict = await changeClass(withRogue, {
    id: member("rogue"),
    picks: {},
  });
  assert.match(conflict.lost.join(), /Rogue Multiclass/);
  // Simulate a version 1 save from before same-class multiclassing was restricted.
  const savedConflict = round({
    ...withRogue,
    classChoice: { id: member("rogue"), picks: {} },
  });
  const snapshot = JSON.stringify(savedConflict);
  assert(
    (await statusOf(savedConflict)).pending.heroic.includes(
      "Replace Rogue Multiclass",
    ),
  );
  assert.equal(JSON.stringify(savedConflict), snapshot);
  const replacement = await changePaths(savedConflict, [
    path("Paladin Multiclass"),
  ]);
  assert.match(replacement.lost.join(), /Rogue Multiclass/);
  assert.equal(selections(round(replacement.updated).sources).length, 1);
  const incomplete = round({ ...newDraft(), dualSetup: ["class.warrior", ""] });
  assert.deepEqual(
    sectionProgress(incomplete, undefined, [], 0).pending.class,
    ["Class B"],
  );
  const emptyPackages = await start(
    pair("warrior", "rogue", { defenseClassId: "", equipmentClassId: "" }),
    1,
  );
  assert.deepEqual((await statusOf(emptyPackages)).pending.class, [
    "Defense package",
    "Starting equipment",
  ]);
  const wr = pair("warrior", "rogue");
  for (const c of [wr, reverse(wr)]) {
    const base = await start(c);
    assert.deepEqual(
      paths
        .filter((p) => !eligiblePath(p, c))
        .map((p) => p.secondClass)
        .sort(),
      ["class.rogue", "class.warrior"],
    );
    for (const title of ["Warrior Multiclass", "Rogue Multiclass"])
      await assert.rejects(choose(base, path(title)), /Unavailable multiclass/);
    const valid = await choose(base, path("Paladin Multiclass"));
    assert(has(valid, "class.paladin.blessed-aura"));
    assert.equal(valid.sheet.resources.maxHP, base.sheet.resources.maxHP + 14);
    await assert.rejects(purchase(valid, "class.paladin.burning-smite"));
    const swap = await changeClass(valid, pair("warrior", "paladin"));
    assert.match(swap.lost.join(), /Paladin Multiclass/);
    assert(!has(round(swap.updated), "class.paladin.blessed-aura"));
    assert.equal(selections(swap.updated.sources).length, 0);
  }
  const bardPath = path("Bard Multiclass");
  const musician = await choose(await start(wr), bardPath);
  const option = (await details(musician)).active[0].classOptions[0];
  bardPath.archetype.picks[option.key] = option.values[0];
  const practiced = await choose(musician, bardPath);
  const retired = await changeClass(practiced, pair("bard", "rogue"));
  assert(retired.lost.some((s) => s.includes("Bard Multiclass ·")));
  assert(!has(retired.updated, option.values[0]));
  assert(has(retired.updated, "class.bard.performance-of-courage"));
  // Spend real opportunities through the same APIs used during advancement.
  async function complete(d, thirdClass) {
    for (let step = 0; step < 40; step++) {
      const s = await statusOf(d);
      const { pending, magic, training, owner, slots } = s;
      const { upgrades, performanceSlots, performances } = s.details;
      const abilities = d.sheet.abilities;
      if (pending.experiences.length) {
        const experiences = [
          ...d.sheet.experiences,
          ...pending.experiences.map(
            (_, i) => "Scout " + (i + d.sheet.experiences.length + 1),
          ),
        ];
        d = round({ ...d, sheet: { ...d.sheet, experiences } });
      } else if (s.details.thirdLevel && !s.details.thirdLevel.selected) {
        d = await start(
          {
            ...d.classChoice,
            dual: {
              ...d.classChoice.dual,
              thirdLevelFeatureId: third(thirdClass),
            },
          },
          d.level,
          d,
        );
      } else if (pending.heroic?.length || pending.legendary?.length) {
        d = await choose(
          d,
          ...selections(d.sources),
          path(pending.heroic?.length ? "Commander Multiclass" : "Demigod"),
        );
      } else if (s.available) {
        d = await myth(
          d,
          ...(d.mythicalTalents ?? []),
          pick(d.level, d.level === 11 ? "proficiency" : "hero"),
        );
      } else if (upgrades.remaining.length) {
        d = round(
          learnUpgrade(d, upgrades, upgrades.catalog.find(upgrades.offer)),
        );
      } else if (performanceSlots.some((p) => !p.selected)) {
        const { key } = performanceSlots.find((p) => !p.selected);
        const picks = {
          ...d.classChoice.picks,
          [key]: [performances.find((p) => !has(d, p.id)).id],
        };
        d = await start({ ...d.classChoice, picks }, d.level, d);
      } else if (training.outstanding.length) {
        const slot = training.outstanding[0];
        const style = styles.find(
          (t) =>
            slot.eligible?.includes(t.id) ||
            (!slot.eligible &&
              !training.styles.some((st) => st.contentId === t.id)),
        );
        d = round(
          learnTraining(
            d,
            training,
            style,
            slot.kind === "Technique" ? style.techniques[0].id : undefined,
          ),
        );
      } else if (s.requiredMagic.length) {
        const slot = s.requiredMagic[0];
        const id = [...traditions, ...spells].find(
          (k) => magic.offer(k) === slot,
        );
        assert(id, slot.label);
        d = round(learnMagic(d, magic, id));
      } else if (remainingSlots(slots, abilities).length) {
        const slot = remainingSlots(slots, abilities)[0];
        if (slot.kind === "Theme") {
          const option = themeOptions.find(
            ({ talent: t }) =>
              !t.distinctChoice &&
              !t.otherThemeBelowTier &&
              themeOffer(t, [slot], abilities, d.sources).slot,
          );
          d = await purchase(d, option.talent.id, slot.id);
        } else {
          const talent = owner.talents.find(
            (t) =>
              !t.adaptations &&
              !t.additionalChoices &&
              !t.chooseAuraDamageType &&
              !t.chooseDeityDamageType &&
              !t.chooseKnownPerformance &&
              !t.repeatable &&
              !t.training &&
              talentOffer(t, s.details.sub?.id, [slot], abilities).slot,
          );
          assert(talent, d.name + " " + slot.label);
          d = await purchase(d, talent.id, slot.id);
        }
      } else {
        const left = outstanding(s);
        assert.deepEqual(
          Object.values(left).flat().filter(Boolean),
          [],
          d.name + " " + d.level,
        );
        assert.deepEqual(s.prerequisites, []);
        assert.deepEqual((await resolveHero(d)).missing, []);
        return d;
      }
    }
    assert.fail("Unfinished " + d.name);
  }
  const fixtures = new Map();
  for (const [a, b, thirdClass, casters] of [
    ["paladin", "rogue", "rogue", 0],
    ["warrior", "swordmage", "swordmage", 0],
    ["arcanist", "warrior", "arcanist", 1],
    ["arcanist", "druid", "druid", 2],
    ["cleric", "occultist", "cleric", 2],
    ["bard", "magesmith", "bard", 0],
    ["summoner", "warrior", "summoner", 0],
    ["summoner", "occultist", "summoner", 1],
    ["furyspawn", "seeker", "seeker", 0],
  ]) {
    const name = a + "/" + b;
    const picks = {},
      config = {};
    const blade = {
      id: "blade",
      name: "Dawn",
      weaponType: "item.weapons.standard-melee",
      weaponGroup: "item.groups.blades",
    };
    let d = changeAncestry({ ...newDraft(), name }, ancestries, {
      primary: "ancestry.dwarf",
    }).updated;
    if (b === "swordmage") {
      d = changeItem(d, blade.id, "weapons", blade);
      picks["class.swordmage.arcane-weapon"] = [blade.id];
    }
    if (a === "cleric") {
      picks["class.cleric.divine-origin"] = ["Chronopia"];
      picks.faith = ["arcane", "time", "water"];
    }
    if (a === "summoner") {
      config.summonerSubclassId = "subclass.summoner.elementals";
      picks["subclass.summoner.elementals.elemental-alignment"] = ["earth"];
    }
    d = await complete(
      await start(pair(a, b, config, picks), 1, d),
      thirdClass,
    );
    for (let level = 2; level <= 12; level++) {
      const before = await statusOf(d);
      const change = await preview(d);
      assert.deepEqual(change.lost, [], name + " " + level);
      assert.equal(
        new Set(change.stats.map((s) => s.split(" · ")[0])).size,
        change.stats.length,
      );
      d = round(change.updated);
      const after = await statusOf(d);
      const benefits = newBenefits(before, after);
      const count = (id) =>
        benefits.choices.find((c) => c.id === id)?.labels.length ?? 0;
      assert.equal(
        count("talents"),
        Number([2, 4, 6, 9].includes(level)),
        name,
      );
      assert.equal(count("themes"), count("talents"), name);
      assert.equal(
        count("class"),
        Number(level === 3 || (b === "magesmith" && [5, 8].includes(level))),
        name,
      );
      assert.equal(
        count("magic"),
        Number([[], [3, 6, 9], [2, 4, 6, 8]][casters].includes(level)),
        name,
      );
      assert.equal(count("heroic"), Number(level === 5));
      assert.equal(count("legendary"), Number(level === 8));
      assert.equal(count("mythical"), Number(level > 10));
      assert.equal(after.available, Number(level > 10));
      assert.equal(benefits.automatic.length, [7, 10].includes(level) ? 2 : 0);
      d = await complete(d, thirdClass);
      const hero = (await resolveHero(d)).hero;
      assert.equal(
        hero.progression.proficiencyBonus,
        (level < 5 ? 2 : level < 8 ? 4 : 7) + Number(level >= 11),
      );
      assert.equal(
        hero.resources.mana,
        [undefined, [1, 3, 5], [2, 5, 8]][casters]?.[hero.progression.tier - 1],
      );
    }
    fixtures.set(name, d);
    const swapped = await changeClass(d, reverse(d.classChoice));
    assert.deepEqual(swapped.lost, []);
    assert.equal(swapped.updated.sheet, d.sheet);
    assert.deepEqual(swapped.updated.sources, d.sources);
    assert.deepEqual(swapped.updated.state, d.state);
    assert.deepEqual(
      round(fromCharacter({ config: sheetConfig(d), state: d.state }))
        .classChoice,
      d.classChoice,
    );
    const reduced = await preview(d, 1);
    assert(reduced.lost.length);
    const low = round(reduced.updated);
    assert.equal(low.mythicalTalents.length, 0);
    assert.equal(selections(low.sources).length, 0);
    assert(!low.classChoice.dual.thirdLevelFeatureId);
    assert(
      !low.sheet.abilities.some((a) => a.talentSlot?.startsWith("mythical:")),
    );
  }
  console.log(
    "Dual advancement: nine configured heroes, levels 1–12 and reduction, all third-level candidates",
  );
  const artisans = fixtures.get("bard/magesmith");
  const upgradeIds = (d) =>
    d.sheet.abilities.filter((a) => a.upgradeSlot).map((a) => a.id);
  const newPartner = await changeClass(
    artisans,
    pair(
      "rogue",
      "magesmith",
      { thirdLevelFeatureId: third("bard") },
      artisans.classChoice.picks,
    ),
  );
  const smith = round(newPartner.updated);
  assert.deepEqual(upgradeIds(smith), upgradeIds(artisans));
  assert.equal(upgradeIds(smith).length, 4);
  assert.equal(smith.classChoice.dual.thirdLevelFeatureId, undefined);
  assert.match(newPartner.lost.join(), /Expanded Performances/);
  assert.deepEqual(selections(smith.sources), selections(artisans.sources));
  assert.deepEqual(smith.mythicalTalents, artisans.mythicalTalents);
  const oldMage = fixtures.get("arcanist/warrior");
  const mage = await changeClass(
    oldMage,
    {
      ...oldMage.classChoice,
      dual: {
        ...oldMage.classChoice.dual,
        thirdLevelFeatureId: third("warrior"),
      },
    },
    13,
  );
  assert(has(mage.updated, third("warrior")));
  assert(!has(mage.updated, third("arcanist")));
  for (const a of oldMage.sheet.abilities.filter(
    (a) => a.trainingSlot || a.magicSlot,
  ))
    assert(mage.updated.sheet.abilities.some((b) => b.id === a.id));
  const human = changeAncestry(newDraft(), ancestries, {
    primary: "ancestry.human",
  }).updated;
  const ambitious = await start(pair("rogue", "warrior"), 1, human);
  const humanSlot = "ancestry.human.ambitious";
  const humanChoice = await purchase(
    ambitious,
    "class.warrior.tough",
    humanSlot,
  );
  await assert.rejects(
    purchase(humanChoice, "theme.martial.mercenary", humanSlot),
  );
  await assert.rejects(
    purchase(humanChoice, "class.rogue.feint-attack", humanSlot),
  );
  const exception = await purchase(
    humanChoice,
    "class.rogue.feint-attack",
    undefined,
    true,
  );
  assert.equal((await statusOf(exception)).shared.length, 0);
  assert(
    (await statusOf(exception)).slots.some(
      (s) => s.id === "class.rogue.expertise",
    ),
  );
  // All eleven mythical benefits on one character, with independent class,
  // theme and archetype spending from repeat purchases of Mythical Hero.
  const dual = pair("arcanist", "warrior", {
    thirdLevelFeatureId: third("warrior"),
  });
  const caster = await start(dual, 23);
  const geared = changeItem(caster, "blade", "weapons", {
    id: "blade",
    name: "Blade",
    weaponType: "item.weapons.standard-melee",
  });
  const all = [
    pick(11, "proficiency"),
    pick(12, "mana"),
    pick(13, "luck"),
    pick(14, "fortitude"),
    pick(15, "sight"),
    pick(16, "resistance", { damageTypes: ["Fire", "Cold"] }),
    pick(17, "speed"),
    pick(18, "flight"),
    pick(19, "magic", { spellId: "spell.fire.fireball" }),
    pick(20, "relic-user"),
    pick(21, "hero"),
    pick(22, "hero"),
    pick(23, "hero"),
  ];
  let legend = await myth(geared, ...all);
  await assert.rejects(
    purchase(legend, "class.warrior.greater-interrupt", "mythical:21"),
  );
  legend = await purchase(legend, "class.warrior.tough", "mythical:21");
  await assert.rejects(
    purchase(legend, "class.arcanist.master-arcanist", "mythical:21"),
  );
  legend = await purchase(
    legend,
    "class.arcanist.master-arcanist",
    "mythical:22",
  );
  legend = await purchase(legend, "theme.martial.mercenary", "mythical:23");
  const hero = (await resolveHero(legend)).hero,
    initial = (await resolveHero(geared)).hero;
  assert.equal(hero.resources.mana, 6);
  assert.equal(hero.resources.maxHP, initial.resources.maxHP + 19);
  assert.equal(hero.resources.recoveries, initial.resources.recoveries + 2);
  assert.equal(
    hero.resources.startingHeroPoints,
    initial.resources.startingHeroPoints + 2,
  );
  assert.equal(hero.progression.proficiencyBonus, 7);
  assert.equal(hero.statistics.guard, initial.statistics.guard + 1);
  assert.equal(hero.statistics.spirit, initial.statistics.spirit + 1);
  assert.deepEqual(hero.statistics.movement, [
    { type: "Land", speed: 2 },
    { type: "Fly", speed: 2 },
  ]);
  assert.equal(hero.statistics.vision, "Night Vision");
  assert.deepEqual(hero.statistics.resistances, ["Fire", "Cold"]);
  assert.equal(
    hero.abilities.filter((a) => a.contentId === "spell.fire.fireball").length,
    1,
  );
  assert.equal(alignmentLimit(legend, await details(legend)), 4);
  const { loadAttacks } = await load("equipment.ts");
  assert.equal((await loadAttacks(hero))[0].attackBonus, 7);
  const huge = await preview(legend, Number.MAX_SAFE_INTEGER);
  assert.equal(huge.updated.sheet, legend.sheet);
  assert.equal(
    (await statusOf(huge.updated)).available,
    Number.MAX_SAFE_INTEGER - 23,
  );
  const stripped = await preview(legend, 10);
  assert(!has(round(stripped.updated), "class.warrior.tough"));
  assert.match(stripped.lost.join(), /Master Arcanist/);
  const minor = await start(pair("bard", "magesmith"), 12);
  await assert.rejects(myth(minor, pick(11, "mana")));
  const hybrid = await choose(minor, path("Pyromancer"), path("Archmage"));
  assert.equal(hybrid.sheet.resources.mana, 6);
  assert.equal(
    (await resolveHero(await myth(hybrid, pick(11, "mana")))).hero.resources
      .mana,
    7,
  );
  const additional = (await statusOf(hybrid)).magic.slots.filter((s) =>
    s.id.includes(":mana:"),
  );
  assert.deepEqual(
    additional.map((s) => s.tier),
    [1, 3],
  );
  const twoCasters = await changeClass(hybrid, pair("arcanist", "druid"));
  assert.equal(twoCasters.updated.sheet.resources.mana, 9);
  assert(
    !(await statusOf(twoCasters.updated)).magic.slots.some((s) =>
      s.id.includes(":mana:"),
    ),
  );
  const archerRoot = path("Archer");
  const archerBase = await start(wr);
  const archery = styles.find((s) => s.id === "style.archery");
  const familiar = round(
    learnTraining(archerBase, (await statusOf(archerBase)).training, archery),
  );
  const overlap = await choose(familiar, archerRoot);
  assert.equal(
    overlap.sources.filter((s) => s.contentId === archery.id).length,
    1,
  );
  assert.deepEqual(
    (await choose(overlap)).sources.filter((s) => s.contentId === archery.id),
    familiar.sources.filter((s) => s.contentId === archery.id),
  );
  const staff = changeItem(minor, "staff", "items", {
    id: "staff",
    contentId: "item.relicimplements.staff-of-the-mage",
    active: true,
  });
  assert.equal(
    (await resolveHero(await myth(staff, pick(11, "mana")))).hero.resources
      .mana,
    2,
  );
  const relic = await purchase(
    minor,
    "class.magesmith.legendary-relic-user",
    "Class:9",
  );
  const boosted = await myth(
    relic,
    pick(11, "proficiency"),
    pick(12, "relic-user"),
  );
  assert.equal(alignmentLimit(boosted, await details(boosted)), 8);
  const drained = await changeClass(legend, minor.classChoice);
  assert.match(drained.lost.join(), /Mythical Mana/);
  assert(
    !round(drained.updated).mythicalTalents.some(
      (t) => t.contentId === "mythical.mana",
    ),
  );
  const permission = pick(11, "hero");
  const { magicPlan } = await load("magic.ts");
  const { trainingPlan } = await load("training.ts");
  const blank = await myth(await start(wr, 11), permission);
  const pyro = await choose(blank, path("Pyromancer"));
  const mp = magicPlan(pyro, await details(pyro), permission.slot);
  const air = round(learnMagic(pyro, mp, "air"));
  assert(air.sources.some((s) => s.magicSlot === permission.slot));
  await assert.rejects(purchase(air, "class.warrior.tough", permission.slot));
  const expired = await preview(air, 10);
  assert.match(expired.lost.join(), /Air/);
  assert(
    !round(expired.updated).sources.some(
      (s) => s.magicSlot === permission.slot,
    ),
  );
  const archer = await choose(blank, path("Archer"));
  const tp = trainingPlan(archer, await details(archer), permission.slot);
  const style = styles.find(
    (s) => !tp.styles.some((t) => t.contentId === s.id),
  );
  const trained = round(learnTraining(archer, tp, style));
  assert(trained.sources.some((s) => s.trainingSlot === permission.slot));
  await assert.rejects(
    purchase(trained, "theme.martial.mercenary", permission.slot),
  );
  const gone = await changePaths(trained, []);
  assert(
    !round(gone.updated).sources.some(
      (s) => s.trainingSlot === permission.slot,
    ),
  );
  assert.equal((await statusOf(gone.updated)).shared.length, 1);

  // Equivalent ownership changes and supported class replacements keep edited state.
  const config = {
    summonerSubclassId: "subclass.summoner.elementals",
    thirdLevelFeatureId: third("summoner"),
  };
  const element = "subclass.summoner.elementals.elemental-alignment";
  let playing = await start(
    pair("summoner", "occultist", config, { [element]: ["earth"] }),
    12,
  );
  playing = await purchase(
    playing,
    "class.summoner.double-conjuring",
    "Class:9",
  );
  playing = await purchase(
    playing,
    "class.summoner.ranged-combatant",
    undefined,
    true,
  );
  playing = await myth(playing, pick(11, "proficiency"));
  playing = changeItem(playing, "ring", "items", {
    id: "ring",
    contentId: "item.relicother.ring-of-heroism",
    active: true,
  });
  playing = changeItem(playing, "blade", "weapons", {
    id: "blade",
    name: "Grandfather's blade",
    weaponType: "item.weapons.standard-melee",
  });
  playing = structuredClone(playing);
  playing.sources.push({ id: "gift", kind: "Custom", name: "Bonus" });
  playing.sheet.abilities.push({
    id: "custom",
    sourceId: "gift",
    custom: { name: "Test power", body: "Keep me." },
  });
  playing.sheet.resources.extras.push({ id: "bonus", label: "Bonus", max: 3 });
  playing.sheet.experiences = ["Sailor", "Farmer"];
  playing.abilityOrder = { Passive: ["custom"] };
  playing.notes.class = "History";
  playing.adjustments = { guard: 2 };
  Object.assign(playing.state, {
    hp: 3,
    temporaryHP: 4,
    recoveries: 2,
    mana: 1,
    heroPoints: 0,
    expended: ["custom", "grant:class.summoner.conjure-summons"],
    extras: { bonus: 1 },
    aligned: [0],
    companions: {
      major: { hp: 2, temporaryHP: 1 },
      secondMajor: { hp: 4, temporaryHP: 2 },
      doubleConjuringUsed: true,
    },
  });
  playing = round(playing);
  const beforePreview = structuredClone(playing);
  const rangedId = (hero) =>
    hero.sheet.abilities.find(
      (a) => a.contentId === "class.summoner.ranged-combatant",
    )?.id;
  const learnedId = rangedId(playing);
  assert.ok(learnedId);
  const resolved = await resolveHero(playing);
  assert.equal(resolved.companions.major.melee.attackBonus, 8);
  assert.equal(resolved.companions.major.maxHP, 38);
  assert(!resolved.companions.empowered);
  for (const delta of [
    { equipmentClassId: "class.summoner" },
    { defenseClassId: "class.occultist" },
  ]) {
    const change = await changeClass(playing, {
      ...playing.classChoice,
      dual: { ...playing.classChoice.dual, ...delta },
    });
    assert.deepEqual(change.lost, []);
    assert.equal(change.updated.sheet.abilities, playing.sheet.abilities);
    assert.deepEqual(round(change.updated).state, playing.state);
  }
  assert.deepEqual(playing, beforePreview);
  const fire = await changeClass(
    playing,
    { ...playing.classChoice, picks: { [element]: ["fire"] } },
    13,
  );
  assert.equal(
    (await resolveHero(fire.updated)).companions.major.element,
    "fire",
  );
  const switched = await changeClass(
    round(fire.updated),
    pair(
      "summoner",
      "arcanist",
      {
        ...config,
        thirdLevelFeatureId: third("arcanist"),
        summonerSubclassId: "subclass.summoner.fiends",
      },
      fire.updated.classChoice.picks,
    ),
  );
  assert.match(switched.lost.join(), /Elemental Alignment/);
  const saved = round(switched.updated);
  assert(!saved.classChoice.picks[element]);
  assert.equal(
    (await resolveHero(saved)).companions.major.enhancement,
    undefined,
  );
  assert(has(saved, "class.summoner.ranged-combatant"));
  assert.deepEqual(saved.state, playing.state);
  for (const k of ["notes", "adjustments", "abilityOrder"])
    assert.deepEqual(saved[k], playing[k]);
  for (const k of ["experiences", "equipment"])
    assert.deepEqual(saved.sheet[k], playing.sheet[k]);
  assert.deepEqual(
    saved.sheet.resources.extras,
    playing.sheet.resources.extras,
  );
  assert(saved.sheet.abilities.some((a) => a.id === "custom"));
  const single = await changeClass(saved, {
    id: "class.summoner",
    subclassId: "subclass.summoner.fiends",
    picks: {},
  });
  assert.deepEqual(
    round(single.updated).state.companions,
    playing.state.companions,
  );
  const back = await changeClass(single.updated, saved.classChoice);
  assert.deepEqual(
    round(back.updated).state.companions,
    playing.state.companions,
  );
  for (const hero of [saved, single.updated, back.updated])
    assert.equal(rangedId(hero), learnedId);
  assert(!has(back.updated, "class.summoner.master-conjurer"));
  console.log(
    "Dual lifecycle: mythical benefits, shared purchases, archetypes, saved ownership and gameplay state",
  );
}
