import assert from "node:assert/strict";

// Use the draft suite's in-memory storage and the test server's module graph.
// Change the loaded owners only after saving. Never edit published files.
export async function checkSavedCompatibility(server) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name);
  const { newDraft, saveDraft, parseDraft, readDrafts } =
    await load("drafts.ts");
  const { changeClass, applyClass, changeMythicalTalents } =
    await load("classes.ts");
  const { resolveHero } = await load("resolve.ts");
  const { loadClass } = await load("abilities.tsx");
  const { dualPackages } = await server.ssrLoadModule(
    "/src/content/dualClass.ts",
  );
  const { mythicalTalents } = await server.ssrLoadModule(
    "/src/content/mythicalTalents.tsx",
  );
  const warrior = await loadClass("class.warrior");
  const rogue = dualPackages.find((p) => p.id === "class.rogue");
  const start = async (name, level, dual) =>
    (
      await changeClass(
        { ...newDraft(), name },
        { id: "class.warrior", picks: {}, dual },
        level,
      )
    ).updated;
  async function buy(name, learn) {
    const d = await start(name, 2);
    return applyClass(d, d.classChoice, warrior, undefined, 2, warrior, {
      learn,
    }).updated;
  }
  const dual = await start("Slippery", 3, {
    classId: "class.rogue",
    defenseClassId: "class.warrior",
    equipmentClassId: "class.rogue",
    thirdLevelFeatureId: "class.rogue.slippery",
  });
  const flight = { slot: "mythical:11", contentId: "mythical.flight" };
  const myth = (
    await changeMythicalTalents(await start("Flight", 11), [flight])
  ).updated;
  const cases = [
    [dual, "class.rogue.slippery"],
    [myth, "mythical.flight"],
    [
      await buy("Removed", "class.warrior.unmatched-precision"),
      "class.warrior.unmatched-precision",
    ],
    [await buy("Prerequisite", "class.warrior.tough"), "class.warrior.tough"],
    [
      await buy("Grant", "class.warrior.greater-interrupt"),
      "class.warrior.greater-interrupt",
    ],
  ];
  for (const [d] of cases) {
    d.state.hp = 3;
    d.state.expended = [d.sheet.abilities[0].id];
    d.adjustments = { guard: -1 };
    assert.deepEqual((await resolveHero(d)).missing, []);
    saveDraft(d);
  }
  const backups = cases.map(([d]) =>
    localStorage.getItem("legends-rise:hero:" + d.id),
  );
  const tough = warrior.talents.find((t) => t.id === "class.warrior.tough");
  const interrupt = warrior.features.find(
    (f) => f.id === "class.warrior.interrupt-attack",
  );
  const third = rogue.thirdLevelFeatureId,
    level = interrupt.level;
  const talents = [...warrior.talents],
    mythical = [...mythicalTalents];
  assert.equal(third, "class.rogue.slippery");
  assert.equal(tough.requiresSubclass, undefined);
  try {
    rogue.thirdLevelFeatureId = "class.rogue.cheap-shot";
    mythicalTalents.splice(
      mythical.findIndex((t) => t.id === flight.contentId),
      1,
    );
    warrior.talents.splice(
      talents.findIndex((t) => t.id === "class.warrior.unmatched-precision"),
      1,
    );
    tough.requiresSubclass = "subclass.warrior.juggernaut";
    interrupt.level = 8;
    const library = readDrafts();
    for (const [i, [d, expected]] of cases.entries()) {
      const json = backups[i];
      const loaded = library.drafts.find((h) => h.id === d.id);
      assert.deepEqual(loaded, JSON.parse(json), expected);
      const imported = saveDraft({
        ...parseDraft(json),
        id: crypto.randomUUID(),
      });
      assert.notEqual(imported.id, d.id);
      for (const hero of [loaded, imported]) {
        const result = await resolveHero(hero);
        assert(
          result.missing.some((m) => m.includes(expected)),
          expected,
        );
        if (d === myth)
          assert(
            !result.hero.statistics.movement.some((m) => m.type === "Fly"),
          );
        if (d === dual) assert.equal(result.defense.owner, undefined);
        assert.deepEqual(
          { ...hero, id: d.id, modifiedAt: loaded.modifiedAt },
          JSON.parse(json),
        );
      }
      assert.equal(localStorage.getItem("legends-rise:hero:" + d.id), json);
    }
    await assert.rejects(changeClass(newDraft(), dual.classChoice, 3));
    await assert.rejects(
      changeMythicalTalents(await start("New", 11), [flight]),
    );
  } finally {
    rogue.thirdLevelFeatureId = third;
    mythicalTalents.splice(0, mythicalTalents.length, ...mythical);
    warrior.talents.splice(0, warrior.talents.length, ...talents);
    delete tough.requiresSubclass;
    interrupt.level = level;
  }
  console.log(
    "Five historical save, eligibility and import experiments passed",
  );
}
