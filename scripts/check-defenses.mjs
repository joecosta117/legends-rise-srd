import assert from "node:assert/strict";

export async function checkDefenses(server) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name + ".ts");
  const { newDraft, parseDraft, fromCharacter, sheetConfig } =
    await load("drafts");
  const { changeClass } = await load("classes");
  const { defenses } = await load("defenses");
  const { inventory, withEquipment, activeRelics, proficiencyBonusFromRelics } =
    await load("inventory");
  const { vesper } = await load("vesper");
  const copy = (d) => parseDraft(JSON.stringify(d));
  const build = async (name, subclass, level = 1) =>
    (
      await changeClass(
        newDraft(),
        {
          id: "class." + name,
          subclassId: subclass && "subclass." + name + "." + subclass,
          picks: {},
        },
        level,
      )
    ).updated;
  const check = async (draft, guard, spirit) => {
    const before = JSON.stringify(draft);
    for (const d of [draft, copy(draft)]) {
      const result = await defenses(d);
      const sheet = sheetConfig(d, result.calculated);
      if (sheet) {
        assert.equal(sheet.statistics.guard, guard);
        assert.equal(sheet.statistics.spirit, spirit);
      }
      assert.deepEqual(
        result.scores,
        { guard, spirit },
        JSON.stringify(result.rows),
      );
    }
    assert.equal(JSON.stringify(draft), before);
  };
  const wear = (d, ...armor) =>
    withEquipment(d, {
      ...inventory(d),
      armor,
      equippedIds: armor.map((a) => a.id),
    });
  const light = { id: "light", contentId: "item.armor.light-armor" };
  const heavy = { id: "heavy", contentId: "item.armor.heavy-armor" };
  const robes = { id: "robes", contentId: "item.armor.mystic-robes" };
  const shield = { id: "shield", contentId: "item.armor.shield" };
  const warrior = await build("warrior");
  await check(newDraft(), 10, 10);
  await check(warrior, 11, 10);
  await check(wear(warrior, light), 12, 10);
  await check(wear(warrior, heavy, shield), 14, 10);
  await check(wear(warrior, robes), 11, 10);
  await check(
    wear(warrior, light, heavy, shield, { ...shield, id: "second" }),
    14,
    10,
  );
  const juggernaut = await build("warrior", "juggernaut", 5);
  const forged = { ...juggernaut, ancestry: { primary: "ancestry.forgeborn" } };
  await check(wear(forged, heavy, shield), 18, 13);
  await check(
    {
      ...forged,
      ancestry: { primary: "ancestry.forgeborn", secondary: "ancestry.human" },
    },
    14,
    13,
  );
  await check(wear(await build("ranger", "warden"), heavy, shield), 14, 10);
  await check(wear(await build("ranger", "hunter"), heavy, shield), 11, 10);
  const mage = await build("arcanist", "warmage");
  await check(mage, 10, 11);
  await check(wear(mage, robes, shield), 11, 13);
  await check(wear(mage, heavy), 10, 11);
  const scales = {
    ...mage,
    ancestry: {
      primary: "ancestry.beastkin",
      characteristics: ["ancestry.beastkin.scales"],
    },
  };
  await check(scales, 11, 11);
  await check(wear(scales, robes), 11, 13);
  await check(wear(scales, light), 10, 11);
  const hybrid = await build("swordmage");
  await check(wear(hybrid, light, shield), 12, 11);
  await check(wear(hybrid, robes), 11, 13);
  const relicArmor = {
    id: "magic",
    contentId: "item.relicarmor.battleforged-armor",
    armorType: heavy.contentId,
  };
  const relicShield = {
    id: "ward",
    contentId: "item.relicarmor.sacrificial-shield",
    armorType: shield.contentId,
    active: true,
  };
  await check(wear(warrior, relicArmor, relicShield), 14, 10);
  await check(
    wear(warrior, { ...relicArmor, active: true }, relicShield),
    14,
    10,
  );
  const champion = await build("warrior", undefined, 8);
  const items = [
    "bracers-of-defense",
    "headband-of-will",
    "ring-of-heroism",
  ].map((id) => ({ id, contentId: "item.relicother." + id, active: true }));
  const aligned = withEquipment(champion, { ...inventory(champion), items });
  const { relicOther } = await server.ssrLoadModule(
    "/src/content/equipment/relicOther.tsx",
  );
  const bonus = (key) =>
    items.reduce(
      (n, item) =>
        n +
        (relicOther.find((r) => r.id === item.contentId).benefit?.[key] ?? 0),
      0,
    );
  // Tier 3 Warrior without equipment has Guard 15 and Spirit 14.
  const guard = 15 + bonus("guard") + bonus("proficiency");
  const spirit = 14 + bonus("spirit") + bonus("proficiency");
  await check(aligned, guard, spirit);
  const duplicate = withEquipment(champion, {
    ...inventory(champion),
    items: items.flatMap((i) => [i, { ...i, id: i.id + "2" }]),
  });
  await check(duplicate, guard, spirit);
  assert.equal(
    proficiencyBonusFromRelics(await activeRelics(inventory(duplicate))),
    bonus("proficiency"),
  );
  await check(
    withEquipment(champion, {
      ...inventory(champion),
      items: items.map((i) => ({ ...i, active: false })),
    }),
    15,
    14,
  );
  const legacy = fromCharacter(structuredClone(vesper));
  legacy.notes.defenses = "Imported ward";
  legacy.state.hp = 5;
  legacy.state.expended = ["gust"];
  await check(legacy, 12, 11);
  const unknown = copy(legacy);
  unknown.sources.find((s) => s.kind === "Class").contentId =
    "class.unavailable";
  await check(unknown, 12, 11);
  await check(wear(legacy), 11, 11);
  const advanced = (
    await changeClass(legacy, { id: "class.swordmage", picks: {} }, 5)
  ).updated;
  await check(advanced, 14, 13);
  assert.equal(advanced.state.hp, 5);
  assert.equal(advanced.notes.defenses, "Imported ward");
  const override = copy({ ...aligned, overrides: { guard: 22, spirit: 0 } });
  await check(override, 22, 0);
  assert.deepEqual((await defenses(override)).calculated, {
    guard,
    spirit,
  });
  await check({ ...override, overrides: {} }, guard, spirit);
  console.log(
    "Defense sources, training, stacking, legacy scores and overrides verified",
  );
}
