import assert from "node:assert/strict";

// Mutate only the test loader's in-memory definitions, after serializing the heroes.
export async function checkRulesUpdate(server) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name);
  const { newDraft, parseDraft, saveDraft, readDrafts } =
    await load("drafts.ts");
  const { changeClass, changeMythicalTalents } = await load("classes.ts");
  const { resolveHero } = await load("resolve.ts");
  const { applyRules } = await load("rulesUpdate.ts");
  const { loadClass } = await load("abilities.tsx");
  const { changeAncestry } = await load("ancestry.ts");
  const { ancestries } = await server.ssrLoadModule(
    "/src/content/ancestries/index.ts",
  );
  const { companions } = await server.ssrLoadModule(
    "/src/content/companions.ts",
  );
  const { relicOther } = await server.ssrLoadModule(
    "/src/content/equipment/relicOther.tsx",
  );
  const { preview } = await server.ssrLoadModule(
    "/src/pages/CharacterSheet/advancement.ts",
  );
  const make = async (name, level = 2, options = {}, draft = newDraft()) =>
    (
      await changeClass(
        draft,
        { id: "class." + name, picks: {}, ...options },
        level,
      )
    ).updated;
  const w = await loadClass("class.warrior");
  const magic = (await loadClass("class.arcanist")).features.find(
    (f) => f.magic,
  ).magic;
  const speed = (await loadClass("class.seeker")).features.find((f) =>
    f.id.endsWith("seeker-speed"),
  ).benefit;
  const fury = (await loadClass("class.furyspawn")).features.find(
    (f) => f.benefit?.counter,
  );
  const bracers = relicOther.find((i) => i.id.endsWith("bracers-of-defense"));
  // Choose deltas against the real class. The expected arithmetic is independent
  // of classDetails and the counter reconciliation under test.
  const { hp: base, recoveries } = w.stats;
  const increased = base + 4,
    reduced = base - 4;
  const portrait =
    "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==";
  const planning = parseDraft(JSON.stringify({ ...newDraft(), portrait }));
  const warrior = await make("warrior", 2, {}, planning);
  assert.equal(warrior.portrait, undefined);
  assert.equal(warrior.sheet.portrait, portrait);
  assert.throws(() => parseDraft(JSON.stringify({ ...warrior, portrait })));
  assert.throws(() => parseDraft(JSON.stringify({ ...planning, portrait: 1 })));
  const changed = changeAncestry(warrior, ancestries, {
    primary: "ancestry.dwarf",
  }).updated;
  const reclassed = await make("rogue", 2, {}, changed);
  const advanced = (await preview(reclassed)).updated;
  const lowered = (await preview(advanced, 1)).updated;
  for (const draft of [changed, reclassed, advanced, lowered])
    assert.equal(parseDraft(JSON.stringify(draft)).sheet.portrait, portrait);
  const hero = structuredClone(warrior);
  hero.state.temporaryHP = 5;
  hero.state.gold = 2.5;
  hero.sources.push({ kind: "Custom", id: "gift", name: "Gift" });
  hero.sheet.abilities.push(
    { id: "mine", sourceId: "gift", custom: { name: "Mine", body: "Test" } },
    {
      id: "other",
      sourceId: "gift",
      contentId: "class.warrior.interrupt-attack",
    },
  );
  hero.state.aligned = [0];
  hero.sheet.experiences.push("Sailor");
  hero.state.expended = [hero.sheet.abilities[0].id, "other", "mine"];
  hero.abilityOrder = { Action: [...hero.state.expended] };
  hero.sheet.resources.extras.push({
    id: "custom:pool",
    label: "Reserve",
    max: 8,
  });
  hero.state.extras["custom:pool"] = 4;
  hero.sheet.equipment.weapons.push({ id: "custom:staff", name: "Staff" });
  hero.notes.identity = "Leave intact";
  hero.adjustments = { maxHP: 3, notes: "GM grant" };
  hero.overrides.guard = 17;
  hero.state.hp = base + 3;
  const mage = await make("arcanist", 1);
  const seeker = await make("seeker", 4);
  const spawn = await make("furyspawn");
  spawn.state.extras["grant:" + fury.id] = 3;
  const dwarf = await make(
    "warrior",
    2,
    {},
    changeAncestry(newDraft(), ancestries, { primary: "ancestry.dwarf" })
      .updated,
  );
  const dual = await make("warrior", 3, {
    dual: {
      classId: "class.rogue",
      defenseClassId: "class.warrior",
      equipmentClassId: "class.rogue",
      thirdLevelFeatureId: "class.rogue.slippery",
    },
  });
  const myth = (
    await changeMythicalTalents(await make("warrior", 11), [
      { slot: "mythical:11", contentId: "mythical.fortitude" },
    ])
  ).updated;
  const summon = await make("summoner", 9, {
    subclassId: "subclass.summoner.angels",
  });
  summon.state.companions = { major: { hp: 30, temporaryHP: 4 } };
  const relic = structuredClone(warrior);
  relic.sheet.equipment.items.push({
    id: "br",
    contentId: bracers.id,
    active: true,
  });
  const round = (d) => parseDraft(JSON.stringify(d));
  for (const draft of [
    hero,
    mage,
    seeker,
    spawn,
    dwarf,
    dual,
    myth,
    summon,
    relic,
  ]) {
    assert.deepEqual((await resolveHero(round(draft))).changes, []);
  }
  const saved = saveDraft(hero);
  const raw = () => localStorage.getItem("legends-rise:hero:" + hero.id);
  const original = raw();
  const restore = [];
  function patch(target, key, value) {
    const old = target[key];
    restore.push(() => {
      target[key] = old;
    });
    target[key] = value;
  }
  async function adopt(draft, labels) {
    const input = round(draft);
    const baseline = structuredClone(input);
    const { changes, missing } = await resolveHero(input);
    assert.deepEqual(missing, []);
    const chosen = changes.filter((c) => labels.includes(c.label));
    assert.deepEqual(
      chosen.map((c) => c.label),
      labels,
    );
    const updated = round(applyRules(input, chosen));
    assert.deepEqual(input, baseline);
    assert.equal(raw(), original);
    assert.ok(
      !(await resolveHero(updated)).changes.some((c) =>
        labels.includes(c.label),
      ),
    );
    return updated;
  }
  try {
    patch(w.stats, "hp", increased);
    patch(w.stats, "recoveries", recoveries + 2);
    const input = readDrafts().drafts.find((d) => d.id === saved.id);
    assert.deepEqual(
      (await resolveHero(input)).changes.map((c) => [c.saved, c.published]),
      [
        [String(base), String(increased)],
        [String(recoveries), String(recoveries + 2)],
      ],
    );
    const updated = await adopt(input, ["Base HP", "Base recoveries"]);
    const expected = round(input);
    expected.sheet.resources.maxHP = increased;
    expected.sheet.resources.recoveries = recoveries + 2;
    expected.state.hp = increased + 3;
    expected.state.recoveries = recoveries + 2;
    assert.deepEqual(updated, expected);
    assert.deepEqual((await preview(input)).replacements.slice(0, 2), [
      `Base HP · ${base} → ${increased}`,
      `Base recoveries · ${recoveries} → ${recoveries + 2}`,
    ]);
    const authored = round(hero);
    authored.sheet.resources.maxHP = 57;
    assert.equal(
      (await adopt(authored, ["Base recoveries"])).sheet.resources.maxHP,
      57,
    );
    delete authored.classChoice;
    assert.deepEqual((await resolveHero(authored)).changes, []);
    for (const complex of [dual, myth]) {
      const changes = (await resolveHero(round(complex))).changes;
      assert.ok(changes.length && changes.every((c) => !c.apply));
      assert.throws(() => applyRules(complex, changes));
    }
    assert.equal((await adopt(dwarf, ["Base HP"])).state.hp, dwarf.state.hp);
    const equipped = await adopt(relic, ["Base HP"]);
    assert.deepEqual(equipped.sheet.equipment, round(relic).sheet.equipment);
    assert.equal(equipped.state.hp, base);
    const unsafe = round(hero);
    unsafe.adjustments.maxHP = Number.MAX_SAFE_INTEGER;
    const candidate = await resolveHero(unsafe);
    assert.throws(
      () => applyRules(unsafe, candidate.changes),
      /Unsupported maximum/,
    );
    const reordered = round(warrior);
    reordered.sheet.statistics.armorTraining.reverse();
    assert.ok(
      !(await resolveHero(reordered)).changes.some(
        (c) => c.label === "Armor training",
      ),
    );
    patch(w.stats, "hp", reduced);
    for (const [hp, expected] of [
      [base, reduced],
      [base - 7, base - 7],
      [base - 1, base - 1],
      [base + 10, base + 10],
    ]) {
      const draft = round(warrior);
      draft.state.hp = hp;
      assert.equal((await adopt(draft, ["Base HP"])).state.hp, expected);
    }
    patch(magic.mana, "1", 5);
    const caster = await adopt(mage, ["Base mana"]);
    assert.equal(caster.state.mana, 5);
    assert.deepEqual(caster.sheet.abilities, round(mage).sheet.abilities);
    patch(speed, "speed", 3);
    const faster = await adopt(seeker, ["Land speed"]);
    assert.equal(faster.sheet.statistics.movement[0].speed, 4);
    assert.equal(faster.sheet.statistics.classSpeedBonus, 3);
    patch(w.stats, "armor", [...w.stats.armor, "Mystic robes"]);
    patch(w.stats, "weapons", [...w.stats.weapons, "Simple weapons"]);
    const trained = await adopt(hero, ["Weapon training", "Armor training"]);
    assert.deepEqual(trained.sheet.statistics.armorTraining, w.stats.armor);
    assert.deepEqual(trained.sheet.statistics.weaponTraining, w.stats.weapons);
    patch(w.stats, "armor", ["Light armor"]);
    assert.equal(
      (await resolveHero(round(hero))).changes.find(
        (c) => c.label === "Armor training",
      ).apply,
      undefined,
    );
    patch(bracers.benefit, "guard", 3);
    patch(w.stats, "defenses", ["Spirit"]);
    const live = (await resolveHero(round(relic))).hero;
    assert.deepEqual([live.statistics.guard, live.statistics.spirit], [13, 11]);
    const summoner = await loadClass("class.summoner");
    patch(summoner.stats, "hp", 24);
    const changedSummon = await adopt(summon, ["Base HP"]);
    assert.deepEqual(changedSummon.state.companions, summon.state.companions);
    patch(companions.major, "hp", 12);
    const profile = await resolveHero(round(summon));
    assert.equal(profile.companions.major.maxHP, 36);
    assert.deepEqual(summon.state.companions.major, { hp: 30, temporaryHP: 4 });
    patch(fury.benefit, "counter", undefined);
    const retired = await resolveHero(round(spawn));
    assert.deepEqual(retired.withheld, ["Fury"]);
    assert.deepEqual(retired.hero.resources.extras, []);
    assert.equal(spawn.state.extras["grant:" + fury.id], 3);
    const pool = round(warrior);
    pool.sheet.resources.mana = 4;
    pool.state.mana = 3;
    assert.equal((await resolveHero(pool)).hero.resources.mana, undefined);
    assert.equal(pool.state.mana, 3);
    const staff = round(pool);
    staff.sheet.equipment.items.push({
      id: "staff",
      active: true,
      contentId: "item.relicimplements.staff-of-the-mage",
    });
    assert.equal((await resolveHero(staff)).hero.resources.mana, 1);
    const adjusted = round(pool);
    adjusted.adjustments = { mana: 2 };
    assert.equal((await resolveHero(adjusted)).hero.resources.mana, 2);
    const zero = round(mage);
    zero.sheet.resources.mana = 0;
    assert.equal((await resolveHero(zero)).hero.resources.mana, 0);
    assert.equal(raw(), original);
    console.log(
      "Restricted rules updates, deferral, resource providers and preservation passed.",
    );
  } finally {
    for (const undo of restore.reverse()) undo();
  }
}
