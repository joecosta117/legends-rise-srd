import assert from "node:assert/strict";

export async function checkStatAdjustments(server, ancestries) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name);
  const { newDraft, parseDraft, fromCharacter } = await load("drafts.ts");
  const { vesper } = await load("vesper.ts");
  const { changeClass, applyClass, changePaths, classDetails, currentClass } =
    await load("classes.ts");
  const { loadClass } = await load("abilities.tsx");
  const { adjustCounters, changeAncestry } = await load("ancestry.ts");
  const { resolveHero, changeAdjustments } = await load("resolve.ts");
  const { catalog, selectPath } = await load("archetypes.ts");
  const { changeItem, inventory, withEquipment, alignmentLimit } =
    await load("inventory.ts");
  const { modifiers, formula, rollDice } = await server.ssrLoadModule(
    "/src/pages/CharacterSheet/dice.ts",
  );
  const copy = (d) => parseDraft(JSON.stringify(d));
  const hero = async (d) => (await resolveHero(copy(d))).hero;
  const adjust = async (d, changes) =>
    copy(changeAdjustments(d, changes, (await resolveHero(d)).project));
  const advance = async (d, level) =>
    copy((await changeClass(d, d.classChoice, level)).updated);
  const learn = async (d, name) => {
    const owner = await loadClass(d.classChoice.id);
    const { d: ancestry, active } = await resolveHero(d);
    return copy(
      applyClass(
        d,
        d.classChoice,
        owner,
        ancestry,
        d.level,
        owner,
        { learn: owner.id + "." + name },
        undefined,
        active,
      ).updated,
    );
  };
  const item = (d, name) =>
    changeItem(d, name, "items", {
      id: name,
      active: true,
      contentId: "item.relicother." + name,
    });
  const legacy = fromCharacter(structuredClone(vesper));
  const changes = {
    maxHP: 4,
    recoveries: -1,
    mana: 2,
    proficiencyBonus: 1,
    guard: -1,
    spirit: 2,
    notes: "A blessing\nUntil winter",
  };
  const full = await adjust(legacy, changes);
  const v = await hero(full);
  const { loadAttacks } = await load("equipment.ts");
  const critical = async (h) =>
    parseInt((await loadAttacks(h))[0].card.critical, 10);
  assert.equal(await critical(v), (await critical(vesper.config)) + 1);
  assert.deepEqual(full.sheet, legacy.sheet);
  assert.deepEqual(full.adjustments, changes);
  assert.equal(v.progression.proficiencyBonus, 3);
  assert.deepEqual([v.statistics.guard, v.statistics.spirit], [12, 14]);
  assert.deepEqual(
    [full.state.hp, full.state.recoveries, full.state.mana],
    [16, 6, 3],
  );
  assert.deepEqual(v.resources, { maxHP: 16, recoveries: 6, mana: 3 });
  assert.deepEqual(await adjust(full, undefined), legacy);
  const maxSafe = Number.MAX_SAFE_INTEGER;
  const exact = await adjust(legacy, {
    maxHP: maxSafe - 12,
    recoveries: maxSafe - 7,
    mana: maxSafe - 1,
  });
  assert.deepEqual(exact.state, {
    ...legacy.state,
    hp: maxSafe,
    recoveries: maxSafe,
    mana: maxSafe,
  });
  const overflow = { maxHP: maxSafe, recoveries: maxSafe, mana: maxSafe };
  const retained = await adjust(legacy, overflow);
  assert.deepEqual(retained.adjustments, overflow);
  assert.deepEqual(retained.state, legacy.state);
  for (const invalid of [-1, 12.5, maxSafe + 1, Infinity, NaN]) {
    const resources = {
      maxHP: invalid,
      recoveries: invalid,
      mana: invalid,
      startingHeroPoints: invalid,
    };
    const state = { ...legacy.state, mana: undefined };
    assert.deepEqual(
      adjustCounters(state, vesper.config.resources, resources),
      state,
    );
  }
  const locked = { ...full, overrides: { guard: 17, spirit: 15 } };
  const fixed = await hero(locked);
  assert.deepEqual([fixed.statistics.guard, fixed.statistics.spirit], [17, 15]);
  assert.deepEqual(
    (await hero({ ...locked, overrides: {} })).statistics,
    v.statistics,
  );
  const spent = copy(full);
  Object.assign(spent.state, {
    hp: 12,
    temporaryHP: 4,
    recoveries: 1,
    mana: 0,
    expended: ["gust"],
  });
  const updated = await adjust(spent, {
    maxHP: 7,
    mana: 5,
    recoveries: 3,
    proficiencyBonus: -3,
  });
  assert.deepEqual(updated.state, spent.state);
  const options = modifiers(
    (await hero(updated)).progression.proficiencyBonus,
    0,
    0,
  );
  assert.equal(formula(options), "1d20 − 1");
  const roll = rollDice(options);
  assert.equal(roll.total, roll.original - 1);

  const dwarf = changeAncestry(newDraft(), ancestries, {
    primary: "ancestry.dwarf",
  }).updated;
  const warrior = await learn(
    (await changeClass(dwarf, { id: "class.warrior", picks: {} }, 4)).updated,
    "tough",
  );
  const plus = await adjust(warrior, changes);
  assert.equal(plus.state.hp, warrior.state.hp + 6);
  const raised = await advance(plus, 8);
  assert.equal(raised.state.hp, (await hero(raised)).resources.maxHP);
  const geo = selectPath(
    (await catalog("heroic")).find((o) => o.title === "Geomancer"),
  );
  const demigod = selectPath(
    (await catalog("legendary")).find((o) => o.title === "Demigod"),
  );
  const paths = copy((await changePaths(raised, [geo, demigod])).updated);
  const god = await hero(paths);
  assert.equal(god.progression.proficiencyBonus, 8);
  assert.equal(god.resources.maxHP, paths.state.hp);
  assert.equal(god.resources.maxHP, paths.sheet.resources.maxHP + 8 + 2 + 4);
  const equipped = item(item(paths, "ring-of-heroism"), "belt-of-vitality");
  const geared = await hero(equipped);
  assert.equal(geared.progression.proficiencyBonus, 9);
  assert.equal(geared.statistics.guard, god.statistics.guard + 1);
  assert.equal(geared.resources.maxHP, god.resources.maxHP + 3 + 9);
  const injured = copy(equipped);
  injured.state.hp = god.resources.maxHP;
  injured.state.recoveries = 1;
  injured.state.mana = 0;
  const reduced = await advance(injured, 4);
  assert.deepEqual(reduced.adjustments, changes);
  assert.equal((await hero(reduced)).progression.proficiencyBonus, 4);
  assert.equal(reduced.state.hp, injured.state.hp);
  assert.equal(reduced.state.recoveries, 1);
  assert.equal(reduced.state.mana, 0);
  const lost = copy((await changePaths(paths, [geo])).updated);
  assert.equal((await hero(lost)).progression.proficiencyBonus, 7);
  assert.deepEqual(lost.adjustments, changes);
  const mage = await learn(
    (await changeClass(newDraft(), { id: "class.magesmith", picks: {} }, 9))
      .updated,
    "legendary-relic-user",
  );
  const relicUser = await adjust(item(mage, "ring-of-heroism"), {
    proficiencyBonus: 2,
  });
  const smith = await loadClass("class.magesmith");
  async function limit(draft, owner = smith) {
    const details = classDetails(
      owner,
      currentClass(draft),
      draft.level,
      draft.sheet.abilities,
      draft.sources,
    );
    return alignmentLimit(draft, details, (await resolveHero(draft)).active);
  }
  assert.equal(mage.sheet.equipment.alignmentCapacity, 6);
  assert.equal(await limit(mage), 6);
  assert.equal(await limit(relicUser), 9);
  const without = await advance(relicUser, 8);
  assert.equal(without.sheet.equipment.alignmentCapacity, 4);
  assert.equal(await limit(without), 4);
  const saved = copy(without);
  delete saved.classChoice;
  saved.sheet.equipment.alignmentCapacity = 7;
  assert.equal(await limit(saved), 7);
  // The same learned ID without its published benefit must use fixed capacity.
  const noBenefit = {
    ...smith,
    talents: smith.talents.map((t) =>
      t.benefit?.alignmentByProficiency ? { ...t, benefit: undefined } : t,
    ),
  };
  const ordinary = classDetails(
    noBenefit,
    mage.classChoice,
    mage.level,
    mage.sheet.abilities,
  );
  assert.equal(ordinary.alignmentCapacity, 4);
  assert.equal(await limit(relicUser, noBenefit), 6);

  const element = "subclass.summoner.elementals.elemental-alignment";
  const earth = (
    await changeClass(
      newDraft(),
      {
        id: "class.summoner",
        subclassId: "subclass.summoner.elementals",
        picks: { [element]: ["earth"] },
      },
      6,
    )
  ).updated;
  const linked = await adjust(await learn(earth, "elemental-link"), {
    proficiencyBonus: 1,
  });
  const fire = (
    await changeClass(linked, {
      ...linked.classChoice,
      picks: { [element]: ["fire"] },
    })
  ).updated;
  const h = await hero(linked),
    f = await hero(fire);
  assert.equal(h.resources.maxHP, f.resources.maxHP + 5);
  assert.equal(h.statistics.guard, f.statistics.guard + 2);
  const worn = (d, id) =>
    withEquipment(d, {
      ...inventory(d),
      armor: [{ id: "test", contentId: "item.armor." + id }],
      equippedIds: ["test"],
    });
  for (const [id, bonus] of [
    ["light-armor", 0],
    ["mystic-robes", 2],
  ])
    assert.equal(
      (await hero(worn(linked, id))).statistics.guard,
      (await hero(worn(fire, id))).statistics.guard + bonus,
    );
  console.log(
    "Stat adjustments, effective proficiency, official benefits and resource reconciliation passed",
  );
}
