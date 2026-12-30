import assert from "node:assert/strict";
import { checkStarterBuilds } from "./check-starter-builds.mjs";

export async function checkHeroReview(server, ancestries) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name);
  const classes = await load("classes.ts");
  const { changeClass, changePaths, currentClass, applyClass } = classes;
  const { loadClass, loadStyles } = await load("abilities.tsx");
  const { newDraft, parseDraft, fromCharacter, ordinaryExperiences } =
    await load("drafts.ts");
  const { checkAncestry } = await load("references.ts");
  const { experienceAllowance, experienceGrants } =
    await load("experiences.ts");
  const { changeAncestry } = await load("ancestry.ts");
  const { resolveHero } = await load("resolve.ts");
  const { catalog, selectPath, selections } = await load("archetypes.ts");
  const { learnTraining, reconcileTraining } = await load("training.ts");
  const { learnMagic, reconcileMagic } = await load("magic.ts");
  const { sectionProgress, classSummary, guidedSection } =
    await server.ssrLoadModule("/src/pages/HeroEditor/progress.ts");
  const { preview, newBenefits } = await server.ssrLoadModule(
    "/src/pages/CharacterSheet/advancement.ts",
  );
  const round = (d) => parseDraft(JSON.stringify(d));
  const advance = async (d, level) =>
    round((await changeClass(d, d.classChoice, level)).updated);
  const start = async (id, sub, primary = "dwarf", picks = {}) => {
    const hero = changeAncestry(
      {
        ...newDraft(),
        name: "Mira Stone",
        experiences: ["Royal Scout", "Mountain Guide"],
      },
      ancestries,
      { primary: "ancestry." + primary },
    ).updated;
    return round(
      (
        await changeClass(hero, {
          id: "class." + id,
          subclassId: "subclass." + id + "." + sub,
          picks,
        })
      ).updated,
    );
  };
  async function progress(d) {
    const choice = currentClass(d);
    const ancestry = d.ancestry && (await checkAncestry(d.ancestry));
    const owner = choice && (await loadClass(choice.id));
    const grants = d.sheet ? await experienceGrants(d.sheet.abilities) : [];
    return sectionProgress(
      d,
      owner && classSummary(d, { classes, owner }, choice),
      ancestry?.pending,
      Math.max(
        0,
        experienceAllowance(d.level, grants) -
          ordinaryExperiences(d).filter((s) => s.trim()).length,
      ),
    );
  }
  const path = async (section, title, gm = false) =>
    selectPath(
      (await catalog(section)).find((o) => o.title === title),
      gm,
    );
  const add = async (d, ...paths) =>
    round((await changePaths(d, [...selections(d.sources), ...paths])).updated);
  const style = (await loadStyles()).find((s) => s.id === "style.archery");
  const train = async (d, index, mode) =>
    round(
      learnTraining(
        d,
        (await progress(d)).training,
        style,
        style.techniques[index]?.id,
        mode,
      ),
    );
  const learn = async (d, id, mode) =>
    round(learnMagic(d, (await progress(d)).magic, id, mode));
  const complete = async (d) => {
    const { pending, shared } = await progress(d);
    assert.deepEqual([...Object.values(pending).flat(), ...shared], []);
  };
  await checkStarterBuilds(server, ancestries, progress);
  const blank = await progress(newDraft());
  assert.deepEqual(Object.keys(blank.pending), [
    "identity",
    "ancestry",
    "class",
    "experiences",
  ]);
  const smith = await start("magesmith", "machinist");
  for (const [level, expected] of [
    [1, 4],
    [5, 5],
    [8, 6],
  ]) {
    const advanced = await advance(smith, level);
    const { details, pending } = await progress(advanced);
    assert.equal(pending.class.length, expected);
    assert.deepEqual(
      classes
        .opportunities(details, advanced)
        .filter((o) => o.kind === "Upgrade")
        .map((o) => o.count),
      [expected],
    );
  }
  const warriorHP = (await loadClass("class.warrior")).stats.hp;
  const fighter = await start("warrior", "slayer");
  // Simulate an older export with a retired class feature.
  const rowan = round(fighter);
  rowan.adjustments = { maxHP: 5 };
  const retired = {
    id: "grant:class.warrior.retired",
    sourceId: "grant:class.warrior",
    contentId: "class.warrior.retired",
  };
  rowan.sheet.abilities.push(retired);
  const unspent = await changeClass(round(rowan), rowan.classChoice, 2);
  assert.deepEqual(unspent.lost, []);
  assert.ok(
    round(unspent.updated).sheet.abilities.some((a) => a.id === retired.id),
  );
  rowan.state.expended = [retired.id];
  rowan.state.hp = 7;
  const advancement = await changeClass(round(rowan), rowan.classChoice, 2);
  assert.deepEqual(advancement.lost, []);
  assert.deepEqual(advancement.affected, []);
  const advanced = parseDraft(JSON.stringify(advancement.updated, null, 2));
  const changedClass = round(
    (await changeClass(advanced, smith.classChoice)).updated,
  );
  for (const hero of [advanced, changedClass, await advance(advanced, 1)]) {
    assert.deepEqual(
      hero.sheet.abilities.filter((a) => a.id === retired.id),
      [retired],
    );
    assert.deepEqual(hero.state.expended, [retired.id]);
    assert.equal(hero.state.hp, 7);
    assert.deepEqual(hero.adjustments, rowan.adjustments);
    assert.ok(hero.sources.some((s) => s.id === retired.sourceId));
  }
  for (const hero of [rowan, advanced]) {
    const result = await resolveHero(hero);
    assert.deepEqual(result.missing, [retired.contentId]);
    assert.equal(result.hero.resources.maxHP, warriorHP + 2 + 5); // Dwarf and manual bonuses
    assert.deepEqual(
      result.hero.resources,
      result.project(hero.adjustments).resources,
    );
  }
  const equipped = round(rowan);
  equipped.sheet.equipment.items.push({
    id: "belt",
    contentId: "item.relicother.belt-of-vitality",
    active: true,
  });
  assert.equal(
    (await resolveHero(equipped)).hero.resources.maxHP,
    warriorHP + 2 + 5 + 2,
  );
  const martial = await train(await train(fighter), 0);
  await complete(martial);
  const first = await progress(martial);
  for (const id of ["talents", "magic", "heroic", "legendary"])
    assert.equal(guidedSection(id, first), false, id);
  assert.equal(guidedSection("styles", first), true);
  const original = JSON.stringify(martial);
  const second = await preview(martial);
  assert.equal(JSON.stringify(martial), original);
  assert.deepEqual(round(second.updated), await advance(martial, 2));
  const next = await progress(second.updated);
  assert.equal(guidedSection("talents", next), true);
  assert.deepEqual(
    newBenefits(first, next).choices.map((c) => c.id),
    ["talents", "themes"],
  );
  const third = await preview(second.updated);
  assert.ok(newBenefits(next, await progress(third.updated)).automatic.length);
  const fourth = await advance(martial, 4);
  const tier = await preview(fourth);
  assert.ok(tier.stats.includes("Tier · 1 → 2"));
  assert.ok(tier.stats.some((s) => s.startsWith("Max HP")));
  assert.ok(
    newBenefits(
      await progress(fourth),
      await progress(tier.updated),
    ).choices.some((c) => c.id === "heroic"),
  );
  assert.equal(
    (await resolveHero(martial)).hero.resources.maxHP,
    martial.sheet.resources.maxHP + 2,
  );
  const five = await advance(martial, 5);
  const fiveP = await progress(five);
  assert.equal(fiveP.pending.experiences.length, 1);
  assert.equal(fiveP.pending.talents.length, 2);
  assert.equal(fiveP.pending.themes.length, 2);
  assert.equal(fiveP.pending.heroic.length, 1);
  assert.equal(fiveP.pending.legendary, undefined);
  const archer = await add(five, await path("heroic", "Archer"));
  const legacyArcher = round(archer);
  const sourceId = selections(legacyArcher.sources)[0].id;
  const contentId = "archetype.archer.retired";
  const archived = {
    sourceId,
    contentId,
    id: "path:" + sourceId + ":" + contentId,
  };
  legacyArcher.sheet.abilities.push(archived);
  legacyArcher.state.expended = [archived.id];
  for (const level of [8, 4]) {
    const change = await changeClass(
      legacyArcher,
      legacyArcher.classChoice,
      level,
    );
    assert.doesNotMatch(change.lost.join(), /retired/i);
    const updated = round(change.updated);
    assert.deepEqual(
      updated.sheet.abilities.filter((a) => a.id === archived.id),
      [archived],
    );
    assert.deepEqual(updated.state.expended, [archived.id]);
  }
  const plan = (await progress(archer)).training;
  const technique = plan.techniques[0];
  archer.state.expended = [technique.id];
  const swapped = reconcileTraining(
    archer,
    (await progress(archer)).details,
    plan.styles[0].id,
  );
  const retained = (await progress(round(swapped.updated))).training;
  assert.equal(retained.techniques[0].id, technique.id);
  assert.equal(retained.techniques[0].sourceId, retained.styles[0].id);
  assert.deepEqual(swapped.updated.state.expended, [technique.id]);
  assert.deepEqual(
    retained.outstanding.map((s) => s.sourceId),
    ["class.warrior.fighting-style"],
  );
  const eight = await advance(archer, 8);
  assert.equal((await progress(eight)).pending.legendary.length, 1);
  const ten = await add(
    await advance(eight, 10),
    await path("legendary", "Archangel"),
  );
  const resolved = await resolveHero(ten);
  assert.equal(resolved.hero.progression.tier, 3);
  assert.equal(resolved.hero.statistics.guard, resolved.defense.scores.guard);
  assert.equal((await progress(ten)).active.length, 2);
  const independent = round(ten);
  independent.sheet.abilities.push({
    id: "gift",
    sourceId: selections(ten.sources)[0].id,
    custom: { name: "Gift", body: "Keep this." },
  });
  const detached = await changeClass(independent, independent.classChoice, 1);
  assert.ok(detached.affected.includes("Gift"));
  assert.ok(
    round(detached.updated).sheet.abilities.some((a) => a.id === "gift"),
  );
  const reduction = await changeClass(ten, ten.classChoice, 1);
  assert.match(reduction.lost.join(), /Archangel/);
  assert.match(reduction.lost.join(), /Archer/);
  await complete(round(reduction.updated));
  assert.deepEqual(
    (await resolveHero(round(reduction.updated))).hero.resources,
    (await resolveHero(martial)).hero.resources,
  );
  const bard = await start("bard", "muse-of-lore", "human");
  const bardPlan = await progress(bard);
  assert.equal(bardPlan.shared.length, 1);
  assert.equal(guidedSection("talents", bardPlan), true);
  assert.deepEqual(bardPlan.pending.ancestry, ["Size"]);
  assert.equal(bardPlan.pending.class.length, 1);
  assert.equal(bard.sources.filter((s) => s.kind === "Theme").length, 2);
  const learned = round(
    applyClass(
      bard,
      bard.classChoice,
      await loadClass("class.bard"),
      undefined,
      1,
      await loadClass("class.bard"),
      { learn: "theme.cunning.chameleon" },
    ).updated,
  );
  assert.equal((await progress(learned)).shared.length, 0);
  const changed = changeAncestry(learned, ancestries, {
    primary: "ancestry.dwarf",
  });
  const replacement = await changeClass(changed.updated, learned.classChoice);
  assert.match(replacement.lost.join(), /Chameleon/);
  const element = "subclass.summoner.elementals.elemental-alignment";
  async function checkMagicCounts(hero, count, waiting, optional = 0) {
    const p = await progress(hero);
    assert.equal(p.pending.magic?.length ?? 0, count);
    assert.equal(p.magic.remaining, count + optional);
    assert.equal(p.requiredMagic.length + p.magic.faithRemaining, count);
    assert.equal(p.optionalMagic.length, optional);
    assert.deepEqual(new Set(p.prerequisites), new Set(waiting));
    assert.equal(
      new Set([
        ...p.requiredMagic,
        ...p.optionalMagic,
        ...p.magic.waiting.keys(),
      ]).size,
      p.magic.outstanding.length,
    );
  }
  const unaligned = await start("summoner", "elementals");
  await checkMagicCounts(unaligned, 0, ["Class and Subclass"]);
  await checkMagicCounts(await advance(unaligned, 6), 0, [
    "Class and Subclass",
  ]);
  const origin = await advance(await start("furyspawn", "divine"), 2);
  const fury = await loadClass("class.furyspawn");
  const missingForm = applyClass(
    origin,
    origin.classChoice,
    fury,
    undefined,
    2,
    fury,
    { learn: "class.furyspawn.origin-magic" },
  ).updated;
  await checkMagicCounts(missingForm, 0, ["Class and Subclass"]);
  const unassociated = await advance(await start("cleric", "invoker"), 2);
  await checkMagicCounts(unassociated, 4, ["Faith Associations"]);
  const faith = async (d, ids) =>
    (await changeClass(d, { ...d.classChoice, picks: { faith: ids } })).updated;
  await checkMagicCounts(await faith(unassociated, ["life"]), 5, []);
  await checkMagicCounts(
    await faith(await learn(unassociated, "holy"), ["holy"]),
    5,
    ["Faith Associations"],
  );
  const multiclass = await add(
    five,
    await path("heroic", "Summoner Multiclass"),
  );
  await checkMagicCounts(multiclass, 0, [
    "Heroic Archetype",
    "Magic Traditions",
  ]);
  await checkMagicCounts(await learn(five, "holy", "gm"), 0, [], 1);
  const withGM = await learn(unaligned, "life", "gm");
  await checkMagicCounts(withGM, 0, ["Class and Subclass"], 1);
  const summoner = await start("summoner", "elementals", "dwarf", {
    [element]: ["fire"],
  });
  await checkMagicCounts(summoner, 2, []);
  await checkMagicCounts(await advance(summoner, 3), 3, []);
  assert.equal((await progress(summoner)).magic.offer("ice"), undefined);
  const later = await learn(await advance(summoner, 3), "ice");
  assert.equal((await progress(later)).details.element, "fire");
  assert.deepEqual([...(await progress(later)).magic.groups.keys()].sort(), [
    "fire",
    "ice",
  ]);
  const hybrid = await start("swordmage", "chaos-knight");
  assert.equal((await progress(hybrid)).pending.styles.length, 1);
  assert.equal((await progress(hybrid)).pending.magic.length, 1);
  for (const [name, id] of [
    ["Pyromancer", "fire"],
    ["Chronomancer", "time"],
  ]) {
    const root = await path("heroic", name);
    const fresh = await add(five, root);
    assert.equal((await progress(fresh)).magic.groups.get(id).length, 1);
    const existing = await learn(five, id, "gm");
    const overlap = await add(existing, root);
    const p = await progress(overlap);
    assert.equal(p.magic.groups.get(id).length, 2);
    assert.equal(
      new Set(p.magic.slots.map((s) => s.id)).size,
      p.magic.slots.length,
    );
    const spell =
      id === "fire" ? "spell.fire.flame-bolt" : "spell.time.temporal-harm";
    const picked = await learn(overlap, spell);
    const dropped = round(
      reconcileMagic(
        picked,
        p.details,
        p.magic.groups.get(id).find((s) => s.magicSlot === "gm").id,
      ).updated,
    );
    assert.ok((await progress(dropped)).magic.known.has(spell));
  }
  const pyro = await add(five, await path("heroic", "Pyromancer"));
  const caster = await learn(
    await learn(pyro, "spell.fire.flame-bolt"),
    "spell.fire.fireball",
  );
  caster.state.expended = [first.training.techniques[0].id];
  const snapshot = JSON.stringify(caster);
  const down = await preview(caster, 4);
  assert.equal(JSON.stringify(caster), snapshot);
  assert.ok(down.stats.includes("Tier · 2 → 1"));
  for (const name of ["Pyromancer", "Flame Bolt", "Fireball"])
    assert.ok(
      down.lost.some((item) => item.includes(name)),
      down.lost.join(", "),
    );
  assert.deepEqual(round(down.updated).state.expended, caster.state.expended);
  assert.ok(
    !(await progress(down.updated)).magic.known.has("spell.fire.fireball"),
  );
  const extra = await learn(martial, "fire", "gm");
  assert.equal(guidedSection("magic", await progress(extra)), true);
  extra.gmExperiences = ["Navigator"];
  extra.overrides.spirit = 17;
  extra.notes.styles = "Preserve this note";
  extra.state.hp = 4;
  extra.state.campaignNotes = "Find the pass";
  extra.customFeatures = [
    { id: "custom:star", custom: { name: "Starlight", body: "A soft glow." } },
  ];
  extra.sheet.equipment.items.push({
    id: "lens",
    name: "Lens",
    active: true,
    customRelic: {
      tier: 1,
      category: "Other",
      properties: "Blue light",
      grants: [
        {
          id: "custom:light",
          custom: { name: "Moonlight", body: "Pale light." },
        },
      ],
    },
  });
  const restored = await advance(await advance(round(extra), 10), 1);
  await complete(restored);
  for (const key of [
    "notes",
    "customFeatures",
    "gmExperiences",
    "overrides",
    "state",
  ])
    assert.deepEqual(restored[key], extra[key]);
  assert.deepEqual(restored.sheet.equipment, extra.sheet.equipment);
  assert.equal((await resolveHero(restored)).hero.statistics.spirit, 17);
  await complete(await add(martial, await path("heroic", "Pyromancer", true)));
  // Advance one level at a time, keeping earlier open choices out of the preview.
  for (const [initial, heroic, legendary, finalFeature] of [
    [
      await start("paladin", "guardian"),
      "Seraph",
      "Archangel",
      "Aura of Revelation",
    ],
    [
      await start("arcanist", "wizard", "drakkin"),
      "Draconic Scion",
      "Dragon Ascendant",
      "Greater Dragon Form",
    ],
  ]) {
    let current = initial;
    Object.assign(current.state, {
      hp: 3,
      temporaryHP: 2,
      heroPoints: 0,
      campaignNotes: "Keep this",
    });
    for (let level = 2; level <= 10; level++) {
      const change = await preview(current);
      const after = await progress(change.updated);
      const benefits = newBenefits(await progress(current), after);
      assert.equal(change.updated.level, level);
      assert.equal(change.updated.state.hp, 3);
      assert.equal(change.updated.state.temporaryHP, 2);
      assert.equal(change.updated.state.heroPoints, 0);
      assert.equal(change.updated.state.campaignNotes, "Keep this");
      assert.equal(guidedSection("heroic", after), level >= 5);
      assert.equal(guidedSection("legendary", after), level >= 8);
      if (level === 10) assert.ok(benefits.automatic.includes(finalFeature));
      if (level > 2)
        assert.ok(
          !benefits.choices.some((c) => c.labels.includes("Level 2 · Tier 1")),
        );
      current = round(change.updated);
      if (level === 5) {
        current = await add(current, await path("heroic", heroic));
        assert.equal(guidedSection("magic", await progress(current)), true);
      }
      if (level === 8)
        current = await add(current, await path("legendary", legendary));
    }
  }
  const legacy = round(fromCharacter((await load("vesper.ts")).vesper));
  assert.ok(
    !(await preview(legacy)).stats.some((s) =>
      s.startsWith("Starting Hero Points"),
    ),
  );
  const oldLevel = round((await changePaths(legacy, [], 5)).updated);
  assert.equal(oldLevel.sheet.tier, 2);
  assert.deepEqual(
    oldLevel.sheet.equipment.weapons,
    legacy.sheet.equipment.weapons,
  );
  assert.equal((await progress(oldLevel)).training.outstanding.length, 0);
  const before = JSON.stringify(legacy);
  const saved = await resolveHero(legacy);
  assert.deepEqual(saved.missing, []);
  assert.equal(saved.hero.name, "Vesper Vale");
  assert.equal(JSON.stringify(legacy), before);
  console.log(
    "Verified Review, advancement, overlapping grants, exceptions and legacy sheets",
  );
}
