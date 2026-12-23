import assert from "node:assert/strict";

export async function checkMythicalTalents(server) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name);
  const { newDraft, parseDraft } = await load("drafts.ts");
  const {
    changeClass,
    changePaths,
    applyClass,
    changeMythicalTalents,
    selectionSlots,
  } = await load("classes.ts");
  const { loadClass, loadAbilities, loadStyles } = await load("abilities.tsx");
  const { resolveHero, changeAdjustments } = await load("resolve.ts");
  const { powerLimit } = await load("model.ts");
  const { catalog, selectPath, selections } = await load("archetypes.ts");
  const { magicPlan, learnMagic } = await load("magic.ts");
  const { trainingPlan, learnTraining } = await load("training.ts");
  const { alignmentLimit, changeItem } = await load("inventory.ts");
  const { loadAttacks } = await load("equipment.ts");
  const round = (d) => parseDraft(JSON.stringify(d));
  const start = async (name) =>
    round(
      (await changeClass(newDraft(), { id: "class." + name, picks: {} }, 20))
        .updated,
    );
  const pick = (n, slug, fields = {}) => ({
    slot: "mythical:" + n,
    contentId: "mythical." + slug,
    ...fields,
  });
  const choose = async (d, ...picks) =>
    round((await changeMythicalTalents(d, picks)).updated);
  const reduce = async (d, level) =>
    round((await changePaths(d, selections(d.sources), level)).updated);
  const learn = async (d, id, slotId) => {
    const owner = await loadClass(d.classChoice.id);
    const r = await resolveHero(d);
    return round(
      applyClass(
        d,
        d.classChoice,
        owner,
        r.d,
        d.level,
        owner,
        { learn: id, slotId },
        selections(d.sources),
        r.active,
      ).updated,
    );
  };
  const details = async (d) => (await resolveHero(d)).defense.classDetails;
  const hero = async (d) => (await resolveHero(d)).hero;
  const limit = async (d) =>
    alignmentLimit(d, await details(d), (await resolveHero(d)).active);
  const warrior = await start("warrior");
  const fort = pick(11, "fortitude"),
    luck = pick(12, "luck"),
    pb = pick(13, "proficiency"),
    mana = pick(14, "mana");
  const tough = await learn(warrior, "class.warrior.tough", "Class:2");
  const armed = changeItem(tough, "blade", "weapons", {
    id: "blade",
    name: "Blade",
    weaponType: "item.weapons.standard-melee",
  });
  const base = await hero(armed);
  const build = await choose(armed, fort, luck, pb);
  const result = await hero(build);
  assert.equal(result.progression.tier, 3);
  assert.equal(result.progression.proficiencyBonus, 7);
  assert.equal(result.resources.maxHP, base.resources.maxHP + 13);
  assert.equal(result.resources.recoveries, base.resources.recoveries + 1);
  assert.equal(build.state.hp, result.resources.maxHP);
  assert.equal(build.state.recoveries, result.resources.recoveries);
  assert.equal(build.state.heroPoints, 3);
  for (const stat of ["guard", "spirit"])
    assert.equal(result.statistics[stat], base.statistics[stat] + 1);
  const [oldAttack] = await loadAttacks(base),
    [attack] = await loadAttacks(result);
  assert.equal(attack.attackBonus, 7);
  assert.equal(attack.damage.critical, oldAttack.damage.critical + 1);
  assert.equal(attack.damage.success, oldAttack.damage.success);
  const spent = {
    ...build,
    state: { ...build.state, heroPoints: 0, hp: 3, recoveries: 2 },
  };
  assert.deepEqual(
    (await choose(round(spent), fort, luck, pb)).state,
    spent.state,
  );
  assert.deepEqual((await reduce(build, 10)).state, armed.state);
  const ring = changeItem(build, "ring", "items", {
    id: "ring",
    contentId: "item.relicother.ring-of-heroism",
    active: true,
  });
  const adjusted = {
    ...ring,
    adjustments: { proficiencyBonus: 2 },
    overrides: { guard: 55 },
  };
  const projection = (await resolveHero(adjusted)).project(
    adjusted.adjustments,
  );
  assert.equal(projection.calculated.proficiencyBonus, 8);
  assert.equal(projection.proficiencyBonus, 10);
  assert.equal(projection.scores.guard, 55);
  assert.equal(projection.scores.spirit, base.statistics.spirit + 4);
  assert.equal(projection.resources.maxHP, result.resources.maxHP + 3);
  const sum = (
    await changeClass(
      newDraft(),
      {
        id: "class.summoner",
        subclassId: "subclass.summoner.elementals",
        picks: { "subclass.summoner.elementals.elemental-alignment": ["air"] },
      },
      20,
    )
  ).updated;
  const a = (await resolveHero(sum)).companions,
    b = (await resolveHero(await choose(sum, pb))).companions;
  assert.equal(b.minor.maxHP, a.minor.maxHP + 1);
  assert.equal(b.major.maxHP, a.major.maxHP);
  assert.equal(b.major.melee.attackBonus, a.major.melee.attackBonus + 1);
  assert.equal(b.major.guard, a.major.guard + 1);
  const relics = [pick(11, "relic-user"), pick(12, "relic-user")];
  assert.equal(await limit(await choose(warrior, ...relics, pb)), 5);
  const over = await choose(
    { ...ring, state: { ...ring.state, aligned: [1, 2, 3] } },
    ...relics,
  );
  const fewer = await reduce(over, 10);
  assert.equal(await limit(fewer), 3);
  assert.deepEqual(fewer.state.aligned, [1, 2, 3]);
  assert.deepEqual(fewer.sheet.equipment, over.sheet.equipment);
  const smith = await learn(
    await start("magesmith"),
    "class.magesmith.legendary-relic-user",
    "Class:9",
  );
  assert.equal(await limit(await choose(smith, ...relics, pb)), 9);
  assert.deepEqual(
    (await choose(ring, ...relics)).sheet.equipment,
    ring.sheet.equipment,
  );

  await assert.rejects(choose(warrior, mana));
  const staff = changeItem(warrior, "staff", "items", {
    id: "staff",
    contentId: "item.relicimplements.staff-of-the-mage",
    active: true,
  });
  const empowered = await choose(staff, mana);
  assert.equal((await hero(empowered)).resources.mana, 2);
  assert.equal(
    (await hero(changeItem(empowered, "staff", "items"))).resources.mana,
    undefined,
  );
  const mage = await start("arcanist");
  mage.state.mana = 0;
  const boosted = await choose(mage, mana);
  const max = mage.sheet.resources.mana;
  assert.equal((await hero(boosted)).resources.mana, max + 1);
  assert.equal(boosted.state.mana, 0);
  const drained = changeAdjustments(
    boosted,
    { mana: -max },
    (await resolveHero(boosted)).project,
  );
  assert.equal((await hero(drained)).resources.mana, 0);
  assert.deepEqual(drained.mythicalTalents, []);
  const changed = await changeClass(boosted, warrior.classChoice);
  assert.deepEqual(changed.updated.mythicalTalents, []);
  assert.match(changed.lost.join(), /Mythical Mana/);
  const flight = pick(11, "flight"),
    speed = pick(12, "speed"),
    sight = pick(13, "sight");
  for (const set of [
    [flight, speed],
    [speed, flight],
  ]) {
    const mobile = await hero(await choose(warrior, ...set, sight));
    assert.deepEqual(mobile.statistics.movement, [
      { type: "Land", speed: 2 },
      { type: "Fly", speed: 2 },
    ]);
    assert.equal(mobile.statistics.vision, "Night Vision");
    const view = mobile.abilities.find((e) => e.contentId === "mythical.sight");
    assert.equal((await loadAbilities([view]))[0].name, "Mythical Sight");
  }
  const first = pick(11, "resistance", { damageTypes: ["Fire", "Cold"] }),
    second = pick(12, "resistance", { damageTypes: ["Fire", "Holy"] });
  const armor = {
    id: "coat",
    contentId: "item.relicarmor.energy-armor",
    attunement: "Fire",
    active: true,
  };
  const boots = changeItem(warrior, "boots", "items", {
    id: "boots",
    contentId: "item.relicother.boots-of-speed",
    active: true,
  });
  assert.deepEqual(
    (await hero(await choose(boots, speed, flight))).statistics.movement,
    [
      { type: "Land", speed: 3 },
      { type: "Fly", speed: 3 },
    ],
  );
  const protectedHero = await choose(
    changeItem(warrior, armor.id, "armor", armor),
    first,
    second,
  );
  const resist = async (d) => (await hero(d)).statistics.resistances.sort();
  assert.deepEqual(await resist(protectedHero), ["Cold", "Fire", "Holy"]);
  assert.deepEqual(await resist(await choose(protectedHero)), ["Fire"]);
  assert.deepEqual(
    await resist(
      await reduce(
        changeItem(protectedHero, armor.id, "armor", {
          ...armor,
          active: false,
        }),
        11,
      ),
    ),
    ["Cold", "Fire"],
  );

  const fireball = "spell.fire.fireball",
    magic = pick(11, "magic", { spellId: fireball });
  const { default: tiers } = await server.ssrLoadModule("virtual:spell-tiers");
  const spells = Object.keys(tiers);
  for (const spellId of spells) {
    const learned = await choose(warrior, pick(11, "magic", { spellId }));
    const resolved = await hero(learned);
    assert(
      resolved.abilities.some((e) => e.contentId === spellId),
      spellId,
    );
    assert.deepEqual(learned.sources, warrior.sources);
    assert.deepEqual(learned.sheet.abilities, warrior.sheet.abilities);
  }
  console.log(
    "Mythical Magic validated",
    spells.length,
    "published battle spells",
  );
  const free = await choose(warrior, magic);
  assert(magicPlan(free, await details(free)).known.has(fireball));
  assert.deepEqual(free.sheet, warrior.sheet);
  assert.deepEqual(free.sources, warrior.sources);
  const fixed = await hero(free);
  const permission = fixed.abilities.find(
    (e) => e.contentId === "mythical.magic",
  );
  assert.equal(
    powerLimit((await loadAbilities([permission]))[0]),
    "Once per scene",
  );
  assert.equal(
    fixed.abilities.filter((e) => e.contentId === fireball).length,
    1,
  );
  const known = learnMagic(
    warrior,
    magicPlan(warrior, await details(warrior)),
    fireball,
    "gm",
  );
  const both = await choose(known, magic);
  assert.equal(
    (await hero(both)).abilities.filter((e) => e.contentId === fireball).length,
    2,
  );
  both.state.expended = [permission.id, "another"];
  const removed = await reduce(round(both), 10);
  assert.deepEqual(removed.state.expended, ["another"]);
  assert.deepEqual(removed.sheet.abilities, known.sheet.abilities);
  const origin = {
    ...warrior,
    ancestry: {
      primary: "ancestry.elementalkin",
      soul: "fire",
      size: "Medium",
    },
  };
  const changedSpell = await choose(
    both,
    pick(11, "magic", { spellId: "spell.air.gust" }),
  );
  assert.deepEqual(changedSpell.state.expended, ["another"]);
  assert.deepEqual(changedSpell.sheet.abilities, known.sheet.abilities);
  const paired = await hero(await choose(origin, magic));
  assert.equal(
    paired.abilities.filter((e) => e.contentId === fireball).length,
    2,
  );
  assert.equal(
    (await loadAbilities(paired.abilities)).filter(
      (e) =>
        ["Elemental Magic", "Mythical Magic"].includes(e.name) &&
        powerLimit(e) === "Once per scene",
    ).length,
    2,
  );
  await assert.rejects(
    choose(warrior, pick(11, "magic", { spellId: "spell.fire.unknown" })),
  );
  const one = pick(11, "hero"),
    two = pick(12, "hero"),
    three = pick(13, "hero");
  const shared = await choose(warrior, one, two, three);
  assert.deepEqual(
    selectionSlots(shared, await details(shared))
      .filter((s) => s.kind === "Shared")
      .map((s) => s.tier),
    [3, 3, 3],
  );
  const trained = await learn(
    shared,
    "class.warrior.expanded-training",
    one.slot,
  );
  const themed = await learn(trained, "theme.martial.living-legend", two.slot);
  await assert.rejects(learn(themed, "class.warrior.undying", three.slot));
  const third = await learn(
    themed,
    "class.warrior.comeback-technique",
    three.slot,
  );
  assert.equal(third.sheet.resources.startingHeroPoints, 2);
  await assert.rejects(learn(trained, "theme.martial.living-legend", one.slot));
  await assert.rejects(
    learn(themed, "theme.martial.living-legend", three.slot),
  );
  await assert.rejects(learn(shared, "theme.nature.apothecary", one.slot));
  const duplicate = structuredClone(third);
  duplicate.sheet.abilities.find((a) => a.talentSlot === two.slot).talentSlot =
    one.slot;
  assert.throws(() => round(duplicate));
  const remaining = await choose(third, two, three);
  assert.equal(remaining.sheet.abilities.filter((a) => a.talentSlot).length, 2);
  assert.equal(
    trainingPlan(remaining, await details(remaining)).remaining.length,
    trainingPlan(third, await details(third)).remaining.length - 1,
  );
  const bard = await choose(await start("bard"), one);
  const extra = await learn(bard, "theme.cunning.jack-of-all-trades", one.slot);
  const child =
    "talent:" + extra.sheet.abilities.find((a) => a.talentSlot === one.slot).id;
  const chain = await learn(extra, "theme.nature.apothecary", child);
  assert(!(await choose(chain)).sheet.abilities.some((a) => a.talentSlot));
  const roots = await catalog("heroic");
  const allocated = await learn(
    await learn(shared, "class.warrior.comeback-technique", "Class:6"),
    "class.warrior.swift-interrupt",
    "Class:9",
  );
  const path = async (name) =>
    round(
      (
        await changePaths(allocated, [
          selectPath(roots.find((p) => p.title === name)),
        ])
      ).updated,
    );
  const pyro = await path("Pyromancer");
  const plan = magicPlan(pyro, await details(pyro));
  assert(plan.alternatives.some((s) => s.id === one.slot));
  assert.equal(plan.offer("air").id, one.slot);
  assert.equal(
    magicPlan(pyro, await details(pyro), two.slot).offer("air").id,
    two.slot,
  );
  const bought = round(learnMagic(pyro, plan, "air"));
  await assert.rejects(learn(bought, "class.warrior.tough", one.slot));
  const gust = learnMagic(
    bought,
    magicPlan(bought, await details(bought)),
    "spell.air.gust",
  );
  const released = await choose(gust, two, three);
  assert(!released.sources.some((s) => s.magicSlot === one.slot));
  assert(
    !released.sheet.abilities.some((a) => a.contentId === "spell.air.gust"),
  );
  let archer = await path("Archer");
  const styles = await loadStyles();
  for (const style of styles) {
    const plan = trainingPlan(archer, await details(archer));
    if (!plan.outstanding.some((s) => s.kind !== "Technique")) break;
    if (!plan.styles.some((s) => s.contentId === style.id))
      archer = round(learnTraining(archer, plan, style));
  }
  const style = styles.find(
    (s) => !archer.sources.some((source) => source.contentId === s.id),
  );
  const training = trainingPlan(archer, await details(archer));
  const slot = training.alternatives.find((s) => s.id === one.slot);
  assert(slot);
  assert.equal(training.offer(style.id, false).id, one.slot);
  assert.equal(
    trainingPlan(archer, await details(archer), two.slot).offer(style.id, false)
      .id,
    two.slot,
  );
  const styled = round(learnTraining(archer, training, style));
  assert(
    !(await choose(styled, two, three)).sources.some(
      (s) => s.id === styled.sources.at(-1).id,
    ),
  );
  const multi = selectPath(
    roots.find((p) => p.title === "Magesmith Multiclass"),
  );
  multi.archetype.picks[one.slot] = "Upgrades";
  const reserved = round((await changePaths(shared, [multi])).updated);
  const options = (await details(reserved)).active[0].classOptions.filter((o) =>
    o.key.startsWith(one.slot + ":"),
  );
  assert.equal(options.length, 2);
  multi.archetype.picks[options[0].key] = options[0].values[0];
  const upgraded = round((await changePaths(reserved, [multi])).updated);
  assert(
    upgraded.sheet.abilities.some((a) => a.contentId === options[0].values[0]),
  );
  const stripped = await choose(upgraded, two, three);
  assert(
    !stripped.sheet.abilities.some((a) => a.contentId === options[0].values[0]),
  );
  const rerolled = await reduce(third, 11);
  assert.deepEqual(
    rerolled.sheet.abilities.filter((a) => a.talentSlot),
    trained.sheet.abilities.filter((a) => a.talentSlot),
  );
  const cascade = await reduce(third, 9);
  assert(!cascade.sheet.abilities.some((a) => a.talentSlot));
  assert.equal(cascade.sheet.resources.startingHeroPoints, 1);
  console.log(
    "All eleven mythical talents, ownership and reconciliation passed",
  );
}
