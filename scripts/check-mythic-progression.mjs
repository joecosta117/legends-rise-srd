import assert from "node:assert/strict";
import { createHash } from "node:crypto";

// Captured before introducing the level boundary. Each digest covers the ten
// ordinary levels of one class, including its first subclass and unspent choices.
const baseline = {
  "class.arcanist":
    "b7ad7bedd549ec87ac69c1e543137bf300cbc04e1b53f4b998c518cc962f68ab",
  "class.bard":
    "cc407c9b9a54616cb6769c2dfd913da11ac327ac954c355049c71c70bbfdf77d",
  "class.cleric":
    "cc9df70d7e109e67adcfd43e0761e402bf15aa27b13c4cbf605735d60e113cc0",
  "class.commander":
    "9c1308ffbe51a86a50e353cb14d8619e7ff025b735eaba5c13e3e59d5d78ff47",
  // Phase 17H changes only the Nature starting spell from up to tier 1 to tier 1.
  "class.druid":
    "66ef1cb5a285308fe06b87bcbc5032ba209379840b00a55d86e33b33aba62a7e",
  "class.furyspawn":
    "a038b12336a77b052714ef2d174f38fb43fd5ce55e478054ea6f5c545a08118d",
  "class.magesmith":
    "94e930e109e9b1655b40890a3df2b6f48a671bcfe5a90f66d224375fea07f8f7",
  "class.occultist":
    "3225ce6088027262ac2bc9b1a8ddcfebc82a893f665020dd6e058ae043d0e51d",
  "class.paladin":
    "5a64d4a0e10b69c2b57e194ae1735b82c44cdd0b08c59170fe41622265709f47",
  "class.ranger":
    "0817721e5187c716d341d614ea6021e58884f1ab781f5e12c6cf7fb4dc61ac81",
  "class.rogue":
    "a7dc23fdeb50e0c055b41841bee54f326f0698ccbb08452d3396b1108f730176",
  "class.seeker":
    "aee014e5470d94a38fb772e6642a00ff368efc9e6e4999dd336ad808a482af43",
  "class.summoner":
    "703fb2ea17a5130fcbd90489310034bc8fd3b1d1c406ca35752842c301f87f78",
  "class.swordmage":
    "af0a6cb59825edba47f8ea49e36803c895d0ddca5d0d3bde70564d97fb00dd9c",
  "class.warrior":
    "3ad878c4056a128c31e23bfd8b74fcd8ede764b50d60e95bf96d02e7cca43e4c",
};

export async function checkMythicProgression(server) {
  const load = (file) => server.ssrLoadModule("/src/character/" + file);
  const { classIds, loadClass } = await load("abilities.tsx");
  const { newDraft, parseDraft } = await load("drafts.ts");
  const { changeClass, changePaths, opportunities, applyClass, currentClass } =
    await load("classes.ts");
  const { selections, catalog, selectPath } = await load("archetypes.ts");
  const { resolveHero } = await load("resolve.ts");
  const { alignmentLimit } = await load("inventory.ts");
  const { experienceAllowance, experienceGrants } =
    await load("experiences.ts");
  const round = (d) => parseDraft(JSON.stringify(d));
  async function ordinary(draft) {
    const {
      hero,
      progression,
      companions,
      defense,
      active,
      missing,
      changes,
      withheld,
    } = await resolveHero(draft);
    assert.deepEqual([...changes, ...withheld], []);
    const details = defense.classDetails;
    return JSON.parse(
      JSON.stringify({
        tier: progression.tier,
        pb: progression.proficiencyBonus,
        statistics: hero?.statistics,
        resources: hero?.resources,
        companions,
        sources: draft.sources,
        abilities: hero?.abilities,
        state: draft.state,
        missing,
        alignment: alignmentLimit(draft, details, active),
        experiences: experienceAllowance(
          draft.level,
          await experienceGrants(hero?.abilities ?? []),
        ),
        features: details?.features.map((f) => f.id),
        choices: details && opportunities(details, draft),
      }),
    );
  }
  for (const id of classIds()) {
    const owner = await loadClass(id);
    const choice = { id, subclassId: owner.subclasses[0].id, picks: {} };
    const rows = [];
    let draft;
    for (let level = 1; level <= 10; level++) {
      draft = round((await changeClass(newDraft(), choice, level)).updated);
      rows.push(await ordinary(draft));
    }
    const digest = createHash("sha256")
      .update(JSON.stringify(rows))
      .digest("hex");
    assert.equal(digest, baseline[id], id + " levels 1–10");
    await compare(draft);
    // Build directly at a high level too, bypassing the level-only shortcut.
    const high = round((await changeClass(newDraft(), choice, 20)).updated);
    assert.deepEqual(await ordinary(high), rows[9], id);
    if (id === "class.magesmith" || id === "class.warrior") {
      const learn =
        id + (id === "class.warrior" ? ".tough" : ".legendary-relic-user");
      const learned = applyClass(draft, choice, owner, undefined, 10, owner, {
        learn,
      }).updated;
      assert(learned.sheet.abilities.some((a) => a.contentId === learn));
      await compare({
        ...learned,
        adjustments: { proficiencyBonus: 1, maxHP: 2 },
        overrides: { guard: 42 },
      });
    }
    if (id === "class.ranger") {
      const roots = [];
      for (const [kind, slug] of [
        ["heroic", "hydromancer"],
        ["legendary", "archangel"],
      ])
        roots.push(
          selectPath(
            (await catalog(kind)).find((p) => p.id === "archetype." + slug),
          ),
        );
      const ranger = (
        await changePaths(
          {
            ...draft,
            ancestry: {
              primary: "ancestry.human",
              grantIds: ["ancestry.human.ambitious"],
            },
          },
          roots,
        )
      ).updated;
      const stats = await ordinary(ranger);
      assert(
        stats.choices.some((s) => s.sourceId === "ancestry.human.ambitious"),
      );
      assert.equal(selections(ranger.sources).length, 2);
      await compare(ranger);
    }
    if (id === "class.summoner") {
      const legacy = structuredClone(draft);
      delete legacy.classChoice;
      legacy.sheet.resources.maxHP = 123;
      legacy.sheet.proficiencyBonus = 9;
      legacy.state.hp = 27;
      await compare(legacy);
      assert.deepEqual(
        round((await changeClass(legacy, currentClass(legacy), 15)).updated),
        { ...legacy, level: 15 },
      );
      assert(rows[9].companions.major && rows[9].companions.minor);
      const invalid = structuredClone(draft);
      invalid.sheet.abilities[0].talentSlot = "mythical:11";
      assert.throws(() => round({ ...invalid, level: 11 }));
      assert.throws(() =>
        round({ ...draft, sheet: { ...draft.sheet, mythicalTalents: [] } }),
      );
    }
  }
  assert.equal(classIds().length, Object.keys(baseline).length);
  await compare({ ...newDraft(), level: 10 });

  async function compare(start) {
    const { normalProgressionLevel, mythicalTalentCount } =
      await load("progression.ts");
    const expected = await ordinary(start);
    for (const level of [10, 11, 15, 20, Number.MAX_SAFE_INTEGER]) {
      const change =
        level === 10
          ? { updated: start }
          : await changePaths(start, selections(start.sources), level);
      const next = round(change.updated);
      assert.equal((await resolveHero(next)).progression.level, level);
      assert.equal(normalProgressionLevel(level), 10);
      assert.equal(mythicalTalentCount(level), level - 10);
      assert.deepEqual(next, round({ ...start, level }));
      assert.deepEqual(
        await ordinary(next),
        expected,
        start.classChoice?.id + " " + level,
      );
    }
  }

  const { mythicalTalents } = await server.ssrLoadModule(
    "/src/content/mythicalTalents.tsx",
  );
  const { mythicalSlot } = await load("mythicalTalents.ts");
  const pick = (level, slug, fields = {}) => ({
    slot: mythicalSlot(level),
    contentId: "mythical." + slug,
    ...fields,
  });
  const draft = { ...newDraft(), level: 20 };
  const check = (...mythicalTalents) => round({ ...draft, mythicalTalents });
  assert.equal(new Set(mythicalTalents.map((t) => t.id)).size, 11);
  for (const { id } of mythicalTalents) {
    const slug = id.split(".")[1];
    const a = pick(11, slug),
      b = pick(12, slug);
    assert.deepEqual(check(a).mythicalTalents, [a]);
    if (["hero", "relic-user", "resistance"].includes(slug)) check(a, b);
    else assert.throws(() => check(a, b));
  }
  const resistance = (...damageTypes) =>
    pick(11, "resistance", { damageTypes });
  const magic = (spellId) => pick(12, "magic", { spellId });
  const valid = check(
    resistance("Cold", "Fire"),
    magic("spell.fire.fireball"),
    pick(13, "hero"),
    pick(14, "resistance", { damageTypes: ["Fire"] }),
  );
  assert.deepEqual((await resolveHero(valid)).missing, []);
  assert.deepEqual(
    (await resolveHero(check(magic("spell.fire.unavailable")))).missing,
    ["spell.fire.unavailable"],
  );
  const reduced = await changePaths(valid, [], 12);
  assert.deepEqual(
    round(reduced.updated).mythicalTalents,
    valid.mythicalTalents.slice(0, 2),
  );
  assert.equal(reduced.lost.length, 2);
  const retired = check(pick(11, "unknown"));
  assert.deepEqual((await resolveHero(retired)).missing, ["mythical.unknown"]);
  for (const bad of [
    [pick(10, "hero")],
    [pick(21, "hero")],
    [pick(11, "")],
    [pick(11, "unknown", { spellId: "spell.fire.fireball" })],
    [pick(11, "hero"), pick(11, "luck")],
    [pick(11, "hero", { slot: "mythical:011" })],
    [pick(11, "speed", { spellId: "spell.fire.fireball" })],
    [magic("ritual.fireball")],
    [magic(42)],
    [null],
    [{}],
    [resistance("Fire", "Fire")],
    [resistance("Physical")],
    [resistance("Fire", "Cold", "Holy")],
    [resistance("bogus")],
  ])
    assert.throws(() => check(...bad));
  for (const level of [0, -1, 11.1, "11", Number.MAX_SAFE_INTEGER + 1])
    assert.throws(() => round({ ...draft, level }));
  const level = Number.MAX_SAFE_INTEGER;
  const sparse = { ...draft, level, mythicalTalents: [pick(level, "hero")] };
  const start = performance.now();
  for (let i = 0; i < 100; i++) assert.deepEqual(round(sparse), sparse);
  console.log(
    "Mythic progression: 150 baseline levels, 10/11/15/20 and safe integer limit. 100 sparse round trips (ms)",
    (performance.now() - start).toFixed(2),
  );
}
