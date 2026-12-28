import assert from "node:assert/strict";
import { text } from "node:stream/consumers";
import { createElement } from "react";
import { prerenderToNodeStream } from "react-dom/static";

// Check object identity before serialization can hide a shared array or item.
function objects(value, seen = new Set()) {
  if (value && typeof value === "object" && !seen.has(value)) {
    seen.add(value);
    for (const child of Object.values(value)) objects(child, seen);
  }
  return seen;
}

export async function checkPregeneratedHeroes(server, storage) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name);
  const { pregeneratedHeroes } = await load("pregeneratedHeroes.ts");
  const { createPregeneratedHero } = await load("createPregeneratedHero.ts");
  const { newDraft, saveDraft, parseDraft, readDrafts, draftPortrait } =
    await load("drafts.ts");
  const { resolveHero } = await load("resolve.ts");
  const { loadAbilities } = await load("abilities.tsx");
  const { powerLimit } = await load("model.ts");
  const { ancestryResources } = await load("ancestry.ts");
  const { loadAttacks, loadEquipment } = await load("equipment.ts");
  const { allItems, equip, withEquipment } = await load("inventory.ts");
  const { magicPlan } = await load("magic.ts");
  const { default: tiers } = await server.ssrLoadModule("virtual:spell-tiers");
  const { preview } = await server.ssrLoadModule(
    "/src/pages/CharacterSheet/advancement.ts",
  );
  const { MemoryRouter } = await server.ssrLoadModule("react-router-dom");
  const { default: Review } = await server.ssrLoadModule(
    "/src/pages/HeroEditor/Review.tsx",
  );
  const { default: Populated } = await server.ssrLoadModule(
    "/src/pages/PrintableSheets/Populated.tsx",
  );

  async function render(component, props) {
    const { prelude } = await prerenderToNodeStream(
      createElement(MemoryRouter, null, createElement(component, props)),
    );
    return text(prelude);
  }

  const ids = (entries) => entries.map((a) => a.contentId);
  const round = (d) => parseDraft(JSON.stringify(d, null, 2));
  const shield = await loadEquipment("item.armor.shield");
  const catalog = structuredClone(pregeneratedHeroes);
  assert.equal(pregeneratedHeroes.length, 6);
  assert.equal(new Set(pregeneratedHeroes.map((h) => h.id)).size, 6);
  await assert.rejects(createPregeneratedHero("unknown"));

  for (const definition of pregeneratedHeroes) {
    const { id, name, build, ancestry, experiences, ancestrySpell } =
      definition;
    const prior = new Map(storage);
    const first = await createPregeneratedHero(id);
    const second = await createPregeneratedHero(id);
    assert.deepEqual(storage, prior);
    assert.notEqual(first.id, second.id);
    const other = objects([second, pregeneratedHeroes]);
    for (const ref of objects(first)) assert.ok(!other.has(ref), name);

    const draft = round(first);
    assert.equal(draft.name, name);
    assert.equal(draft.level, 1);
    assert.equal(draftPortrait(draft), undefined);
    assert.equal(draft.adjustments, undefined);
    assert.deepEqual(draft.overrides, {});
    assert.deepEqual(draft.classChoice, {
      id: build.classId,
      subclassId: build.subclassId,
      picks: build.picks ?? {},
    });
    for (const [key, value] of Object.entries(ancestry))
      assert.equal(draft.ancestry[key], value);
    for (const key of [
      "gender",
      "title",
      "personality",
      "backstory",
      "roleplaying",
      "playstyle",
    ])
      assert.ok(definition[key].trim(), name + " " + key);
    assert.deepEqual(draft.state.backstory.split("\n\n"), [
      definition.title + " · " + definition.gender,
      definition.backstory,
      "Personality: " + definition.personality,
      "Roleplaying: " + definition.roleplaying,
      "Playstyle: " + definition.playstyle,
    ]);

    const review = await render(Review, { draft });
    assert.match(review, /All character selections complete/, name);
    assert.doesNotMatch(review, /For Review|GM-Approved Exceptions/, name);
    const {
      hero,
      missing,
      changes,
      withheld,
      defense,
      d: origin,
    } = await resolveHero(draft);
    assert.deepEqual([...missing, ...changes, ...withheld], [], name);
    const { statistics, resources, progression, abilities, equipment } = hero;
    const details = defense.classDetails;
    assert.equal(details.sub.id, build.subclassId);
    assert.deepEqual(hero.experiences, experiences);
    assert.deepEqual(progression, {
      level: 1,
      tier: details.tier,
      proficiencyBonus: details.proficiencyBonus,
    });
    assert.equal(statistics.guard, defense.automatic.guard);
    assert.equal(statistics.spirit, defense.automatic.spirit);
    assert.deepEqual(
      resources,
      ancestryResources(
        draft.sheet.resources,
        details.proficiencyBonus,
        origin,
      ),
    );
    assert.deepEqual(draft.state, {
      ...newDraft().state,
      backstory: draft.state.backstory,
      hp: resources.maxHP,
      recoveries: resources.recoveries,
      heroPoints: resources.startingHeroPoints,
      ...(resources.mana !== undefined && { mana: resources.mana }),
    });

    // Fixed ancestry, class and subclass grants come from the published owners.
    const purchases = [
      ...(build.spells ?? []),
      ancestrySpell,
      build.talent?.learn,
      build.training?.[1],
    ].filter(Boolean);
    const expected = [
      ...ids(origin.abilities),
      ...purchases,
      ...details.features.flatMap((f) => [f.id, ...ids(f.spellGrants ?? [])]),
    ];
    assert.deepEqual(ids(abilities).sort(), expected.sort(), name);
    assert.equal(new Set(ids(abilities)).size, abilities.length);
    const ability = (key) => abilities.find((a) => a.contentId === key);
    if (build.talent)
      assert.equal(ability(build.talent.learn).talentSlot, build.talent.slotId);
    if (build.training) {
      const [style, technique] = build.training;
      const source = hero.sources.find((s) => s.contentId === style);
      assert.equal(ability(technique).trainingSlot, "style:" + source.id);
    }
    const magic = magicPlan(draft, details);
    for (const spell of magic.spells.filter((s) => s.magicSlot)) {
      const slot = magic.slots.find((s) => s.id === spell.magicSlot);
      assert.ok(magic.accepts(slot, spell.contentId));
      assert.equal(tiers[spell.contentId], slot.tier);
    }
    if (build.classId === "class.cleric") {
      assert.deepEqual(magic.faith, ["earth", "fire", "life"]);
      assert.deepEqual(ids(magic.traditions), ["holy", "earth"]);
      const heal = ability("spell.life.quick-heal");
      assert.equal(heal.sourceId, "grant:class.cleric");
      assert.equal(heal.magicSlot, undefined);
    }
    if (build.classId === "class.arcanist") {
      assert.equal(
        ability("spell.illusion.imaginary-rend").magicSlot,
        "zero:origin:illusion",
      );
      assert.ok(ability("ancestry.gnome.chaotic-whimsy"));
      assert.ok(ability("subclass.arcanist.wizard.studious-spell"));
    }

    // These starting allowances are prose. The inventory also accepts later gear.
    const { weapons, armor, items, equippedIds } = equipment;
    const arcanist = build.classId === "class.arcanist";
    const hasShield = ["class.cleric", "class.paladin"].includes(build.classId);
    assert.deepEqual(ids(armor), [
      build.armor,
      ...(hasShield ? [shield.id] : []),
    ]);
    assert.deepEqual(
      equippedIds,
      armor.map((a) => a.id),
    );
    assert.deepEqual(
      ids(items),
      arcanist ? ["item.goods.magic-implement"] : [],
    );
    assert.equal(items[0]?.name, arcanist ? "Wand" : undefined);
    assert.deepEqual(
      allItems(equipment).filter((i) => i.implement),
      build.classId === "class.cleric" ? [armor[1]] : [],
    );
    assert.equal(allItems(equipment).length, arcanist ? 2 : 3);
    assert.deepEqual(
      weapons.map(({ id, ...weapon }) => {
        assert.ok(id);
        return weapon;
      }),
      build.weapons ?? [],
    );
    const attacks = await loadAttacks(hero);
    assert.deepEqual(
      attacks.map((a) => a.weaponId),
      [...weapons, ...armor.slice(1)].map((i) => i.id),
    );
    for (const a of attacks) assert.equal(a.training, "Trained");
    if (hasShield)
      assert.equal(attacks.at(-1).damage.success, shield.strikeDamage);
    const removed = armor.at(-1);
    const base = await loadEquipment(removed.contentId);
    const changed = withEquipment(draft, equip(equipment, removed));
    const without = (await resolveHero(changed)).hero.statistics;
    for (const key of ["guard", "spirit"])
      assert.equal(statistics[key] - without[key], base[key] ?? 0);

    // Populated reads the persisted record and uses the digital sheet's
    // useCombatSections projection for both strikes and learned abilities.
    const saved = saveDraft(first);
    const print = await render(Populated, { id: saved.id });
    for (const label of [
      name,
      definition.title,
      ...experiences,
      ...weapons.map((w) => w.name),
    ])
      assert.ok(print.includes(label), label);
    for (const key of purchases)
      assert.ok(print.includes('data-power="' + ability(key).id + '"'), key);

    // Mutate the independent player copy, then advance it with spent resources.
    second.name += " II";
    second.state.hp--;
    const powers = (await resolveHero(second)).hero.abilities;
    const limited = (await loadAbilities(powers)).findIndex(powerLimit);
    assert.ok(limited >= 0, name);
    second.state.expended.push(powers[limited].id);
    second.sheet.experiences[0] = "Edited";
    second.sheet.equipment.armor[0].name = "Edited armor";
    const imported = saveDraft({ ...round(second), id: crypto.randomUUID() });
    const advance = await preview(imported);
    assert.deepEqual(
      [...advance.lost, ...advance.affected, ...advance.missing],
      [],
    );
    const next = round(advance.updated);
    assert.equal(next.level, 2);
    assert.deepEqual(next.state, imported.state);
    assert.deepEqual(next.sheet.experiences, imported.sheet.experiences);
    assert.deepEqual(next.sheet.equipment, imported.sheet.equipment);
    assert.deepEqual(next.classChoice, imported.classChoice);
    assert.deepEqual(round(first), draft);
    assert.deepEqual(
      readDrafts().drafts.find((h) => h.id === saved.id),
      round(saved),
    );
    for (const [key, json] of prior) assert.equal(storage.get(key), json);
  }
  assert.deepEqual(pregeneratedHeroes, catalog);
  console.log(
    "Six pregenerated heroes passed creation, resolution, projection, save and advancement checks",
  );
}
