import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import assert from "node:assert/strict";

export async function checkDualTalents(server) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name);
  const { newDraft, parseDraft } = await load("drafts.ts");
  const { loadClassInput } = await load("dualClass.tsx");
  const { loadClass, loadStyles, classIds } = await load("abilities.tsx");
  const { changeClass, applyClass, classDetails } = await load("classes.ts");
  const { talentOffer, talentOwner, ambitious } = await load("talents.ts");
  const { themeGroups, selectionSlots } = await load("themeTalents.ts");
  const { trainingPlan, learnTraining } = await load("training.ts");
  const { changeAncestry } = await load("ancestry.ts");
  const { ancestries } = await server.ssrLoadModule(
    "/src/content/ancestries/index.ts",
  );
  const round = (d) => parseDraft(JSON.stringify(d));
  const pair = (a, b, extra = {}) => ({
    id: "class." + a,
    picks: {},
    dual: {
      classId: "class." + b,
      defenseClassId: "class." + a,
      equipmentClassId: "class." + b,
      ...extra,
    },
  });
  const start = async (choice, level = 10, base = newDraft()) =>
    round((await changeClass(base, choice, level)).updated);
  const entries = (d) => d.sheet.abilities.filter((a) => a.talentSlot);
  async function edit(d, action) {
    const owner = await loadClassInput(d.classChoice, d.level);
    const result = applyClass(
      d,
      d.classChoice,
      owner,
      undefined,
      d.level,
      owner,
      action,
    );
    return { ...result, updated: round(result.updated) };
  }
  const learn = async (d, learn, opts = {}) =>
    (await edit(d, { learn, ...opts })).updated;
  async function details(d) {
    return classDetails(
      await loadClassInput(d.classChoice, d.level),
      d.classChoice,
      d.level,
      d.sheet.abilities,
      d.sources,
      d.mythicalTalents,
    );
  }
  const plan = async (d) => trainingPlan(d, await details(d));
  const { dualPackages } = await server.ssrLoadModule(
    "/src/content/dualClass.ts",
  );
  const labels = new Map();
  const { MemoryRouter } = await server.ssrLoadModule("react-router-dom");
  const { default: PublishedClassPage } = await server.ssrLoadModule(
    "/src/components/ClassHeader/PublishedClassPage.tsx",
  );
  const normalize = (value) =>
    value
      .replaceAll("’", "'")
      .replaceAll("&#x27;", "'")
      .replaceAll("&amp;", "&");
  for (const id of classIds()) {
    const owner = await loadClass(id);
    const key = id.slice(6);
    const other = key === "bard" ? "rogue" : "bard";
    const settings =
      key === "summoner"
        ? { summonerSubclassId: "subclass.summoner.elementals" }
        : {};
    const choice = pair(key, other, settings);
    const d = await start(choice);
    const context = await details(d);
    const slots = selectionSlots(d, context);
    const input = await loadClassInput(choice, 10);
    const reverseChoice = pair(other, key, settings);
    const reversed = await loadClassInput(reverseChoice, 10);
    const reverseDraft = await start(reverseChoice);
    const reverseContext = await details(reverseDraft);
    const reverseSlots = selectionSlots(reverseDraft, reverseContext);
    assert.deepEqual(input.talents, reversed.talents);
    assert.equal(
      input.talents.length,
      owner.talents.length + (await loadClass("class." + other)).talents.length,
    );
    const markup = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        { initialEntries: ["/#talents"] },
        createElement(PublishedClassPage, { owner }),
      ),
    );
    const headers = [
      ...markup.matchAll(
        /<button class="spell-accordion__button"[^>]*aria-expanded="false"[^>]*>(.*?)<\/button>/gs,
      ),
    ];
    assert.equal(headers.length, owner.talents.length, id);
    const starts = dualPackages
      .find((p) => p.id === id)
      .grants.flatMap((g) => [g.id, g.performance]);
    for (const [index, t] of [...owner.talents]
      .sort((a, b) => a.tier - b.tier)
      .entries()) {
      const where = "src/content/classes/" + key + ".tsx " + t.id;
      assert(!labels.has(t.id), "Duplicate talent ID " + where);
      const sub = owner.subclasses.find((s) => s.id === t.requiresSubclass);
      const feature = owner.features.find((f) => f.id === t.requiresFeature);
      if (t.requiresFeature)
        assert(
          feature,
          where + " unknown requiresFeature " + t.requiresFeature,
        );
      if (t.requiresSubclass)
        assert(sub, where + " unknown requiresSubclass " + t.requiresSubclass);
      const featureName = feature?.name ?? feature?.card?.name;
      const origin = t.originMagic || t.originThemeTalent;
      const extra = t.additionalChoices
        ? "Prerequisite: Favored Environment or Monster Bestiary"
        : origin
          ? "Prerequisite: a Furyspawn origin"
          : undefined;
      const explicit = sub
        ? "Requirement: " + sub.name.toLowerCase() + " subclass"
        : extra;
      assert.equal(
        t.prerequisite,
        explicit,
        where + " align prerequisite text with structured requirements",
      );
      const label = [featureName && "Prerequisite: " + featureName, explicit]
        .filter(Boolean)
        .join(" · ");
      labels.set(t.id, label);
      const header = headers[index][1];
      assert(
        normalize(header).includes(normalize(t.name ?? t.card.name)),
        where,
      );
      const visible =
        header.match(/class="power-header__prerequisite">([^<]+)</)?.[1] ?? "";
      assert.equal(
        normalize(visible),
        normalize(label),
        where + " collapsed prerequisite",
      );
      assert.equal(talentOwner(t), id, where);
      assert(input.talents.includes(t), where);
      // No third-level pick. Check declared starting ownership independently
      // of the resolver, then exercise each gate with and without its input.
      const alternatives = t.additionalChoices
        ? Object.values(t.additionalChoices).map((v) => v.feature)
        : [];
      for (const ref of alternatives)
        assert(
          owner.features.some((f) => f.id === ref),
          where + " invalid alternative " + ref,
        );
      const allowed =
        (!sub || sub.id === settings.summonerSubclassId) &&
        !origin &&
        (!feature || starts.includes(feature.id)) &&
        (!alternatives.length || alternatives.some((f) => starts.includes(f)));
      const owned = new Set(
        [t.requiresFeature, ...alternatives].filter(Boolean),
      );
      const subclass =
        t.requiresSubclass ?? (origin ? owner.subclasses[0].id : undefined);
      const gated = (subclassId, features) =>
        talentOffer(t, subclassId, slots, [], undefined, features, input);
      assert(
        gated(subclass, owned).slot,
        where + " should be offered with requirements met",
      );
      const acquired = [{ id: "prior", sourceId: id, contentId: t.id }];
      assert.equal(
        !!talentOffer(t, subclass, slots, acquired, undefined, owned, input)
          .slot,
        !!t.repeatable,
        where + " repeat purchase",
      );
      if (t.tier > 1) {
        const lower = slots.filter(
          (s) => s.tier < t.tier && s.kind !== "Theme",
        );
        assert(lower.length, where + " needs lower-tier fixture");
        assert(
          !talentOffer(t, subclass, lower, [], undefined, owned, input).slot,
          where + " lower-tier purchase",
        );
      }
      if (sub || origin)
        assert(
          !gated(undefined, owned).slot,
          where + " must enforce subclass or origin",
        );
      if (alternatives.length)
        assert(
          !gated(subclass, new Set()).slot,
          where + " requires a pathfinder choice",
        );
      const offer = talentOffer(t, context.sub?.id, slots, d.sheet.abilities);
      assert.equal(!!offer.slot, allowed, t.id);
      if (feature) {
        const missing = talentOffer(
          t,
          t.requiresSubclass,
          slots,
          [],
          undefined,
          new Set(),
          input,
        );
        assert.equal(
          normalize(missing.reason),
          normalize("Requires " + featureName),
          where,
        );
      }
      assert.deepEqual(
        talentOffer(
          t,
          reverseContext.sub?.id,
          reverseSlots,
          reverseDraft.sheet.abilities,
        ),
        offer,
        t.id,
      );
      if (!allowed)
        await assert.rejects(learn(d, t.id), /Unavailable talent/, t.id);
    }
  }
  const summonerClass = await loadClass("class.summoner");
  const trainingTalent = summonerClass.talents.find(
    (t) => t.id === "class.summoner.summoner-warrior",
  );
  for (const other of ["warrior", "arcanist"]) {
    const partner = await loadClass("class." + other);
    const best = (key) =>
      Math.max(
        summonerClass.stats[key],
        partner.stats[key],
        trainingTalent.benefit[key],
      );
    const summoner = await start(
      pair(other, "summoner", {
        summonerSubclassId: "subclass.summoner.angels",
      }),
      2,
    );
    const improved = await learn(summoner, trainingTalent.id);
    assert.equal(improved.sheet.resources.maxHP, best("hp"));
    assert.equal(improved.sheet.resources.recoveries, best("recoveries"));
    assert(improved.sheet.statistics.armorTraining.includes("Shields"));
    assert(improved.sheet.statistics.weaponTraining.includes("All weapons"));
    assert.deepEqual(improved.sheet.equipment, summoner.sheet.equipment);
  }
  const rogue = await start(pair("paladin", "rogue"), 2);
  assert.equal((await plan(rogue)).slots.length, 0);
  const gifted = structuredClone(rogue);
  gifted.sources.push({ kind: "Custom", id: "independent", name: "GM grant" });
  gifted.sheet.abilities.push({
    id: "gift",
    sourceId: "independent",
    contentId: "class.paladin.restorative-touch",
  });
  const restored = await learn(
    round(gifted),
    "class.paladin.communal-restoration",
  );
  restored.sheet.abilities = restored.sheet.abilities.filter(
    (a) => a.id !== "gift",
  );
  assert.match((await edit(restored)).lost.join(), /Communal Restoration/);
  const training = await learn(rogue, "class.rogue.expanded-training");
  const purchase = entries(training)[0];
  assert.equal(
    training.sources.find((s) => s.id === purchase.sourceId).sourceId,
    "grant:class.rogue",
  );
  assert.equal(purchase.talentSlot, "Class:2");
  await assert.rejects(learn(training, "class.paladin.burning-smite"));
  await assert.rejects(learn(rogue, "class.warrior.tough"));
  const [style, otherStyle] = await loadStyles();
  const trained = learnTraining(training, await plan(training), style);
  const withTechnique = round(
    learnTraining(trained, await plan(trained), style, style.techniques[0].id),
  );
  const retained = await start(pair("rogue", "commander"), 2, withTechnique);
  assert.deepEqual(entries(retained), [purchase]);
  assert.equal(
    (await plan(retained)).techniques[0].contentId,
    style.techniques[0].id,
  );
  const removed = await changeClass(retained, pair("paladin", "commander"));
  assert.match(removed.lost.join(), /Expanded Training/);
  assert.equal((await plan(round(removed.updated))).styles.length, 0);
  assert.equal((await plan(removed.updated)).techniques.length, 0);
  const advanced = await start(pair("rogue", "paladin"), 4, withTechnique);
  assert.deepEqual(
    entries(advanced),
    [purchase],
    "Level 4 must preserve " + purchase.contentId + " and its allocation",
  );
  const twice = await learn(advanced, "class.rogue.expanded-training");
  const additional = learnTraining(
    twice,
    await plan(twice),
    style,
    style.techniques[1].id,
  );
  assert.equal((await plan(additional)).techniques.length, 2);
  assert.equal(
    (
      await plan(
        (await edit(additional, { remove: entries(twice)[1].id })).updated,
      )
    ).techniques.length,
    1,
  );
  for (const [a, b] of [
    ["warrior", "commander"],
    ["commander", "warrior"],
  ]) {
    const base = await start(pair(a, b), 2);
    const equipped = learnTraining(base, await plan(base), style);
    assert.equal(
      (await plan(equipped)).styles[0].sourceId,
      "grant:class.warrior",
    );
    const charged = await learn(equipped, "class.warrior.warriors-charge");
    const precision = (d) =>
      d.sheet.abilities.filter(
        (e) => e.contentId === "class.warrior.precision-attack",
      );
    assert.deepEqual(
      precision(charged),
      precision(equipped),
      "Warrior’s Charge cannot add or remove Precision Attack",
    );
    assert.equal(themeGroups(base.sources).length, 1);
    assert.equal(themeGroups(base.sources)[0].grants.length, 2);
    const martial = await learn(charged, "theme.martial.mercenary");
    const next = await start(pair("warrior", "cleric"), 2, martial);
    assert.equal(
      themeGroups(next.sources).find((g) => g.theme.id === "theme.martial")
        .grants.length,
      1,
    );
    assert.deepEqual(entries(next), entries(martial));
    assert.equal((await plan(next)).styles.length, 1);
    assert(
      !next.sheet.abilities.some(
        (e) => e.contentId === "theme.martial.natural-leader",
      ),
    );
  }
  const fixed = await start(pair("magesmith", "commander"));
  for (const id of ["theme.martial.natural-leader", "theme.arcane.artificer"]) {
    assert.equal(
      fixed.sheet.abilities.filter((a) => a.contentId === id).length,
      1,
    );
    await assert.rejects(learn(fixed, id));
  }
  const ranger = await start(
    pair("ranger", "rogue", {
      thirdLevelFeatureId: "class.ranger.favored-environment",
    }),
    6,
  );
  const nature = await learn(ranger, "theme.nature.apothecary");
  const both = await learn(nature, "theme.cunning.chameleon");
  assert.deepEqual(
    entries(both).map(
      (entry) => both.sources.find((s) => s.id === entry.sourceId).sourceId,
    ),
    ["grant:class.ranger", "grant:class.rogue"],
  );
  assert.deepEqual(
    entries(both).map((a) => a.talentSlot),
    ["class.ranger.survivalist", "class.rogue.expertise"],
  );
  await assert.rejects(learn(both, "theme.arcane.artificer"));
  const path = "class.ranger.diverse-pathfinder";
  await assert.rejects(learn(both, path, { choice: "creatureTypes" }));
  const extra = await learn(both, path, { choice: "environments" });
  assert.deepEqual((await details(extra)).pathfinders[0].options, {
    environments: 1,
  });
  const rangerDetails = await details(extra);
  assert.equal(
    rangerDetails.featureCount(
      rangerDetails.features.find((f) => f.environments),
      6,
    ),
    2,
  );
  const switched = await changeClass(extra, {
    ...extra.classChoice,
    dual: {
      ...extra.classChoice.dual,
      thirdLevelFeatureId: "class.rogue.slippery",
    },
  });
  assert.match(switched.lost.join(), /Diverse Pathfinder/);
  assert.equal((await details(round(switched.updated))).pathfinders.length, 0);
  const vanish = await learn(switched.updated, "class.rogue.vanish");
  assert.match(
    (await changeClass(vanish, ranger.classChoice)).lost.join(),
    /Vanish/,
  );

  const mundane = await start(pair("paladin", "rogue"), 6);
  const smite = await learn(mundane, "class.paladin.burning-smite");
  const strike = await learn(smite, "class.rogue.feint-attack");
  assert.deepEqual(
    entries(strike).map((e) => e.talentSlot),
    ["Class:2", "Class:4"],
  );
  await assert.rejects(learn(strike, "class.rogue.feint-attack"));
  await assert.rejects(learn(strike, "class.paladin.banishing-smite"));
  const exception = await learn(rogue, "class.rogue.low-blow", {
    exception: true,
  });
  assert.deepEqual(
    entries(await start(pair("rogue", "paladin"), 2, exception)),
    entries(exception),
  );
  const human = changeAncestry(newDraft(), ancestries, {
    primary: "ancestry.human",
  }).updated;
  const first = await start(pair("commander", "warrior"), 1, human);
  const tough = await learn(first, "class.warrior.tough");
  assert.equal(entries(tough)[0].talentSlot, ambitious);
  await assert.rejects(learn(tough, "theme.martial.mercenary"));
  const paid = await learn(first, "theme.martial.mercenary");
  await assert.rejects(learn(paid, "class.warrior.tough"));
  const lost = await changeClass(tough, pair("commander", "rogue"));
  assert.match(lost.lost.join(), /Tough/);
  assert.equal(lost.updated.sheet.resources.maxHP, 12);
  const summoner = await loadClass("class.summoner");
  for (const sub of summoner.subclasses) {
    const configured = await start(
      pair("warrior", "summoner", { summonerSubclassId: sub.id }),
    );
    for (const t of summoner.talents.filter((t) => t.requiresSubclass)) {
      if (t.requiresSubclass === sub.id) await learn(configured, t.id);
      else await assert.rejects(learn(configured, t.id), /Unavailable talent/);
    }
    const spell = await learn(
      configured,
      "class.summoner.expanded-summoner-magic",
    );
    assert.equal(spell.sheet.resources.mana, undefined);
    assert(!spell.sources.some((s) => s.kind === "Magic Tradition"));
  }
  const fiends = await start(
    pair("occultist", "summoner", {
      summonerSubclassId: "subclass.summoner.fiends",
    }),
  );
  const expanded = await learn(
    fiends,
    "class.summoner.expanded-summoner-magic",
  );
  assert.equal(expanded.sheet.resources.mana, fiends.sheet.resources.mana);
  assert(
    !expanded.sheet.abilities.some(
      (a) => a.contentId === "class.summoner.summoner-magic",
    ),
  );
  const damning = await learn(expanded, "class.summoner.damning-summons");
  await assert.rejects(learn(expanded, "class.summoner.elemental-throes"));
  const elemental = await changeClass(
    damning,
    pair("summoner", "occultist", {
      summonerSubclassId: "subclass.summoner.elementals",
    }),
  );
  assert.match(elemental.lost.join(), /Damning Summons/);
  await learn(round(elemental.updated), "class.summoner.elemental-throes");
  const independent = learnTraining(
    withTechnique,
    await plan(withTechnique),
    otherStyle,
    undefined,
    "gm",
  );
  assert.equal(
    (await plan((await edit(independent, { remove: purchase.id })).updated))
      .styles[0].contentId,
    otherStyle.id,
  );
  await checkLearning();
  await checkClassSystems();

  async function checkLearning() {
    const { magicPlan, learnMagic } = await load("magic.ts");
    const { changePaths } = await load("classes.ts");
    const { selectPath } = await load("archetypes.ts");
    const { pyromancer } = await server.ssrLoadModule(
      "/src/content/archetypes/pyromancer.tsx",
    );
    const magic = async (d) => magicPlan(d, await details(d));
    const pick = async (d, id, mode) =>
      round(learnMagic(d, await magic(d), id, mode));
    const talentSlot = (p) => p.slots.find((s) => s.id.startsWith("talent:"));
    const shared = await start(pair("arcanist", "druid"), 20);
    const p = await magic(shared);
    assert.deepEqual(
      p.slots.filter((s) => s.kind === "Spell or tradition").map((s) => s.tier),
      [1, 1, 2, 3],
    );
    const slot = p.slots.find((s) => s.id === "dual:magic:2");
    assert(p.accepts(slot, "spell.nature.entangle"));
    assert(p.accepts(slot, "spell.arcane.arcane-barrage"));
    assert(!p.accepts(slot, "unholy"));
    assert(!p.accepts(slot, "spell.nature.primal-transformation"));
    await learn(shared, "class.arcanist.master-arcanist");
    for (const [owner, allowed, blocked] of [
      ["arcanist", "time", "spell.nature.entangle"],
      ["druid", "spell.nature.entangle", "time"],
    ]) {
      const spells = await magic(
        await learn(shared, "class." + owner + ".expanded-" + owner + "-magic"),
      );
      const extra = talentSlot(spells);
      assert(spells.accepts(extra, allowed));
      assert(!spells.accepts(extra, blocked));
    }
    const faithful = await start(
      {
        ...pair("cleric", "arcanist"),
        picks: { faith: ["holy", "life", "unholy"] },
      },
      2,
    );
    const faith = await magic(
      await learn(faithful, "class.cleric.expanded-cleric-magic"),
    );
    const both = faith.slots.find((s) => s.id === "dual:magic:2");
    assert(faith.accepts(both, "unholy"));
    assert(faith.accepts(both, "time"));
    assert(!faith.accepts(both, "nature"));
    assert(!faith.accepts(talentSlot(faith), "time"));
    const limited = await magic(
      await learn(
        await start(pair("bard", "occultist"), 3),
        "class.bard.expanded-bardic-magic",
      ),
    );
    assert(
      !limited.accepts(
        limited.slots.find((s) => s.kind === "Spell or tradition"),
        "life",
      ),
    );
    assert(limited.accepts(talentSlot(limited), "life"));
    assert(!limited.accepts(talentSlot(limited), "death"));

    const extraMagic = "class.summoner.expanded-summoner-magic";
    const config = { summonerSubclassId: "subclass.summoner.fiends" };
    for (const [a, b] of [
      ["summoner", "occultist"],
      ["occultist", "summoner"],
    ]) {
      const hero = await start(pair(a, b, config), 2);
      const known = await pick(await pick(hero, "unholy"), "spell.unholy.bane");
      const expanded = await learn(known, extraMagic);
      const before = await magic(expanded);
      assert.equal(
        before.offer("spell.unholy.profane-weapon"),
        talentSlot(before),
      );
      for (const denied of [
        "spell.unholy.bane",
        "spell.unholy.summon-fiend",
        "spell.fire.fireball",
        "shadow",
        "unholy",
      ])
        assert.equal(before.offer(denied), undefined, denied);
      const paidSpell = await pick(expanded, "spell.unholy.profane-weapon");
      const switched = await changeClass(
        paidSpell,
        pair(a, b, { summonerSubclassId: "subclass.summoner.angels" }),
      );
      assert.match(switched.lost.join(), /Profane Weapon/);
      const after = await magic(round(switched.updated));
      assert(
        after.groups.has("unholy") && after.known.has("spell.unholy.bane"),
      );
      assert(!after.known.has("spell.unholy.profane-weapon"));
      assert.equal(after.offer("holy"), talentSlot(after));
      assert.equal(switched.updated.sheet.resources.mana, 1);
    }
    const base = await learn(
      await start(pair("summoner", "warrior", config), 6),
      extraMagic,
    );
    const fromTalent = await pick(base, "fire");
    assert.equal(
      (await magic(fromTalent)).offer("spell.fire.fire-burst").tier,
      0,
    );
    assert.equal(fromTalent.sheet.resources.mana, undefined);
    const dmg = await pick(fromTalent, "spell.fire.fire-burst");
    const repeat = await learn(dmg, extraMagic);
    await assert.rejects(pick(repeat, "spell.fire.fire-wall"));
    const upgraded = await pick(repeat, "spell.fire.fireball");
    const removed = await edit(upgraded, { remove: entries(upgraded)[0].id });
    assert.match(removed.lost.join(), /Fireball/);
    assert.equal((await magic(removed.updated)).groups.size, 0);
    const independent = await pick(base, "fire", "gm");
    assert.equal(
      (await magic(independent)).offer("spell.fire.fireball").label,
      "Expanded Summoner Magic",
    );
    const path = round(
      (await changePaths(base, [selectPath(pyromancer)])).updated,
    );
    const pyro = await magic(path);
    assert(
      pyro.groups.has("fire") &&
        pyro.accepts(talentSlot(pyro), "spell.fire.fireball"),
    );
    const gnome = changeAncestry(newDraft(), ancestries, {
      primary: "ancestry.gnome",
    }).updated;
    const shadows = await start(
      pair("ranger", "summoner", {
        summonerSubclassId: "subclass.summoner.shadows",
      }),
      2,
      gnome,
    );
    const illusion = await pick(
      await learn(shadows, extraMagic),
      "spell.illusion.dancing-duplicates",
    );
    assert(
      (await magic(illusion)).known.has("spell.illusion.dancing-duplicates"),
    );

    const nature = await learn(
      await start(pair("druid", "ranger"), 2),
      "class.ranger.natures-magic",
    );
    const doubles = await magic(nature);
    assert.equal(doubles.groups.size, 1);
    assert.equal(doubles.groups.get("nature").length, 2);
    assert.equal(doubles.outstanding.filter((s) => s.tier === 0).length, 2);
    const first = await pick(nature, "spell.nature.savage-claw");
    await assert.rejects(pick(first, "spell.nature.savage-claw"));
    const second = await pick(first, "spell.nature.vine-whip");
    const remaining = await edit(second, { remove: entries(second)[0].id });
    assert.equal(
      (await magic(remaining.updated)).groups.get("nature").length,
      1,
    );
    assert.equal((await magic(remaining.updated)).spells.length, 1);
    assert.equal(
      (await magic(remaining.updated)).spells[0].id,
      (await magic(first)).spells[0].id,
    );

    const quick = "spell.life.quick-heal";
    const gm = learnMagic(newDraft(), magicPlan(newDraft()), quick, "gm");
    const cleric = await start(pair("bard", "cleric"), 2, gm);
    const overlap = await magic(cleric);
    assert.equal(overlap.spells.length, 2);
    assert.equal(
      overlap.labelFor(overlap.spells.find((a) => !a.magicSlot)),
      "Prayer of Healing",
    );
    assert.equal(overlap.offer(quick), undefined);
    const bard = await start(pair("bard", "magesmith"), 2, cleric);
    assert.deepEqual((await magic(bard)).spells, gm.spells);

    const selected = await pick(await pick(shared, "time"), "spell.time.haste");
    const sixth = await pick(selected, "air");
    const source = (await magic(sixth)).groups.get("air")[0];
    assert.equal(source.magicSlot, "dual:magic:6");
    const lost = await changeClass(sixth, pair("arcanist", "bard"), 10);
    assert.equal(
      (await magic(lost.updated)).groups.get("air")[0].id,
      source.id,
    );
    const returned = await start(pair("druid", "arcanist"), 10, lost.updated);
    assert.deepEqual((await magic(returned)).groups.get("air")[0], source);
    assert.match(lost.lost.join(), /Time/);
    assert(!(await magic(round(lost.updated))).groups.has("time"));
    const one = await pick(lost.updated, "illusion");
    const two = await start(pair("bard", "magesmith"), 10, one);
    assert.deepEqual([...(await magic(two)).groups.keys()], ["illusion"]);
    const single = await start({ id: "class.bard", picks: {} }, 10, two);
    assert.deepEqual(
      (await magic(single)).groups.get("illusion"),
      (await magic(one)).groups.get("illusion"),
    );
    const regular = await pick(single, "spell.illusion.dancing-duplicates");
    const reduced = await changeClass(regular, pair("bard", "swordmage"));
    assert.match(reduced.lost.join(), /Dancing Duplicates/);
    assert((await magic(round(reduced.updated))).groups.has("illusion"));
  }

  async function checkClassSystems() {
    const { learnUpgrade } = await load("upgrades.ts");
    const expanded = "class.bard.expanded-performances";
    for (const [a, b] of [
      ["bard", "magesmith"],
      ["magesmith", "bard"],
    ]) {
      const choice = pair(a, b, { thirdLevelFeatureId: expanded });
      const base = await start(pair(a, b), 2);
      assert.equal((await details(base)).performanceSlots.length, 0);
      const many = await learn(
        await start(choice, 5),
        "class.bard.many-performances",
      );
      const d = await details(many);
      assert.equal(d.performanceSlots.length, 2);
      const picks = Object.fromEntries(
        d.performanceSlots.map((s, i) => [s.key, [d.performances[i].id]]),
      );
      const selected = await start({ ...choice, picks }, 5, many);
      for (const perf of d.performances.slice(0, 2))
        assert(
          selected.sheet.abilities.some(
            (entry) =>
              entry.contentId === perf.id &&
              entry.sourceId === "grant:class.bard",
          ),
        );
      const fewer = await changeClass(selected, { ...pair(a, b), picks });
      assert.equal(
        (await details(round(fewer.updated))).performanceSlots.length,
        1,
      );
      assert(fewer.lost.length);
      assert(
        !fewer.updated.sheet.abilities.some(
          (entry) => entry.contentId === d.performances[0].id,
        ),
      );
      const basic = await start(
        {
          id: "class.bard",
          picks: { "class.bard.bardic-performance": [d.performances[0].id] },
        },
        1,
      );
      const reduced = await changeClass(basic, {
        ...pair(a, b),
        picks: basic.classChoice.picks,
      });
      assert(reduced.lost.length);
      assert.deepEqual(reduced.updated.classChoice.picks, {});
      assert(
        !reduced.updated.sheet.abilities.some(
          (entry) => entry.contentId === d.performances[0].id,
        ),
      );
      const extras = await learn(base, "class.magesmith.additional-upgrades");
      const early = (await details(extras)).upgrades;
      assert.equal(early.remaining.length, 4);
      const advanced = early.catalog.find((u) => u.minimumTier);
      assert(!early.offer(advanced));
      const leveled = await start(pair(a, b), 5, extras);
      const plan = (await details(leveled)).upgrades;
      assert.deepEqual(
        plan.slots.map((s) => s.tier),
        [1, 1, 2, 1, 1],
      );
      let learned = round(learnUpgrade(leveled, plan, advanced));
      for (const u of plan.catalog.filter((u) => !u.minimumTier).slice(0, 4))
        learned = round(
          learnUpgrade(learned, (await details(learned)).upgrades, u),
        );
      const active = (await details(learned)).upgrades.acquired;
      assert.equal(active.length, 5);
      assert.equal(
        active.filter((e) => e.entry.sourceId === entries(learned)[0].sourceId)
          .length,
        2,
      );
      const lower = await changeClass(learned, learned.classChoice, 4);
      assert(lower.lost.some((s) => s.includes(advanced.name)));
      const fewerUpgrades = await edit(round(lower.updated), {
        remove: entries(learned)[0].id,
      });
      assert.equal(
        (await details(fewerUpgrades.updated)).upgrades.acquired.length,
        2,
      );
    }
  }
  console.log(
    labels.size +
      " dual talent offers, ownership, alternatives, themes, shared spending and training reconciliation",
  );
  return labels;
}
