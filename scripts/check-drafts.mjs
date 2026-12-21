import assert from "node:assert/strict";

export async function checkDrafts(server) {
  const {
    newDraft,
    parseDraft,
    saveDraft,
    readDrafts,
    fromCharacter,
    sheetConfig,
  } = await server.ssrLoadModule("/src/character/drafts.ts");
  const data = new Map();
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      get length() {
        return data.size;
      },
      key: (i) => [...data.keys()][i],
      getItem: (key) => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, value),
    },
  });
  try {
    const empty = newDraft();
    saveDraft(empty);
    const bard = {
      ...newDraft(),
      name: "Ari",
      level: 5,
      notes: { magic: "Ask GM" },
      overrides: { guard: 14 },
      sources: [
        { id: "bard", kind: "Class", contentId: "class.bard" },
        {
          id: "first",
          kind: "Theme",
          sourceId: "bard",
          contentId: "theme.arcane",
        },
        { id: "second", kind: "Theme", sourceId: "bard" },
        { id: "bonus", kind: "Custom" },
        {
          id: "style",
          kind: "Fighting Style",
          sourceId: "bonus",
          contentId: "style.skirmish",
        },
        { id: "air", kind: "Magic Tradition", sourceId: "bonus" },
      ],
    };
    saveDraft(bard);
    assert.deepEqual(readDrafts().drafts, [empty, bard]);
    const loaded = readDrafts().drafts[1];
    const edited = { ...loaded, name: "Renamed" };
    saveDraft(edited, loaded);
    assert.throws(() => saveDraft(bard, loaded));
    assert.throws(() => saveDraft(bard));
    for (const changes of [
      { version: 2 },
      { level: 11 },
      { notes: { magic: [] } },
      { overrides: { guard: "10" } },
      { sources: [bard.sources[1]] },
      { sources: [bard.sources[0], bard.sources[0]] },
    ]) {
      assert.throws(() => parseDraft(JSON.stringify({ ...bard, ...changes })));
    }
    data.set("legends-rise:hero:broken", "{");
    assert.ok(readDrafts().warning);
    assert.deepEqual(readDrafts().drafts, [empty, edited]);
    assert.equal(data.get("legends-rise:hero:broken"), "{");

    const { vesper } = await server.ssrLoadModule("/src/character/vesper.ts");
    const { checkReferences } = await server.ssrLoadModule(
      "/src/character/references.ts",
    );
    const full = fromCharacter(structuredClone(vesper));
    assert.deepEqual(sheetConfig(full), vesper.config);
    full.sheet.abilities.push({
      id: "personal",
      sourceId: "class",
      custom: {
        name: "Personal",
        body: { descriptor: "A custom card", effect: "Custom text" },
        encounter: true,
        type: "Action",
      },
    });
    full.sheet.equipment.items.push({ id: "token", name: "Keepsake" });
    full.state.miscellaneousGear = "Journal\nMap";
    full.state.expended = ["personal"];
    full.state.hp = 7;
    full.state.quantities = { token: 2 };
    full.overrides.guard = 15;
    saveDraft(full);
    const reloaded = readDrafts().drafts.at(-1);
    assert.deepEqual(reloaded, full);
    assert.equal(sheetConfig(reloaded).statistics.guard, 15);
    assert.equal(full.sheet.statistics.guard, 12);
    assert.deepEqual(await checkReferences(reloaded.sheet), []);
    const unavailable = structuredClone(full);
    unavailable.sheet.abilities[0].contentId = "spell.air.missing";
    unavailable.sheet.equipment.armor[0].contentId = "item.armor.missing";
    const restored = parseDraft(JSON.stringify(unavailable));
    assert.deepEqual(await checkReferences(restored.sheet), [
      "spell.air.missing",
      "item.armor.missing",
    ]);
    assert.deepEqual(restored, unavailable);
    for (const change of [
      (hero) => (hero.state.miscellaneousGear = []),
      (hero) => (hero.state.hp = null),
      (hero) => (hero.sheet.equipment.equippedIds = ["missing"]),
      (hero) => (hero.sheet.attacks[0].weaponId = "missing"),
      (hero) => (hero.sheet.abilities[0].sourceId = "missing"),
      (hero) => (hero.sheet.abilities.at(-1).custom.body.effect = {}),
      (hero) => (hero.sheet.equipment.alignmentCapacity = 1e9),
    ]) {
      const invalid = structuredClone(full);
      change(invalid);
      assert.throws(() => parseDraft(JSON.stringify(invalid)));
    }
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  }
}
