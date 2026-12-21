import assert from "node:assert/strict";

export async function checkMagesmith(server, ancestries) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name);
  const { applyClass, changeClass, classDetails } = await load("classes.ts");
  const { loadClass, loadAbilities } = await load("abilities.tsx");
  const { learnUpgrade, removeUpgrade } = await load("upgrades.ts");
  const { newDraft, parseDraft } = await load("drafts.ts");
  const { changeAncestry } = await load("ancestry.ts");
  const { resolveHero } = await load("resolve.ts");
  const owner = await loadClass("class.magesmith");
  const round = (d) => parseDraft(JSON.stringify(d));
  const base = changeAncestry(
    {
      ...newDraft(),
      name: "Mira Stone",
      experiences: ["Royal Scout", "Mountain Guide"],
    },
    ancestries,
    { primary: "ancestry.dwarf" },
  ).updated;
  const start = async (level, sub = owner.subclasses[0]) =>
    round(
      (
        await changeClass(
          base,
          { id: owner.id, subclassId: sub.id, picks: {} },
          level,
        )
      ).updated,
    );
  const plan = (d) =>
    classDetails(owner, d.classChoice, d.level, d.sheet.abilities, d.sources)
      .upgrades;
  const learn = (d, u) => round(learnUpgrade(d, plan(d), u));
  const edit = (d, e) =>
    applyClass(d, d.classChoice, owner, undefined, d.level, owner, e);
  const extra = (d) =>
    round(edit(d, { learn: "class.magesmith.additional-upgrades" }).updated);
  const acquired = (d) => d.sheet.abilities.filter((a) => a.upgradeSlot);
  const catalog = owner.reference.upgrades;
  assert.equal(catalog.length, 17);
  const basic = catalog.filter((u) => !u.minimumTier);
  assert.equal(basic.length, 10);
  for (const sub of owner.subclasses) {
    for (const [level, count] of [
      [1, 4],
      [4, 4],
      [5, 5],
      [7, 5],
      [8, 6],
      [10, 6],
    ]) {
      const p = plan(await start(level, sub));
      assert.equal(p.remaining.length, count);
      assert.equal(catalog.filter(p.offer).length, level < 5 ? 10 : 17);
    }
  }
  const five = await start(5);
  const before = (await resolveHero(five)).hero;
  const powers = [];
  for (const u of catalog) {
    const d = learn(five, u);
    const [entry] = acquired(d);
    assert.equal(plan(d).acquired[0].slot.tier, u.minimumTier ?? 1);
    assert.throws(() => learn(d, u));
    const [definition] = await loadAbilities([entry]);
    assert.equal(definition.name, u.name);
    if (definition.wielder) {
      assert.equal(definition.wielder.type, "Maneuver");
      assert.ok(!definition.wielder.encounter);
      powers.push(definition.wielder.name);
    }
    const { hero } = await resolveHero(d);
    assert.deepEqual(hero.resources, before.resources);
    assert.deepEqual(hero.statistics, before.statistics);
    assert.equal(hero.abilities.length, before.abilities.length + 1);
    assert.deepEqual(round(removeUpgrade(d, entry)), five);
  }
  assert.deepEqual(powers, [
    "Destruction Field",
    "Dimensional Step",
    "Gravity Field",
  ]);
  const higher = catalog.filter((u) => u.minimumTier);
  const partial = learn(five, higher[0]);
  assert.equal(plan(partial).remaining.length, 4);
  assert.throws(() => learn(partial, higher[1]));
  const full = basic.slice(0, 4).reduce(learn, partial);
  assert.equal(plan(full).remaining.length, 0);
  const exception = round(
    edit(full, {
      learn: "class.magesmith.additional-upgrades",
      exception: true,
    }).updated,
  );
  assert.equal(plan(exception).remaining.filter((s) => s.optional).length, 2);
  const advanced = round(
    (await changeClass(exception, exception.classChoice, 8)).updated,
  );
  assert.deepEqual(
    plan(advanced).remaining.map((s) => s.tier),
    [3, 2, 2],
  );
  const master = await start(9);
  assert.equal(
    plan(
      round(edit(master, { learn: "class.magesmith.master-upgrader" }).updated),
    ).slots.length,
    6,
  );
  const eight = learn(
    round((await changeClass(full, full.classChoice, 8)).updated),
    higher[1],
  );
  eight.customFeatures = [
    {
      id: "custom:light",
      custom: {
        name: "Light",
        body: "A glow.",
        type: "Action",
        encounter: true,
      },
    },
  ];
  eight.sheet.equipment.items.push({ id: "lens", name: "Lens" });
  eight.state.expended = ["custom:light"];
  eight.state.temporaryHP = 2;
  const reduced = await changeClass(eight, eight.classChoice, 4);
  assert.deepEqual(acquired(round(reduced.updated)), acquired(full).slice(1));
  assert.deepEqual(reduced.updated.customFeatures, eight.customFeatures);
  assert.deepEqual(
    reduced.updated.sheet.equipment.items,
    eight.sheet.equipment.items,
  );
  assert.deepEqual(reduced.updated.state.expended, eight.state.expended);
  assert.equal(reduced.updated.state.temporaryHP, 2);
  for (const u of higher.slice(0, 2))
    assert.ok(reduced.lost.some((l) => l.includes(u.name)));
  const switched = await changeClass(full, {
    ...full.classChoice,
    subclassId: owner.subclasses.at(-1).id,
  });
  assert.deepEqual(acquired(round(switched.updated)), acquired(full));
  const changed = await changeClass(full, { id: "class.warrior", picks: {} });
  assert.equal(acquired(round(changed.updated)).length, 0);
  assert.ok(changed.lost.some((l) => l.includes(higher[0].name)));
  const repeated = basic.slice(4, 8).reduce(learn, extra(extra(full)));
  const copies = repeated.sheet.abilities.filter(
    (a) => a.contentId === "class.magesmith.additional-upgrades",
  );
  assert.equal(copies.length, 2);
  assert.equal(plan(repeated).remaining.length, 0);
  const removed = edit(repeated, { remove: copies[0].id });
  assert.deepEqual(acquired(round(removed.updated)), [
    ...acquired(full),
    ...acquired(repeated).slice(-2),
  ]);
  assert.ok(removed.lost.some((l) => l.includes(basic[4].name)));
  const six = extra(
    round((await changeClass(repeated, repeated.classChoice, 6)).updated),
  );
  assert.equal(plan(six).remaining.length, 2);
  assert.equal(plan(six).offer(higher[1]).tier, 2);
  const invalid = structuredClone(full);
  acquired(invalid)[0].upgradeSlot = acquired(invalid)[1].upgradeSlot;
  assert.throws(() => round(invalid));
  console.log(
    "Magesmith upgrades, progression, combat and reconciliation passed",
  );
}
