import assert from "node:assert/strict";
export async function checkArchetypeEditor(server) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name);
  const { newDraft, parseDraft, sheetConfig } = await load("drafts.ts");
  const { applyClass, changeClass, changePaths, classDetails, selectionSlots } =
    await load("classes.ts");
  const { paths, catalog, selectPath, selections, pathStatistics } =
    await load("archetypes.ts");
  const { loadClass, loadAbilities, loadStyles } = await load("abilities.tsx");
  const { trainingPlan, learnTraining, reconcileTraining } =
    await load("training.ts");
  const { magicPlan, learnMagic, reconcileMagic } = await load("magic.ts");
  const { defenses } = await load("defenses.ts");
  const round = (d) => parseDraft(JSON.stringify(d));
  const heroic = await catalog("heroic"),
    legendary = await catalog("legendary");

  const entries = [...heroic, ...legendary];
  const root = (name, gm) =>
    selectPath(
      entries.find((o) => o.title === name),
      gm,
    );
  const start = async (level = 10, id = "class.warrior") =>
    (await changeClass(newDraft(), { id, picks: {} }, level)).updated;
  const base = round(await start());
  const warrior = await loadClass("class.warrior");
  const details = (d) =>
    classDetails(warrior, d.classChoice, d.level, d.sheet.abilities, d.sources);
  const choose = async (d, ...roots) =>
    round((await changePaths(d, roots)).updated);
  for (const o of entries) {
    const id =
      o.secondClass === "class.warrior" ? "class.seeker" : "class.warrior";
    const reference = id === "class.warrior" ? base : await start(10, id);
    const selection = selectPath(o);
    const early = await choose(await start(o.level - 1, id), selection);
    assert.equal(selections(early.sources).length, 0);
    const first = await choose(await start(o.level, id), selection);
    assert.equal(selections(first.sources).length, 1, o.id);
    const ids = (d) =>
      d.sheet.abilities
        .filter((a) => a.sourceId === selection.id)
        .map((a) => a.contentId);
    for (const f of o.features)
      if (!f.choices)
        assert.equal(ids(first).includes(f.id), f.level === o.level, f.id);
    const full = round(
      (await changeClass(first, first.classChoice, 10)).updated,
    );
    for (const f of o.features)
      if (!f.choices) assert.ok(ids(full).includes(f.id), f.id);
    await loadAbilities(full.sheet.abilities);
    assert.equal(
      full.sheet.resources.maxHP,
      reference.sheet.resources.maxHP +
        (o.hitPoints ?? 0) +
        (["Geomancer", "Avatar of War"].includes(o.title) ? 6 : 0),
      o.id,
    );
    const again = await choose(full, selection);
    assert.deepEqual(again.sheet.resources, full.sheet.resources);
    assert.deepEqual(ids(again), ids(full));
    const lower = await changeClass(full, full.classChoice, o.level - 1);
    assert.ok(lower.lost.includes(o.title));
    assert.deepEqual(
      round(lower.updated).sheet.resources,
      round(await start(o.level - 1, id)).sheet.resources,
    );
    assert.equal(selections(lower.updated.sources).length, 0);
  }
  // The published realm IDs are also the saved choice values.
  const primordial = legendary.find(
    (o) => o.id === "archetype.emergent-primordial",
  );
  const body = primordial.features.find((f) => f.realms);
  const realmIds = body.realms.map((r) => r.id);
  assert.equal(new Set(realmIds).size, realmIds.length, body.id);
  const selection = selectPath(primordial);
  assert.deepEqual(
    paths([selection], 10)[0].options.find((o) => o.key === body.id).values,
    realmIds,
  );
  for (const { id, benefit } of body.realms) {
    selection.archetype.picks[body.id] = id;
    const picked = await choose(base, selection);
    assert.equal(selections(picked.sources)[0].archetype.picks[body.id], id);
    const { statistics } = pathStatistics(sheetConfig(picked), {});
    assert.deepEqual(statistics.resistances, benefit.resistances, id);
    assert.equal(
      statistics.vision,
      benefit.nightVision ? "Night Vision" : "Normal",
      id,
    );
    for (const type of ["Fly", "Swim"]) {
      const speed = (kind) =>
        statistics.movement.find((m) => m.type === kind)?.speed;
      assert.equal(
        speed(type),
        benefit[type.toLowerCase()] ? speed("Land") : undefined,
        id + " " + type,
      );
    }
  }
  const early = await choose(await start(1), root("Archangel", true));
  assert.equal(selections(early.sources).length, 1);
  const angel = pathStatistics(sheetConfig(early), {});
  assert.equal(angel.statistics.creatureType, "Angel");
  assert.ok(angel.statistics.resistances.includes("Holy"));
  assert.ok(angel.statistics.movement.some((m) => m.type === "Fly"));
  const flying = sheetConfig(
    await choose(base, root("Seraph"), root("Infinite Wanderer")),
  );
  assert.equal(
    pathStatistics(flying, {}).statistics.movement.find((m) => m.type === "Fly")
      .speed,
    2,
  );
  const earth = sheetConfig(await choose(base, root("Geomancer")));
  const enhanced = pathStatistics(
    { ...earth, progression: { ...earth.progression, proficiencyBonus: 7 } },
    {},
    6,
  );
  assert.equal(enhanced.resources.maxHP, earth.resources.maxHP + 1);
  const war = await choose(base, root("Avatar of War"));
  assert.equal(
    (await defenses(war)).scores.guard,
    (await defenses(base)).scores.guard + 1,
  );
  assert.equal(
    war.sheet.resources.recoveries,
    base.sheet.resources.recoveries + 1,
  );
  const hero = root("Legendary Hero");
  hero.archetype.picks.branch = "archetype.legendary-hero.martial-hero";
  const martial = await choose(base, hero);
  assert.equal(martial.sheet.resources.maxHP, base.sheet.resources.maxHP + 14);
  assert.equal(
    selectionSlots(martial, details(martial)).length,
    selectionSlots(base, details(base)).length + 2,
  );
  const archer = await choose(base, root("Archer"));
  const style = (await loadStyles()).find((s) => s.id === "style.archery");
  const technique = style.techniques[0].id;
  const trained = round(
    learnTraining(
      archer,
      trainingPlan(archer, details(archer)),
      style,
      technique,
    ),
  );
  const swap = await changePaths(trained, [root("Pyromancer")]);
  assert.ok(swap.lost.length >= 2);
  const pyro = round(swap.updated);
  assert.equal(pyro.sheet.resources.mana, 5);
  assert.equal(trainingPlan(pyro).techniques.length, 0);
  const plan = magicPlan(pyro, details(pyro));
  assert.deepEqual(
    plan.outstanding.map((s) => s.tier),
    [0, 1, 2, 3],
  );
  const flame = round(learnMagic(pyro, plan, "spell.fire.flame-bolt"));
  const changed = await changePaths(flame, [root("Archer")]);
  assert.ok(changed.lost.includes("Flame Bolt"));
  assert.equal(round(changed.updated).sheet.resources.mana, undefined);
  const both = await choose(base, root("Pyromancer"), root("Archmage"));
  assert.equal(both.sheet.resources.mana, 6);
  assert.equal(paths(both.sources, 10).length, 2);
  const pending = await choose(
    { ...newDraft(), level: 5 },
    root("Chronomancer"),
  );
  assert.ok(magicPlan(pending).known.has("spell.time.chronal-adjustment"));
  const caster = round((await changeClass(pending, base.classChoice)).updated);
  assert.equal(caster.sheet.resources.mana, 3);
  assert.equal(
    caster.sheet.abilities.filter(
      (a) => a.contentId === "spell.time.chronal-adjustment",
    ).length,
    1,
  );
  const { loadAttacks } = await load("equipment.ts");
  const { previewStrike, catalog: equipment } = await server.ssrLoadModule(
    "/src/components/Inventory/catalog.ts",
  );
  for (const [name, type, damage] of [
    ["Brawler", "natural-melee", 9],
    ["Wrecker", "heavy-melee", 15],
    ["Thrower", "thrown-ranged", 9],
    ["Draconic Scion", "natural-melee", 9],
  ]) {
    const draft = await choose(base, root(name));
    const equipped = sheetConfig(draft);
    equipped.equipment.weapons = [
      { id: "item", name: "Weapon", weaponType: "item.weapons." + type },
    ];
    const [strike] = await loadAttacks(equipped);
    assert.deepEqual(
      previewStrike(
        await equipment,
        draft,
        equipped.progression.proficiencyBonus,
        equipped.equipment.weapons[0],
      ),
      strike,
    );
    assert.equal(strike.card.success, damage + " physical damage", name);
    if (name === "Thrower") assert.match(strike.card.target, /2 zones/);
  }
  const ranger = await choose(base, root("Ranger Multiclass"));
  assert.equal(paths(ranger.sources, 5)[0].options.length, 2);
  assert.equal(paths(ranger.sources, 10)[0].options.length, 3);
  const bard = await choose(base, root("Bard Multiclass"));
  const options = paths(bard.sources, 10)[0].classOptions;
  assert.equal(options.length, 1);
  const musician = selections(bard.sources)[0];
  musician.archetype.picks[options[0].key] = options[0].values[0];
  const performance = await choose(base, musician);
  assert.ok(
    performance.sheet.abilities.some(
      (a) => a.contentId === options[0].values[0],
    ),
  );
  assert.ok(
    (await changeClass(performance, performance.classChoice, 6)).lost.some(
      (x) => x.includes("Performance"),
    ),
  );
  const mage = root("Magesmith Multiclass");
  mage.archetype.picks["Class:6"] = "Upgrades";
  const smith = await choose(base, mage);
  assert.equal(paths(smith.sources, 10)[0].classOptions.length, 4);
  assert.equal(smith.sheet.equipment.alignmentCapacity, 4);
  assert.equal(
    selectionSlots(smith, details(smith)).length,
    selectionSlots(base, details(base)).length - 1,
  );
  const summoner = root("Summoner Multiclass");
  summoner.archetype.picks.subclass = "subclass.summoner.angels";
  const summons = await choose(base, summoner);
  assert.equal(summons.sources.filter((s) => s.kind === "Theme").length, 1);
  assert.ok(
    summons.sheet.abilities.some(
      (a) => a.contentId === "subclass.summoner.angels.celestial-challenge",
    ),
  );
  assert.deepEqual(
    magicPlan(summons, details(summons)).outstanding.find(
      (s) => s.kind === "Tradition",
    ).eligible,
    ["holy", "life", "protection"],
  );
  const legendarySlot = selectionSlots(martial, details(martial)).find(
    (s) => s.id.startsWith("archetype.") && s.kind === "Theme",
  );
  const extra = round(
    applyClass(martial, martial.classChoice, warrior, undefined, 10, warrior, {
      learn: "theme.martial.adrenaline-rush",
      slotId: legendarySlot.id,
    }).updated,
  );
  const lower = await changeClass(extra, extra.classChoice, 9);
  assert.ok(lower.lost.some((label) => label.includes("Adrenaline Rush")));
  assert.ok(
    !round(lower.updated).sheet.abilities.some(
      (a) => a.talentSlot === legendarySlot.id,
    ),
  );
  const medic = await choose(base, root("Combat Medic"));
  assert.ok(
    medic.sheet.abilities.some(
      (a) => a.contentId === "technique.medic.doctors-visit",
    ),
  );
  assert.equal(trainingPlan(medic).outstanding.length, 1);
  const earlier = round(
    learnTraining(base, trainingPlan(base, details(base)), style),
  );
  const known = await choose(earlier, root("Archer"));
  assert.equal(trainingPlan(known).styles.length, 1);
  assert.equal(trainingPlan(known).outstanding.length, 2);
  const independent = round(
    learnMagic(
      base,
      magicPlan(base, details(base)),
      "spell.time.chronal-adjustment",
      "gm",
    ),
  );
  const clock = await choose(independent, root("Chronomancer"));
  assert.equal(
    clock.sheet.abilities.filter(
      (a) => a.contentId === "spell.time.chronal-adjustment",
    ).length,
    1,
  );
  assert.equal(
    magicPlan(clock, details(clock)).outstanding.filter((s) => s.tier === 0)
      .length,
    1,
  );
  const originalSpell = clock.sheet.abilities.find((a) => a.magicSlot === "gm");
  const restored = round(
    reconcileMagic(clock, details(clock), originalSpell.id).updated,
  );
  assert.ok(
    restored.sheet.abilities.some(
      (a) => a.contentId === "spell.time.chronal-adjustment" && !a.magicSlot,
    ),
  );
  const retainedStyle = round(
    reconcileTraining(known, details(known), trainingPlan(known).styles[0].id)
      .updated,
  );
  assert.equal(trainingPlan(retainedStyle).styles[0].contentId, style.id);
  assert.ok(trainingPlan(retainedStyle).styles[0].id.startsWith("path:"));
  const tracked = await choose(
    clock,
    ...selections(clock.sources),
    root("Archangel", true),
  );
  const grace = tracked.sheet.abilities.find(
    (a) => a.contentId === "archetype.archangel.grace-of-the-heavens",
  );
  tracked.state.expended.push(grace.id);
  tracked.state.hp = 4;
  tracked.notes.heroic = "remember";
  const swapped = await choose(
    tracked,
    ...selections(tracked.sources).filter((s) => s.archetype.gm),
    root("Skirmisher"),
  );
  assert.deepEqual(swapped.state.expended, [grace.id]);
  assert.equal(swapped.state.hp, 4);
  assert.equal(swapped.notes.heroic, "remember");
  assert.equal(
    swapped.sheet.abilities.find((a) => a.magicSlot === "gm").id,
    independent.sheet.abilities.find((a) => a.magicSlot === "gm").id,
  );
  assert.equal(swapped.sheet.statistics.movement[0].speed, 2);
  assert.equal(
    (await choose(swapped, root("Archer"))).sheet.statistics.movement[0].speed,
    1,
  );
  console.log(
    `Archetype editor · ${heroic.length} heroic, ${legendary.length} legendary, progression, grants and changes`,
  );
}
