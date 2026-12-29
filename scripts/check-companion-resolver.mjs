import assert from "node:assert/strict";

export async function checkCompanionResolver(server) {
  const load = (file) => server.ssrLoadModule("/src/character/" + file);
  const { newDraft, parseDraft } = await load("drafts.ts");
  const { changeClass, changePaths, applyClass } = await load("classes.ts");
  const { companionStrike, companionAction } = await server.ssrLoadModule(
    "/src/pages/CharacterSheet/companionAttacks.tsx",
  );
  const { abilityFields, abilityTitle } = await server.ssrLoadModule(
    "/src/pages/CharacterSheet/abilityMessage.ts",
  );
  const attackFields = (power) =>
    Object.fromEntries(abilityFields(power, false));
  const { loadClassInput } = await load("dualClass.tsx");
  const { loadClass, loadAbilities } = await load("abilities.tsx");
  const { resolveHero } = await load("resolve.ts");
  const { catalog, selectPath } = await load("archetypes.ts");
  const { changeItem } = await load("inventory.ts");
  const round = (d) => parseDraft(JSON.stringify(d));
  const start = async (name, sub, level, picks = {}) =>
    round(
      (
        await changeClass(
          newDraft(),
          {
            id: "class." + name,
            subclassId: sub && "subclass." + name + "." + sub,
            picks,
          },
          level,
        )
      ).updated,
    );
  const elementKey = "subclass.summoner.elementals.elemental-alignment";
  const beastKey = "subclass.ranger.beastheart.primal-beast";
  const binderKey = "subclass.occultist.binder.binders-familiar";
  const summon = (sub, level = 5, element) =>
    start("summoner", sub, level, element ? { [elementKey]: [element] } : {});
  const dualSummon = async (sub, level, element, reverse = false) => {
    const [id, classId] = reverse
      ? ["class.ranger", "class.summoner"]
      : ["class.summoner", "class.ranger"];
    return round(
      (
        await changeClass(
          newDraft(),
          {
            id,
            picks: element ? { [elementKey]: [element] } : {},
            dual: {
              classId,
              defenseClassId: id,
              equipmentClassId: classId,
              summonerSubclassId: "subclass.summoner." + sub,
              thirdLevelFeatureId:
                level >= 3 ? "class.summoner.summons-enhancement" : undefined,
            },
          },
          level,
        )
      ).updated,
    );
  };
  const advance = async (d, level) =>
    round((await changeClass(d, d.classChoice, level)).updated);
  const edit = async (d, action) => {
    const c = await loadClassInput(d.classChoice, d.level);
    return round(
      applyClass(d, d.classChoice, c, undefined, d.level, c, action).updated,
    );
  };
  async function learn(d, ...talents) {
    for (const talent of talents) {
      const [slug, choice] = talent.split(":");
      d = await edit(d, {
        learn: d.classChoice.id + "." + slug,
        choice,
        exception: true,
      });
    }
    return d;
  }
  const adjust = (d, n) => ({ ...d, adjustments: { proficiencyBonus: n } });
  async function profiles(d) {
    const before = JSON.stringify(d);
    const result = await resolveHero(d);
    assert.equal(JSON.stringify(d), before);
    assert(!("companions" in (result.hero ?? {})));
    assert(!("companions" in d.state));
    return result.companions;
  }
  const { abilityClipboard } = await server.ssrLoadModule(
    "/src/components/AbilityCard/abilityClipboard.tsx",
  );
  const copy = (power) =>
    abilityClipboard(
      {
        name: power.name,
        actType: power.type,
        card: power.body,
        supplement: power.supplement,
      },
      "https://example.test",
    );
  async function references(d, resolved) {
    const entries = d.sheet.abilities;
    const definitions = await loadAbilities(entries);
    return (contentId, profile) => {
      const i = entries.findIndex((e) => e.contentId === contentId);
      assert(i >= 0, contentId);
      return companionAction(
        definitions[i],
        entries[i].id,
        contentId,
        resolved,
        profile,
      );
    };
  }
  const description = (power) =>
    Object.fromEntries(abilityFields(power, true)).Effect;
  function stats(p, hp, guard, spirit, bonus, damage, type) {
    assert.deepEqual(
      [
        p.maxHP,
        p.guard,
        p.spirit,
        p.proficiencyBonus,
        p.melee.attackBonus,
        p.melee.defense,
        p.melee.damage,
        p.melee.damageType,
      ],
      [hp, guard, spirit, bonus, bonus, "Guard", damage, type],
      p.name,
    );
  }
  const noGrant = (d, id) => ({
    ...d,
    sheet: {
      ...d.sheet,
      abilities: d.sheet.abilities.filter((a) => a.contentId !== id),
    },
  });
  const far = (p) => assert.deepEqual(p.farStrike, { ...p.melee, range: 3 });

  assert.deepEqual(await profiles(newDraft()), {});
  // Use an odd PB so tier-based values cannot accidentally pass as PB.
  const paths = [...(await catalog("heroic")), ...(await catalog("legendary"))];
  const path = (title, picks = {}, gm = false) => {
    const source = selectPath(
      paths.find((o) => o.title === title),
      gm,
    );
    source.archetype.picks = picks;
    return source;
  };
  const choose = async (d, ...roots) =>
    round((await changePaths(d, roots)).updated);
  const conjurer = (sub, element, gm = false) =>
    path(
      "Summoner Multiclass",
      {
        ...(sub && { subclass: "subclass.summoner." + sub }),
        ...(element && { [elementKey + ":0"]: element }),
      },
      gm,
    );
  const levels = [
    [1, 2, 4, 1, 10],
    [2, 2, 4, 1, 10],
    [3, 2, 4, 1, 10],
    [4, 2, 4, 1, 10],
    [5, 4, 5, 2, 20],
    [6, 4, 5, 2, 20],
    [7, 4, 5, 2, 20],
    [8, 6, 6, 3, 30],
    [9, 6, 6, 3, 30],
    [10, 6, 6, 3, 30],
  ];
  for (const [
    variant,
    type,
    guard,
    spirit,
    hp,
    damage,
    damageType,
    resist,
    weak,
    speeds,
    enhancement,
  ] of [
    [
      "air",
      "elemental",
      15,
      13,
      20,
      5,
      "physical",
      "lightning",
      null,
      { fly: 1 },
      "elemental-burst",
    ],
    [
      "earth",
      "elemental",
      17,
      13,
      25,
      5,
      "physical",
      null,
      null,
      {},
      "elemental-burst",
    ],
    [
      "fire",
      "elemental",
      15,
      13,
      20,
      5,
      "fire",
      "fire",
      "cold",
      {},
      "elemental-burst",
    ],
    [
      "ice",
      "elemental",
      15,
      13,
      20,
      5,
      "cold",
      "cold",
      "fire",
      {},
      "elemental-burst",
    ],
    [
      "water",
      "elemental",
      15,
      13,
      20,
      5,
      "physical",
      "fire",
      "cold",
      { swim: 1 },
      "elemental-burst",
    ],
    [
      "angels",
      "angel",
      16,
      14,
      20,
      5,
      "holy",
      "holy",
      "unholy",
      {},
      "celestial-challenge",
    ],
    [
      "constructs",
      "construct",
      17,
      13,
      25,
      5,
      "physical",
      "arcane",
      null,
      {},
      "sentrys-slam",
    ],
    [
      "fiends",
      "fiend",
      15,
      13,
      20,
      6,
      "unholy",
      "unholy",
      "holy",
      {},
      "corrupting-touch",
    ],
    [
      "shadows",
      "undead",
      15,
      13,
      20,
      5,
      "necrotic",
      "necrotic",
      null,
      {},
      "draining-touch",
    ],
  ]) {
    const sub = type === "elemental" ? "elementals" : variant;
    const element = sub === "elementals" ? variant : undefined;
    for (const [level, pb, cap, tier, baseHP] of levels) {
      const builds = [await summon(sub, level, element)];
      for (const reverse of [false, true]) {
        const dual = await dualSummon(sub, level, element, reverse);
        assert(!dual.sources.some((s) => s.kind === "Magic Tradition"));
        assert.equal(dual.sheet.resources.mana, undefined);
        const { minor, major, beast, empowered } = await profiles(dual);
        assert.equal(beast, undefined);
        assert.equal(empowered, undefined);
        const original = await profiles(builds[0]);
        assert.equal(original.minor.group.masterConjurer, true);
        assert.equal(minor.group.masterConjurer, false);

        assert.deepEqual(minor, {
          ...original.minor,
          group: { ...original.minor.group, masterConjurer: false },
        });
        assert.deepEqual(major, original.major);
      }
      if (level >= 5)
        builds.push(
          await choose(
            await start("warrior", undefined, level),
            conjurer(sub, element),
          ),
        );
      for (const [index, build] of builds.entries()) {
        const inherited = index === 1;
        const { minor, major } = await profiles(build);
        assert.equal(major.inherited, inherited);
        assert.equal(minor.group.cap, cap);
        stats(minor, pb, guard - 5 + pb, spirit - 5 + pb, pb, tier, damageType);
        stats(
          major,
          baseHP + (hp === 25 ? pb : 0),
          guard - 5 + pb,
          spirit - 5 + pb,
          pb,
          variant === "fiends" ? 3 * tier : pb,
          damageType,
        );
        assert.equal(!!major.enhancement, level >= (inherited ? 7 : 3));
      }
    }
    const d = adjust(await summon(sub, 5, element), 1);
    const { minor, major } = await profiles(await learn(d, "ranged-combatant"));
    stats(minor, 5, guard, spirit, 5, 2, damageType);
    stats(major, hp, guard, spirit, 5, damage, damageType);
    for (const p of [minor, major]) {
      assert.equal(p.creatureType, type);
      assert.deepEqual(p.speeds, { land: 1, ...speeds });
      assert.equal(p.underwaterBreathing, variant === "water");
      assert.equal(p.nightVision, ["fiends", "shadows"].includes(variant));
      assert.deepEqual(p.resistances, resist ? [resist] : []);
      assert.deepEqual(p.weaknesses, weak ? [weak] : []);
      assert.deepEqual(p.pending, []);
      far(p);
    }
    assert.equal(minor.melee.groupAttack, true);
    assert.equal(minor.melee.onCritical, undefined);
    assert.equal(
      major.melee.onCritical?.effect,
      variant === "fire" ? "ongoing" : variant === "ice" ? "seized" : undefined,
    );
    assert.equal(
      major.melee.onCritical?.ongoingDamage,
      variant === "fire" ? 2 : undefined,
    );
    assert.equal(
      major.enhancement.sourceId,
      "subclass.summoner." + sub + "." + enhancement,
    );
    assert.equal(major.enhancement.damage, sub === "elementals" ? 2 : damage);
    assert.equal(major.enhancement.damageType, damageType);
    assert.equal(major.enhancement.onCritical, undefined);
    assert.equal(minor.enhancement, undefined);
    assert.equal(major.enhancement.defense, "Guard");
    const entries = d.sheet.abilities;
    const index = entries.findIndex(
      (a) => a.id === major.enhancement.abilityId,
    );
    const power = companionAction(
      (await loadAbilities(entries))[index],
      entries[index].id,
      entries[index].contentId,
      { minor, major },
    );
    const fields = attackFields(power);
    assert.equal(abilityTitle(power), "Major Summons - " + power.name);
    assert.equal(fields.Defense, "Guard");
    assert.equal(
      fields.Attack,
      (type === "elemental" ? 2 : damage) + " " + damageType + " damage",
    );
    assert.equal(fields.Critical, undefined);
    const ref = await references(d, { minor, major });
    const block = copy(ref(major.sourceId)).text;
    assert.match(block, new RegExp("HP: " + major.maxHP + "\\b"));
    assert.match(
      block,
      new RegExp("Melee: " + damage + " " + damageType + " damage"),
    );
    assert.doesNotMatch(block, /type determined|per tier/);
    if (element) {
      assert.match(block.toLowerCase(), new RegExp(element + " elemental"));
      assert.doesNotMatch(copy(power).text, /earth, or water|cold \(ice/);
    }
    if (variant === "constructs" || variant === "shadows") {
      assert.equal(fields.Success, undefined);
      assert.equal(fields.Failure, undefined);
      assert.equal(copy(power).text.split("temporary hit points").length, 2);
      assert.match(copy(power).html, /#temporary-hit-points/);
      assert.equal(
        fields.Effect,
        "Your major summons can melee strike. On a success or higher, " +
          (variant === "constructs"
            ? "choose an ally within the same zone to gain"
            : "your major summons gains") +
          " 2 temporary hit points (scene ends).",
      );
      assert.equal(
        Object.fromEntries(abilityFields(power, true)).Effect,
        fields.Effect,
      );
    }
    if (variant === "angels") assert.match(fields.Effect, /taunted/);
    if (variant === "fiends") assert.match(fields.Effect, /hindered/);
    for (const p of [major, minor]) {
      const melee = companionStrike(p, false).power;
      const ranged = companionStrike(p, true).power;
      assert.notEqual(melee.id, ranged.id);
      const attack = attackFields(melee);
      assert.equal(attack.Keywords, "Melee");
      assert.equal(attack.Target, "1 engaged creature");
      assert.deepEqual(attackFields(ranged), {
        ...attack,
        Keywords: "Magical, Ranged",
        Target: "1 creature within " + p.farStrike.range + " zones",
      });
      assert.equal(
        attack.Attack,
        p === minor
          ? "2 " + damageType + " damage per attacking minion"
          : damage + " " + damageType + " damage",
      );
      assert.equal(
        attack.Critical,
        p === minor
          ? undefined
          : variant === "fire"
            ? "2 ongoing fire damage"
            : variant === "ice"
              ? "Seized (next turn ends)"
              : undefined,
      );
      assert.equal(attack.Failure, undefined);
      if (p === minor) assert.match(attack.Effect, /Multiply base damage/);
    }
  }

  for (const [level, pb, cap, minorDamage, majorHP] of levels) {
    const { minor, major } = await profiles(await summon("shadows", level));
    assert.deepEqual(minor.group, {
      perUse: pb,
      cap,
      masterConjurer: true,
      endlessArmy: false,
    });
    stats(minor, pb, 10 + pb, 8 + pb, pb, minorDamage, "necrotic");
    stats(major, majorHP, 10 + pb, 8 + pb, pb, pb, "necrotic");
    assert.equal(!!major.enhancement, level >= 3);
    assert.equal(major.farStrike, undefined);
    assert.equal(major.doubleConjuring, false);
  }

  for (const [sub, element] of [["elementals", "earth"], ["constructs"]]) {
    const d = await edit(await summon(sub, 5, element), {
      learn: "class.summoner.loyal-defender",
    });
    assert.equal((await profiles(d)).major.maxHP, 28);
    const { minor, major } = await profiles(adjust(d, 1));
    stats(major, 30, 17, 13, 5, 5, "physical");
    assert.equal(major.shaken, 15);
    const ref = await references(d, { minor, major });
    const id = "class.summoner.loyal-defender";
    for (const profile of [major, minor])
      assert.equal(
        description(ref(id, profile)),
        "You can use your reaction to impose +1 Misfortune on an attack roll made by a creature engaged to one of your summons, provided the target isn't your summons.",
      );
    assert.match(description(ref(id)), /hit points increase/);
    stats(minor, 5, 17, 13, 5, 2, "physical");
    const removed = await edit(d, {
      remove: d.sheet.abilities.find(
        (a) => a.contentId === "class.summoner.loyal-defender",
      ).id,
    });
    assert.equal((await profiles(removed)).major.maxHP, 24);
  }
  const fiend = await learn(
    adjust(await summon("fiends", 10), -1),
    "winged-terrors",
    "ranged-combatant",
    "special-adaptations:land",
    "damning-summons",
  );
  const wings = await profiles(fiend);
  stats(wings.major, 30, 15, 13, 5, 12, "unholy");
  stats(wings.minor, 5, 15, 13, 5, 3, "unholy");
  assert.equal(wings.major.enhancement.damage, 12);
  assert.equal(wings.major.conditional.damningSummons.targets, 5);
  for (const p of Object.values(wings)) {
    far(p);
    assert.deepEqual(p.speeds, { land: 2, fly: 2 });
  }
  const leveledFiend = await edit(await summon("fiends", 9), {
    learn: "class.summoner.winged-terrors",
  });
  const loweredFiend = await profiles(await advance(leveledFiend, 8));
  assert.equal(loweredFiend.major.melee.damage, 9);
  assert.equal(loweredFiend.major.speeds.fly, undefined);
  assert.equal(wings.major.enhancement.onSuccess.condition, "hindered");
  const angel = await learn(
    await summon("angels", 9),
    "special-adaptations:fly",
    "special-adaptations:land",
    "greater-angels",
    "special-adaptations:swim",
    "special-adaptations:climb",
    "special-adaptations:night-vision",
    "double-conjuring",
    "invigorating-summons",
    "endless-army",
  );
  const host = await profiles(angel);
  assert.deepEqual(Object.keys(host), ["minor", "major"]);
  for (const p of Object.values(host)) {
    assert.equal(p.guard, 18);
    assert.equal(p.spirit, 15);
    assert.deepEqual(p.speeds, { land: 2, fly: 2, climb: 1, swim: 1 });
    assert(p.underwaterBreathing && p.nightVision);
  }
  const angelDefinitions = await loadAbilities(angel.sheet.abilities);
  const adaptations = angel.sheet.abilities.flatMap((entry, index) => {
    if (entry.contentId !== "class.summoner.special-adaptations") return [];
    const [choice] = angel.classChoice.picks["talent:" + entry.id];
    const rule = description(
      companionAction(
        angelDefinitions[index],
        entry.id,
        entry.contentId,
        host,
        undefined,
        choice,
      ),
    );
    assert.doesNotMatch(rule, /one of the following/);
    assert.match(rule, /multiple times/);
    if (choice === "night-vision") assert.match(rule, /night vision/i);
    else
      assert.match(
        rule,
        new RegExp(choice + " speed of " + host.major.speeds[choice]),
      );
    assert.equal(rule.includes("breathe underwater"), choice === "swim");
    return [rule];
  });
  assert.equal(new Set(adaptations).size, 5);
  assert.equal(host.major.conditional.allyOvercomeFortune, 1);
  assert.equal(host.minor.conditional.allyOvercomeFortune, undefined);
  assert.equal(host.major.enhancement.onSuccess.condition, "taunted");
  assert.equal(host.major.conditional.invigoratingSummons.temporaryHP, 6);
  assert(
    host.major.doubleConjuring &&
      !host.minor.doubleConjuring &&
      host.minor.group.endlessArmy,
  );
  const noDouble = await profiles(
    noGrant(angel, "class.summoner.double-conjuring"),
  );
  assert(!noDouble.major.doubleConjuring);
  const noWing = await profiles(
    noGrant(fiend, "class.summoner.winged-terrors"),
  );
  assert.equal(noWing.major.farStrike.damage, 9);
  assert.deepEqual(noWing.major.speeds, { land: 2 });
  const lostFly = round(angel);
  const landKey = Object.keys(lostFly.classChoice.picks).find(
    (k) => lostFly.classChoice.picks[k][0] === "land",
  );
  delete lostFly.classChoice.picks[landKey];
  const incomplete = await profiles(lostFly);
  assert.deepEqual(incomplete.major.pending, [landKey]);
  assert.equal(incomplete.minor.speeds.fly, 1);
  const extras = await learn(
    await summon("elementals", 7, "fire"),
    "supernatural-growth",
    "ranged-combatant",
    "explosive-sacrifice",
    "destructive-aura:Cold",
    "elemental-throes",
    "spell-conduit",
    "coordinated-movement",
  );
  const seven = await profiles(extras);
  assert.deepEqual(seven.major.conditional.growth, {
    largeMisfortune: 1,
    huge: false,
  });
  assert.deepEqual(seven.major.conditional.destructiveAura, {
    damage: 2,
    damageType: "cold",
  });
  assert.equal(seven.minor.conditional.destructiveAura, undefined);
  assert.equal(seven.major.explosiveSacrifice.damage, 4);
  assert.equal(seven.minor.explosiveSacrifice.damage, 2);
  assert.equal(seven.major.explosiveSacrifice.defense, "Spirit");
  assert.equal(seven.major.melee.damageType, "fire");
  assert(
    seven.minor.conditional.spellConduit &&
      seven.major.conditional.coordinatedMovement,
  );
  const eight = await profiles(await advance(extras, 8));
  const size = (p, far) =>
    attackFields(companionStrike(p, far).power)["Optional size"];
  assert.match(size(seven.major, false), /1 Misfortune/);
  assert.doesNotMatch(size(seven.major, false), /Huge/);
  assert.match(
    size(eight.major, false),
    /Huge engages everyone in its zone without this penalty/,
  );
  assert.equal(size(eight.major, true), undefined);
  assert.equal(size(eight.minor, false), undefined);
  assert.deepEqual(eight.major.conditional.growth, {
    largeMisfortune: 1,
    huge: true,
  });
  assert.equal(eight.major.size, "Medium");
  assert.deepEqual(eight.major.conditional.elementalThroes, {
    damage: 6,
    damageType: "fire",
  });
  assert.equal(eight.minor.conditional.elementalThroes.damage, 3);
  const missingAura = round(extras);
  missingAura.classChoice.picks = { [elementKey]: ["fire"] };
  const partial = await profiles(missingAura);
  assert.equal(partial.major.conditional.destructiveAura, undefined);
  assert.equal(partial.major.pending.length, 1);
  assert.deepEqual(partial.minor.pending, []);
  assert.equal(partial.major.conditional.destructiveAuraPending, true);
  assert.equal(incomplete.major.conditional.destructiveAuraPending, false);
  const stale = round(extras);
  stale.classChoice.picks[partial.major.pending[0]] = ["retired"];
  assert.deepEqual(await profiles(stale), partial);
  const elementalRef = await references(extras, seven);
  const conduit = "class.summoner.spell-conduit";
  assert.equal(
    description(elementalRef(conduit, seven.minor)),
    "You can use a magical ability from your minor and major summons’ place.",
  );
  assert.equal(
    description(elementalRef(conduit, seven.major)),
    description(elementalRef(conduit)),
  );
  assert.match(
    description(elementalRef(conduit, seven.major)),
    /Furthermore,.*gain the same benefit/,
  );
  const throes = "class.summoner.elemental-throes";
  assert.match(
    description(elementalRef(throes)),
    /dies,.*all engaged enemies.\nMinor Summons · 2 fire damage\nMajor Summons · 4 fire damage/,
  );
  assert.equal(
    elementalRef(throes, seven.major).detail,
    "4 fire damage on death",
  );
  assert.equal(
    elementalRef(throes, seven.minor).detail,
    "2 fire damage on death",
  );
  assert.doesNotMatch(
    description(elementalRef(throes, seven.major)),
    /Minor|cold|physical/,
  );
  assert.doesNotMatch(
    description(elementalRef(throes, seven.minor)),
    /Major|cold|physical/,
  );
  for (const element of [undefined, "invalid", "constructor"]) {
    const missing = await profiles(await summon("elementals", 5, element));
    assert.deepEqual(missing.major.pending, [elementKey]);
    assert.equal(missing.major.melee, undefined);
    assert.equal(missing.major.enhancement, undefined);
    assert.equal(missing.minor.creatureType, undefined);
    assert.equal(missing.minor.maxHP, 4);
  }
  const noSub = await profiles(await summon(undefined));
  assert(noSub.major.pending.length && !noSub.minor.melee);
  assert(
    !(
      "major" in
      (await profiles(noGrant(fiend, "class.summoner.conjure-summons")))
    ),
  );
  assert(
    !(
      "minor" in
      (await profiles(noGrant(fiend, "class.summoner.conjure-minions")))
    ),
  );
  const shadow = await profiles(
    await learn(await summon("shadows", 9), "absorb-life", "umbral-entrance"),
  );
  assert.deepEqual(shadow.major.conditional.absorbLife, { heal: 3 });
  assert.equal(shadow.minor.conditional.absorbLife, undefined);
  assert.equal(shadow.minor.conditional.coverMisfortune, 2);
  assert.deepEqual(shadow.major.enhancement.onSuccess, {
    temporaryHP: 3,
    recipient: "major",
  });
  assert(shadow.major.conditional.umbralEntrance);
  const construct = await profiles(
    await learn(
      adjust(await summon("constructs", 9), 1),
      "rapid-reconstruction",
      "sentinels-sacrifice",
    ),
  );
  assert.equal(construct.major.shaken, 18);
  assert.deepEqual(construct.major.conditional.rapidReconstruction, {
    manaCost: 3,
    heal: 18,
  });
  assert(construct.major.conditional.sentinelsSacrifice);
  assert.deepEqual(construct.major.enhancement.onSuccess, {
    temporaryHP: 3,
    recipient: "ally",
  });
  const ranger = (type, level = 9) =>
    start("ranger", "beastheart", level, type ? { [beastKey]: [type] } : {});
  const occultist = (type, level = 9) =>
    start("occultist", "binder", level, type ? { [binderKey]: [type] } : {});
  for (const type of ["air", "water", "land"]) {
    for (const [level, pb, , tier] of levels) {
      const p = (await profiles(await ranger(type, level))).beast;
      stats(p, 8 * tier, 10 + pb, 8 + pb, pb, pb, "physical");
    }
    const d = adjust(await ranger(type), 1);
    const base = (await profiles(d)).beast;
    stats(base, 24, 17, 15, 7, 7, "physical");
    assert.deepEqual(base.speeds, {
      land: 1,
      ...(type === "air" ? { fly: 1 } : type === "water" ? { swim: 1 } : {}),
    });
    assert.equal(base.underwaterOnly, type === "water");
    assert.equal(base.melee.pounceOnSuccess, type === "land");
    assert.deepEqual(
      base.traits.map((t) => t.only),
      type === "air" ? [] : [type],
    );
    assert.equal(base.melee.againstPrey, undefined);
    const { beast } = await profiles(
      await learn(d, "dual-predators", "undying-companion", "double-prey"),
    );
    const ref = await references(d, { beast });
    const rules = description(ref(beastKey));
    assert.match(rules, new RegExp(type + " based animal"));
    assert.doesNotMatch(rules, /air, water|Air only|Water only/);
    assert.match(rules, /once per turn.*safe rest/);
    const strike = attackFields(companionStrike(beast, false).power);
    assert.equal(strike.Attack, "7 physical damage");
    assert.match(strike.Effect, /marked prey · \+3 damage/);
    assert.equal(!!strike.Success, type === "land");
    assert.equal(beast.shaken, 12);
    assert.equal(beast.melee.damage, 7);
    assert.deepEqual(beast.melee.againstPrey, { extraDamage: 3 });
    assert(
      beast.undyingCompanion && beast.commandWithMarkPrey && beast.doublePrey,
    );
  }
  for (const [type, resistance] of [
    ["fiend", "unholy"],
    ["undead", "necrotic"],
    ["aberration", "psychic"],
  ]) {
    for (const [level, pb, , tier] of levels) {
      const p = (await profiles(await occultist(type, level))).empowered;
      stats(p, 8 * tier, 10 + pb, 8 + pb, pb, pb, "physical");
    }
    const d = adjust(await occultist(type), -1);
    const basic = await profiles(d);
    assert.deepEqual(Object.keys(basic), ["empowered"]);
    assert.equal(basic.empowered.melee.againstHex, undefined);
    assert.equal(basic.empowered.speeds.fly, undefined);
    const learned = await learn(
      d,
      "greater-familiar",
      "defensive-sacrifice",
      "twin-hex",
    );
    const { empowered: p } = await profiles(learned);
    const ref = await references(learned, { empowered: p });
    const rule = description(ref("class.occultist.greater-familiar"));
    const block = copy(ref(p.sourceId)).text;
    const binder = description(ref(binderKey));
    assert.match(block, new RegExp("Medium " + type, "i"));
    for (const other of ["aberration", "fiend", "undead"].filter(
      (t) => t !== type,
    ))
      assert.doesNotMatch(
        [rule, block, binder].join(" "),
        new RegExp(other, "i"),
      );
    if (type === "fiend") {
      assert.match(block, /Fly 1/);
      assert.doesNotMatch(rule, /fly/i);
      assert.match(rule, /3 additional damage.*target of your hex/);
    } else if (type === "aberration")
      assert.match(
        rule,
        /successful strike.*hex target.*dazed \(next turn ends\)/,
      );
    else
      assert.match(
        rule,
        /0 hit points.*overcome roll.*On a success.*1 hit point.*critical success or holy damage/,
      );
    stats(p, 24, 15, 13, 5, 5, "physical");
    assert.equal(p.shaken, 12);
    const strike = attackFields(companionStrike(p, false).power);
    assert.equal(strike.Attack, "5 physical damage");
    assert.equal(
      strike.Effect,
      type === "undead"
        ? undefined
        : type === "fiend"
          ? "Against a Hex target · +3 damage"
          : "Against a Hex target · On success, dazed (next turn ends)",
    );
    assert.equal(p.manaCost, 3);
    assert.deepEqual(p.resistances, [resistance]);
    assert.deepEqual(p.weaknesses, type === "aberration" ? [] : ["holy"]);
    assert.equal(p.speeds.fly, type === "fiend" ? 1 : undefined);
    assert(p.hexChallenger && p.defensiveSacrifice && p.twinHex);
    assert.equal(p.traits[0].name, "Hex Challenger");
    assert.deepEqual(
      p.melee.againstHex,
      type === "fiend"
        ? { extraDamage: 3 }
        : type === "aberration"
          ? { onSuccess: "dazed" }
          : undefined,
    );
    assert.equal(
      p.undeadOvercome?.surviveAt,
      type === "undead" ? 1 : undefined,
    );
  }
  for (const type of [undefined, "unknown"]) {
    const { beast } = await profiles(await ranger(type));
    const { empowered } = await profiles(
      await learn(await occultist(type), "greater-familiar"),
    );
    assert.deepEqual(beast.pending, [beastKey]);
    assert.deepEqual(beast.traits, []);
    assert.deepEqual(empowered.pending, [binderKey]);
    assert.deepEqual(empowered.resistances, []);
    assert.equal(empowered.melee.againstHex, undefined);
  }
  const r = await ranger("water", 5);
  const b = await occultist("fiend", 5);
  assert.deepEqual(await profiles(noGrant(r, beastKey)), {});
  assert.deepEqual(await profiles(noGrant(b, binderKey)), {});
  assert.deepEqual(
    await profiles(noGrant(b, "subclass.occultist.binder.empower-familiar")),
    {},
  );
  const warlock = await start("occultist", "warlock", 5);
  assert.deepEqual(await profiles(warlock), {});
  const theme = await edit(warlock, {
    learn: "theme.arcane.familiar",
    exception: true,
  });
  assert.deepEqual(await profiles(theme), {});
  const replaced = await changeClass(r, {
    id: "class.ranger",
    subclassId: "subclass.ranger.hunter",
    picks: {},
  });
  assert.deepEqual(await profiles(replaced.updated), {});

  for (const [hero, profile] of [
    [r, "beast"],
    [b, "empowered"],
  ]) {
    const withPath = await choose(hero, conjurer("elementals", "earth"));
    const atFive = await profiles(withPath);
    assert.deepEqual(
      Object.keys(atFive).sort(),
      [profile, "major", "minor"].sort(),
    );
    stats(atFive[profile], 16, 14, 12, 4, 4, "physical");
    stats(atFive.major, 24, 16, 12, 4, 4, "physical");
    assert.equal(atFive.major.element, "earth");
    assert.equal(atFive.minor.group.masterConjurer, false);
    assert.equal(atFive.major.enhancement, undefined);
    const atSeven = await profiles(await advance(withPath, 7));
    assert.equal(atSeven.major.enhancement.damage, 2);
    assert.equal(atSeven.major.enhancement.damageType, "physical");
    const reduced = await profiles(await advance(withPath, 4));
    assert.deepEqual(Object.keys(reduced), [profile]);
    assert.deepEqual(Object.keys(await profiles(await choose(withPath))), [
      profile,
    ]);
  }
  const spellOnly = await choose(
    await start("warrior", undefined, 10),
    path("Demon Lord"),
  );
  assert(
    spellOnly.sheet.abilities.some(
      (a) => a.contentId === "spell.unholy.summon-fiend",
    ),
  );
  assert.deepEqual(await profiles(spellOnly), {});
  const warrior = await start("warrior", undefined, 7);
  for (const title of ["Ranger Multiclass", "Occultist Multiclass"]) {
    assert.deepEqual(await profiles(await choose(warrior, path(title))), {});
  }
  for (const [sub, damage, type] of [
    ["angels", 4, "holy"],
    ["constructs", 4, "physical"],
    ["fiends", 6, "unholy"],
    ["shadows", 4, "necrotic"],
  ]) {
    const { major } = await profiles(await choose(warrior, conjurer(sub)));
    assert.equal(major.enhancement.damage, damage);
    assert.equal(major.enhancement.damageType, type);
  }
  const early = await profiles(
    await choose(await ranger("air", 1), conjurer("angels", undefined, true)),
  );
  stats(early.major, 10, 13, 11, 2, 2, "holy");
  assert.equal(early.major.enhancement, undefined);
  const absent = await profiles(await choose(warrior, conjurer()));
  assert(!absent.major.melee && absent.major.pending.length);
  const incompletePath = await profiles(
    await choose(warrior, conjurer("elementals")),
  );
  assert.equal(incompletePath.major.melee, undefined);
  const extreme = await profiles(adjust(await summon("fiends", 8), -6));
  assert.equal(extreme.minor.melee.attackBonus, 0);
  assert.equal(extreme.major.melee.damage, 9);
  const staff = changeItem(await summon("angels", 5), "staff", "items", {
    id: "staff",
    active: true,
    contentId: "item.relicimplements.staff-of-summoning",
  });
  const buffed = await profiles(staff);
  assert.deepEqual(buffed.major.conditional.staffOfSummoning, {
    single: 4,
    multiple: 2,
  });
  assert.equal(buffed.major.maxHP, 20);
  const demigod = await choose(await summon("constructs", 10), path("Demigod"));
  const ring = changeItem(demigod, "ring", "items", {
    id: "ring",
    active: true,
    contentId: "item.relicother.ring-of-heroism",
  });
  const geared = await profiles(adjust(ring, 1));
  stats(geared.major, 39, 21, 17, 9, 9, "physical");
  stats(geared.minor, 9, 21, 17, 9, 3, "physical");
  assert.equal(geared.minor.group.cap, 6);
  assert.equal(geared.minor.group.perUse, 9);
  // Version 1 stores edited counters only, including zero. Rebuild the same
  // fixtures through the editor and the sheet advancement preview.
  const { preview } = await server.ssrLoadModule(
    "/src/pages/CharacterSheet/advancement.ts",
  );
  const { changeAdjustments } = await load("resolve.ts");
  const playing = (hero, companions) =>
    round({ ...hero, state: { ...hero.state, companions } });
  const dualStaff = changeItem(
    await dualSummon("angels", 5),
    "staff",
    "items",
    {
      id: "staff",
      active: true,
      contentId: "item.relicimplements.staff-of-summoning",
    },
  );
  const trained = await edit(adjust(dualStaff, 1), {
    learn: "class.summoner.ranged-combatant",
  });
  const health = { major: { hp: 7, temporaryHP: 2 } };
  const injured = playing(trained, health);
  const altered = await changeClass(injured, {
    ...injured.classChoice,
    dual: {
      ...injured.classChoice.dual,
      thirdLevelFeatureId: "class.ranger.favored-environment",
    },
  });
  const without = round(altered.updated);
  assert.deepEqual(without.state.companions, health);
  const profile = (await resolveHero(without)).companions.major;
  assert.equal(profile.enhancement, undefined);
  assert(
    !without.sheet.abilities.some((a) =>
      a.contentId.endsWith(".celestial-challenge"),
    ),
  );
  assert.equal(profile.farStrike.attackBonus, 5);
  assert.deepEqual(profile.conditional.staffOfSummoning, {
    single: 5,
    multiple: 2,
  });
  const restored = await changeClass(without, injured.classChoice);
  assert((await resolveHero(restored.updated)).companions.major.enhancement);
  assert.deepEqual(restored.updated.state.companions, health);
  const lost = await changeClass(without, { id: "class.ranger", picks: {} });
  assert.match(lost.lost.join(), /HP and temporary HP/);
  assert.equal(lost.updated.state.companions, undefined);
  assert.equal(angel.version, 1);
  assert.equal(round(angel).state.companions, undefined);
  for (const bad of [
    null,
    [],
    { minor: { hp: 2 } },
    { beast: { hp: -1 } },
    { major: { hp: 0, temporaryHP: 0.5 } },
    { empowered: { hp: Number.MAX_SAFE_INTEGER + 1 } },
    { major: { hp: 1, maxHP: 2 } },
    { secondMajor: {} },
    { doubleConjuringUsed: 1 },
  ])
    assert.throws(() => playing(angel, bad), /Invalid or unsupported/);
  const pair = {
    major: { hp: 0, temporaryHP: 4 },
    secondMajor: { hp: 19, temporaryHP: 8 },
    doubleConjuringUsed: true,
  };
  const double = playing(angel, pair);
  assert.deepEqual((await preview(double, 10)).updated.state.companions, pair);
  const owner = await loadClass("class.summoner");
  const single = applyClass(
    double,
    double.classChoice,
    owner,
    undefined,
    double.level,
    owner,
    {
      remove: double.sheet.abilities.find(
        (a) => a.contentId === "class.summoner.double-conjuring",
      ).id,
    },
  );
  assert.deepEqual(round(single.updated).state.companions, {
    major: pair.major,
  });
  assert(single.lost.some((s) => s.includes("Second Major")));
  assert(single.lost.some((s) => s.includes("safe-rest")));
  assert.deepEqual(double.state.companions, pair);
  const full = playing(await summon("constructs", 7), {
    major: { hp: 24, temporaryHP: 7 },
  });
  const adjustHealth = async (draft, proficiencyBonus) =>
    round(
      changeAdjustments(
        draft,
        { proficiencyBonus },
        (await resolveHero(draft)).project,
      ),
    );
  for (const delta of [-25, Number.MAX_SAFE_INTEGER]) {
    const invalid = await adjustHealth(full, delta);
    assert.deepEqual(invalid.state.companions, full.state.companions);
    assert.deepEqual(
      (await adjustHealth(invalid, 0)).state.companions,
      full.state.companions,
    );
  }
  const zero = await adjustHealth(full, -24);
  assert.equal(zero.state.companions.major.hp, 0);
  assert.deepEqual((await adjustHealth(zero, 0)).state.companions.major, {
    hp: 0,
    temporaryHP: 7,
  });
  const increased = round((await preview(full)).updated);
  assert.deepEqual(increased.state.companions, {
    major: { hp: 36, temporaryHP: 7 },
  });
  const increasedPB = changeAdjustments(
    increased,
    { proficiencyBonus: 2 },
    (await resolveHero(increased)).project,
  );
  assert.equal(increasedPB.state.companions.major.hp, 38);
  const wounded = playing(increased, { major: { hp: 27, temporaryHP: 5 } });
  assert.deepEqual((await advance(wounded, 5)).state.companions, {
    major: { hp: 24, temporaryHP: 5 },
  });
  for (const [hero, key] of [
    [r, "beast"],
    [b, "empowered"],
  ]) {
    const health = { hp: 0, temporaryHP: 2 };
    const multi = playing(await choose(hero, conjurer("angels")), {
      major: { hp: 20 },
      [key]: health,
    });
    const higher = await advance(multi, 8);
    assert.deepEqual(higher.state.companions, {
      major: { hp: 30 },
      [key]: health,
    });
    const reduced = await advance(higher, 4);
    assert.deepEqual(reduced.state.companions, { [key]: health });
    const removal = await changeClass(reduced, {
      id: "class.warrior",
      picks: {},
    });
    assert(removal.lost.some((s) => s.includes("temporary HP")));
    assert(!("companions" in round(removal.updated).state));
  }
  console.log(
    "Verified companion grants, statistics, choices, conditional effects and removal",
  );
}
