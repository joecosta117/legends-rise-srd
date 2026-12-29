import { checkRulesUpdate } from "./check-rules-update.mjs";
import { checkPregeneratedHeroes } from "./check-pregenerated-heroes.mjs";
import { checkSavedCompatibility } from "./check-saved-compatibility.mjs";
import assert from "node:assert/strict";

export async function checkDrafts(server) {
  const {
    acquiredExperiences,
    newDraft,
    parseDraft,
    saveDraft,
    saveFailureReason,
    deleteDraft,
    duplicateDraft,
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
      removeItem: (key) => data.delete(key),
      setItem: (key, value) => data.set(key, value),
    },
  });
  try {
    const empty = newDraft();
    // Older records can be opened without writing metadata back to storage.
    data.set("legends-rise:hero:" + empty.id, JSON.stringify(empty));
    assert.deepEqual(readDrafts().drafts, [empty]);
    const savedEmpty = saveDraft(empty, empty);
    assert.ok(Date.parse(savedEmpty.modifiedAt));
    assert.equal(empty.modifiedAt, undefined);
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
    const savedBard = saveDraft(bard);
    assert.deepEqual(readDrafts().drafts, [savedEmpty, savedBard]);
    const loaded = readDrafts().drafts[1];
    const edited = { ...loaded, name: "Renamed" };
    const savedEdit = saveDraft(edited, loaded);
    assert.throws(() => deleteDraft(loaded));
    // Only classified draft failures and browser exceptions get a specific cause.
    const reason = (pattern) => (error) =>
      pattern.test(saveFailureReason(error));
    assert.throws(
      () => saveDraft({ ...savedEdit, level: -1 }, savedEdit),
      reason(/Invalid hero draft/),
    );
    assert.throws(() => saveDraft(bard, loaded), reason(/saved copy changed/));
    assert.throws(() => saveDraft(bard), reason(/ID already exists/));
    const recordKey = "legends-rise:hero:" + savedEdit.id;
    const bardJSON = data.get(recordKey);
    data.set(recordKey, "{");
    assert.throws(
      () => saveDraft(edited, savedEdit),
      reason(/could not be read/),
    );
    assert.equal(data.get(recordKey), "{");
    data.delete(recordKey);
    assert.throws(
      () => saveDraft(edited, savedEdit),
      reason(/no longer in browser storage/),
    );
    assert(!data.has(recordKey));
    data.set(recordKey, bardJSON);
    assert.match(
      saveFailureReason(new DOMException("", "QuotaExceededError")),
      /storage limit reached/,
    );
    assert.match(
      saveFailureReason(new DOMException("", "SecurityError")),
      /access is blocked/,
    );
    assert.match(
      saveFailureReason(new Error("QuotaExceededError")),
      /^Check browser storage/,
    );
    for (const changes of [
      { version: 2 },
      { level: Number.MAX_SAFE_INTEGER + 1 },
      { experiences: ["Pilot", null] },
      { gmExperiences: "Extra" },
      { trainedExperiences: [{}] },
      { notes: { magic: [] } },
      { overrides: { guard: "10" } },
      { adjustments: { mana: 1.5 } },
      { adjustments: { unknown: 2 } },
      { adjustments: { notes: 3 } },
      { adjustments: { guard: "1" } },
      { sources: [bard.sources[1]] },
      { sources: [bard.sources[0], bard.sources[0]] },
    ]) {
      assert.throws(() => parseDraft(JSON.stringify({ ...bard, ...changes })));
    }
    data.set("legends-rise:hero:broken", "{");
    assert.ok(readDrafts().warning);
    assert.deepEqual(readDrafts().unreadable, [{ id: "broken", json: "{" }]);
    for (const json of [
      "",
      "  <script>not JSON</script>\n",
      JSON.stringify(savedEdit),
      JSON.stringify({ ...savedEdit, version: 2 }),
    ]) {
      data.set("legends-rise:hero:broken", json);
      assert.deepEqual(readDrafts().unreadable, [{ id: "broken", json }]);
      assert.equal(data.get("legends-rise:hero:broken"), json);
    }
    data.set("legends-rise:hero:broken", "{");
    assert.deepEqual(readDrafts().drafts, [savedEmpty, savedEdit]);
    assert.equal(data.get("legends-rise:hero:broken"), "{");

    const { vesper } = await server.ssrLoadModule("/src/character/vesper.ts");
    const { checkReferences } = await server.ssrLoadModule(
      "/src/character/references.ts",
    );
    const full = fromCharacter(structuredClone(vesper));
    assert.deepEqual(sheetConfig(full), vesper.config);
    // Constrained gameplay values have no calculated upper bound here.
    for (const make of [
      ...["hp", "temporaryHP", "recoveries", "mana", "heroPoints"].map(
        (key) => (n) => ({ [key]: n }),
      ),
      (n) => ({ extras: { fury: n } }),
      (n) => ({ quantities: { potion: n } }),
      (n) => ({ aligned: [n] }),
      (n) => ({ companions: { major: { hp: n } } }),
      (n) => ({ companions: { beast: { hp: 4, temporaryHP: n } } }),
    ]) {
      const hero = (n) => ({ ...full, state: { ...full.state, ...make(n) } });
      for (const bad of [-1, 0.5, Number.MAX_SAFE_INTEGER + 1]) {
        assert.throws(() => parseDraft(JSON.stringify(hero(bad))), /counter/);
        assert.throws(() => saveDraft(hero(bad)), /Invalid hero draft/);
      }
      for (const n of [NaN, Infinity, -Infinity])
        assert.throws(() => saveDraft(hero(n)), /Invalid hero draft/);
      const overflow = JSON.stringify(hero("overflow")).replace(
        '"overflow"',
        "1e400",
      );
      assert.throws(() => parseDraft(overflow), /counter/);
      for (const n of [0, Number.MAX_SAFE_INTEGER])
        assert.deepEqual(parseDraft(JSON.stringify(hero(n))), hero(n));
    }
    const homebrew = {
      ...full,
      adjustments: { maxHP: -4, mana: -1 },
      overrides: { guard: -2 },
      state: { ...full.state, gold: 3.25, hp: 400, extras: { unusual: 800 } },
    };
    assert.deepEqual(parseDraft(JSON.stringify(homebrew)), homebrew);
    homebrew.state.gold = -0.25;
    assert.throws(() => parseDraft(JSON.stringify(homebrew)), /state.gold/);
    const keyForRepair = "legends-rise:hero:" + full.id;
    const originalJSON = JSON.stringify(
      { ...full, state: { ...full.state, hp: -1.5 } },
      null,
      2,
    );
    data.set(keyForRepair, originalJSON);
    const library = readDrafts();
    assert.equal(library.repairs.length, 1);
    assert.equal(library.repairs[0].json, originalJSON);
    assert.match(library.repairs[0].issue, /state.hp/);
    assert(!library.drafts.some((d) => d.id === full.id));
    assert.throws(() => saveDraft(full));
    assert.equal(data.get(keyForRepair), originalJSON);
    data.delete(keyForRepair);

    const mythic = saveDraft({
      ...full,
      level: 15,
      mythicalTalents: [
        { slot: "mythical:11", contentId: "mythical.hero" },
        {
          slot: "mythical:15",
          contentId: "mythical.magic",
          spellId: "spell.fire.fireball",
        },
      ],
    });
    assert.deepEqual(readDrafts().drafts.at(-1), mythic);
    const mythicCopy = duplicateDraft(mythic, readDrafts().drafts);
    assert.deepEqual(mythicCopy.mythicalTalents, mythic.mythicalTalents);
    const config = sheetConfig(mythic);
    assert.deepEqual(
      fromCharacter({ config, state: mythic.state }).mythicalTalents,
      mythic.mythicalTalents,
    );
    deleteDraft(mythicCopy);
    deleteDraft(mythic);
    full.sheet.abilities.push({
      id: "personal",
      sourceId: "class",
      custom: {
        name: "Personal",
        experienceChoices: 1,
        body: { descriptor: "A custom card", effect: "Custom text" },
        encounter: true,
        type: "Action",
      },
    });
    full.sheet.equipment.items.push({
      id: "token",
      name: "Keepsake",
      description: "Wrapped in linen.\nReturn to the archivist.",
      flavorText: "A brass seal.\nThe crest is worn smooth.",
    });
    full.state.backstory = "Born at sea.\n\nRaised ashore.";
    full.state.campaignNotes = "Visit the port.\nAsk about the seal.";
    full.state.miscellaneousGear = "Journal\nMap";
    full.state.expended = ["personal"];
    full.state.hp = 7;
    full.state.quantities = { token: 2 };
    full.overrides.guard = 15;
    full.adjustments = {
      strikeDamage: -1,
      maxHP: -2,
      proficiencyBonus: 1,
      guard: 1,
      notes: "Winter blessing",
    };
    full.customFeatures = [
      {
        id: "custom:star",
        custom: {
          name: "Star",
          type: "Reaction",
          body: { descriptor: "", mana: "2", effect: "Protect an ally." },
        },
      },
    ];
    full.sheet.equipment.items.push({
      id: "lens",
      name: "Lens",
      flavorText: "Clouded glass.\nA star gleams within.",
      active: false,
      customRelic: {
        tier: 1,
        category: "Other",
        properties: "Blue light",
        grants: structuredClone(full.customFeatures),
      },
    });
    full.sheet.equipment.weapons[0].strikeOverrides = {
      target: "One foe",
      damageAdjustment: 2,
    };
    full.abilityOrder = {
      Action: ["personal", "strike:bow", "strike-scimitar"],
      Reaction: ["custom:star"],
    };
    assert.deepEqual(parseDraft(JSON.stringify(full)), full);
    assert.throws(() =>
      parseDraft(
        JSON.stringify({
          ...full,
          abilityOrder: { Action: [full.customFeatures[0]] },
        }),
      ),
    );
    const savedFull = saveDraft(full);
    const reloaded = readDrafts().drafts.at(-1);
    assert.deepEqual(reloaded, { ...full, modifiedAt: savedFull.modifiedAt });
    const copy = duplicateDraft(reloaded, readDrafts().drafts);
    assert.notEqual(copy.id, reloaded.id);
    assert.deepEqual(copy, {
      ...reloaded,
      id: copy.id,
      name: full.name + " (Copy)",
      modifiedAt: copy.modifiedAt,
    });
    assert.deepEqual(readDrafts().drafts.at(-1), copy);
    const another = duplicateDraft(reloaded, readDrafts().drafts);
    assert.equal(another.name, full.name + " (Copy 2)");
    deleteDraft(another);
    copy.state.hp = 1;
    assert.equal(reloaded.state.hp, 7);
    assert.throws(() => deleteDraft(copy));
    const originalCopy = readDrafts().drafts.at(-1);
    deleteDraft(originalCopy);
    assert.throws(() => saveDraft(copy, originalCopy));
    assert.deepEqual(readDrafts().drafts, [savedEmpty, savedEdit, reloaded]);
    assert.equal(data.get("legends-rise:hero:broken"), "{");
    assert.equal(sheetConfig(reloaded).statistics.guard, 15);
    assert.equal(full.sheet.statistics.guard, 12);
    assert.deepEqual(await checkReferences(reloaded.sheet), []);
    const { experienceAllowance, experienceGrants } =
      await server.ssrLoadModule("/src/character/experiences.ts");
    const { changeClass } = await server.ssrLoadModule(
      "/src/character/classes.ts",
    );
    const grants = await experienceGrants(reloaded.sheet.abilities);
    assert.deepEqual(
      grants.map((f) => f.name),
      ["Personal"],
    );
    assert.equal(experienceAllowance(1, grants), 3);
    assert.equal(
      experienceAllowance(1, await experienceGrants(vesper.config.abilities)),
      2,
    );
    const plan = {
      ...newDraft(),
      notes: { experiences: "Ask the GM" },
      experiences: ["Sky Pilot", " "],
      trainedExperiences: ["Storm Chaser"],
      gmExperiences: ["Sky Pilot"],
    };
    saveDraft(plan);
    let draft = readDrafts().drafts.at(-1);
    const names = ["Sky Pilot", "Storm Chaser", "Sky Pilot"];
    assert.deepEqual(acquiredExperiences(draft), names);
    const choice = {
      id: "class.summoner",
      subclassId: "subclass.summoner.elementals",
      picks: {},
    };
    for (const [level, limit] of [
      [1, 2],
      [4, 2],
      [5, 3],
      [7, 3],
      [8, 4],
      [10, 4],
      [1, 2],
    ]) {
      const { updated } = await changeClass(draft, choice, level);
      draft = parseDraft(JSON.stringify(updated));
      assert.equal(experienceAllowance(level, []), limit);
      assert.equal(draft.experiences, undefined);
      assert.deepEqual(draft.sheet.experiences, plan.experiences);
      assert.deepEqual(sheetConfig(draft).experiences, names);
      assert.deepEqual(draft.notes, plan.notes);
    }
    // Simulate a published level 3 grant without changing the rulebook.
    const { loadClass } = await server.ssrLoadModule(
      "/src/character/abilities.tsx",
    );
    const owner = await loadClass(choice.id);
    const index = owner.features.findIndex((f) => f.level === 3);
    const originalFeature = owner.features[index];
    assert.ok(originalFeature);
    try {
      owner.features[index] = { ...originalFeature, experienceChoices: 1 };
      for (const level of [2, 3, 2]) {
        draft = (await changeClass(draft, choice, level)).updated;
        const acquired = await experienceGrants(draft.sheet.abilities);
        assert.equal(experienceAllowance(level, acquired), level === 3 ? 3 : 2);
      }
    } finally {
      owner.features[index] = originalFeature;
    }
    const changed = {
      ...reloaded,
      sheet: { ...reloaded.sheet, experiences: ["Knight of the Rose"] },
    };
    const savedChange = saveDraft(changed, reloaded);
    const saved = readDrafts().drafts.find((d) => d.id === changed.id);
    assert.deepEqual(saved, { ...changed, modifiedAt: savedChange.modifiedAt });
    assert.deepEqual(saved.state, full.state);
    assert.deepEqual(saved.sheet.abilities, full.sheet.abilities);
    const unavailable = structuredClone(full);
    unavailable.sheet.abilities[0].contentId = "spell.air.missing";
    unavailable.sheet.equipment.armor[0].contentId = "item.armor.missing";
    const restored = parseDraft(JSON.stringify(unavailable));
    assert.deepEqual(await checkReferences(restored.sheet), [
      "spell.air.missing",
      "item.armor.missing",
    ]);
    assert.deepEqual(restored, unavailable);
    assert.deepEqual(await experienceGrants(restored.sheet.abilities), grants);
    const { resolveHero } = await server.ssrLoadModule(
      "/src/character/resolve.ts",
    );
    const key = "talent:grant:class.cleric.sanctified-energy";
    const invoker = (
      await changeClass(newDraft(), {
        id: "class.cleric",
        subclassId: "subclass.cleric.invoker",
        picks: { [key]: ["Lightning"] },
      })
    ).updated;
    const originalHero = saveDraft(invoker);
    const duplicate = duplicateDraft(originalHero, readDrafts().drafts);
    for (const id of [originalHero.id, duplicate.id]) {
      const restoredHero = readDrafts().drafts.find((h) => h.id === id);
      assert.deepEqual(restoredHero.classChoice.picks[key], ["Lightning"]);
      assert.deepEqual(
        (await resolveHero(restoredHero)).hero.statistics.resistances,
        ["Lightning"],
      );
    }
    for (const change of [
      (hero) => (hero.state.miscellaneousGear = []),
      (hero) => (hero.state.hp = null),
      (hero) => (hero.experiences = ["Ambiguous"]),
      (hero) => (hero.sheet.abilities.at(-1).custom.experienceChoices = -1),
      (hero) => (hero.sheet.equipment.equippedIds = ["missing"]),
      (hero) => (hero.sheet.equipment.weapons[0].flavorText = {}),
      (hero) => (hero.sheet.equipment.armor[0].flavorText = null),
      (hero) => (hero.sheet.equipment.items[0].flavorText = 1),
      (hero) => (hero.sheet.attacks[0].weaponId = "missing"),
      (hero) => (hero.sheet.abilities[0].sourceId = "missing"),
      (hero) => (hero.sheet.abilities.at(-1).custom.body.effect = {}),
      (hero) => (hero.sheet.equipment.alignmentCapacity = 1e9),
    ]) {
      const invalid = structuredClone(full);
      change(invalid);
      assert.throws(() => parseDraft(JSON.stringify(invalid)));
    }
    await checkPregeneratedHeroes(server, data);
    await checkSavedCompatibility(server);
    await checkRulesUpdate(server);
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  }
}
