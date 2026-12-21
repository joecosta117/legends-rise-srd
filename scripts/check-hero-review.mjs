import assert from "node:assert/strict";

export async function checkHeroReview(server, ancestries) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name);
  const classes = await load("classes.ts");
  const { changeClass, changePaths, currentClass, applyClass } = classes;
  const { loadClass, loadStyles } = await load("abilities.tsx");
  const { newDraft, parseDraft, fromCharacter, ordinaryExperiences } =
    await load("drafts.ts");
  const { checkAncestry } = await load("references.ts");
  const { experienceAllowance, experienceGrants } =
    await load("experiences.ts");
  const { changeAncestry } = await load("ancestry.ts");
  const { resolveHero } = await load("resolve.ts");
  const { catalog, selectPath, selections } = await load("archetypes.ts");
  const { learnTraining, reconcileTraining } = await load("training.ts");
  const { learnMagic, reconcileMagic } = await load("magic.ts");
  const { sectionProgress, classSummary } = await server.ssrLoadModule(
    "/src/pages/HeroEditor/progress.ts",
  );
  const round = (d) => parseDraft(JSON.stringify(d));
  const advance = async (d, level) =>
    round((await changeClass(d, d.classChoice, level)).updated);
  const start = async (id, sub, primary = "dwarf", picks = {}) => {
    const hero = changeAncestry(
      {
        ...newDraft(),
        name: "Mira Stone",
        experiences: ["Royal Scout", "Mountain Guide"],
      },
      ancestries,
      { primary: "ancestry." + primary },
    ).updated;
    return round(
      (
        await changeClass(hero, {
          id: "class." + id,
          subclassId: "subclass." + id + "." + sub,
          picks,
        })
      ).updated,
    );
  };
  async function progress(d) {
    const choice = currentClass(d);
    const ancestry = d.ancestry && (await checkAncestry(d.ancestry));
    const owner = choice && (await loadClass(choice.id));
    const grants = d.sheet ? await experienceGrants(d.sheet.abilities) : [];
    return sectionProgress(
      d,
      owner && classSummary(d, { classes, owner }, choice),
      ancestry?.pending,
      Math.max(
        0,
        experienceAllowance(d.level, grants) -
          ordinaryExperiences(d).filter((s) => s.trim()).length,
      ),
    );
  }
  const path = async (section, title, gm = false) =>
    selectPath(
      (await catalog(section)).find((o) => o.title === title),
      gm,
    );
  const add = async (d, ...paths) =>
    round((await changePaths(d, [...selections(d.sources), ...paths])).updated);
  const style = (await loadStyles()).find((s) => s.id === "style.archery");
  const train = async (d, index, mode) =>
    round(
      learnTraining(
        d,
        (await progress(d)).training,
        style,
        style.techniques[index]?.id,
        mode,
      ),
    );
  const learn = async (d, id, mode) =>
    round(learnMagic(d, (await progress(d)).magic, id, mode));
  const complete = async (d) => {
    const { pending, shared } = await progress(d);
    assert.deepEqual([...Object.values(pending).flat(), ...shared], []);
  };
  const blank = await progress(newDraft());
  assert.deepEqual(Object.keys(blank.pending), [
    "identity",
    "ancestry",
    "class",
    "experiences",
  ]);
  const smith = await start("magesmith", "machinist");
  for (const [level, expected] of [
    [1, 4],
    [5, 5],
    [8, 6],
  ]) {
    const advanced = await advance(smith, level);
    const { details, pending } = await progress(advanced);
    assert.equal(pending.class.length, expected);
    assert.deepEqual(
      classes
        .opportunities(details, advanced)
        .filter((o) => o.kind === "Upgrade")
        .map((o) => o.count),
      [expected],
    );
  }
  const fighter = await start("warrior", "slayer");
  const martial = await train(await train(fighter), 0);
  await complete(martial);
  assert.equal(
    (await resolveHero(martial)).hero.resources.maxHP,
    martial.sheet.resources.maxHP + 2,
  );
  const five = await advance(martial, 5);
  const fiveP = await progress(five);
  assert.equal(fiveP.pending.experiences.length, 1);
  assert.equal(fiveP.pending.talents.length, 2);
  assert.equal(fiveP.pending.themes.length, 2);
  assert.equal(fiveP.pending.heroic.length, 1);
  assert.equal(fiveP.pending.legendary, undefined);
  const archer = await add(five, await path("heroic", "Archer"));
  const plan = (await progress(archer)).training;
  const technique = plan.techniques[0];
  archer.state.expended = [technique.id];
  const swapped = reconcileTraining(
    archer,
    (await progress(archer)).details,
    plan.styles[0].id,
  );
  const retained = (await progress(round(swapped.updated))).training;
  assert.equal(retained.techniques[0].id, technique.id);
  assert.equal(retained.techniques[0].sourceId, retained.styles[0].id);
  assert.deepEqual(swapped.updated.state.expended, [technique.id]);
  assert.deepEqual(
    retained.outstanding.map((s) => s.sourceId),
    ["class.warrior.fighting-style"],
  );
  const eight = await advance(archer, 8);
  assert.equal((await progress(eight)).pending.legendary.length, 1);
  const ten = await add(
    await advance(eight, 10),
    await path("legendary", "Archangel"),
  );
  const resolved = await resolveHero(ten);
  assert.equal(resolved.hero.progression.tier, 3);
  assert.equal(resolved.hero.statistics.guard, resolved.defense.scores.guard);
  assert.equal((await progress(ten)).active.length, 2);
  const independent = round(ten);
  independent.sheet.abilities.push({
    id: "gift",
    sourceId: selections(ten.sources)[0].id,
    custom: { name: "Gift", body: "Keep this." },
  });
  const detached = await changeClass(independent, independent.classChoice, 1);
  assert.ok(detached.affected.includes("Gift"));
  assert.ok(
    round(detached.updated).sheet.abilities.some((a) => a.id === "gift"),
  );
  const reduction = await changeClass(ten, ten.classChoice, 1);
  assert.match(reduction.lost.join(), /Archangel/);
  assert.match(reduction.lost.join(), /Archer/);
  await complete(round(reduction.updated));
  assert.deepEqual(
    (await resolveHero(round(reduction.updated))).hero.resources,
    (await resolveHero(martial)).hero.resources,
  );
  const bard = await start("bard", "muse-of-lore", "human");
  const bardPlan = await progress(bard);
  assert.equal(bardPlan.shared.length, 1);
  assert.deepEqual(bardPlan.pending.ancestry, ["Size"]);
  assert.equal(bardPlan.pending.class.length, 1);
  assert.equal(bard.sources.filter((s) => s.kind === "Theme").length, 2);
  const learned = round(
    applyClass(
      bard,
      bard.classChoice,
      await loadClass("class.bard"),
      undefined,
      1,
      await loadClass("class.bard"),
      { learn: "theme.cunning.chameleon" },
    ).updated,
  );
  assert.equal((await progress(learned)).shared.length, 0);
  const changed = changeAncestry(learned, ancestries, {
    primary: "ancestry.dwarf",
  });
  const replacement = await changeClass(changed.updated, learned.classChoice);
  assert.match(replacement.lost.join(), /Chameleon/);
  const element = "subclass.summoner.elementals.elemental-alignment";
  const summoner = await start("summoner", "elementals", "dwarf", {
    [element]: ["fire"],
  });
  assert.equal((await progress(summoner)).magic.offer("ice"), undefined);
  const later = await learn(await advance(summoner, 3), "ice");
  assert.equal((await progress(later)).details.element, "fire");
  assert.deepEqual([...(await progress(later)).magic.groups.keys()].sort(), [
    "fire",
    "ice",
  ]);
  const hybrid = await start("swordmage", "chaos-knight");
  assert.equal((await progress(hybrid)).pending.styles.length, 1);
  assert.equal((await progress(hybrid)).pending.magic.length, 1);
  for (const [name, id] of [
    ["Pyromancer", "fire"],
    ["Chronomancer", "time"],
  ]) {
    const root = await path("heroic", name);
    const fresh = await add(five, root);
    assert.equal((await progress(fresh)).magic.groups.get(id).length, 1);
    const existing = await learn(five, id, "gm");
    const overlap = await add(existing, root);
    const p = await progress(overlap);
    assert.equal(p.magic.groups.get(id).length, 2);
    assert.equal(
      new Set(p.magic.slots.map((s) => s.id)).size,
      p.magic.slots.length,
    );
    const spell =
      id === "fire" ? "spell.fire.flame-bolt" : "spell.time.temporal-harm";
    const picked = await learn(overlap, spell);
    const dropped = round(
      reconcileMagic(
        picked,
        p.details,
        p.magic.groups.get(id).find((s) => s.magicSlot === "gm").id,
      ).updated,
    );
    assert.ok((await progress(dropped)).magic.known.has(spell));
  }
  const extra = await learn(martial, "fire", "gm");
  extra.gmExperiences = ["Navigator"];
  extra.overrides.spirit = 17;
  extra.notes.styles = "Preserve this note";
  extra.state.hp = 4;
  extra.state.campaignNotes = "Find the pass";
  extra.customFeatures = [
    { id: "custom:star", custom: { name: "Starlight", body: "A soft glow." } },
  ];
  extra.sheet.equipment.items.push({
    id: "lens",
    name: "Lens",
    active: true,
    customRelic: {
      tier: 1,
      category: "Other",
      properties: "Blue light",
      grants: [
        {
          id: "custom:light",
          custom: { name: "Moonlight", body: "Pale light." },
        },
      ],
    },
  });
  const restored = await advance(await advance(round(extra), 10), 1);
  await complete(restored);
  for (const key of [
    "notes",
    "customFeatures",
    "gmExperiences",
    "overrides",
    "state",
  ])
    assert.deepEqual(restored[key], extra[key]);
  assert.deepEqual(restored.sheet.equipment, extra.sheet.equipment);
  assert.equal((await resolveHero(restored)).hero.statistics.spirit, 17);
  await complete(await add(martial, await path("heroic", "Pyromancer", true)));
  const legacy = round(fromCharacter((await load("vesper.ts")).vesper));
  const oldLevel = round((await changePaths(legacy, [], 5)).updated);
  assert.equal(oldLevel.sheet.tier, 2);
  assert.deepEqual(
    oldLevel.sheet.equipment.weapons,
    legacy.sheet.equipment.weapons,
  );
  assert.equal((await progress(oldLevel)).training.outstanding.length, 0);
  const before = JSON.stringify(legacy);
  const saved = await resolveHero(legacy);
  assert.deepEqual(saved.missing, []);
  assert.equal(saved.hero.name, "Vesper Vale");
  assert.equal(JSON.stringify(legacy), before);
  console.log(
    "Verified Review, advancement, overlapping grants, exceptions and legacy sheets",
  );
}
