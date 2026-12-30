import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import assert from "node:assert/strict";

export async function checkEquipmentEditor(server) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name + ".ts");
  const { newDraft, parseDraft, fromCharacter, sheetConfig } =
    await load("drafts");
  const { trainingValue } = await server.ssrLoadModule(
    "/src/content/classStats.ts",
  );
  const weaponGrants = Object.freeze(["All weapons", "All ranged weapons"]);
  assert.equal(trainingValue(weaponGrants), "All");
  assert.equal(trainingValue(["Weapons", "All melee weapons"]), "Trained");
  assert.equal(
    trainingValue([
      "Standard melee weapons",
      "Thrown ranged weapons",
      "All ranged weapons",
    ]),
    "Standard melee weapons, All ranged weapons",
  );
  assert.equal(
    trainingValue(["All weapons", "Custom training"]),
    "All weapons, Custom training",
  );
  assert.equal(
    trainingValue(["Light armor", "Shields"]),
    "Light armor, Shields",
  );
  const { defenses } = await load("defenses");
  const { changeClass, classDetails, defenseTotals } = await load("classes");
  const {
    changeItem,
    restoreRelic,
    inventory,
    activeRelics,
    applyRelics,
    alignmentLimit,
    wornArmor,
    equip,
  } = await load("inventory");
  const { loadAttacks, weaponTraining } = await load("equipment");
  const { catalog, recommended } = await server.ssrLoadModule(
    "/src/components/Inventory/catalog.ts",
  );
  const { loadAbilities, loadClass } = await server.ssrLoadModule(
    "/src/character/abilities.tsx",
  );
  const { vesper } = await load("vesper");
  const book = await catalog;
  const copy = (d) => parseDraft(JSON.stringify(d));
  const sword = {
    id: "blade",
    name: "Sunrise",
    description: "First note\n\nSecond note",
    flavorText: "You draw the blade.\nDawn breaks.",
    weaponType: "item.weapons.standard-melee",
    weaponGroup: "item.groups.blades",
    implement: true,
  };
  const draft = changeItem(newDraft(), sword.id, "weapons", sword);
  draft.notes.equipment = "Previous notes";
  draft.state.gold = 32;
  draft.state.miscellaneousGear = "Silk rope\n2 potions";
  draft.state.backstory = "A long road.\nA new home.";
  draft.state.campaignNotes = "First session\nFind the map.";
  draft.state.aligned = [0];
  assert.deepEqual(copy(draft), draft);
  assert.throws(() =>
    copy({
      ...draft,
      equipment: { ...draft.equipment, equippedIds: ["missing"] },
    }),
  );
  for (const name of [
    "warrior",
    "furyspawn",
    "arcanist",
    "swordmage",
    "magesmith",
  ]) {
    const choice = { id: "class." + name, picks: {} };
    const blank = await changeClass(newDraft(), choice);
    assert.equal(blank.updated.sheet.equipment.weapons.length, 0);
    assert.equal(blank.updated.sheet.equipment.armor.length, 0);
    const key = "class.swordmage.arcane-weapon";
    if (name === "swordmage") choice.picks[key] = [sword.id];
    let d = copy(draft);
    for (const level of [1, 3, 5, 8, 1]) {
      d = copy((await changeClass(d, choice, level)).updated);
      const hero = sheetConfig(d);
      assert.equal(d.equipment, undefined);
      assert.deepEqual(hero.equipment.weapons, [sword]);
      assert.deepEqual(d.notes, draft.notes);
      assert.equal(d.state.backstory, draft.state.backstory);
      assert.equal(d.state.campaignNotes, draft.state.campaignNotes);
      assert.equal(d.state.gold, 32);
      assert.deepEqual(d.state.aligned, [0]);
      assert.equal(d.state.miscellaneousGear, draft.state.miscellaneousGear);
      const tier = level >= 8 ? 3 : level >= 5 ? 2 : 1;
      assert.equal(
        alignmentLimit(
          d,
          classDetails(
            await loadClass(choice.id),
            choice,
            level,
            d.sheet.abilities,
            d.sources,
          ),
        ),
        tier + Number(name === "magesmith" && level >= 3),
      );
      const [strike] = await loadAttacks(hero);
      assert.equal(strike.card.descriptor, sword.flavorText);
      assert.equal(strike.card.success, 3 * tier + " physical damage");
      assert.equal(strike.training === "Trained", name !== "arcanist");
      assert.equal(
        strike.attackBonus,
        name === "arcanist" ? 0 : hero.progression.proficiencyBonus,
      );
      assert.equal(strike.damage.type, "physical");
      assert.equal(strike.damage.success, 3 * tier);
    }
    if (name === "swordmage") {
      const renamed = changeItem(d, sword.id, "weapons", {
        ...sword,
        name: "Sunset",
      });
      assert.deepEqual(renamed.classChoice.picks[key], [sword.id]);
      assert.ok(
        renamed.sources.some((s) =>
          s.features?.includes("Arcane Weapon · Sunset"),
        ),
      );
      assert.equal(
        changeItem(renamed, sword.id, "weapons").classChoice.picks[key],
        undefined,
      );
    }
  }
  for (const [id, classId] of [
    ["class.bard", "class.swordmage"],
    ["class.swordmage", "class.bard"],
  ]) {
    const key = "class.swordmage.arcane-weapon";
    const choice = {
      id,
      dual: {
        classId,
        defenseClassId: id,
        equipmentClassId: classId,
        thirdLevelFeatureId: "class.swordmage.dimensional-enspell",
      },
      picks: { [key]: [sword.id] },
    };
    const other = { ...sword, id: "other", name: "Other Blade" };
    const dual = copy(
      (
        await changeClass(
          changeItem(draft, other.id, "weapons", other),
          choice,
          3,
        )
      ).updated,
    );
    const labels = (d) =>
      d.sources.find((s) => s.contentId === "class.swordmage").features;
    assert.deepEqual(labels(dual), ["Arcane Weapon · Sunrise"]);
    const changed = copy(
      (await changeClass(dual, { ...choice, picks: { [key]: [other.id] } }))
        .updated,
    );
    assert.deepEqual(labels(changed), ["Arcane Weapon · Other Blade"]);
    const renamed = copy(
      changeItem(changed, other.id, "weapons", { ...other, name: "Moonrise" }),
    );
    assert.deepEqual(labels(renamed), ["Arcane Weapon · Moonrise"]);
    const removed = copy(changeItem(renamed, other.id, "weapons"));
    assert.equal(removed.classChoice.picks[key], undefined);
    assert.deepEqual(labels(removed), []);
    assert.deepEqual(removed.sheet.equipment.weapons, [sword]);
  }
  assert.ok(recommended(sword.weaponType, sword.weaponGroup));
  assert.ok(!recommended(sword.weaponType, "item.groups.bows"));
  for (const type of book.weapons) {
    if (type.id.endsWith("-ranged")) assert.match(type.name, / Ranged$/);
    assert.equal(
      weaponTraining(type, []) === "Trained",
      type.name === "Natural Melee",
    );
    for (const group of book.groups) {
      const hero = {
        ...vesper.config,
        attacks: [],
        equipment: {
          ...inventory(draft),
          weapons: [{ ...sword, weaponType: type.id, weaponGroup: group.id }],
        },
      };
      const [strike] = await loadAttacks(hero);
      if (type.id.endsWith("-ranged"))
        assert.match(strike.properties, / ranged /);
      assert.ok(strike.card.target.includes(type.range));
      assert.equal(strike.criticalEffect, group.critical);
      assert.equal(strike.card.success, type.damage + " physical damage");
      assert.equal(
        strike.card.failure,
        Math.floor(type.damage / 2) + " physical damage",
      );
    }
  }
  const legacy = fromCharacter(structuredClone(vesper));
  legacy.sheet.equipment.items.push({
    id: "water",
    contentId: "item.consumables.holy-water",
  });
  legacy.state.quantities = { water: 3 };
  legacy.state.hp = 6;
  legacy.state.expended = ["double-charge"];
  legacy.sheet.attacks[0].card.success = "Custom damage";
  const { FeaturePreview } = await server.ssrLoadModule(
    "/src/components/Inventory/CustomFeatures.tsx",
  );
  const { default: AbilityCard } = await server.ssrLoadModule(
    "/src/components/AbilityCard/index.tsx",
  );
  const results = {
    descriptor: "",
    partialOrLower: "A complication",
    failure: "No progress",
  };
  for (const body of [
    results,
    {
      descriptor: "",
      cast: "10 minutes",
      partial: "A complication",
      failure: "No progress",
    },
  ]) {
    const html = renderToStaticMarkup(
      createElement(FeaturePreview, { custom: { name: "Trial", body } }),
    );
    assert.match(
      html.replace(/<[^>]*>/g, ""),
      /Partial Success: A complication.*Failure: No progress/,
    );
    assert.doesNotMatch(html, /Partial or Lower|power-card__descriptor/);
  }
  const published = renderToStaticMarkup(
    createElement(AbilityCard, {
      accordion: true,
      descriptor: "",
      partial: "Miss",
    }),
  );
  assert.match(published, /data-outcome="Failure".*Miss/);
  const grants = [
    {
      id: "custom:burst",
      custom: {
        name: "Burst",
        type: "Action",
        encounter: true,
        body: {
          ...results,
          descriptor: "A flash.\nYour foes look away.",
          frequency: "Encounter",
          effect: "Flash",
        },
      },
    },
    { id: "custom:sight", custom: { name: "Sight", body: "See in the dark." } },
  ];
  const blade = {
    ...sword,
    active: true,
    customRelic: {
      tier: 2,
      category: "Weapons",
      properties: "+50 damage",
      grants,
    },
  };
  const add = (d, item, section = "weapons") =>
    copy(changeItem(d, item.id, section, item));
  const granted = (d) =>
    applyRelics(sheetConfig(d), [], {}).abilities.filter(
      (a) => a.sourceId === blade.id,
    );
  const armed = add(legacy, blade);
  assert.deepEqual(
    await loadAbilities(granted(armed)),
    grants.map((g) => g.custom),
  );
  const strike = async (d) =>
    (await loadAttacks(sheetConfig(d))).find((a) => a.weaponId === blade.id);
  assert.equal((await strike(armed)).card.descriptor, blade.flavorText);
  assert.deepEqual(await strike(armed), await strike(add(legacy, sword)));
  for (const item of [
    sword,
    blade,
    { ...sword, active: true, contentId: "item.relicweapons.keen-weapon" },
  ]) {
    const blank = await strike(add(legacy, { ...item, flavorText: " \n\t" }));
    assert.equal(blank.card.descriptor, undefined);
    assert.deepEqual(await strike(add(legacy, item)), {
      ...blank,
      card: { ...blank.card, descriptor: sword.flavorText },
    });
  }
  assert.throws(() => add(legacy, { ...blade, flavorText: [] }));
  const spent = granted(armed)[0].id;
  armed.state.expended.push(spent);
  const off = add(armed, { ...blade, active: false });
  assert.deepEqual(granted(off), []);
  const renamedBlade = add(off, {
    ...blade,
    name: "New Blade",
    customRelic: {
      ...blade.customRelic,
      grants: [
        { ...grants[0], custom: { ...grants[0].custom, name: "New Burst" } },
        grants[1],
      ],
    },
  });
  assert.deepEqual(renamedBlade.state, armed.state);
  assert.deepEqual(granted(renamedBlade)[0].custom.body, grants[0].custom.body);
  assert.equal(granted(renamedBlade)[0].custom.name, "New Burst");
  for (const d of [off, renamedBlade, changeItem(armed, blade.id, "weapons")]) {
    assert.deepEqual(
      applyRelics(sheetConfig(d), [], {}).abilities.filter(
        (a) => a.sourceId !== blade.id,
      ),
      legacy.sheet.abilities,
    );
  }
  assert.equal(granted(renamedBlade)[0].id, spent);
  assert.ok(renamedBlade.state.expended.includes(spent));
  const edited = add(armed, {
    ...blade,
    customRelic: { ...blade.customRelic, grants: grants.slice(1) },
  });
  assert.deepEqual(edited.state.expended, legacy.state.expended);
  assert.deepEqual(
    changeItem(armed, blade.id, "weapons").state.expended,
    legacy.state.expended,
  );
  assert.throws(() =>
    add(legacy, {
      ...blade,
      customRelic: { ...blade.customRelic, grants: [...grants, ...grants] },
    }),
  );
  const stripped = copy(changeItem(armed, blade.id, "weapons"));
  assert.equal(await strike(stripped), undefined);
  assert.deepEqual(granted(stripped), []);
  const restored = copy(restoreRelic(stripped, blade.id));
  assert.deepEqual(
    inventory(restored).weapons.find((w) => w.id === blade.id),
    { ...blade, active: false },
  );
  assert.deepEqual(granted(restored), []);
  const coat = {
    id: blade.id,
    name: "Coat",
    active: true,
    armorType: "item.armor.light-armor",
    customRelic: { ...blade.customRelic, category: "Armor" },
  };
  const armored = add(legacy, coat, "armor");
  assert.deepEqual(granted(armored), []);
  armored.sheet.equipment = equip(inventory(armored), coat);
  assert.equal(granted(copy(armored)).length, 2);
  armored.sheet.equipment = equip(inventory(armored), coat);
  assert.deepEqual(granted(armored), []);
  const scimitar = legacy.sheet.equipment.weapons[0];
  const renamed = copy(
    changeItem(legacy, scimitar.id, "weapons", {
      ...scimitar,
      name: "New name",
      flavorText: "Steel sings.",
    }),
  );
  const attacks = await loadAttacks(sheetConfig(renamed));
  assert.equal(attacks.length, 2);
  assert.equal(attacks[0].id, "strike-scimitar");
  assert.equal(attacks[0].card.descriptor, "Steel sings.");
  assert.equal(attacks[1].card.descriptor, undefined);
  assert.equal(attacks[0].card.success, "Custom damage");
  assert.equal(attacks[1].weaponId, "bow");
  const removed = copy(changeItem(renamed, "scimitar", "weapons"));
  assert.equal(removed.sheet.attacks.length, 0);
  assert.deepEqual(removed.sheet.equipment.items, legacy.sheet.equipment.items);
  assert.deepEqual(removed.state, legacy.state);
  assert.deepEqual(removed.sheet.equipment.equippedIds, ["light"]);
  const shield = { id: "shield", contentId: "item.armor.shield" };
  const robes = { id: "robes", contentId: "item.armor.mystic-robes" };
  const equipped = equip(
    equip(
      {
        ...inventory(removed),
        armor: [...inventory(removed).armor, robes, shield],
      },
      shield,
    ),
    robes,
  );
  assert.deepEqual(equipped.equippedIds, ["shield", "robes"]);
  assert.deepEqual(
    defenseTotals(wornArmor(equipped, book.armor, ["All armor"])),
    {
      guard: 1,
      spirit: 2,
    },
  );
  assert.deepEqual(defenseTotals(wornArmor(equipped, book.armor, [])), {
    guard: 0,
    spirit: 0,
  });
  assert.equal(
    (
      await loadAttacks({ ...vesper.config, attacks: [], equipment: equipped })
    ).at(-1).card.success,
    "2 physical damage",
  );
  for (const relic of book.relics) {
    const item = { id: "test", contentId: relic.id, active: true };
    const d = copy(changeItem(legacy, item.id, "items", item));
    const active = await activeRelics(inventory(d));
    assert.equal(active[0].relic.id, relic.id);
    const hero = applyRelics(sheetConfig(d), active, d.overrides);
    const granted = hero.abilities.filter((a) => a.sourceId === item.id);
    assert.deepEqual(
      granted.map((a) => a.contentId),
      [relic.ability?.id, ...(relic.grants ?? [])].filter(Boolean),
    );
    await loadAbilities(granted);
    const benefit = relic.benefit ?? {};
    const where = "Relic benefit " + relic.id + " (src/content/equipment)";
    const base = sheetConfig(legacy);
    const pb = base.progression.proficiencyBonus + (benefit.proficiency ?? 0);
    assert.equal(hero.progression.proficiencyBonus, pb, where + " proficiency");
    assert.equal(
      hero.resources.maxHP,
      base.resources.maxHP + pb * (benefit.hpPerProficiency ?? 0),
      where + " HP",
    );
    assert.equal(
      hero.resources.recoveries,
      base.resources.recoveries + (benefit.recoveries ?? 0),
      where + " recoveries",
    );
    assert.equal(
      hero.resources.mana,
      base.resources.mana + (benefit.mana ?? 0),
      where + " mana",
    );
    assert.equal(
      hero.statistics.movement[0].speed,
      base.statistics.movement[0].speed + (benefit.speed ?? 0),
      where + " speed",
    );
    const { scores } = await defenses(d);
    for (const stat of ["guard", "spirit"])
      assert.equal(
        scores[stat],
        base.statistics[stat] +
          (benefit[stat] ?? 0) +
          (benefit.proficiency ?? 0),
        where + " " + stat,
      );
    const inactive = changeItem(d, item.id, "items", {
      ...item,
      active: false,
    });
    assert.deepEqual(await activeRelics(inventory(inactive)), []);
    assert.deepEqual(
      applyRelics(sheetConfig(inactive), [], {}),
      sheetConfig(inactive),
    );
    assert.deepEqual(copy(changeItem(inactive, item.id, "items")), legacy);
  }
  console.log(
    "Equipment editor verified",
    book.weapons.length * book.groups.length,
    "pairings and",
    book.relics.length,
    "relics",
  );
}
