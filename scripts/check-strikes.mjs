import assert from "node:assert/strict";

export async function checkStrikes(server) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name + ".ts");
  const { newDraft, parseDraft, fromCharacter } = await load("drafts");
  const { changeItem, restoreRelic, inventory } = await load("inventory");
  const { changeClass } = await load("classes");
  const { resolveHero } = await load("resolve");
  const { loadAttacks } = await load("equipment");
  const { vesper } = await load("vesper");
  const { catalog, previewStrike } = await server.ssrLoadModule(
    "/src/components/Inventory/catalog.ts",
  );
  const book = await catalog;
  const round = (d) => parseDraft(JSON.stringify(d));
  const blade = vesper.config.equipment.weapons[0];
  const target =
    "1 engaged creature or 1 creature within 1 zone (gains the ranged keyword instead of melee)";
  const storm = {
    id: "storm",
    name: "Stormcall",
    active: false,
    customRelic: {
      tier: 1,
      category: "Weapons",
      properties: "Throw it",
      grants: [],
    },
    weaponType: "item.weapons.heavy-melee",
    weaponGroup: "item.groups.polearms",
    strikeOverrides: { target },
  };
  const start = round(changeItem(newDraft(), storm.id, "weapons", storm));
  assert.deepEqual(inventory(start).weapons, [storm]);
  const choice = { id: "class.warrior", picks: {} };
  const baseline = round((await changeClass(start, choice)).updated);
  const strike = async (draft, item) => {
    const section = item.armorType ? "armor" : "weapons";
    const saved = round(changeItem(draft, item.id, section, item));
    const { hero } = await resolveHero(saved);
    const attacks = await loadAttacks(hero);
    const matches = attacks.filter((a) => a.weaponId === item.id);
    assert.equal(matches.length, 1);
    assert.deepEqual(
      previewStrike(book, draft, hero.progression.proficiencyBonus, item),
      matches[0],
    );
    return matches[0];
  };
  const outcomes = ({ damage }) => [
    damage.critical,
    damage.success,
    damage.failure,
  ];
  const ordinary = await strike(baseline, {
    ...storm,
    strikeOverrides: undefined,
  });
  for (const active of [false, true]) {
    const resolved = await strike(baseline, { ...storm, active });
    assert.equal(resolved.id, "strike:storm");
    assert.deepEqual(resolved, {
      ...ordinary,
      card: { ...ordinary.card, target },
    });
    assert.ok(resolved.criticalEffect);
    assert.deepEqual(outcomes(resolved), [6, 4, 2]);
  }
  const removed = round(changeItem(baseline, storm.id, "weapons"));
  assert.deepEqual(inventory(round(restoreRelic(removed, storm.id))).weapons, [
    storm,
  ]);
  const adjusted = (item, damageAdjustment) => ({
    ...item,
    strikeOverrides: { ...item.strikeOverrides, damageAdjustment },
  });
  for (const [amount, expected] of [
    [1, [7, 5, 2]],
    [0, [6, 4, 2]],
    [-1, [5, 3, 1]],
    [-20, [2, 0, 0]],
  ])
    assert.deepEqual(
      outcomes(await strike(baseline, adjusted(storm, amount))),
      expected,
    );
  let advancing = {
    ...baseline,
    adjustments: { strikeDamage: 2, proficiencyBonus: 1, notes: "Blessing" },
  };
  for (const [level, tier] of [
    [4, 1],
    [5, 2],
    [7, 2],
    [8, 3],
  ]) {
    advancing = round((await changeClass(advancing, choice, level)).updated);
    const resolved = await strike(advancing, adjusted(storm, -1));
    assert.equal(resolved.attackBonus, 2 * tier + 1);
    assert.deepEqual(outcomes(resolved), [
      6 * tier + 2,
      4 * tier + 1,
      2 * tier,
    ]);
  }
  const custom = {
    ...blade,
    strikeOverrides: {
      criticalEffect: "target falls prone",
      defense: "Spirit",
      keywords: "Weapon, Range",
      additionalEffect: "Push 1 zone.",
    },
  };
  const replaced = await strike(baseline, custom);
  assert.deepEqual(outcomes(replaced), [5, 3, 1]);
  assert.equal(replaced.damage.criticalNote, "");
  assert.equal(replaced.criticalEffect, "target falls prone");
  assert.equal(replaced.card.defense, "Spirit");
  assert.equal(replaced.card.keywords, "Weapon, Range");
  assert.equal(replaced.card.effect, "Push 1 zone.");
  assert.deepEqual(
    outcomes(
      await strike(baseline, {
        ...custom,
        active: true,
        contentId: "item.relicweapons.keen-weapon",
      }),
    ),
    [6, 3, 1],
  );
  const energy = {
    ...blade,
    contentId: "item.relicweapons.greater-energy-weapon",
    attunement: "fire",
    active: true,
  };
  assert.equal((await strike(baseline, energy)).card.success, "4 fire damage");
  assert.equal(
    (await strike(baseline, { ...energy, active: false })).card.success,
    "3 physical damage",
  );
  for (const active of [false, true]) {
    const s = await strike(baseline, {
      ...energy,
      active,
      strikeOverrides: { damageType: "cold" },
    });
    assert.equal(s.card.success, (active ? 4 : 3) + " cold damage");
    assert.equal(s.damage.type, "cold");
  }
  const untrained = structuredClone(baseline);
  untrained.sheet.statistics.weaponTraining = [];
  untrained.adjustments = { strikeDamage: -1 };
  for (const [item, bonus, damage] of [
    [blade, 0, [5, 2, 1]],
    [
      { id: "fist", name: "Fist", weaponType: "item.weapons.natural-melee" },
      2,
      [3, 1, 0],
    ],
    [
      { id: "bow", name: "Bow", weaponType: "item.weapons.long-ranged" },
      0,
      [4, 2, 1],
    ],
    [
      adjusted(
        { id: "shield", name: "Shield", armorType: "item.armor.shield" },
        2,
      ),
      0,
      [5, 3, 1],
    ],
  ]) {
    const s = await strike(untrained, item);
    assert.equal(s.attackBonus, bonus);
    assert.deepEqual(outcomes(s), damage);
  }
  const legacy = round(fromCharacter(vesper));
  assert.deepEqual(outcomes(await strike(legacy, blade)), [6, 3, 1]);
  legacy.adjustments = { strikeDamage: 1 };
  const card = {
    target: "Authored",
    critical: "Fixed critical",
    effect: "Keep this.",
    failure: "Fixed failure",
  };
  legacy.sheet.attacks[0].card = card;
  const authored = await strike(legacy, {
    ...custom,
    strikeOverrides: { ...custom.strikeOverrides, target },
  });
  assert.equal(authored.id, "strike-scimitar");
  assert.equal(authored.damage, undefined);
  assert.equal(authored.criticalEffect, undefined);
  assert.deepEqual(authored.card, {
    ...card,
    keywords: "Weapon, Range",
    defense: "Spirit",
    effect: "Keep this. Push 1 zone.",
    success: "4 physical damage",
  });
  const importOverrides = (strikeOverrides) =>
    round({
      ...start,
      equipment: {
        ...start.equipment,
        weapons: [{ ...storm, strikeOverrides }],
      },
    });
  assert.equal(
    inventory(
      importOverrides({ target: "  ", defense: "", damageAdjustment: 0 }),
    ).weapons[0].strikeOverrides,
    undefined,
  );
  for (const invalid of [
    null,
    [],
    { target: 1 },
    { defense: "Other" },
    { unknown: "text" },
  ])
    assert.throws(() => importOverrides(invalid));
  for (const invalid of [1.5, "1", Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => importOverrides({ damageAdjustment: invalid }));
    assert.throws(() =>
      round({ ...start, adjustments: { strikeDamage: invalid } }),
    );
  }
  console.log(
    "Shared Strike previews, outcomes, training, relics, advancement and persistence passed",
  );
}
