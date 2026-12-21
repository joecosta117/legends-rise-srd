import assert from "node:assert/strict";

export async function checkAncestryEditor(server, owners) {
  const { ancestryDetails, normalize, changeAncestry, applyBenefits } =
    await server.ssrLoadModule("/src/character/ancestry.ts");
  const { newDraft, parseDraft, fromCharacter, sheetConfig } =
    await server.ssrLoadModule("/src/character/drafts.ts");
  const { checkAncestry } = await server.ssrLoadModule(
    "/src/character/references.ts",
  );
  const { vesper } = await server.ssrLoadModule("/src/character/vesper.ts");
  const initial = newDraft();
  initial.notes = {
    ancestry: "Earlier notes",
    talents: "Earlier talents",
    themes: "Theme",
  };
  function choose(primary, options = {}, hero = initial) {
    const result = changeAncestry(hero, owners, {
      primary: "ancestry." + primary,
      ...options,
    });
    return parseDraft(JSON.stringify(result.updated));
  }
  function details(hero) {
    return ancestryDetails(owners, hero.ancestry);
  }
  assert.ok(owners.length >= 20);
  let mixed = 0;
  for (const owner of owners) {
    const single = choose(owner.anchor);
    assert.equal(single.ancestry.primary, owner.id);
    assert.deepEqual(single.notes, initial.notes);
    assert.deepEqual((await checkAncestry(single.ancestry)).missing, []);
    for (const second of owners) {
      if (second === owner) continue;
      const choice = normalize(owners, {
        primary: owner.id,
        secondary: second.id,
        elven: "Dark Elf",
        soul: "air",
        draconic: "Toxic",
        characteristics: [
          "ancestry.beastkin.hunter",
          "ancestry.beastkin.aquatic",
        ],
      });
      const result = ancestryDetails(owners, choice);
      const ids = result.abilities.map((a) => a.contentId);
      for (const [parent, slot] of [
        [owner, "primary"],
        [second, "secondary"],
      ]) {
        for (const trait of parent.traits) {
          if (trait.choices) {
            assert.equal(
              ids.includes("ancestry.beastkin.hunter"),
              slot === "primary",
            );
            continue;
          }
          assert.equal(
            ids.includes(trait.id),
            trait.slot === "features" ||
              (trait.slot === slot &&
                (!trait.requiresHeritage ||
                  trait.requiresHeritage === choice.elven)),
            [owner.id, second.id, trait.id].join(" "),
          );
        }
      }
      assert(
        result.abilities.every((a) =>
          result.sources.some((source) => source.id === a.sourceId),
        ),
      );
      mixed++;
    }
  }
  const beast = choose("beastkin", {
    size: "Small",
    characteristics: ["ancestry.beastkin.hunter", "ancestry.beastkin.behemoth"],
  });
  assert.equal(details(beast).size, "Large");
  assert.equal(details(beast).vision, "Night Vision");
  for (const { soul, contentId } of owners
    .find((o) => o.anchor === "elementalkin")
    .traits.find((t) => t.spellGrants).spellGrants) {
    const elemental = choose("elementalkin", {
      soul,
      secondary: "ancestry.wight",
    });
    assert.deepEqual(
      elemental.ancestry.grantIds.filter((id) => id.startsWith("spell.")),
      [contentId],
    );
    assert.equal(details(elemental).creatureType, "Undead");
    assert.deepEqual((await checkAncestry(elemental.ancestry)).missing, []);
    const swapped = choose("wight", {
      soul,
      secondary: "ancestry.elementalkin",
    });
    assert.equal(details(swapped).creatureType, "Undead");
    assert(!swapped.ancestry.grantIds.includes(contentId));
  }
  const old = fromCharacter(structuredClone(vesper));
  old.state.expended = ["fiend-form", "gust"];
  old.state.miscellaneousGear = "Journal";
  old.overrides = { guard: 19, creatureType: "Spirit" };
  const switched = changeAncestry(old, owners, {
    primary: "ancestry.wight",
    secondary: "ancestry.forgeborn",
    size: "Medium",
    exception: "Custom benefit",
  });
  assert.deepEqual(switched.lost, ["Expended use · Fiend Form"]);
  const replace = (hero, primary) =>
    changeAncestry(hero, owners, {
      ...hero.ancestry,
      primary: "ancestry." + primary,
    });
  const automatic = replace(choose("dwarf"), "halfling");
  assert.deepEqual(automatic.lost, []);
  assert.deepEqual(replace(choose("elf"), "dwarf").lost, []);
  assert.deepEqual(
    replace(choose("elf", { elven: "Dark Elf" }), "dwarf").lost,
    ["Elven Heritage · Dark Elf"],
  );
  assert.deepEqual(replace(beast, "dwarf").lost, [
    "Size · Small",
    "Animal Characteristic · Hunter",
    "Animal Characteristic · Behemoth",
  ]);
  const mixedBeast = changeAncestry(beast, owners, {
    ...beast.ancestry,
    secondary: "ancestry.dwarf",
  }).updated;
  assert.deepEqual(
    changeAncestry(mixedBeast, owners, {
      ...mixedBeast.ancestry,
      primary: "ancestry.dwarf",
      secondary: "ancestry.beastkin",
    }).lost,
    ["Animal Characteristic · Hunter", "Animal Characteristic · Behemoth"],
  );
  const elemental = choose("elementalkin", {
    soul: "fire",
    exception: "Blessing",
  });
  const edited = changeAncestry(elemental, owners, {
    ...elemental.ancestry,
    soul: "air",
  });
  assert.deepEqual(edited.lost, []);
  assert.equal(edited.updated.ancestry.exception, "Blessing");
  assert.deepEqual(replace(elemental, "dwarf").lost, ["Elemental Soul · Fire"]);
  const updated = parseDraft(JSON.stringify(switched.updated));
  const hero = applyBenefits(
    sheetConfig(updated),
    details(updated),
    updated.overrides,
  );
  assert.equal(hero.statistics.creatureType, "Spirit");
  assert.equal(hero.statistics.guard, 19);
  assert(!hero.statistics.resistances.includes("Unholy"));
  assert(hero.abilities.some((a) => a.custom?.body === "Custom benefit"));
  assert.deepEqual(hero.equipment, vesper.config.equipment);
  assert.deepEqual(updated.state.expended, ["gust"]);
  assert.equal(updated.state.miscellaneousGear, "Journal");
  assert.deepEqual(old.state.expended, ["fiend-form", "gust"]);
  assert.deepEqual(
    hero.abilities.filter((a) => a.sourceId === "class"),
    vesper.config.abilities.filter((a) => a.sourceId === "class"),
  );
  const unresolved = { ...updated.ancestry, grantIds: ["ancestry.wight.lost"] };
  assert.deepEqual(
    (await checkAncestry(unresolved)).missing,
    unresolved.grantIds,
  );
  assert.throws(() =>
    parseDraft(
      JSON.stringify({
        ...updated,
        ancestry: { primary: "a", secondary: "a" },
      }),
    ),
  );
  console.log(
    owners.length,
    "ancestries and",
    mixed,
    "ordered mixed pairs verified",
  );
}
