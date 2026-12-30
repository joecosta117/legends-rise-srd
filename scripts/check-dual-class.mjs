import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import assert from "node:assert/strict";

const unique = (values) => [...new Set(values)].sort();

export async function checkDualClass(server) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name);
  const { dualPackages } = await server.ssrLoadModule(
    "/src/content/dualClass.ts",
  );
  const { classIdentity } = await load("model.ts");
  const { abilityFields } = await server.ssrLoadModule(
    "/src/pages/CharacterSheet/abilityMessage.ts",
  );
  const { classIds, loadClass, loadAbilities } = await load("abilities.tsx");
  const { newDraft, parseDraft } = await load("drafts.ts");
  const { changeClass, currentClass } = await load("classes.ts");
  const { resolveHero } = await load("resolve.ts");
  const { magicPlan, learnMagic } = await load("magic.ts");
  const { trainingPlan } = await load("training.ts");
  const { talentSlots } = await load("talents.ts");
  const round = (draft) => parseDraft(JSON.stringify(draft));
  const ids = classIds().map((id) => id.slice(6));
  assert.deepEqual(
    dualPackages.map((p) => p.id).sort(),
    classIds().sort(),
    "src/content/dualClass.ts needs one package per registered class",
  );
  const packages = new Map(dualPackages.map((row) => [row.id.slice(6), row]));
  const starts = (key) =>
    packages
      .get(key)
      .grants.flatMap((g) => [g.id, g.performance].filter(Boolean));
  const magic = (key) => packages.get(key).grants.find((g) => g.magic)?.magic;
  const owners = {};
  for (const key of ids) {
    const row = packages.get(key);
    const id = row.id;
    const owner = (owners[key] = await loadClass(id));
    const where = "src/content/dualClass.ts " + id;
    assert.equal(row.title, owner.name + " Dual Class Features", where);
    const grants = [...starts(key), row.thirdLevelFeatureId];
    assert.equal(
      unique(grants).length,
      grants.length,
      where + " duplicate grant or third-level choice",
    );
    for (const ref of [...grants, row.requires].filter(Boolean)) {
      const feature = owner.features.find((f) => f.id === ref);
      assert(
        feature,
        where +
          " unknown feature " +
          ref +
          " in src/content/classes/" +
          key +
          ".tsx",
      );
      if (ref === row.thirdLevelFeatureId)
        assert.equal(feature.level, 3, where + " third-level feature " + ref);
      else if (ref !== row.requires)
        assert.equal(feature.level, 1, where + " starting feature " + ref);
    }
    for (const grant of row.grants) {
      const feature = owner.features.find((f) => f.id === grant.id);
      assert.equal(
        !!grant.magic,
        !!feature.magic,
        where + " check magic policy for " + grant.id,
      );
    }
    const ordinary = (
      await changeClass(newDraft(), {
        id,
        picks: {},
        subclassId: owner.subclasses[0].id,
      })
    ).updated;
    assert.equal(JSON.stringify(round(ordinary)), JSON.stringify(ordinary));
    assert.equal("dual" in ordinary.classChoice, false);
  }
  // A previous ordinary subclass must leave no residual benefits. Compare
  // against a fresh pair, then restore the same ordinary configuration.
  const benefits = (draft) => ({
    abilities: draft.sheet.abilities.map((a) => a.contentId).sort(),
    sources: draft.sources.map((s) => s.id).sort(),
    resources: draft.sheet.resources,
    statistics: draft.sheet.statistics,
  });
  const configure = async (draft, choice) =>
    round((await changeClass(draft, choice, 9)).updated);
  for (const id of classIds()) {
    const other = id === "class.warrior" ? "class.rogue" : "class.warrior";
    for (const subclass of (await loadClass(id)).subclasses) {
      const original = { id, subclassId: subclass.id, picks: {} };
      const pair = {
        id,
        picks: {},
        dual: {
          classId: other,
          defenseClassId: id,
          equipmentClassId: other,
          summonerSubclassId: id === "class.summoner" ? subclass.id : undefined,
        },
      };
      const single = await configure(newDraft(), original);
      const converted = await configure(single, pair);
      assert.deepEqual(
        benefits(converted),
        benefits(await configure(newDraft(), pair)),
        subclass.id,
      );
      assert.deepEqual(
        benefits(await configure(converted, original)),
        benefits(single),
        subclass.id,
      );
    }
  }
  const { MemoryRouter } = await server.ssrLoadModule("react-router-dom");
  const { loadClassInput } = await load("dualClass.tsx");
  const render = (owner, id) =>
    renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        owner.features.find((f) => f.id === id).body,
      ),
    );
  const effective = (a, b) =>
    loadClassInput(
      {
        id: a.id,
        picks: {},
        dual: { classId: b.id, defenseClassId: a.id, equipmentClassId: b.id },
      },
      10,
    );
  const artisans = await effective(owners.magesmith, owners.bard);
  const performance = "class.bard.bardic-performance";
  const upgrades = "class.magesmith.arcane-upgrades";
  assert.match(
    render(owners.bard, performance),
    /and one other bardic performance/,
  );
  assert.equal(
    render(artisans, performance),
    render(owners.bard, performance).replace(
      " and one other bardic performance",
      "",
    ),
  );
  assert.match(render(owners.magesmith, upgrades), /knowing 4 upgrades/);
  assert.equal(
    render(artisans, upgrades),
    render(owners.magesmith, upgrades).replace(
      "knowing 4 upgrades",
      "knowing 2 upgrades",
    ),
  );
  assert.match(render(artisans, "class.bard.bardic-magic"), /no mana/);
  for (const [other, mana, levels] of [
    [owners.bard, 1, "3, 6, 9"],
    [owners.druid, 2, "2, 4, 6, 8"],
  ]) {
    const input = await effective(owners.arcanist, other);
    const body = render(input, "class.arcanist.arcanist-magic");
    assert(body.includes("mana starts at " + mana));
    assert(body.includes("levels " + levels));
    assert.match(body, /tier 1 battle spell/);
  }
  // Identical content can be acquired independently of a reduced package.
  const duplicate = ["grant:" + performance, "gm-copy"].map((id) => ({
    id,
    contentId: performance,
    sourceId: id,
  }));
  const [automatic, independent] = await loadAbilities(
    duplicate,
    artisans.features,
  );
  assert.doesNotMatch(
    JSON.stringify(abilityFields(automatic, true)),
    /one other bardic performance/,
  );
  assert.match(
    JSON.stringify(abilityFields(independent, true)),
    /one other bardic performance/,
  );
  assert.deepEqual(
    abilityFields((await loadAbilities(duplicate))[0], true),
    abilityFields(independent, true),
  );
  let count = 0;
  for (const [index, a] of ids.entries())
    for (const b of ids.slice(index + 1)) {
      const keys = [a, b];
      const pair = keys.map((k) => owners[k]);
      const base = (key) => keys.flatMap((k) => owners[k].stats[key]);
      const casterCount = keys.filter((k) => magic(k) === "full").length;
      for (let level = 1; level <= 10; level++) {
        const defense = pair[level % 2];
        const gear = pair[1 - (level % 2)];
        const tier = level >= 8 ? 3 : level >= 5 ? 2 : 1;
        const third = packages.get(keys[level % 2]).requires
          ? keys[1 - (level % 2)]
          : keys[level % 2];
        const thirdId =
          level >= 3 ? packages.get(third).thirdLevelFeatureId : undefined;
        const features = keys.flatMap(starts);
        if (thirdId) features.push(thirdId);
        const themes = base("themes");
        if (keys.includes("summoner")) {
          themes.push("theme.divine");
          features.push("subclass.summoner.fiends.fell-alignment");
          if (thirdId === "class.summoner.summons-enhancement")
            features.push("subclass.summoner.fiends.corrupting-touch");
        }
        let previous;
        for (const [first, second] of [pair, [...pair].reverse()]) {
          const choice = {
            id: first.id,
            picks: {},
            dual: {
              classId: second.id,
              defenseClassId: defense.id,
              equipmentClassId: gear.id,
              thirdLevelFeatureId: thirdId,
              summonerSubclassId: keys.includes("summoner")
                ? "subclass.summoner.fiends"
                : undefined,
            },
          };
          const label = first.name + "/" + second.name + " " + level;
          const { updated } = await changeClass(newDraft(), choice, level);
          const draft = round(updated);
          assert.equal(JSON.stringify(draft), JSON.stringify(updated), label);
          const {
            hero,
            defense: resolved,
            missing,
            changes,
            withheld,
          } = await resolveHero(draft);
          assert.deepEqual([...changes, ...withheld], [], label);
          const d = resolved.classDetails;
          assert.deepEqual(missing, [], label);
          assert.equal(classIdentity(hero), first.name + " / " + second.name);
          if (level === 1) {
            const powers = await loadAbilities(hero.abilities, d.features);
            assert.equal(powers.length, hero.abilities.length);
            for (const [i, entry] of hero.abilities.entries()) {
              const f = d.features.find((f) => f.id === entry.contentId);
              if (!f) continue;
              const power = powers[i];
              assert.equal(power.attackRoll, f.attackRoll, label);
              const text = abilityFields(power, true)
                .map(([, value]) => value)
                .join(" ");
              if (f.magic) {
                assert.match(text, /tier 0 battle spell/);
                if (f.magic.startingSpellsFromTradition) {
                  assert.match(text, /tier 1 battle spell/);
                  assert(
                    text.includes(
                      casterCount === 2
                        ? "shared mana starts at 2"
                        : "mana starts at 1",
                    ),
                  );
                } else
                  assert.match(
                    text,
                    /grants no mana or further magical learning/,
                  );
              }
              if (f.id === "class.bard.bardic-performance")
                assert.doesNotMatch(text, /one other bardic performance/);
              if (f.id === "class.magesmith.arcane-upgrades")
                assert.match(text, /knowing 2 upgrades/);
              if (f.id === "subclass.summoner.fiends.fell-alignment")
                assert.doesNotMatch(text, /tradition/i);
            }
          }
          assert.deepEqual(
            d.features.map((f) => f.id).sort(),
            [...features].sort(),
            label,
          );
          assert.deepEqual(
            draft.sources
              .filter((s) => s.kind === "Class")
              .map((s) => s.contentId)
              .sort(),
            pair.map((m) => m.id).sort(),
          );
          for (const key of keys) {
            const root = "grant:class." + key;
            const grants = hero.abilities
              .filter((e) => e.sourceId === root)
              .map((e) => e.contentId);
            const owned = starts(key);
            if (thirdId && key === third) owned.push(thirdId);
            // Derive child ownership from the published parent, never from the resolved sheet.
            for (const id of [...owned]) {
              const f = owners[key].features.find((f) => f.id === id);
              owned.push(
                ...[
                  f.themeGrant,
                  f.talentGrant,
                  ...(f.spellGrants ?? []).map((g) => g.contentId),
                ].filter(Boolean),
              );
            }
            assert.deepEqual(
              grants.sort(),
              owned.sort(),
              label + " grants from " + root,
            );
          }
          for (const entries of [draft.sources, hero.abilities])
            assert.equal(
              new Set(entries.map((e) => e.id)).size,
              entries.length,
              label,
            );
          assert.equal(hero.resources.maxHP, Math.max(...base("hp")), label);
          assert.equal(
            hero.resources.recoveries,
            Math.max(...base("recoveries")),
            label,
          );
          assert.equal(
            hero.resources.mana,
            [undefined, [1, 3, 5], [2, 5, 8]][casterCount]?.[tier - 1],
            label,
          );
          assert.equal(hero.progression.tier, tier);
          assert.equal(hero.progression.proficiencyBonus, tier * 2);
          for (const stat of ["Guard", "Spirit"])
            assert.equal(
              hero.statistics[stat.toLowerCase()],
              8 +
                tier * 2 +
                defense.stats.defenses.filter((s) => s === stat).length,
              label,
            );
          assert.equal(d.defenseBonuses[0].source, defense.name);
          assert.deepEqual(
            [...hero.statistics.weaponTraining].sort(),
            unique(base("weapons")),
          );
          assert.deepEqual(
            [...hero.statistics.armorTraining].sort(),
            unique(base("armor")),
          );
          assert.deepEqual([...d.themes].sort(), unique(themes));
          assert.deepEqual(
            draft.sources
              .filter((s) => s.kind === "Theme")
              .map((s) => s.contentId)
              .sort(),
            themes.sort(),
          );
          const levels = [[], [3, 6, 9], [2, 4, 6, 8]][casterCount].filter(
            (n) => n <= level,
          );
          const plan = magicPlan(draft, d);
          assert.deepEqual(
            plan.slots
              .filter((s) => s.kind === "Spell or tradition")
              .map((s) => [Number(s.id.split(":").at(-1)), s.tier]),
            levels.map((n) => [n, n >= 8 ? 3 : n >= 5 ? 2 : 1]),
            label,
          );
          if (level === 1) {
            let picked = draft;
            const traditions = {
              cleric: "holy",
              occultist: "shadow",
              bard: "illusion",
              magesmith: "life",
              swordmage: "war",
            };
            for (const key of keys)
              if (traditions[key])
                picked = round(
                  learnMagic(picked, magicPlan(picked, d), traditions[key]),
                );
            const initial = magicPlan(picked, d);
            const starts = keys.filter((k) => magic(k)).length;
            assert.equal(initial.groups.size, starts, label);
            assert.equal(
              initial.outstanding.filter((s) => s.tier === 0).length,
              starts,
              label,
            );
            assert.equal(
              initial.outstanding.filter(
                (s) => s.kind === "Battle spell" && s.tier === 1,
              ).length,
              casterCount,
              label,
            );
            assert.equal(
              initial.outstanding.filter((s) => s.tier === 1 && s.exact).length,
              casterCount,
              label,
            );
            assert.equal(
              initial.outstanding.length,
              starts + casterCount,
              label,
            );
          }
          const styles = trainingPlan(draft, d).slots;
          assert.deepEqual(
            styles.map((s) => s.parentId),
            keys.includes("warrior") ? ["grant:class.warrior"] : [],
            label,
          );
          assert.deepEqual(
            d.upgrades.slots.map((s) => s.parentId),
            keys.includes("magesmith")
              ? Array(tier + 1).fill("grant:class.magesmith")
              : [],
            label,
          );
          const slots = talentSlots(draft, d.features);
          const ordinary = [2, 4, 6, 9].filter((at) => at <= level).length;
          assert.equal(
            slots.filter((s) => s.kind === "Class").length,
            ordinary,
          );
          assert.equal(
            slots.filter((s) => s.kind === "Theme").length,
            ordinary +
              Number(keys.includes("rogue")) +
              Number(keys.includes("ranger")),
          );
          const snapshot = [draft.sheet, draft.sources, draft.state];
          if (previous) assert.deepEqual(snapshot, previous, label);
          previous = snapshot;
          count++;
        }
      }
    }
  assert.equal(count, ids.length * (ids.length - 1) * 10);
  const choice = {
    id: "class.warrior",
    picks: {},
    dual: {
      classId: "class.furyspawn",
      defenseClassId: "class.warrior",
      equipmentClassId: "class.furyspawn",
    },
  };
  const { updated } = await changeClass(newDraft(), choice, 3);
  assert.equal(
    currentClass({ ...updated, classChoice: undefined }).dual,
    undefined,
  );
  for (const patch of [
    { classId: choice.id },
    { classId: "class.invalid" },
    { equipmentClassId: "class.rogue" },
    { defenseClassId: "class.rogue" },
    { summonerSubclassId: "subclass.summoner.angels" },
    { thirdLevelFeatureId: "class.rogue.slippery" },
    { thirdLevelFeatureId: "class.furyspawn." },
    { thirdLevelFeatureId: 42 },
  ]) {
    const classChoice = { ...choice, dual: { ...choice.dual, ...patch } };
    assert.throws(() => round({ ...updated, classChoice }));
    await assert.rejects(changeClass(newDraft(), classChoice, 3));
  }
  // Ownership is structural. Current eligibility still blocks purchase and play.
  const unsupported = {
    ...choice,
    dual: {
      ...choice.dual,
      thirdLevelFeatureId: "class.furyspawn.monstrous-regeneration",
    },
  };
  const historical = round({ ...updated, classChoice: unsupported });
  assert.deepEqual(historical.classChoice, unsupported);
  assert.match(
    (await resolveHero(historical)).missing.join(),
    /monstrous-regeneration/,
  );
  await assert.rejects(changeClass(newDraft(), unsupported, 3));
  assert.throws(() =>
    round({
      ...updated,
      classChoice: { ...choice, subclassId: "subclass.warrior.invalid" },
    }),
  );
  assert.throws(() =>
    round({
      ...updated,
      level: 2,
      classChoice: {
        ...choice,
        dual: {
          ...choice.dual,
          thirdLevelFeatureId: "class.warrior.indomitable",
        },
      },
    }),
  );
  const { changePaths, changeMythicalTalents } = await load("classes.ts");
  const { catalog, selectPath } = await load("archetypes.ts");
  const { changeAncestry } = await load("ancestry.ts");
  const { ancestries } = await server.ssrLoadModule(
    "/src/content/ancestries/index.ts",
  );
  const dwarf = changeAncestry(newDraft(), ancestries, {
    primary: "ancestry.dwarf",
  }).updated;
  const leveled = (await changeClass(dwarf, choice, 11)).updated;
  const hydro = selectPath(
    (await catalog("heroic")).find((o) => o.id === "archetype.hydromancer"),
  );
  const withPath = (await changePaths(leveled, [hydro])).updated;
  const boosted = (
    await changeMythicalTalents(withPath, [
      { slot: "mythical:11", contentId: "mythical.proficiency" },
    ])
  ).updated;
  boosted.adjustments = { maxHP: 2 };
  boosted.sheet.equipment.items.push({
    id: "boots",
    contentId: "item.relicother.boots-of-speed",
    active: true,
  });
  boosted.state.hp = 3;
  boosted.state.expended = ["grant:class.warrior.comeback-attack"];
  const swapped = (
    await changeClass(round(boosted), {
      ...choice,
      dual: { ...choice.dual, equipmentClassId: choice.id },
    })
  ).updated;
  assert.deepEqual(swapped.sheet.equipment, boosted.sheet.equipment);
  assert.deepEqual(swapped.state, boosted.state);
  const { hero: combined } = await resolveHero(round(swapped));
  assert.equal(combined.progression.proficiencyBonus, 7);
  assert.equal(
    combined.resources.maxHP,
    Math.max(owners.warrior.stats.hp, owners.furyspawn.stats.hp) + 10 + 7 + 2,
  );
  assert.equal(combined.statistics.movement[0].speed, 2);
  const summoner = dualPackages.find((p) => p.id === "class.summoner");
  assert.deepEqual(
    unique(summoner.subclassIds),
    unique(owners.summoner.subclasses.map((s) => s.id)),
  );
  for (const sub of owners.summoner.subclasses) {
    const summoning = {
      id: "class.warrior",
      picks: {},
      dual: {
        classId: "class.summoner",
        defenseClassId: "class.summoner",
        equipmentClassId: "class.warrior",
        summonerSubclassId: sub.id,
      },
    };
    const d = (await changeClass(newDraft(), summoning, 3)).updated;
    assert(
      d.sources.some(
        (s) =>
          s.kind === "Theme" &&
          s.contentId === sub.alignment.theme &&
          s.sourceId === "grant:" + sub.id,
      ),
    );
    assert(!d.sources.some((s) => s.kind === "Magic Tradition"));
    assert.deepEqual(
      d.sheet.abilities
        .filter((a) => a.contentId.startsWith("subclass."))
        .map((a) => a.contentId),
      [sub.features[0].id],
    );
    assert.equal(d.sheet.resources.mana, undefined);
  }
  console.log(
    ids.length +
      " dual packages, both orders × 10 levels, " +
      count +
      " resolved saves",
  );
}
