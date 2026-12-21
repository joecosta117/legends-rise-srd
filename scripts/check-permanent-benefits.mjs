import assert from "node:assert/strict";

export async function checkPermanentBenefits(server) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name);
  const { newDraft, parseDraft } = await load("drafts.ts");
  const { applyClass, changeClass, changePaths, classDetails } =
    await load("classes.ts");
  const { catalog, selectPath } = await load("archetypes.ts");
  const { resolveHero } = await load("resolve.ts");
  const { loadClass } = await load("abilities.tsx");
  const round = (d) => parseDraft(JSON.stringify(d));
  const change = async (d, choice, level = d.level) =>
    round((await changeClass(d, choice, level)).updated);
  const start = async (name, sub, level = 6) => {
    const id = "class." + name;
    const subclassId = sub
      ? "subclass." + name + "." + sub
      : (await loadClass(id)).subclasses[0].id;
    return change(newDraft(), { id, subclassId, picks: {} }, level);
  };
  const pick = (d, key, ...values) =>
    change(d, {
      ...d.classChoice,
      picks: { ...d.classChoice.picks, [key]: values },
    });
  const edit = async (d, action) => {
    const owner = await loadClass(d.classChoice.id);
    return round(
      applyClass(d, d.classChoice, owner, undefined, d.level, owner, action)
        .updated,
    );
  };
  const entry = (d, id) => d.sheet.abilities.find((a) => a.contentId === id).id;
  const remove = (d, id) => edit(d, { remove: entry(d, id) });
  const gear = (d, ...items) => {
    const copy = structuredClone(d);
    copy.sheet.equipment.items = items.map((slug, i) => ({
      id: "item" + i,
      contentId: "item.relicother." + slug,
      active: true,
    }));
    return round(copy);
  };
  const stats = async (d) => (await resolveHero(d)).hero.statistics;
  const speeds = async (d) =>
    (await stats(d)).movement.map((m) => m.type + " " + m.speed).sort();
  const boots = "boots-of-speed";
  const env = "class.ranger.favored-environment";
  const ranger = await start("ranger");
  for (const [value, type] of [
    ["arctic", "Cold"],
    ["desert", "Fire"],
    ["swamp", "Toxic"],
  ]) {
    assert.deepEqual(
      (await stats(await pick(ranger, env, value))).resistances,
      [type],
      value,
    );
  }
  assert.deepEqual(
    (await stats(await pick(ranger, env, "forest"))).movementNotes,
    ["Ignore movement penalties from difficult zones"],
  );
  const coastal = await pick(ranger, env, "coastal");
  assert.deepEqual(await speeds(gear(coastal, boots)), ["Land 2", "Swim 1"]);
  const heroic = await catalog("heroic");
  const hydro = selectPath(
    heroic.find((o) => o.id === "archetype.hydromancer"),
  );
  const aquatic = (await changePaths(gear(coastal, boots), [hydro])).updated;
  assert.deepEqual(await speeds(aquatic), ["Land 2", "Swim 2"]);
  for (const [slug, type] of [
    ["webbed-boots", "Swim"],
    ["spider-climbing-boots", "Climb"],
    ["winged-boots", "Fly"],
  ]) {
    const existing = gear(ranger, boots, slug);
    existing.sheet.statistics.movement.push({ type, speed: 1 });
    assert.deepEqual(await speeds(existing), ["Land 2", type + " 2"].sort());
    const faster = structuredClone(existing);
    faster.sheet.statistics.movement[1].speed = 3;
    assert.deepEqual(await speeds(faster), ["Land 2", type + " 3"].sort());
  }
  const mountain = await pick(coastal, env, "mountain");
  assert.deepEqual(await speeds(mountain), ["Climb 1", "Land 1"]);
  const underground = await pick(mountain, env, "subterranean");
  assert.equal((await stats(underground)).vision, "Night Vision");
  for (const [item, vision] of [
    ["goggles-of-night", "Night Vision"],
    ["glasses-of-true-sight", "True Sight"],
  ])
    assert.equal(
      (await stats(gear(underground, item))).vision,
      vision + " · Blind Vision (1 zone)",
    );
  const pathfinder = "class.ranger.diverse-pathfinder";
  const extra = await edit(coastal, { learn: pathfinder });
  const two = await pick(
    await pick(extra, "talent:" + entry(extra, pathfinder), "environments"),
    env,
    "coastal",
    "desert",
  );
  assert.deepEqual((await stats(two)).resistances, ["Fire"]);
  const reduced = await remove(two, pathfinder);
  assert.deepEqual(reduced.classChoice.picks[env], ["coastal", "desert"]);
  assert.deepEqual((await stats(reduced)).resistances, []);
  const path = selectPath(
    heroic.find((o) => o.id === "archetype.ranger-multiclass"),
  );
  path.archetype.picks[env + ":0"] = "swamp";
  const multi = (
    await changePaths(await start("warrior", undefined, 7), [path])
  ).updated;
  assert.deepEqual((await stats(multi)).resistances, ["Toxic"]);

  const primal = "theme.nature.primal-talents";
  for (const choice of ["Climb", "Swim"]) {
    const hero = await edit(ranger, { learn: primal, choice });
    for (const [items, speed] of [
      [[], 1],
      [[boots], 2],
      [[boots, boots], 2],
    ]) {
      const equipped = gear(hero, ...items);
      assert.deepEqual(
        await speeds(equipped),
        [choice + " " + speed, "Land " + speed].sort(),
      );
      assert.deepEqual(equipped.sheet.statistics.movement, [
        { type: "Land", speed: 1 },
      ]);
    }
    for (const index of [0, 1]) {
      const pair = gear(hero, boots, boots);
      pair.sheet.equipment.items[index].active = false;
      assert.deepEqual(
        await speeds(round(pair)),
        [choice + " 2", "Land 2"].sort(),
      );
      assert.equal(pair.sheet.equipment.items.length, 2);
    }
    const inactive = gear(hero, boots);
    inactive.sheet.equipment.items[0].active = false;
    assert.deepEqual(await speeds(inactive), [choice + " 1", "Land 1"].sort());
    assert.deepEqual(await speeds(await remove(gear(hero, boots), primal)), [
      "Land 2",
    ]);
  }
  const climb = await edit(mountain, { learn: primal, choice: "Climb" });
  assert.deepEqual(await speeds(gear(climb, boots, "spider-climbing-boots")), [
    "Climb 2",
    "Land 2",
  ]);
  const attune = "subclass.druid.elementalist.elemental-attunement";
  const druid = await start("druid", "elementalist");
  for (const [value, type] of [
    ["air", "Lightning"],
    ["earth", "Physical"],
    ["fire", "Fire"],
    ["ice", "Cold"],
  ])
    assert.deepEqual(
      (await stats(await pick(druid, attune, value))).resistances,
      [type],
      value,
    );
  const water = gear(await pick(druid, attune, "water"), boots);
  assert.deepEqual(await speeds(water), ["Land 2", "Swim 2"]);
  assert.deepEqual((await stats(water)).movementNotes, ["Breathe underwater"]);
  const dual = "class.druid.dual-attunement";
  const both = await pick(
    await edit(water, { learn: dual }),
    attune,
    "earth",
    "water",
  );
  assert.deepEqual((await stats(both)).resistances, ["Physical"]);
  assert.deepEqual(await speeds(both), ["Land 2", "Swim 2"]);
  assert.deepEqual(await speeds(await remove(both, dual)), ["Land 2"]);
  const element = "subclass.summoner.elementals.elemental-alignment";
  const link = "class.summoner.elemental-link";
  const air = await pick(await start("summoner", "elementals"), element, "air");
  assert.deepEqual((await stats(air)).resistances, []);
  const linked = await edit(air, { learn: link });
  assert.deepEqual(await speeds(gear(linked, boots)), ["Fly 1", "Land 2"]);
  assert.deepEqual((await stats(linked)).resistances, ["Lightning"]);
  const earth = await pick(linked, element, "earth");
  const { hero } = await resolveHero(earth);
  assert.equal(hero.statistics.guard, 14);
  assert.equal(hero.resources.maxHP, 14);
  assert.deepEqual(hero.statistics.resistances, []);
  assert.deepEqual(await speeds(earth), ["Land 1"]);
  const fire = await pick(earth, element, "fire");
  assert.equal((await stats(fire)).guard, 12);
  assert.equal((await resolveHero(fire)).hero.resources.maxHP, 10);
  assert.deepEqual((await stats(fire)).resistances, ["Fire"]);
  const ice = await pick(fire, element, "ice");
  assert.deepEqual((await stats(ice)).resistances, ["Cold"]);
  assert.deepEqual((await stats(ice)).movementNotes, [
    "Ignore difficult zones",
  ]);
  const swim = gear(await pick(ice, element, "water"), boots);
  assert.deepEqual(await speeds(swim), ["Land 2", "Swim 1"]);
  assert.deepEqual((await stats(swim)).movementNotes, ["Breathe underwater"]);
  assert.deepEqual(await speeds(await remove(swim, link)), ["Land 2"]);

  const talent = "class.cleric.sanctified-energy";
  const cleric = await loadClass("class.cleric");
  for (const source of ["fixed", "learned", "gm"]) {
    const d =
      source === "fixed"
        ? await start("cleric", "invoker", 1)
        : await edit(await start("cleric", "shepherd"), {
            learn: talent,
            exception: source === "gm",
          });
    const key = "talent:" + entry(d, talent);
    const [choice] = classDetails(
      cleric,
      d.classChoice,
      d.level,
      d.sheet.abilities,
    ).damageChoices;
    assert.equal(choice.key, key);
    assert.equal(choice.value, undefined);
    assert.deepEqual((await stats(d)).resistances, []);
    const chosen = await pick(d, key, "Lightning");
    const advanced = await change(chosen, chosen.classChoice, 10);
    assert.deepEqual((await stats(advanced)).resistances, ["Lightning"]);
    const replaced = await pick(advanced, key, "Psychic");
    assert.deepEqual((await stats(replaced)).resistances, ["Psychic"]);
    const lost =
      source === "fixed"
        ? await change(replaced, {
            ...replaced.classChoice,
            subclassId: "subclass.cleric.shepherd",
          })
        : await remove(replaced, talent);
    assert.equal(lost.classChoice.picks[key], undefined);
    assert.deepEqual((await stats(lost)).resistances, []);
  }
  console.log(
    "Permanent class benefits, movement, relic stacking and deity damage choices verified",
  );
}
