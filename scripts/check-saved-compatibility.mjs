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
  const { changePaths, opportunities } = await load("classes.ts");
  const { loadClassInput } = await load("dualClass.tsx");
  const original = saveDraft(await slipperyHero(server));
  const tenth = (await changePaths(original, [], 10)).updated;
  const key = "legends-rise:hero:" + original.id;
  const json = localStorage.getItem(key);
  const definition = await loadClass(rogue.id);
  const features = [...definition.features];
  const replacement = "class.rogue.cheap-shot";
  const other = "class.warrior.indomitable";
  const { classChoice: choice } = original;
  const choose = (patch) => ({ ...choice, dual: { ...choice.dual, ...patch } });
  const transitions = [
    ["clear", choose({ thirdLevelFeatureId: undefined })],
    ["replacement", choose({ thirdLevelFeatureId: replacement }), replacement],
    ["other", choose({ thirdLevelFeatureId: other }), other],
    [
      "replace Warrior",
      { ...choose({ defenseClassId: rogue.id }), id: "class.bard" },
    ],
    [
      "replace Rogue",
      choose({ classId: "class.bard", equipmentClassId: warrior.id }),
    ],
    ["single", { id: warrior.id, picks: {} }],
    ["advance", undefined, undefined, 7],
    ["reduce", undefined, undefined, 2],
  ];
  assert.deepEqual((await resolveHero(original)).missing, []);
  try {
    rogue.thirdLevelFeatureId = replacement;
    for (const removed of [false, true]) {
      if (removed)
        definition.features.splice(
          features.findIndex((f) => f.id === third),
          1,
        );
      const historical = readDrafts().drafts.find((d) => d.id === original.id);
      const before = await resolveHero(historical);
      assert.equal(before.defense.owner, undefined);
      assert(before.missing.some((m) => m.includes(third)));
      await assert.rejects(changeClass(newDraft(), choice, 6));
      // The level-only shortcut must not carry an obsolete grant into mythical play.
      const advanced = await changePaths(tenth, [], 11);
      assert.equal(
        advanced.updated.classChoice.dual.thirdLevelFeatureId,
        undefined,
      );
      assert(advanced.lost.some((l) => l.includes("Vanish")));
      const independent = parseDraft(json);
      independent.sources.push({ kind: "Custom", id: "gift", name: "Gift" });
      const gift = { id: "extra", sourceId: "gift", contentId: third };
      independent.sheet.abilities.push(gift);
      const repair = await changeClass(
        independent,
        choose({ thirdLevelFeatureId: other }),
      );
      assert.deepEqual(
        repair.updated.sheet.abilities.filter((a) => a.contentId === third),
        [gift],
      );
      if (removed)
        assert(
          (await resolveHero(repair.updated)).missing.some((m) =>
            m.includes(third),
          ),
        );
      for (const [label, request, selected, level = 6] of transitions) {
        const { updated, lost } = request
          ? await changeClass(historical, request)
          : await changePaths(historical, [], level);
        assert.deepEqual(historical, JSON.parse(json));
        assert.equal(localStorage.getItem(key), json);
        assert(
          lost.some((l) => l.includes("Slippery")),
          label,
        );
        assert(
          lost.some((l) => l.includes("Vanish")),
          label,
        );
        assert.equal(updated.level, level);
        assert.equal(updated.classChoice.id, request?.id ?? choice.id);
        assert.equal(
          updated.classChoice.dual?.classId,
          (request ?? choice).dual?.classId,
        );
        assert.equal(
          updated.classChoice.dual?.thirdLevelFeatureId,
          selected,
          label,
        );
        const abilities = updated.sheet.abilities;
        assert(
          !abilities.some((a) =>
            [third, "class.rogue.vanish"].includes(a.contentId),
          ),
        );
        if (selected) assert(abilities.some((a) => a.contentId === selected));
        const tough = (d) =>
          d.sheet.abilities.find((a) => a.contentId === "class.warrior.tough");
        assert.deepEqual(
          tough(updated),
          label === "replace Warrior" ? undefined : tough(original),
        );
        assert.deepEqual(updated.customFeatures, original.customFeatures);
        assert.deepEqual(updated.adjustments, original.adjustments);
        assert.equal(updated.state.hp, 4);
        assert.equal(updated.state.temporaryHP, 2);
        assert.deepEqual(updated.state.expended, ["custom:star"]);
        const saved = saveDraft({ ...updated, id: crypto.randomUUID() });
        const imported = saveDraft({
          ...parseDraft(JSON.stringify(saved)),
          id: crypto.randomUUID(),
        });
        const after = await resolveHero(imported);
        assert.deepEqual(after.missing, [], label);
        assert.equal(
          opportunities(after.defense.classDetails, imported).some(
            (o) => o.kind === "Third-level feature",
          ),
          !!updated.classChoice.dual && level >= 3 && !selected,
          label,
        );
        if (label === "replacement") {
          await assert.rejects(changeClass(imported, choice));
          const owner = await loadClassInput(
            imported.classChoice,
            level,
            imported,
          );
          assert.throws(
            () =>
              applyClass(
                imported,
                imported.classChoice,
                owner,
                undefined,
                level,
                owner,
                { learn: "class.rogue.vanish" },
              ),
            /Unavailable talent/,
          );
        }
      }
    }
    // A dangling package reference cannot be chosen even if the ID still matches.
    rogue.thirdLevelFeatureId = third;
    await assert.rejects(changeClass(newDraft(), choice, 6));
    const reduced = await changePaths(original, [], 5);
    assert.equal(
      reduced.updated.classChoice.dual.thirdLevelFeatureId,
      undefined,
    );
    assert.deepEqual((await resolveHero(reduced.updated)).missing, []);
  } finally {
    rogue.thirdLevelFeatureId = third;
    definition.features.splice(0, definition.features.length, ...features);
  }
  console.log("Retired and deleted dual feature recovery passed");
}

// Build the historical record while its purchase is still legal.
export async function slipperyHero(server) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name);
  const { newDraft } = await load("drafts.ts");
  const { changeClass, applyClass } = await load("classes.ts");
  const { loadClassInput } = await load("dualClass.tsx");
  const choice = {
    id: "class.warrior",
    picks: {},
    dual: {
      classId: "class.rogue",
      defenseClassId: "class.warrior",
      equipmentClassId: "class.rogue",
      thirdLevelFeatureId: "class.rogue.slippery",
    },
  };
  let hero = (
    await changeClass({ ...newDraft(), name: "Retired feature" }, choice, 6)
  ).updated;
  const owner = await loadClassInput(choice, 6);
  for (const learn of ["class.warrior.tough", "class.rogue.vanish"])
    hero = applyClass(hero, choice, owner, undefined, 6, owner, {
      learn,
    }).updated;
  hero.state.hp = 4;
  hero.state.temporaryHP = 2;
  hero.adjustments = { guard: -1 };
  hero.customFeatures = [
    {
      id: "custom:star",
      custom: {
        name: "Star",
        type: "Reaction",
        body: { descriptor: "", effect: "Protect an ally." },
      },
    },
  ];
  hero.state.expended = [
    "custom:star",
    hero.sheet.abilities.find((a) => a.contentId === "class.rogue.vanish").id,
    "grant:class.rogue.slippery",
  ];
  return hero;
}
