import assert from "node:assert/strict";
export async function checkClassEditor(server, owner) {
  const { newDraft, fromCharacter, parseDraft, sheetConfig } =
    await server.ssrLoadModule("/src/character/drafts.ts");
  const { classIds, loadAbilities } = await server.ssrLoadModule(
    "/src/character/abilities.tsx",
  );
  const {
    classDetails,
    changeClass,
    opportunities,
    featureOptions,
    classPicks,
  } = await server.ssrLoadModule("/src/character/classes.ts");
  assert.equal(classIds().length, 15);
  assert.ok(classIds().includes(owner.id));
  const base = newDraft();
  base.overrides.guard = 17;
  base.notes.class = "legacy";
  const start = await changeClass(base, { id: owner.id, picks: {} });
  assert.equal(start.updated.sheet.resources.maxHP, owner.stats.hp);
  for (const sub of owner.subclasses) {
    let draft = start.updated;
    for (const level of [1, 3, 5, 8, 10]) {
      const choice = { id: owner.id, subclassId: sub.id, picks: {} };
      const details = classDetails(owner, choice, level);
      for (const f of details.features) {
        const { options, count } = featureOptions(f, details, level);
        if (options) choice.picks[f.id] = options.slice(0, count);
      }
      const empty = classPicks(details, { ...choice, picks: {} }, level);
      for (const pick of empty) {
        assert.ok(pick.status, pick.feature.id);
        assert.ok(pick.feature.level <= level);
      }
      const result = await changeClass(draft, choice, level);
      assert.deepEqual(result.lost, []);
      draft = parseDraft(JSON.stringify(result.updated));
      const hero = sheetConfig(draft);
      assert.equal(hero.statistics.guard, 17);
      assert.equal(draft.notes.class, "legacy");
      assert.deepEqual(hero.classChoice, choice);
      const restored = classPicks(
        details,
        hero.classChoice,
        level,
        hero.equipment.weapons,
      );
      for (const pick of restored) {
        if (!pick.list?.length) continue;
        assert.equal(pick.status, "", pick.feature.id);
        assert.ok(pick.selected);
        assert.ok(hero.abilities.some((a) => a.contentId === pick.feature.id));
      }
      if (sub.id === "subclass.furyspawn.calamity") {
        const calamity = restored.find((p) =>
          p.feature.id.endsWith("chosen-calamity"),
        );
        assert.equal(calamity.selected, "Blizzard");
        assert.equal(
          empty.find((p) => p.feature === calamity.feature).status,
          "Choice needed",
        );
      }
      assert.equal(
        hero.progression.proficiencyBonus,
        level >= 8 ? 6 : level >= 5 ? 4 : 2,
      );
      assert.deepEqual(
        hero.sources.filter((s) => s.kind === "Theme").map((s) => s.contentId),
        details.themes,
      );
      await loadAbilities(hero.abilities);
      for (const f of [...owner.features, ...sub.features]) {
        const grant = hero.abilities.find((a) => a.contentId === f.id);
        assert.equal(!!grant, level >= f.level, f.id);
        if (grant)
          assert.equal(
            hero.sources.find((s) => s.id === grant.sourceId).contentId,
            sub.features.includes(f) ? sub.id : owner.id,
          );
      }
      const ops = opportunities(
        classDetails(owner, hero.classChoice, level, hero.abilities),
        draft,
      );
      const find = (kind) => ops.find((o) => o.kind === kind);
      assert.ok(ops.every((o) => o.count > 0 && o.sourceId));
      if (owner.name === "Bard") {
        assert.equal(details.themes.length, 2);
        assert.equal(
          find("Theme talent")?.count,
          level === 1
            ? undefined
            : level === 3
              ? 1
              : level === 5
                ? 2
                : level === 8
                  ? 3
                  : 4,
        );
        if (sub.id.endsWith("valor")) assert.equal(hero.resources.maxHP, 14);
      }
      if (owner.name === "Warrior" || owner.name === "Swordmage") {
        assert.equal(find("Fighting style").count, 1);
        assert.equal(find("Technique"), undefined);
      }
      if (owner.name === "Cleric") {
        assert.deepEqual(find("Tradition").eligible, ["holy", "unholy"]);
        assert.equal(ops.filter((o) => o.kind === "Tradition").length, 2);
        assert.ok(
          hero.abilities.some((a) => a.contentId === "spell.life.quick-heal"),
        );
      }
      if (owner.name === "Occultist") assert.equal(find("Tradition").count, 2);
      if (owner.name === "Arcanist") {
        assert.ok(hero.sources.some((s) => s.contentId === "arcane"));
        assert.equal(find("Tradition").count, 1);
        assert.ok(find("Tradition").excluded.includes("holy"));
      }
      if (owner.name === "Summoner") {
        assert.ok(
          ops.some(
            (o) => o.sourceId.endsWith("summons-adaptation") && o.count === 1,
          ),
        );
        assert.equal(details.subclassGrants.length, 1);
        const child = details.subclassGrants[0];
        assert.equal(child.grantedBy, "class.summoner.summons-enhancement");
        assert.equal(
          hero.abilities.filter((a) => a.contentId === child.id).length,
          Number(level >= 3),
        );
        if (details.elementFeature) {
          assert.equal(find("Tradition"), undefined);
          assert.deepEqual(
            hero.sources
              .filter((s) => s.kind === "Magic Tradition")
              .map((s) => s.contentId),
            choice.picks[details.elementFeature.id],
          );
          if (level >= 3)
            assert.deepEqual(
              find("Spell or tradition").eligible,
              sub.alignment.traditions.filter(
                (id) => id !== choice.picks[details.elementFeature.id][0],
              ),
            );
        } else
          assert.deepEqual(
            find("Tradition").eligible,
            sub.alignment.traditions,
          );
      }
      if (owner.name === "Magesmith") {
        assert.equal(
          hero.equipment.alignmentCapacity,
          details.tier + Number(level >= 3),
        );
        if (sub.id.endsWith("magemech"))
          assert.ok(
            hero.abilities.some((a) => a.contentId.endsWith("stalker-mode")),
          );
      }
    }
    const switched = await changeClass(draft, {
      id: owner.id,
      picks: draft.classChoice.picks,
    });
    for (const key of Object.keys(draft.classChoice.picks))
      assert.equal(
        key in switched.updated.classChoice.picks,
        owner.features.some((f) => f.id === key),
      );
    if (sub.id.endsWith("magemech"))
      assert.deepEqual(switched.lost, ["Mech Suit · Stalker"]);
    if (!Object.keys(draft.classChoice.picks).length)
      assert.deepEqual(switched.lost, []);
  }
  function withTalentCopies(talent, copies) {
    const hero = structuredClone(start.updated);
    hero.sources.push({ kind: "Class Talents", id: "learned-talents" });
    for (let i = 0; i < copies; i++)
      hero.sheet.abilities.push({
        id: "copy-" + i,
        contentId: talent.id,
        sourceId: "learned-talents",
      });
    return hero;
  }
  if (owner.name === "Bard") {
    const first = owner.features.find(
      (f) => f.level === 1 && f.learnPerformances,
    );
    const later = owner.features.find(
      (f) => f.level === 3 && f.learnPerformances,
    );
    const courage = owner.features.find((f) => f.grantedBy === first.id);
    const collection = owner.reference.performances;
    let bard = start.updated;
    const pick = async (level, picks) => {
      const next = await changeClass(
        bard,
        { ...bard.classChoice, picks: { ...bard.classChoice.picks, ...picks } },
        level,
      );
      bard = parseDraft(JSON.stringify(next.updated));
      const ids = bard.sheet.abilities.map((a) => a.contentId);
      assert.equal(ids.filter((id) => id === courage.id).length, 1);
      const performances = ids.filter((id) =>
        collection.some((p) => p.id === id),
      );
      assert.equal(performances.length, new Set(performances).size);
      await loadAbilities(bard.sheet.abilities);
      return ids;
    };
    for (const performance of collection) {
      const ids = await pick(1, { [first.id]: [performance.id] });
      assert.ok(ids.includes(performance.id));
      assert.equal(
        ids.filter((id) => collection.some((p) => p.id === id)).length,
        1,
      );
    }
    await pick(1, { [first.id]: [collection[0].id] });
    assert.ok(
      (await pick(3, { [later.id]: [collection[1].id] })).includes(
        collection[0].id,
      ),
    );
    assert.ok(!(await pick(1, {})).includes(collection[1].id));
    assert.ok((await pick(3, {})).includes(collection[1].id));
    bard = withTalentCopies(
      owner.talents.find((t) => t.learnPerformances),
      2,
    );
    const ids = await pick(3, {
      "talent:copy-0": [collection[2].id],
      "talent:copy-1": [collection[3].id],
    });
    assert.ok(ids.includes(collection[2].id) && ids.includes(collection[3].id));
    assert.equal(
      classDetails(owner, bard.classChoice, 3, bard.sheet.abilities)
        .performanceSlots.length,
      4,
    );
  }
  if (owner.name === "Ranger") {
    const bestiary = owner.features.find((f) => f.bestiary);
    const environment = owner.features.find((f) => f.environments);
    let hero = {
      ...start.updated,
      abilityOrder: {
        Passive: start.updated.sheet.abilities.map((a) => a.id).reverse(),
      },
    };
    for (const [level, count] of [
      [1, 2],
      [4, 2],
      [5, 3],
      [7, 3],
      [8, 4],
      [10, 4],
    ]) {
      const previous = hero.classChoice.picks[bestiary.id] ?? [];
      const advanced = (await changeClass(hero, hero.classChoice, level))
        .updated;
      assert.deepEqual(advanced.abilityOrder, hero.abilityOrder);
      assert.deepEqual(advanced.classChoice.picks[bestiary.id] ?? [], previous);
      const details = classDetails(owner, advanced.classChoice, level);
      assert.equal(featureOptions(bestiary, details, level).count, count);
      hero = parseDraft(
        JSON.stringify(
          (
            await changeClass(advanced, {
              ...advanced.classChoice,
              picks: { [bestiary.id]: bestiary.bestiary.types.slice(0, count) },
            })
          ).updated,
        ),
      );
    }
    const earned = withTalentCopies(
      owner.talents.find((t) => t.additionalChoices),
      3,
    );
    const applied = (
      await changeClass(
        earned,
        {
          ...hero.classChoice,
          picks: {
            ...hero.classChoice.picks,
            "talent:copy-0": ["creatureTypes"],
            "talent:copy-1": ["environments"],
            "talent:copy-2": ["creatureTypes"],
          },
        },
        8,
      )
    ).updated;
    const d = classDetails(
      owner,
      applied.classChoice,
      8,
      applied.sheet.abilities,
    );
    assert.equal(featureOptions(bestiary, d, 8).count, 8);
    assert.equal(featureOptions(environment, d, 8).count, 2);
  }
  if (owner.name === "Summoner") {
    const sub = owner.subclasses.find((s) =>
      s.features.some((f) => f.elementChoice),
    );
    const feature = sub.features.find((f) => f.elementChoice);
    let hero = start.updated;
    for (const element of sub.alignment.traditions) {
      const choice = {
        id: owner.id,
        subclassId: sub.id,
        picks: { [feature.id]: [element] },
      };
      hero = parseDraft(
        JSON.stringify((await changeClass(hero, choice, 3)).updated),
      );
      const traditions = hero.sources.filter(
        (s) => s.kind === "Magic Tradition",
      );
      assert.deepEqual(
        traditions.map((s) => s.contentId),
        [element],
      );
      assert.equal(
        hero.sources.find((s) => s.id === traditions[0].sourceId).contentId,
        sub.id,
      );
      for (const level of [1, 3, 6, 9]) {
        hero = parseDraft(
          JSON.stringify((await changeClass(hero, choice, level)).updated),
        );
        const d = classDetails(owner, hero.classChoice, level);
        assert.equal(d.element, element);
        const ops = opportunities(d, hero);
        assert.ok(!ops.some((o) => o.kind === "Tradition"));
        assert.deepEqual(ops.find((o) => o.kind === "Battle spell").eligible, [
          element,
        ]);
        const later = ops.find((o) => o.kind === "Spell or tradition");
        assert.equal(later?.count ?? 0, Math.floor(level / 3));
        if (later) {
          assert.equal(later.sourceId, "class.summoner.summoner-magic");
          assert.deepEqual(later.spellTraditions, sub.alignment.traditions);
          assert.deepEqual(
            later.eligible,
            sub.alignment.traditions.filter((id) => id !== element),
          );
        }
        assert.ok(
          !hero.sheet.abilities.some(
            (a) => a.contentId === "class.summoner.elemental-link",
          ),
        );
      }
      if (element === "fire") {
        const learned = structuredClone(hero);
        learned.sources.push({
          id: "later-ice",
          kind: "Magic Tradition",
          name: "Ice",
          contentId: "ice",
          sourceId: "grant:class.summoner",
        });
        const advanced = parseDraft(
          JSON.stringify((await changeClass(learned, choice, 10)).updated),
        );
        const d = classDetails(owner, advanced.classChoice, 10);
        assert.equal(d.element, "fire");
        assert.deepEqual(
          advanced.sources
            .filter((s) => s.kind === "Magic Tradition")
            .map((s) => s.contentId)
            .sort(),
          ["fire", "ice"],
        );
        assert.deepEqual(
          opportunities(d, advanced).find(
            (o) => o.kind === "Spell or tradition",
          ).eligible,
          ["air", "earth", "water"],
        );
        assert.equal(advanced.overrides.guard, 17);
      }
    }
  }
  if (owner.name === "Warrior") {
    const { changeAncestry, applyBenefits } = await server.ssrLoadModule(
      "/src/character/ancestry.ts",
    );
    const { loadAncestry } = await server.ssrLoadModule(
      "/src/character/abilities.tsx",
    );
    const { checkAncestry } = await server.ssrLoadModule(
      "/src/character/references.ts",
    );
    for (const primary of [
      "ancestry.dwarf",
      "ancestry.human",
      "ancestry.silvan",
      "ancestry.halfling",
    ]) {
      const owners = [await loadAncestry(primary)];
      const first = changeAncestry(base, owners, { primary }).updated;
      const hero = (await changeClass(first, start.updated.classChoice))
        .updated;
      const reverse = changeAncestry(start.updated, owners, {
        primary,
      }).updated;
      assert.deepEqual(hero.state, reverse.state);
      const { details } = await checkAncestry(hero.ancestry);
      const config = applyBenefits(sheetConfig(hero), details, hero.overrides);
      assert.equal(config.statistics.guard, 17);
      assert.equal(config.resources.maxHP, hero.state.hp);
      assert.equal(config.resources.recoveries, hero.state.recoveries);
      assert.equal(
        hero.state.heroPoints,
        primary === "ancestry.halfling" ? 2 : 1,
      );
      if (primary === "ancestry.human")
        assert.equal(
          opportunities(classDetails(owner, hero.classChoice, 1), hero).filter(
            (o) => o.sourceId === "ancestry.human.ambitious",
          ).length,
          1,
        );
    }
    const { vesper } = await server.ssrLoadModule("/src/character/vesper.ts");
    const saved = fromCharacter(vesper);
    saved.state = { ...saved.state, hp: 5 };
    const same = await changeClass(saved, {
      id: "class.swordmage",
      subclassId: "subclass.swordmage.aegis",
      picks: {},
    });
    assert.deepEqual(same.lost, []);
    assert.deepEqual(same.affected, []);
    assert.equal(
      same.updated.sources.find((s) => s.id === "tradition-air").sourceId,
      "grant:class.swordmage",
    );
    parseDraft(JSON.stringify(same.updated));
    const { updated, affected } = await changeClass(saved, {
      id: owner.id,
      picks: {},
    });
    assert.ok(affected.includes("Air"));
    assert.equal(updated.state.hp, 5);
    assert.deepEqual(updated.sheet.equipment, saved.sheet.equipment);
    for (const id of ["gust", "fiend-form", "double-charge"])
      assert.ok(updated.sheet.abilities.some((a) => a.id === id));
    parseDraft(JSON.stringify(updated));
  }
}
