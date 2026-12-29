import assert from "node:assert/strict";

export async function checkStarterBuilds(server, ancestries, progress) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name);
  const { starterBuilds } = await load("starterBuilds.ts");
  const { applyStarterBuild } = await load("applyStarterBuild.ts");
  const { classIds, loadClass, loadStyle } = await load("abilities.tsx");
  const { newDraft, parseDraft } = await load("drafts.ts");
  const { changeAncestry } = await load("ancestry.ts");
  const { ambitious, talentSlots } = await load("talents.ts");
  const { changeClass, applyClass } = await load("classes.ts");
  const { loadAttacks, loadEquipment } = await load("equipment.ts");
  const { allItems, changeItem, equip, withEquipment } =
    await load("inventory.ts");
  const { default: tiers } = await server.ssrLoadModule("virtual:spell-tiers");
  const shield = await loadEquipment("item.armor.shield");
  const { resolveHero } = await load("resolve.ts");
  const { newChoices } = await server.ssrLoadModule(
    "/src/pages/HeroEditor/progress.ts",
  );
  const { offerBuilds } = await load("starterEligibility.ts");
  const {
    appliedStarter,
    changeCreationClass,
    replaceStarter,
    currentCreation,
    throughExperiences,
    nextCreationStep,
  } = await server.ssrLoadModule("/src/pages/HeroEditor/creation.ts");

  assert.equal(starterBuilds.length, 30);
  const classes = classIds();
  assert.equal(classes.length, 15);
  for (const id of classes)
    assert.equal(starterBuilds.filter((b) => b.classId === id).length, 2, id);
  for (const key of ["subclassId", "title"])
    assert.equal(
      new Set(starterBuilds.map((b) => b[key])).size,
      starterBuilds.length,
    );

  const portrait = "data:image/png;base64,iVBORw0KGgoAAAAN";
  const fresh = (choice) =>
    changeAncestry(
      {
        ...newDraft(),
        name: "Test Hero",
        portrait,
        notes: { identity: "Keep" },
      },
      ancestries,
      choice,
    ).updated;
  const ids = (entries) => entries.map((a) => a.contentId);
  const sources = (draft) => draft.sources.map((s) => s.contentId ?? s.kind);
  const round = (d) => parseDraft(JSON.stringify(d));
  const remaining = async (d) =>
    newChoices({ available: 0 }, await progress(d)).map((s) => s.id);

  const fillExperiences = (d) => ({
    ...d,
    sheet: { ...d.sheet, experiences: ["Edited", "Second"] },
  });
  const starters = new Map();

  for (const build of starterBuilds) {
    const { classId, subclassId, title } = build;
    assert.ok(
      classes.includes(classId) && title.trim() && build.description.trim(),
    );
    const start = fresh({ primary: "ancestry.dwarf" });
    const selected = (await changeClass(start, { id: classId, picks: {} }))
      .updated;
    assert.ok(offerBuilds(round(selected)));
    assert.ok(!offerBuilds({ ...selected, level: 2 }));
    assert.ok(!offerBuilds({ ...selected, dualSetup: [classId, ""] }));
    const before = structuredClone(selected);
    const d = round(await applyStarterBuild(selected, subclassId));
    starters.set(subclassId, d);
    assert.ok(!offerBuilds(d));
    const session = {
      heroId: selected.id,
      classId,
      selection: subclassId,
      steps: ["class"],
    };
    assert.equal(currentCreation(selected, session), session);
    assert.equal(currentCreation(selected, null), undefined);
    assert.equal(currentCreation(d), undefined);
    assert.equal(currentCreation(d, session), undefined);
    assert.equal(
      currentCreation({ ...selected, id: "other" }, session),
      undefined,
    );
    assert.deepEqual(selected, before);
    const { sheet } = d;
    const { weapons, armor, items, equippedIds } = sheet.equipment;
    const cleric = classId === "class.cleric";
    const swordmage = classId === "class.swordmage";
    assert.deepEqual(d.classChoice, {
      id: classId,
      subclassId,
      picks: swordmage
        ? { "class.swordmage.arcane-weapon": [weapons[0].id] }
        : (build.picks ?? {}),
    });
    assert.deepEqual(d.sheet.experiences, [build.experience, ""]);
    assert.deepEqual(
      await remaining(d),
      cleric ? ["class", "experiences"] : ["experiences"],
      title,
    );
    const { magic, pending } = await progress(d);
    assert.equal(
      nextCreationStep(throughExperiences, await progress(d)),
      cleric ? "class" : "review",
    );
    assert.deepEqual(pending.class, cleric ? ["Divine Origin"] : []);
    if (cleric) {
      const champion = subclassId === "subclass.cleric.champion";
      assert.deepEqual(
        magic.faith,
        champion
          ? ["war", "protection", "life"]
          : ["life", "protection", "light"],
      );
      assert.deepEqual(
        ids(d.sources.filter((s) => s.kind === "Magic Tradition")),
        ["holy", magic.faith[0]],
      );
      const edited = await changeClass(fillExperiences(d), {
        ...d.classChoice,
        picks: {
          faith: [magic.faith[0], "protection", "fire"],
          "class.cleric.divine-origin": ["Player input"],
        },
      });
      assert.deepEqual(edited.lost, []);
      assert.deepEqual(await remaining(edited.updated), []);
      const other = starterBuilds.find(
        (b) => b.classId === classId && b !== build,
      );
      const changed = await replaceStarter(edited.updated, {
        ...appliedStarter(selected, d),
        reconsider: other.subclassId,
      });
      assert.deepEqual(changed.updated.classChoice.picks, {
        ...other.picks,
        "class.cleric.divine-origin": ["Player input"],
      });
    }
    const { hero, missing, withheld, defense } = await resolveHero(d);
    assert.deepEqual(missing, [], title);
    assert.deepEqual(withheld, []);
    assert.deepEqual(defense.notes, []);
    assert.equal(hero.progression.level, 1);
    assert.equal(hero.statistics.guard, defense.automatic.guard);
    assert.equal(hero.statistics.spirit, defense.automatic.spirit);

    // The normal class selection is the authority for stats and automatic grants.
    const base = round(
      (
        await changeClass(
          { ...start, equipment: sheet.equipment },
          d.classChoice,
        )
      ).updated,
    );
    assert.deepEqual(sheet.resources, base.sheet.resources);
    assert.deepEqual(sheet.statistics, base.sheet.statistics);
    assert.deepEqual(
      ids(sheet.abilities).sort(),
      [
        ...ids(base.sheet.abilities),
        ...(build.spells ?? []),
        ...(build.upgrades ?? []),
        ...(build.talent ? [build.talent.learn] : []),
        ...(build.training ? [build.training[1]] : []),
      ].sort(),
      title,
    );
    assert.deepEqual(
      sources(d).sort(),
      [
        ...sources(base),
        ...(build.traditions ?? []),
        ...(build.talent
          ? [
              build.talent.learn.startsWith("theme.")
                ? "Theme Talents"
                : "Class Talents",
            ]
          : []),
        ...(build.training ? [build.training[0]] : []),
      ].sort(),
      title,
    );
    const learnedTalents = sheet.abilities.filter((a) => a.talentSlot);
    assert.deepEqual(
      learnedTalents.map((a) => ({ slotId: a.talentSlot, learn: a.contentId })),
      build.talent ? [build.talent] : [],
    );
    if (classId === "class.summoner")
      assert.deepEqual(ids(learnedTalents), [
        "class.summoner.ranged-combatant",
      ]);
    const granted = {
      "class.bard": "class.bard.performance-of-courage",
      "class.cleric": "spell.life.quick-heal",
    }[classId];
    if (granted) {
      const copies = sheet.abilities.filter((a) => a.contentId === granted);
      assert.equal(copies.length, 1);
      assert.equal(copies[0].sourceId, "grant:" + classId);
      assert.equal(copies[0].magicSlot, undefined);
    }
    const traditions = ids(
      d.sources.filter((s) => s.kind === "Magic Tradition"),
    );
    assert.equal(new Set(traditions).size, traditions.length);
    for (const pick of [...d.sources, ...sheet.abilities]) {
      const slot =
        pick.magicSlot ??
        pick.trainingSlot ??
        pick.upgradeSlot ??
        pick.talentSlot;
      if (pick.magicSlot && pick.contentId.startsWith("spell.")) {
        const opportunity = magic.slots.find((s) => s.id === pick.magicSlot);
        assert.equal(tiers[pick.contentId], opportunity.tier);
      }
      if (slot)
        assert.doesNotMatch(slot, /^(gm|train|study|zero:origin:|ancestry\.)/);
    }

    const physical = [...weapons, ...armor, ...items];
    assert.equal(new Set(physical.map((i) => i.id)).size, physical.length);
    assert.deepEqual(
      weapons.map(({ id, ...weapon }) => {
        assert.ok(id);
        return weapon;
      }),
      build.weapons ?? [],
    );
    assert.equal(!!armor[1]?.implement, build.shield === "implement");
    assert.deepEqual(ids(armor), [
      build.armor,
      ...(build.shield ? ["item.armor.shield"] : []),
    ]);
    assert.deepEqual(
      equippedIds,
      armor.map((a) => a.id),
    );
    assert.deepEqual(
      ids(items),
      build.implement ? ["item.goods.magic-implement"] : [],
    );
    assert.equal(items[0]?.name, build.implement);
    // Starting equipment allowances are published prose. Check the approved
    // packages independently of what was placed in the inventory.
    if (
      ["class.arcanist", "class.druid", "class.summoner"].includes(classId) ||
      ["subclass.occultist.warlock", "subclass.cleric.shepherd"].includes(
        subclassId,
      )
    ) {
      assert.deepEqual(ids(armor), ["item.armor.mystic-robes"]);
      assert.equal(weapons.length, 0);
      assert.equal(items.length, 1);
    } else if (
      ["subclass.magesmith.machinist", "subclass.bard.muse-of-lore"].includes(
        subclassId,
      )
    ) {
      assert.deepEqual([armor.length, weapons.length, items.length], [1, 1, 1]);
    } else if (swordmage) {
      assert.deepEqual([armor.length, weapons.length, items.length], [1, 2, 0]);
      assert.equal(armor[0].contentId, "item.armor.light-armor");
      assert.equal(
        weapons[0].name,
        subclassId === "subclass.swordmage.aegis" ? "Sword" : "Spear",
      );
      assert.equal(weapons[0].implement, true);
      assert.deepEqual(weapons[1], {
        id: weapons[1].id,
        name: "Longbow",
        weaponType: "item.weapons.long-ranged",
        weaponGroup: "item.groups.bows",
      });
    } else {
      assert.equal(weapons.length + armor.length, 3);
      assert.equal(items.length, 0);
    }
    if (subclassId === "subclass.bard.muse-of-valor")
      assert.equal(armor[1].implement, true);
    if (
      ["subclass.magesmith.magemech", "subclass.occultist.curseblade"].includes(
        subclassId,
      )
    ) {
      assert.equal(armor[1].contentId, shield.id);
      assert.equal(weapons[0].implement, true);
      assert.equal(
        weapons[0].name,
        classId === "class.magesmith" ? "Hammer" : "Longsword",
      );
    }
    if (subclassId === "subclass.ranger.warden") {
      assert.ok(defense.classDetails.sub.equipmentOption);
      assert.deepEqual(ids(armor), ["item.armor.heavy-armor", shield.id]);
      assert.equal(weapons[0].weaponGroup, "item.groups.clubs");
      const hunter = await changeClass(d, {
        ...d.classChoice,
        subclassId: "subclass.ranger.hunter",
      });
      assert.deepEqual(hunter.updated.sheet.equipment, sheet.equipment);
    }
    const attacks = await loadAttacks(hero);
    assert.deepEqual(
      attacks.map((a) => a.weaponId),
      [...weapons, ...armor.slice(1)].map((i) => i.id),
    );
    for (const attack of attacks)
      assert.equal(attack.training, "Trained", title);
    if (swordmage) {
      const bow = attacks[1];
      assert.equal(bow.id, "strike:" + weapons[1].id);
      assert.equal(bow.card.keywords, "Weapon, Range");
      assert.equal(bow.card.target, "1 creature · 4 zones");
      assert.equal(bow.attackBonus, hero.progression.proficiencyBonus);
      assert.equal(bow.attackBonus, 2);
      assert.deepEqual(
        [
          bow.damage.critical,
          bow.damage.success,
          bow.damage.failure,
          bow.damage.type,
        ],
        [5, 3, 1, "physical"],
      );
      assert.equal(
        bow.criticalEffect,
        (await loadEquipment("item.groups.bows")).critical,
      );

      // A saved pre-correction loadout is player-owned, even at level one.
      const old = structuredClone(d);
      old.sheet.equipment.weapons.pop();
      const saved = JSON.stringify(old);
      const reopened = parseDraft(saved);
      const resolved = await resolveHero(reopened);
      assert.deepEqual(resolved.hero.equipment, old.sheet.equipment);
      assert.equal((await loadAttacks(resolved.hero)).length, 1);
      assert.equal(JSON.stringify(reopened), saved);
    }
    if (armor[1]) {
      assert.equal(attacks.at(-1).damage.success, shield.strikeDamage);
      const without = withEquipment(d, equip(sheet.equipment, armor[1]));
      const unequipped = await resolveHero(without);
      assert.equal(
        hero.statistics.guard - unequipped.hero.statistics.guard,
        shield.guard,
      );
    }
    await assert.rejects(applyStarterBuild(d, subclassId));

    // Leave ancestry picks (including incomplete ones) intact. Compare Review
    // before and after the starter using the editor's own source-aware slots.
    for (const { id: primary } of ancestries) {
      const original = fresh({ primary });
      const result = round(await applyStarterBuild(original, subclassId));
      assert.equal(result.id, original.id);
      assert.equal(result.name, original.name);
      assert.equal(result.sheet.portrait, portrait);
      assert.deepEqual(result.notes, original.notes);
      assert.deepEqual(result.ancestry, original.ancestry);
      assert.deepEqual((await resolveHero(result)).missing, []);
      const p = await progress(result);
      const pending = await progress(original);
      assert.deepEqual(p.pending.ancestry, pending.pending.ancestry);
      assert.deepEqual(p.magic.outstanding, pending.magic.outstanding);
      assert.deepEqual(p.training.outstanding, []);
      assert.deepEqual(
        p.shared.map((s) => s.id),
        talentSlots(original, [])
          .filter((s) => s.kind === "Shared")
          .map((s) => s.id),
      );
    }

    // Verify the editor's unfinished sections in order, even when the build
    // also buys a class or theme talent. Keep all ancestry slots available.
    for (const [talent, section] of [
      ["Class Talent", "talents"],
      ["Theme Talent", "themes"],
    ]) {
      for (const secondary of [undefined, "ancestry.gnome"]) {
        const human = fresh({
          primary: "ancestry.human",
          secondary,
          size: "Medium",
          talent,
        });
        const result = await applyStarterBuild(human, subclassId);
        assert.deepEqual(result.ancestry, human.ancestry);
        assert.deepEqual(
          result.sheet.abilities.flatMap((a) =>
            a.talentSlot ? [a.talentSlot] : [],
          ),
          learnedTalents.map((a) => a.talentSlot),
        );
        assert.deepEqual(
          await remaining(fillExperiences(result)),
          [
            ...(cleric ? ["class"] : []),
            section,
            ...(secondary ? ["magic"] : []),
          ],
          title,
        );
        const pending = await progress(fillExperiences(result));
        const trail = [...throughExperiences];
        for (const step of [
          ...(cleric ? ["class"] : []),
          section,
          ...(secondary ? ["magic"] : []),
          "review",
        ]) {
          assert.equal(nextCreationStep(trail, pending), step);
          trail.push(step);
        }
      }
    }
  }

  // Ambitious can fund the starter's intended talent, or a separate
  // performance. The class's own allowance must still be accounted for.
  for (const [classId, outstanding] of [
    ["class.bard", "class"],
    ["class.ranger", "themes"],
    ["class.summoner", "talents"],
  ]) {
    const owner = await loadClass(classId);
    const human = fresh({
      primary: "ancestry.human",
      size: "Medium",
      talent: outstanding === "themes" ? "Theme Talent" : "Class Talent",
    });
    const selected = (await changeClass(human, { id: classId, picks: {} }))
      .updated;
    for (const build of starterBuilds.filter((b) => b.classId === classId)) {
      const learn = build.talent?.learn ?? "class.bard.many-performances";
      const prior = applyClass(
        selected,
        selected.classChoice,
        owner,
        undefined,
        1,
        owner,
        { learn, slotId: ambitious },
      ).updated;
      const purchase = round(prior).sheet.abilities.find(
        (a) => a.talentSlot === ambitious,
      );
      assert.equal(purchase.contentId, learn);
      assert.ok(offerBuilds(prior));
      const result = round(await applyStarterBuild(prior, build.subclassId));
      assert.deepEqual(
        result.sheet.abilities.filter((a) => a.contentId === learn),
        [purchase],
      );
      assert.deepEqual(
        result.classChoice.picks,
        build.picks ?? {},
        build.title,
      );
      const completed = fillExperiences(result);
      const other = starterBuilds.find(
        (b) => b.classId === classId && b !== build,
      );
      const replacement = await replaceStarter(completed, {
        ...appliedStarter(prior, result),
        reconsider: other.subclassId,
      });
      assert.deepEqual(
        round(replacement.updated).sheet.abilities.filter(
          (a) => a.talentSlot === ambitious,
        ),
        [purchase],
      );
      assert.deepEqual(
        replacement.updated.sheet.experiences,
        completed.sheet.experiences,
      );
      assert.deepEqual(await remaining(completed), [outstanding], build.title);
      const p = await progress(completed);
      assert.equal(nextCreationStep(throughExperiences, p), outstanding);
      if (build.talent) {
        assert.ok(
          !result.sheet.abilities.some(
            (a) => a.talentSlot === build.talent.slotId,
          ),
        );
        assert.equal(p.pending[outstanding].length, 1);
      } else {
        assert.deepEqual(p.pending.class, ["Bardic performance"]);
        assert.deepEqual(
          p.details.performanceSlots.map((s) => !!s.selected),
          [true, false],
        );
        const core = "class.bard.bardic-performance";
        const bonus = "talent:" + purchase.id;
        const extra = other.picks[core];
        const chosen = (
          await changeClass(completed, {
            ...completed.classChoice,
            picks: { ...completed.classChoice.picks, [bonus]: extra },
          })
        ).updated;
        const { updated } = await replaceStarter(chosen, {
          ...appliedStarter(prior, result),
          reconsider: other.subclassId,
        });
        assert.deepEqual(updated.classChoice.picks, { [bonus]: extra });
        assert.equal(
          ids(updated.sheet.abilities).filter((id) => id === extra[0]).length,
          1,
        );
        assert.deepEqual(await remaining(updated), ["class"]);
      }
    }
  }

  // Compare every starter change with the same starter applied
  // from scratch. Instance IDs differ, but grant counts and loadouts must not.
  const packageOf = (hero) => ({
    sources: sources(hero),
    abilities: ids(hero.sheet.abilities),
    experiences: hero.sheet.experiences,
    gear: allItems(hero.sheet.equipment).map((item) => ({
      ...item,
      id: undefined,
    })),
  });
  for (const [oldId, hero] of starters) {
    const { applied } = appliedStarter(newDraft(), hero);
    const before = structuredClone(hero);
    for (const id of classes) {
      if (id === hero.classChoice.id) {
        for (const target of starterBuilds.filter((b) => b.classId === id)) {
          const proposal = await replaceStarter(hero, {
            ...appliedStarter(newDraft(), hero),
            reconsider: target.subclassId,
          });
          const result = round(proposal.updated);
          assert.equal(result.classChoice.subclassId, target.subclassId);
          assert.deepEqual(
            packageOf(result),
            packageOf(starters.get(target.subclassId)),
          );
          assert.deepEqual((await resolveHero(result)).missing, []);
          assert.deepEqual(
            await remaining(result),
            await remaining(starters.get(target.subclassId)),
          );
          assert.equal(result.sheet.portrait, hero.sheet.portrait);
          assert.equal(result.id, hero.id);
          assert.deepEqual(result.ancestry, hero.ancestry);
        }
        continue;
      }
      const change = await changeClass(hero, { id, picks: {} });
      const { updated, session } = await changeCreationClass(
        hero,
        change.updated,
        applied,
      );
      assert.ok(offerBuilds(updated, session));
      for (const b of starterBuilds.filter((b) => b.classId === id)) {
        const replacement = await applyStarterBuild(
          updated,
          b.subclassId,
          session,
        );
        assert.deepEqual(
          packageOf(replacement),
          packageOf(starters.get(b.subclassId)),
          oldId + " to " + b.title,
        );
        assert.ok(!offerBuilds(replacement, session));
      }
    }
    assert.deepEqual(hero, before);
  }

  const warmage = "subclass.arcanist.warmage";
  const original = starters.get(warmage);
  const wand = original.sheet.equipment.items[0];
  const edited = changeItem(fillExperiences(original), wand.id, "items", {
    ...wand,
    name: "Ember Wand",
  });
  const record = structuredClone(appliedStarter(newDraft(), original));
  const reconsider = "subclass.arcanist.wizard";
  const sameClass = { ...record, reconsider };
  for (const hero of [
    { ...edited, level: 2 },
    { ...edited, dualSetup: ["class.arcanist", ""] },
    { ...edited, id: "other" },
  ])
    await assert.rejects(replaceStarter(hero, sameClass));
  await assert.rejects(replaceStarter(edited, undefined));
  const alternate = await replaceStarter(edited, sameClass);
  assert.doesNotMatch(alternate.lost.join(), /Ember Wand|Edited|Second/);
  assert.deepEqual(
    alternate.updated.sheet.experiences,
    edited.sheet.experiences,
  );
  assert.deepEqual(
    alternate.updated.sheet.equipment.items.map((item) => item.name),
    ["Ember Wand", "Staff"],
  );
  assert.equal(alternate.updated.sheet.equipment.items[0].id, wand.id);
  const switched = await changeClass(edited, {
    id: "class.warrior",
    picks: {},
  });
  const proposal = await changeCreationClass(
    edited,
    switched.updated,
    record.applied,
  );
  assert.doesNotMatch(proposal.lost.join(), /Ember Wand|Edited|Second/);
  const juggernaut = "subclass.warrior.juggernaut";
  await assert.rejects(applyStarterBuild(proposal.updated, juggernaut));
  await assert.rejects(applyStarterBuild(proposal.updated, juggernaut, record));
  const kept = await applyStarterBuild(
    proposal.updated,
    juggernaut,
    proposal.session,
  );
  assert.deepEqual(kept.sheet.experiences, edited.sheet.experiences);
  assert.deepEqual(kept.sheet.equipment.items, edited.sheet.equipment.items);
  assert.equal(kept.sheet.equipment.armor.length, 1);
  // An existing item can fill one position, even when a starter calls for two.
  const swords = starterBuilds.find(
    (b) => b.weapons?.filter((w) => w.name === "Sword").length === 2,
  );
  const target = await changeClass(edited, { id: swords.classId, picks: {} });
  const next = await changeCreationClass(
    edited,
    target.updated,
    record.applied,
  );
  const carried = changeItem(next.updated, "personal", "weapons", {
    ...swords.weapons[0],
    id: "personal",
  });
  const pair = await applyStarterBuild(
    carried,
    swords.subclassId,
    next.session,
  );
  assert.equal(pair.sheet.equipment.weapons.length, 2);
  assert.equal(pair.sheet.equipment.weapons[0].id, "personal");
  for (const [subclassId, soul, spell] of [
    [warmage, "fire", "spell.fire.fireball"],
    ["subclass.summoner.elementals", "air", "spell.air.lightning-bolt"],
    ["subclass.swordmage.chaos-knight", "ice", "spell.ice.frozen-prison"],
  ]) {
    const start = fresh({
      primary: "ancestry.elementalkin",
      soul,
      size: "Medium",
    });
    assert.ok(start.ancestry.grantIds.includes(spell));
    const d = fillExperiences(
      round(await applyStarterBuild(start, subclassId)),
    );
    assert.deepEqual(d.ancestry, start.ancestry);
    assert.deepEqual(await remaining(d), ["magic"]);
    const { hero } = await resolveHero(d);
    assert.equal(ids(hero.abilities).filter((id) => id === spell).length, 1);
    assert.ok(!ids(d.sheet.abilities).includes(spell));
    const { outstanding } = (await progress(d)).magic;
    assert.equal(outstanding.length, 1);
    assert.equal(outstanding[0].tier, 1);
    assert.deepEqual(outstanding[0].eligible, [soul]);
  }
  const { learnMagic, magicPlan } = await load("magic.ts");
  const { learnTraining, trainingPlan } = await load("training.ts");
  const { learnUpgrade } = await load("upgrades.ts");
  // An ancestry talent can fund the new starter's style, tradition or
  // upgrade. Keep the purchase and leave the class choice unspent.
  for (const [id, talent, section] of [
    ["class.warrior", "class.warrior.expanded-training", "styles"],
    ["class.arcanist", "class.arcanist.expanded-arcanist-magic", "magic"],
    ["class.magesmith", "class.magesmith.additional-upgrades", "class"],
  ]) {
    const [first, second] = starterBuilds.filter((b) => b.classId === id);
    const human = fresh({
      primary: "ancestry.human",
      size: "Medium",
      talent: "Class Talent",
    });
    const base = (await changeClass(human, { id, picks: {} })).updated;
    const owner = await loadClass(id);
    const prior = applyClass(
      base,
      base.classChoice,
      owner,
      undefined,
      1,
      owner,
      {
        learn: talent,
        slotId: ambitious,
      },
    ).updated;
    const started = await applyStarterBuild(prior, first.subclassId);
    const {
      defense: { classDetails: details },
    } = await resolveHero(started);
    let edited;
    if (second.training) {
      const style = await loadStyle(second.training[0]);
      edited = learnTraining(started, trainingPlan(started, details), style);
      edited = learnTraining(
        edited,
        trainingPlan(edited, details),
        style,
        second.training[1],
      );
    } else if (second.upgrades) {
      const plan = details.upgrades;
      edited = learnUpgrade(
        started,
        plan,
        plan.catalog.find(
          (u) => second.upgrades.includes(u.id) && plan.offer(u),
        ),
      );
    } else {
      edited = learnMagic(started, magicPlan(started, details), "fire");
      edited = learnMagic(
        edited,
        magicPlan(edited, details),
        "spell.fire.fire-burst",
      );
    }
    const personal = [...edited.sources, ...edited.sheet.abilities].filter(
      (a) =>
        ![...started.sources, ...started.sheet.abilities].some(
          (s) => s.id === a.id,
        ),
    );
    const { updated } = await replaceStarter(edited, {
      ...appliedStarter(prior, started),
      reconsider: second.subclassId,
    });
    const all = [...updated.sources, ...updated.sheet.abilities];
    assert.equal(personal.length, second.upgrades ? 1 : 2);
    for (const entry of personal)
      assert.deepEqual(
        all.filter((a) => a.contentId === entry.contentId),
        [entry],
      );
    assert.deepEqual((await resolveHero(round(updated))).missing, []);
    assert.deepEqual(await remaining(fillExperiences(updated)), [section]);
  }
  // Players can use the section menu to spend both ancestry choices before
  // picking a build. Preserve the actual purchases, including their IDs.
  const warrior = await loadClass("class.warrior");
  const mixed = fresh({
    primary: "ancestry.human",
    secondary: "ancestry.gnome",
    size: "Medium",
    talent: "Class Talent",
  });
  const selected = (await changeClass(mixed, { id: warrior.id, picks: {} }))
    .updated;
  const trained = applyClass(
    selected,
    selected.classChoice,
    warrior,
    undefined,
    1,
    warrior,
    { learn: "class.warrior.tough" },
  ).updated;
  const spent = round(
    learnMagic(trained, magicPlan(trained), "spell.illusion.distraction"),
  );
  assert.ok(offerBuilds(spent));
  const started = await applyStarterBuild(spent, "subclass.warrior.juggernaut");
  // Normal class reconciliation groups class talents with other class grants.
  const ancestryPicks = (draft) =>
    draft.sheet.abilities
      .filter((a) => a.talentSlot || a.magicSlot)
      .sort((a, b) => a.id.localeCompare(b.id));
  assert.equal(ancestryPicks(spent).length, 2);
  assert.deepEqual(ancestryPicks(started), ancestryPicks(spent));
  assert.deepEqual(await remaining(fillExperiences(started)), []);

  // A prior independent purchase blocks the normal offer. A starter must
  // never manufacture a second purchase or switch to an exception.
  const blank = newDraft();
  const known = learnMagic(
    blank,
    magicPlan(blank),
    "spell.fire.fireball",
    "gm",
  );
  await assert.rejects(applyStarterBuild(known, warmage));
  const unconfigured = (
    await changeClass(blank, { id: "class.arcanist", picks: {} })
  ).updated;
  const scope = currentCreation(unconfigured);
  const purchased = learnMagic(
    unconfigured,
    magicPlan(unconfigured),
    "spell.life.quick-heal",
    "gm",
  );
  assert.ok(!offerBuilds(purchased, scope));
  await assert.rejects(applyStarterBuild(purchased, warmage, scope));

  // A creation session can bring existing gear and experiences to Class.
  // A new visit to a populated sheet cannot infer the same permission.
  const personal = changeItem(unconfigured, wand.id, "items", wand);
  assert.ok(!offerBuilds(personal));
  assert.ok(!offerBuilds(fillExperiences(unconfigured)));
  assert.ok(!offerBuilds(personal, { ...scope, heroId: "someone-else" }));
  assert.ok(offerBuilds(personal, scope));
  const robes = { ...original.sheet.equipment.armor[0], name: "Mystic Robes" };
  const prepared = fillExperiences(
    changeItem(personal, robes.id, "armor", robes),
  );
  const reused = await applyStarterBuild(prepared, warmage, scope);
  assert.deepEqual(reused.sheet.equipment.items, [wand]);
  assert.deepEqual(reused.sheet.equipment.armor, [robes]);
  assert.deepEqual(reused.sheet.experiences, prepared.sheet.experiences);
  assert.deepEqual(appliedStarter(prepared, reused).applied.items, []);
  const skald = "subclass.bard.muse-of-valor";
  const suggestion = "War Chronicler";
  const personalName = "First Test Subject";
  const forgeborn = fresh({ primary: "ancestry.forgeborn", size: "Medium" });
  for (const [experiences, expected, supplied] of [
    [[], [suggestion, ""], true],
    [[personalName], [personalName, suggestion], true],
    [["", personalName], [suggestion, personalName], true],
    [[personalName, "Scout"], [personalName, "Scout"], false],
    [[suggestion], [suggestion, ""], false],
    [["", suggestion], ["", suggestion], false],
    [[" war chronicler "], [" war chronicler ", ""], false],
  ]) {
    const prior = { ...forgeborn, experiences };
    const result = await applyStarterBuild(prior, skald);
    const session = appliedStarter(prior, result);
    assert.deepEqual(result.sheet.experiences, expected);
    assert.equal(session.applied.experience, supplied ? suggestion : undefined);
    const switched = await changeClass(result, {
      id: "class.warrior",
      picks: {},
    });
    const proposal = await changeCreationClass(
      result,
      switched.updated,
      session.applied,
    );
    assert.deepEqual(proposal.updated.sheet.experiences, [
      experiences[0] ?? "",
      experiences[1] ?? "",
    ]);
  }
  for (const field of ["gmExperiences", "trainedExperiences"]) {
    const prior = {
      ...forgeborn,
      [field]: [suggestion],
      experiences: [personalName],
    };
    const result = await applyStarterBuild(prior, skald);
    assert.deepEqual(result.sheet.experiences, [personalName, ""]);
    assert.deepEqual(result[field], [suggestion]);
  }
  const extra = fillExperiences(unconfigured);
  extra.sheet.abilities = [
    ...extra.sheet.abilities,
    {
      id: "additional",
      sourceId: extra.sources[0].id,
      custom: { name: "Extra Experience", body: "Test", experienceChoices: 1 },
    },
  ];
  const expanded = await applyStarterBuild(extra, warmage, scope);
  assert.deepEqual(expanded.sheet.experiences, [
    "Edited",
    "Second",
    "Battlefield Mage",
  ]);
  await assert.rejects(applyStarterBuild(newDraft(), "subclass.unknown"));
  for (const fields of [
    { level: 2 },
    { dualSetup: ["class.arcanist", ""] },
    {
      classChoice: {
        id: "class.arcanist",
        picks: {},
        dual: { classId: "class.bard" },
      },
    },
    { classChoice: { id: "class.warrior", picks: {} } },
  ])
    await assert.rejects(
      applyStarterBuild({ ...newDraft(), ...fields }, warmage),
    );
  console.log("Starter builds passed for 30 builds across 15 classes");
}
