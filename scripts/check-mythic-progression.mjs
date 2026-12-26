import assert from "node:assert/strict";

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
    let draft, previous;
    for (let level = 1; level <= 10; level++) {
      draft = round((await changeClass(newDraft(), choice, level)).updated);
      const row = await ordinary(draft);
      const label =
        "src/content/classes/" + id.slice(6) + ".tsx " + id + " level " + level;
      const tier = level >= 8 ? 3 : level >= 5 ? 2 : 1;
      assert.deepEqual(row.missing, [], label);
      assert.equal(row.tier, tier, label + " tier");
      assert.equal(row.pb, 2 * tier, label + " proficiency");
      const features = [
        ...owner.features,
        ...owner.subclasses[0].features,
      ].filter((f) => f.level <= level);
      const benefits = features.map((f) => f.benefit);
      const schedule = features.find((f) => f.magic?.mana)?.magic.mana;
      const mana = schedule?.[[1, 5, 8][tier - 1]];
      assert.equal(row.resources.mana, mana, label + " base mana");
      if (mana !== undefined)
        assert.equal(row.state.mana, mana, label + " initial mana");
      for (const [stat, key, counter] of [
        ["hp", "maxHP", "hp"],
        ["recoveries", "recoveries", "recoveries"],
      ]) {
        const expected = Math.max(
          owner.stats[stat],
          ...benefits.map((b) => b?.[stat] ?? 0),
        );
        assert.equal(row.resources[key], expected, label + " class " + key);
        assert.equal(
          row.state[counter],
          expected,
          label + " initial " + counter,
        );
      }
      if (level > 1) {
        const advanced = await changeClass(previous, choice, level);
        assert.deepEqual(advanced.lost, [], label + " unexpected losses");
        assert.deepEqual(
          await ordinary(round(advanced.updated)),
          row,
          label + " advancement vs direct build",
        );
      }
      previous = draft;
      rows.push(row);
    }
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
    "Mythic progression: " +
      classIds().length * 10 +
      " ordinary levels, 10/11/15/20 and safe integer limit. 100 sparse round trips (ms)",
    (performance.now() - start).toFixed(2),
  );
}
