import assert from "node:assert/strict";

export async function checkThemeEditor(server, ancestries) {
  const { newDraft, parseDraft, sheetConfig } = await server.ssrLoadModule(
    "/src/character/drafts.ts",
  );
  const { loadClass, loadAbilities } = await server.ssrLoadModule(
    "/src/character/abilities.tsx",
  );
  const { changeClass, applyClass, classDetails, opportunities } =
    await server.ssrLoadModule("/src/character/classes.ts");
  const { changeAncestry } = await server.ssrLoadModule(
    "/src/character/ancestry.ts",
  );
  const { themes, themeGroups, editTheme, selectionSlots } =
    await server.ssrLoadModule("/src/character/themeTalents.ts");
  const { ambitious, remainingSlots } = await server.ssrLoadModule(
    "/src/character/talents.ts",
  );
  const roundTrip = (d) => parseDraft(JSON.stringify(d));
  const start = async (name, level = 1, draft = newDraft(), subclassId) =>
    (
      await changeClass(
        draft,
        { id: "class." + name, picks: {}, subclassId },
        level,
      )
    ).updated;
  const edit = async (d, action) => {
    const owner = await loadClass(d.classChoice.id);
    const result = applyClass(
      d,
      d.classChoice,
      owner,
      undefined,
      d.level,
      owner,
      action,
    );
    return { ...result, updated: roundTrip(result.updated) };
  };
  const learn = async (d, id, options) =>
    (await edit(d, { learn: id, ...options })).updated;
  const entries = (d) => d.sheet.abilities.filter((a) => a.talentSlot);
  const details = async (d) =>
    classDetails(
      await loadClass(d.classChoice.id),
      d.classChoice,
      d.level,
      d.sheet.abilities,
    );
  const slots = async (d) =>
    remainingSlots(
      selectionSlots(d, await details(d)),
      d.sheet.abilities,
    ).filter((s) => s.kind !== "Class");
  const bard = await start("bard", 2);
  const chameleon = "theme.cunning.chameleon";
  assert.equal((await slots(await start("bard"))).length, 0);
  assert.equal((await slots(bard)).length, 1);
  assert.deepEqual(
    themeGroups(bard.sources).map((g) => g.theme.name),
    ["Arcane", "Cunning"],
  );
  const learned = await learn(bard, chameleon);
  await assert.rejects(learn(learned, "theme.arcane.artificer"));
  const more = editTheme(
    editTheme(editTheme(learned, "theme.cunning"), "theme.divine"),
    "theme.nature",
  );
  const expanded = (await edit(more)).updated;
  assert.equal(themeGroups(expanded.sources).length, 4);
  assert.equal(
    themeGroups(expanded.sources).find((g) => g.theme.name === "Cunning").grants
      .length,
    2,
  );
  assert.equal((await slots(expanded)).length, 0);
  const one = (await edit(editTheme(expanded, "theme.cunning", true))).updated;
  assert.deepEqual(entries(one), entries(learned));
  const changed = await start("warrior", 2, expanded);
  assert.deepEqual(entries(changed), entries(learned));
  const loss = await edit(editTheme(changed, "theme.cunning", true));
  assert.match(loss.lost.join(), /Chameleon/);
  assert.equal(themeGroups(loss.updated.sources).length, 3);
  const human = changeAncestry(newDraft(), ancestries, {
    primary: "ancestry.human",
  }).updated;
  const summoner = await start(
    "summoner",
    1,
    human,
    "subclass.summoner.elementals",
  );
  const trained = await learn(summoner, "class.summoner.summoner-warrior");
  const full = await learn(trained, "theme.nature.apothecary");
  assert.equal(
    entries(full).find((a) => a.contentId === "theme.nature.apothecary")
      .talentSlot,
    ambitious,
  );
  await assert.rejects(learn(full, "class.summoner.explosive-sacrifice"));
  const freed = (
    await edit(full, {
      remove: entries(full).find((a) => a.talentSlot === ambitious).id,
    })
  ).updated;
  assert.deepEqual(
    (await slots(freed)).map((s) => s.id),
    [ambitious],
  );
  assert.equal(
    (await slots(await learn(freed, "class.summoner.explosive-sacrifice")))
      .length,
    0,
  );
  const reserved = changeAncestry(full, ancestries, {
    ...full.ancestry,
    talent: "Class Talent",
  }).updated;
  assert.match(
    (await changeClass(reserved, full.classChoice)).lost.join(),
    /Apothecary/,
  );
  const rogue = await start("rogue", 2, human);
  assert.equal(
    entries(await learn(rogue, chameleon))[0].talentSlot,
    "class.rogue.expertise",
  );
  assert.equal(
    entries(await learn(await start("ranger"), "theme.nature.apothecary"))[0]
      .talentSlot,
    "class.ranger.survivalist",
  );
  const base = await start(
    "furyspawn",
    2,
    newDraft(),
    "subclass.furyspawn.beast",
  );
  const origin = await learn(base, "class.furyspawn.origin-theme");
  const nature = await learn(origin, "theme.nature.apothecary");
  assert.equal(
    entries(nature)[1].talentSlot,
    "talent:" + entries(origin)[0].id,
  );
  assert.match(
    (await edit(nature, { remove: entries(origin)[0].id })).lost.join(),
    /Apothecary/,
  );
  for (const [name, subclass, id] of [
    ["occultist", "subclass.occultist.binder", "theme.arcane.familiar"],
    ["commander", undefined, "theme.martial.natural-leader"],
    ["magesmith", undefined, "theme.arcane.artificer"],
  ]) {
    const fixed = await start(name, 2, newDraft(), subclass);
    assert.equal((await slots(fixed)).length, 1);
    assert.ok(
      fixed.sheet.abilities.some((a) => a.contentId === id && !a.talentSlot),
    );
    await assert.rejects(learn(fixed, id, { exception: true }));
  }
  const high = await start("bard", 9);
  assert.deepEqual(
    (await slots(high)).map((s) => s.tier),
    [1, 1, 2, 3],
  );
  const jack = "theme.cunning.jack-of-all-trades";
  const multi = await learn(await learn(high, jack), jack);
  const lower = await learn(multi, "theme.nature.apothecary");
  assert.equal(
    entries(lower).at(-1).talentSlot,
    "talent:" + entries(multi)[0].id,
  );
  assert.equal((await slots(lower)).find((s) => s.themes).tier, 2);
  const cascade = await edit(lower, { remove: entries(multi)[0].id });
  assert.match(cascade.lost.join(), /Apothecary/);
  assert.deepEqual(entries(cascade.updated), entries(multi).slice(1));
  const low = await start("warrior", 8);
  const legend = "theme.martial.living-legend";
  await assert.rejects(learn(low, legend));
  const gm = await learn(low, legend, { exception: true });
  assert.equal(gm.sheet.resources.startingHeroPoints, 2);
  assert.equal((await slots(gm)).length, 3);
  const primal = "theme.nature.primal-talents";
  const climber = await learn(editTheme(high, "theme.nature"), primal, {
    choice: "Climb",
  });
  await assert.rejects(learn(climber, primal, { choice: "Climb" }));
  const swimmer = await learn(climber, primal, { choice: "Swim" });
  const { resolveHero } = await server.ssrLoadModule(
    "/src/character/resolve.ts",
  );
  const { hero: resolved } = await resolveHero(swimmer);
  assert.ok(
    ["Climb", "Swim"].every((type) =>
      resolved.statistics.movement.some((m) => m.type === type),
    ),
  );
  const trainedBard = structuredClone(high);
  trainedBard.sources.push(
    ...["fire", "life"].map((id) => ({
      id,
      kind: "Magic Tradition",
      contentId: "tradition." + id,
    })),
  );
  const specialist = "theme.arcane.magic-specialist";
  const fire = await learn(trainedBard, specialist, {
    choice: "tradition.fire",
  });
  await assert.rejects(learn(fire, specialist, { choice: "tradition.fire" }));
  await learn(fire, specialist, { choice: "tradition.life" });
  assert.equal(themes.length, 5);
  let count = 0;
  for (const theme of themes) {
    const draft = editTheme(trainedBard, theme.id);
    for (const t of theme.talents) {
      const choice =
        t.distinctChoice === "knownTradition"
          ? "tradition.fire"
          : t.distinctChoice?.[0];
      const hero = await learn(draft, t.id, { choice });
      const entry = entries(hero)[0];
      assert.equal(entry.talentSlot, "Theme:" + [0, 2, 6, 9][t.tier]);
      const [power] = await loadAbilities([entry]);
      assert.equal(power.name, t.name);
      assert.equal(power.type, t.actType);
      assert.ok(sheetConfig(hero).sources.some((s) => s.id === entry.sourceId));
      if (t.downtimeTraining)
        assert.ok(
          opportunities(await details(hero), hero).some(
            (o) =>
              o.kind === t.downtimeTraining &&
              o.requirement?.includes("downtime"),
          ),
        );
      assert.equal(
        entries((await edit(hero, { remove: entry.id })).updated).length,
        0,
      );
      count++;
    }
  }
  assert.equal(count, 70);
  console.log("Verified all five themes and 70 theme talents");
}
