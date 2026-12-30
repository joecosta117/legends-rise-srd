import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import assert from "node:assert/strict";

export async function checkMagicEditor(server, ancestries) {
  const load = (path) => server.ssrLoadModule("/src/" + path);
  const { newDraft, parseDraft, fromCharacter, sheetConfig } = await load(
    "character/drafts.ts",
  );
  const { loadClass, classIds, loadAbilities } = await load(
    "character/abilities.tsx",
  );
  const { changeClass, applyClass, currentClass, classDetails } = await load(
    "character/classes.ts",
  );
  const { changeAncestry } = await load("character/ancestry.ts");
  const { magicPlan, learnMagic, reconcileMagic } =
    await load("character/magic.ts");
  const { default: TierGroups } = await load("pages/HeroEditor/TierGroups.tsx");
  const { default: descriptions } = await server.ssrLoadModule(
    "virtual:tradition-descriptions",
  );
  // Filtered results may be sparse and arrive in tradition or theme order.
  const renderTiers = (items, showMana) =>
    renderToStaticMarkup(
      createElement(TierGroups, {
        items,
        showMana,
        tierOf: ([tier]) => tier,
        children: ([, name]) => createElement("span", { key: name }, name),
      }),
    );
  assert.equal(renderTiers([], false), "");
  const cards = renderTiers(
    [
      [3, "Last"],
      [0, "First"],
      [0, "Second"],
    ],
    true,
  );
  assert.match(cards, /Tier 0.*0 mana.*First.*Second.*Tier 3.*3 mana.*Last/);
  assert.doesNotMatch(cards, /Tier [12]|<button/);
  const talents = renderTiers(
    [
      [2, "Second"],
      [1, "First"],
    ],
    false,
  );
  assert.match(talents, /Tier 1.*First.*Tier 2.*Second/);
  assert.doesNotMatch(talents, /Tier 0|mana/);
  const { entries } = await load("pages/BattleSpells/traditions.tsx");
  const { rituals } = await load("content/spells/rituals.tsx");
  const { pyromancer } = await load("content/archetypes/pyromancer.tsx");
  const { chronomancer } = await load("content/archetypes/chronomancer.tsx");
  const owners = await Promise.all(classIds().map(loadClass));
  const round = (d) => parseDraft(JSON.stringify(d));
  const owner = (d) => owners.find((o) => o.id === currentClass(d)?.id);
  const details = (d) =>
    owner(d) &&
    classDetails(owner(d), currentClass(d), d.level, d.sheet.abilities);
  const plan = (d) => magicPlan(d, details(d));
  const learn = (d, id, mode) => round(learnMagic(d, plan(d), id, mode));
  const start = async (
    name,
    level = 1,
    picks = {},
    subclassId,
    d = newDraft(),
  ) =>
    round(
      (await changeClass(d, { id: "class." + name, picks, subclassId }, level))
        .updated,
    );
  const edit = (d, action) =>
    applyClass(
      d,
      d.classChoice,
      owner(d),
      undefined,
      d.level,
      owner(d),
      action,
    );
  const drop = (d, id) => reconcileMagic(d, details(d), id);
  const tierCount = (d, kind) =>
    plan(d)
      .outstanding.filter((s) => s.kind === kind)
      .map((s) => s.tier);
  assert.deepEqual(
    entries.map((t) => t.id).sort(),
    Object.keys(descriptions).sort(),
    "Published traditions and search descriptions",
  );

  const master = { ...newDraft(), level: 10, experiences: ["Ritualist"] };
  let count = 0;
  for (const t of entries) {
    assert.equal(
      descriptions[t.id].replace(/\s+/g, " ").trim(),
      t.description.props.children,
    );
    const draft = learn(master, t.id, "gm");
    const p = plan(draft);
    assert.equal(p.remaining, 1);
    for (const { definition: s } of t.tiers.flat()) {
      count++;
      assert.equal(!!p.offer(s.id), s.tier === 0);
      const known = learn(draft, s.id, s.tier ? "train" : "selection");
      assert.equal(plan(known).remaining, Number(s.tier > 0));
      assert.throws(() => learn(known, s.id, "gm"));
      const [a] = await loadAbilities(known.spells);
      assert.equal(a.type, s.actionType);
      assert.equal(a.detail, "Base " + s.tier + " mana");
    }
  }

  for (const r of rituals) {
    assert.throws(() => learn(newDraft(), r.id, "study"));
    assert.throws(() => learn({ ...newDraft(), level: 8 }, r.id, "study"));
    const studied = learn(master, r.id, "study");
    const hero = await start("warrior", 8, {}, undefined, studied);
    assert.equal(
      (await loadAbilities(sheetConfig(hero).abilities)).find(
        (a) => a.name === r.card.name,
      ).type,
      "Ritual",
    );
    assert.ok((await changeClass(hero, hero.classChoice, 7)).lost.length);
  }
  const arc = await start("arcanist");
  const older = learn(arc, "spell.arcane.arcane-dart");
  const retired = older.sheet.abilities.find((a) => a.magicSlot);
  retired.contentId = "spell.arcane.retired";
  const advanced = await changeClass(round(older), older.classChoice, 2);
  assert.deepEqual(advanced.lost, []);
  assert.deepEqual(
    round(advanced.updated).sheet.abilities.find((a) => a.id === retired.id),
    retired,
  );
  assert.ok(drop(older, retired.id).lost.length);
  assert.deepEqual([...plan(arc).groups.keys()], ["arcane"]);
  assert.equal(plan(arc).offer("holy"), undefined);
  const fire = learn(arc, "fire");
  assert.deepEqual(tierCount(fire, "Battle spell"), [0, 0, 1, 1]);
  const one = learn(fire, "spell.fire.flame-bolt");
  assert.throws(() => learn(one, "spell.fire.fire-burst"));
  const full = learn(
    learn(learn(one, "spell.fire.fireball"), "spell.arcane.arcane-dart"),
    "spell.arcane.arcane-barrage",
  );
  assert.equal(plan(full).remaining, 0);
  const fifth = (await changeClass(full, full.classChoice, 5)).updated;
  assert.deepEqual(tierCount(fifth, "Spell or tradition"), [1, 1]);
  assert.throws(() => learn(fifth, "spell.fire.fire-wall"));
  const { changePaths } = await load("character/classes.ts");
  const { selectPath } = await load("character/archetypes.ts");
  // Required choices can reuse a known tradition only after the pool is full.
  const { catalog, selections } = await load("character/archetypes.ts");
  const path = async (d, name) =>
    round(
      (
        await changePaths(d, [
          ...selections(d.sources),
          selectPath(
            (await catalog(d.level < 8 ? "heroic" : "legendary")).find(
              (o) => o.title === name,
            ),
          ),
        ])
      ).updated,
    );
  const paladin = await start("paladin", 6, {}, "subclass.paladin.guardian");
  const divine = edit(paladin, { learn: "class.paladin.divine-magic" }).updated;
  const sacred = "spell.holy.sacred-fire";
  const aegis = "spell.holy.blessed-aegis";
  const scorch = "spell.unholy.hellfire-scorch";
  const grasp = "spell.unholy.underworld-grasp";
  const bothKnown = (d) => learn(learn(d, "holy", "gm"), "unholy", "gm");
  const partial = (d) => learn(learn(bothKnown(d), sacred), scorch);
  const fullySpent = (d) =>
    learn(learn(partial(d), aegis, "train"), grasp, "train");
  assert.equal(plan(learn(divine, "holy", "gm")).offer("holy"), undefined);
  const oneSide = learn(partial(divine), aegis, "train");
  assert.equal(plan(oneSide).offer("holy"), undefined);
  assert.equal(plan(oneSide).offer("unholy").kind, "Tradition");
  assert.throws(() => learn(oneSide, "unholy", "gm"));
  const chosen = learn(oneSide, "unholy");
  assert.equal(plan(chosen).remaining, 1);
  assert.equal(plan(learn(chosen, grasp)).remaining, 0);
  const exhaustedDivine = fullySpent(divine);
  assert.equal(plan(exhaustedDivine).remaining, 0);
  assert.equal(plan(exhaustedDivine).offer("holy"), undefined);
  assert.equal(plan(exhaustedDivine).offer("unholy"), undefined);
  const reopened = drop(
    exhaustedDivine,
    plan(exhaustedDivine).spells.find((a) => a.contentId === aegis).id,
  );
  assert.equal(plan(round(reopened.updated)).offer("holy").kind, "Tradition");
  // An unspent GM choice cannot hide the last tier 0 spell from Divine Magic.
  const partialTraining = learn(
    learn(learn(bothKnown(divine), sacred, "train"), scorch, "train"),
    grasp,
    "train",
  );
  const last = learn(partialTraining, "holy");
  const lastGrant = plan(last)
    .groups.get("holy")
    .find((t) => t.magicSlot !== "gm");
  assert.equal(plan(last).offer(aegis).id, "zero:" + lastGrant.id);
  assert.equal(plan(learn(last, aegis)).remaining, 0);
  // Exhausting the separate spell list must not leave an impossible choice.
  let allHoly = fullySpent(await path(paladin, "Cleric Multiclass"));
  for (const { definition } of entries
    .find((t) => t.id === "holy")
    .tiers.flat())
    if (definition.tier > 0 && definition.tier <= 2)
      allHoly = learn(allHoly, definition.id, "train");
  const selected = learn(allHoly, "holy");
  assert.equal(plan(selected).remaining, plan(allHoly).remaining - 1);
  const freed = drop(
    selected,
    plan(selected).spells.find((a) => a.contentId === "spell.holy.banish").id,
  ).updated;
  assert.equal(plan(freed).offer("spell.holy.banish").tier, 2);
  for (const [name, level] of [
    ["Cleric Multiclass", 6],
    ["Saint", 8],
  ]) {
    const base = await path(
      (await changeClass(paladin, paladin.classChoice, level)).updated,
      name,
    );
    for (const prepare of [partial, fullySpent]) {
      // Spend the independent tier 1 mana grant first.
      const hero = learn(prepare(base), "spell.holy.bless-weapon");
      for (const id of ["holy", "unholy"]) {
        const p = plan(hero);
        const slot = p.offer(id);
        assert.equal(slot.kind, "Tradition");
        const next = learn(hero, id);
        const grant = plan(next)
          .groups.get(id)
          .find((t) => t.magicSlot === slot.id);
        assert.ok(grant);
        assert.equal(
          plan(next).remaining,
          p.remaining + Number(prepare === partial),
        );
        const extra = id === "holy" ? "spell.holy.boon" : "spell.unholy.bane";
        const zero = id === "holy" ? aegis : grasp;
        const ready = prepare === partial ? learn(next, zero) : next;
        const paid = learn(ready, extra);
        const learned = plan(paid).spells.find((a) => a.contentId === extra);
        assert.equal(learned.sourceId, grant.id);
        assert.equal(learned.magicSlot, slot.id.replace(/:start$/, ":spell:0"));
        if (prepare === partial)
          assert.equal(
            plan(paid).spells.find((a) => a.contentId === zero).sourceId,
            grant.id,
          );
        const kept = round(
          (await changeClass(paid, paid.classChoice, level + 1)).updated,
        );
        assert.deepEqual(
          plan(kept).spells.find((a) => a.id === learned.id),
          learned,
        );
        const removed = round(drop(kept, grant.id).updated);
        assert.equal(plan(removed).groups.get(id).length, 1);
        assert.ok(!plan(removed).known.has(extra));
        assert.equal(plan(removed).offer(id).id, slot.id);
      }
    }
  }
  // Two starting choices must remain distinct, including after exhaustion.
  const occultStart = await start("occultist");
  const allowed = plan(occultStart).outstanding[0].eligible;
  const complete = allowed.reduce((d, id) => learn(d, id, "gm"), occultStart);
  const firstPick = learn(complete, allowed[0]);
  assert.equal(plan(firstPick).offer(allowed[0]), undefined);
  assert.equal(plan(firstPick).offer(allowed[1]).kind, "Tradition");
  const incompleteFaith = learn(
    await start("cleric", 1, { faith: ["life"] }),
    "life",
    "gm",
  );
  assert.equal(plan(incompleteFaith).offer("life"), undefined);
  const acquire = async (hero, owner) =>
    round((await changePaths(hero, [selectPath(owner)])).updated);
  const firePlan = plan(await acquire(fifth, pyromancer));
  assert.equal(firePlan.groups.get("fire").length, 2);
  assert.equal(firePlan.remaining, 4);
  assert.equal(firePlan.offer("spell.fire.fire-burst").tier, 0);
  assert.equal(firePlan.offer("spell.fire.fire-wall").tier, 2);
  const actualTime = await acquire(fifth, chronomancer);
  assert.ok(plan(actualTime).known.has("spell.time.chronal-adjustment"));
  const time = learn(actualTime, "spell.time.temporal-harm");
  assert.equal(plan(time).remaining, 3);
  assert.ok(plan(time).offer("spell.time.haste"));
  // Both tier 0 spells predate Flame Magic. Only its separate Fire spell remains.
  const exhausted = learn(
    learn(
      learn(fifth, "spell.fire.fire-burst", "train"),
      "spell.arcane.chaos-burst",
    ),
    "spell.fire.blazing-arrow",
  );
  const before = plan(exhausted);
  const realPyro = await acquire(exhausted, pyromancer);
  const after = plan(realPyro);
  assert.equal(after.groups.size, before.groups.size);
  assert.equal(after.groups.get("fire").length, 2);
  assert.equal(after.remaining, before.remaining + 1);
  assert.ok(
    !after.slots.some(
      (s) =>
        s.id ===
        "zero:" + after.groups.get("fire").find((t) => !t.magicSlot).id,
    ),
  );
  assert.deepEqual(
    after.outstanding
      .filter((s) => s.id.startsWith(pyromancer.features[0].id))
      .map((s) => [s.kind, s.eligible, s.tier]),
    [["Battle spell", ["fire"], 2]],
  );
  const completed = learn(realPyro, "spell.fire.fire-wall");
  assert.equal(before.remaining, 0);
  assert.equal(after.remaining, 1);
  assert.equal(plan(completed).remaining, 0);
  assert.deepEqual(plan(completed).outstanding, before.outstanding);
  assert.deepEqual(
    reconcileMagic(completed, details(completed), undefined).lost,
    [],
  );
  const kept = reconcileMagic(
    completed,
    details(completed),
    plan(completed).groups.get("fire")[0].id,
  );
  const retained = plan(round(kept.updated));
  assert.equal(retained.groups.get("fire").length, 1);
  assert.ok(retained.known.has("spell.fire.fire-wall"));
  assert.ok(retained.known.has("spell.fire.fire-burst"));
  assert.ok(retained.known.has("spell.fire.flame-bolt"));
  assert.ok(!retained.known.has("spell.fire.fireball"));
  const bad = structuredClone(full);
  bad.sheet.abilities.find(
    (a) => a.contentId === "spell.fire.fireball",
  ).magicSlot = plan(full).groups.get("fire")[0].magicSlot;
  assert.throws(() => round(bad));
  const expanded = (d) =>
    round(edit(d, { learn: "class.arcanist.expanded-arcanist-magic" }).updated);
  const twice = expanded(expanded(fifth));
  assert.deepEqual(tierCount(twice, "Spell or tradition"), [1, 1, 1, 1]);
  const later = learn(learn(fifth, "water"), "spell.fire.lava-field");
  assert.equal(plan(later).remaining, 1);
  assert.equal(plan(later).offer("spell.water.splash").tier, 0);
  const exception = learn(full, "spell.fire.meteor-fall", "gm");
  const removed = drop(exception, plan(exception).groups.get("fire")[0].id);
  assert.deepEqual(removed.lost.sort(), ["Fire", "Fireball", "Flame Bolt"]);
  assert.ok(plan(round(removed.updated)).known.has("spell.fire.meteor-fall"));
  const switched = await changeClass(exception, {
    id: "class.warrior",
    picks: {},
  });
  assert.ok(switched.lost.includes("Fireball"));
  assert.equal(plan(round(switched.updated)).spells.length, 1);
  // Starting spell, progression and Expanded Magic use distinct sources.
  const druid = await start("druid", 2, {}, "subclass.druid.elementalist");
  const nature = learn(
    learn(druid, "spell.nature.vine-whip"),
    "spell.nature.entangle",
  );
  const tree = "spell.nature.shielding-tree";
  const levelTwo = "class.druid.druid-magic:2";
  assert.equal(plan(nature).offer(tree)?.id, levelTwo);
  assert.equal(plan(nature).offer("nature"), undefined);
  assert.equal(
    plan(nature).offer("spell.nature.primal-transformation"),
    undefined,
  );
  assert.equal(plan(nature).offer("spell.fire.fireball"), undefined);
  const expandedDruid = round(
    edit(nature, { learn: "class.druid.expanded-druid-magic" }).updated,
  );
  const talentId = expandedDruid.sheet.abilities.find(
    (a) => a.contentId === "class.druid.expanded-druid-magic",
  ).id;
  const spent = learn(expandedDruid, "spell.nature.wild-morph");
  assert.equal(plan(spent).offer(tree)?.id, "talent:" + talentId);
  const advancedDruid = await changeClass(
    learn(spent, tree),
    spent.classChoice,
    6,
  );
  assert.deepEqual(advancedDruid.lost, []);
  const savedDruid = round(advancedDruid.updated);
  assert.equal(
    plan(savedDruid).spells.find((a) => a.contentId === tree).magicSlot,
    "talent:" + talentId,
  );
  const removedTalent = edit(savedDruid, { remove: talentId });
  assert.ok(removedTalent.lost.includes("Shielding Tree"));
  assert.ok(plan(removedTalent.updated).known.has("spell.nature.wild-morph"));
  const changedDruid = drop(
    savedDruid,
    plan(savedDruid).spells.find((a) => a.magicSlot === levelTwo).id,
  );
  assert.equal(
    plan(changedDruid.updated).offer("spell.nature.wild-morph").id,
    levelTwo,
  );
  assert.ok(plan(changedDruid.updated).known.has(tree));
  // A separately granted tradition cannot override published restrictions.
  const foreign = learn(expandedDruid, "holy", "gm");
  assert.equal(plan(foreign).offer("spell.holy.boon"), undefined);
  const arcWithNature = learn(expanded(fifth), "nature", "gm");
  assert.equal(plan(arcWithNature).offer(tree), undefined);
  const fireSummoner = await start(
    "summoner",
    3,
    { "subclass.summoner.elementals.elemental-alignment": ["fire"] },
    "subclass.summoner.elementals",
  );
  const fireLater = learn(
    learn(fireSummoner, "spell.fire.flame-bolt"),
    "spell.fire.fireball",
  );
  assert.equal(
    plan(fireLater).offer("spell.fire.blazing-arrow").id,
    "class.summoner.summoner-magic:3",
  );
  assert.equal(plan(fireLater).offer("fire"), undefined);
  const priest = await start("cleric", 2, { faith: ["fire", "life", "time"] });
  const holy = learn(
    learn(learn(priest, "holy"), "spell.holy.sacred-fire"),
    "spell.holy.boon",
  );
  const expandedCleric = edit(holy, {
    learn: "class.cleric.expanded-cleric-magic",
  }).updated;
  assert.equal(
    plan(expandedCleric).offer("spell.holy.bless-weapon"),
    undefined,
  );
  const associated = await changeClass(expandedCleric, {
    ...expandedCleric.classChoice,
    picks: { faith: ["holy", "fire", "life"] },
  });
  assert.equal(
    plan(associated.updated).offer("spell.holy.bless-weapon").kind,
    "Spell or tradition",
  );
  const cleric = await start("cleric", 1, { faith: ["life", "fire", "time"] });
  assert.ok(plan(cleric).known.has("spell.life.quick-heal"));
  assert.equal(plan(cleric).groups.size, 0);
  assert.throws(() => learn(cleric, "shadow"));
  const faithful = learn(learn(cleric, "holy"), "life");
  assert.equal(plan(faithful).remaining, 4);
  assert.ok(
    (
      await changeClass(faithful, {
        ...faithful.classChoice,
        picks: { faith: ["fire", "time"] },
      })
    ).lost.includes("Life"),
  );
  const occult = await start("occultist");
  assert.throws(() => learn(occult, "fire"));
  assert.equal(plan(learn(learn(occult, "shadow"), "time")).remaining, 4);
  const elemental = await start(
    "summoner",
    3,
    { "subclass.summoner.elementals.elemental-alignment": ["fire"] },
    "subclass.summoner.elementals",
  );
  const ice = learn(elemental, "ice");
  assert.equal(details(ice).element, "fire");
  assert.equal(plan(ice).remaining, 3);
  for (const name of [
    "arcanist",
    "occultist",
    "cleric",
    "druid",
    "bard",
    "swordmage",
    "magesmith",
    "summoner",
  ]) {
    const hero = await start(name, 10);
    assert.deepEqual(
      tierCount(hero, "Spell or tradition"),
      ["bard", "swordmage", "magesmith", "summoner"].includes(name)
        ? [1, 2, 3]
        : [1, 1, 2, 3],
    );
  }
  for (const [name, traditions] of Object.entries({
    arcanist: ["fire"],
    cleric: ["holy", "fire"],
    druid: ["fire"],
    occultist: ["time", "shadow"],
    bard: ["enchantment"],
    magesmith: ["arcane"],
    swordmage: ["fire"],
    summoner: [],
  })) {
    let hero =
      name === "summoner"
        ? elemental
        : await start(
            name,
            1,
            name === "cleric" ? { faith: ["fire", "life", "time"] } : {},
          );
    for (const id of traditions) hero = learn(hero, id);
    const p = plan(hero);
    const starts = p.slots.filter((s) => s.startingClassFeature);
    assert.equal(
      starts.length,
      details(hero).features.find((f) => f.magic).magic.startingTraditions,
      name,
    );
    for (const slot of starts) {
      const tradition = slot.eligible[0];
      const zero = p.slots.find(
        (s) => s.id.startsWith("zero:") && s.eligible[0] === tradition,
      );
      assert(zero && zero.exact && zero.tier === 0, tradition);
      const spells = entries.find((t) => t.id === tradition).tiers.flat();
      for (const { definition: spell } of spells) {
        assert.equal(p.accepts(slot, spell.id), spell.tier === 1, spell.id);
        assert.equal(p.accepts(zero, spell.id), spell.tier === 0, spell.id);
      }
    }
  }
  const sword = learn(await start("swordmage"), "fire");
  const ready = learn(
    learn(sword, "spell.fire.flame-bolt"),
    "spell.fire.fireball",
  );
  assert.equal(plan(ready).remaining, 0);
  // Recreate a formerly legal second Fire cantrip. It stays paid for until
  // removed explicitly or its supporting tradition is lost.
  {
    const old = round(ready);
    const spell = old.sheet.abilities.find(
      (a) => a.contentId === "spell.fire.fireball",
    );
    spell.contentId = "spell.fire.fire-burst";
    assert.equal(plan(old).legacyWarnings.length, 1);
    assert.equal(plan(old).remaining, 0);
    assert.deepEqual(drop(old).updated, old);
    const legacyAdvanced = await changeClass(old, old.classChoice, 2);
    assert.deepEqual(legacyAdvanced.lost, []);
    assert(
      legacyAdvanced.updated.sheet.abilities.some(
        (a) => a.id === spell.id && a.contentId === spell.contentId,
      ),
    );
    const reopenedStart = drop(old, spell.id);
    assert.match(reopenedStart.lost.join(), /Fire Burst/);
    assert.equal(plan(reopenedStart.updated).offer(spell.contentId), undefined);
    assert(plan(reopenedStart.updated).offer("spell.fire.fireball").exact);
    assert.equal(plan(reopenedStart.updated).legacyWarnings.length, 0);
    assert.match(
      drop(old, plan(old).traditions[0].id).lost.join(),
      /Fire Burst/,
    );
  }
  const fallback = learn(newDraft(), "spell.life.quick-heal", "gm");
  const overlap = await start("cleric", 1, {}, undefined, fallback);
  assert.equal(plan(overlap).spells.length, 2);
  const switchedAgain = await start("warrior", 1, {}, undefined, overlap);
  assert.equal(plan(switchedAgain).spells[0].id, fallback.spells[0].id);
  const gnome = changeAncestry(newDraft(), ancestries, {
    primary: "ancestry.gnome",
  }).updated;
  assert.equal(plan(gnome).remaining, 1);
  const illusion = learn(gnome, "spell.illusion.distraction");
  const changed = changeAncestry(illusion, ancestries, {
    primary: "ancestry.umbraling",
  }).updated;
  assert.deepEqual(reconcileMagic(changed).lost, ["Distraction"]);
  const umbral = changeAncestry(newDraft(), ancestries, {
    primary: "ancestry.umbraling",
  }).updated;
  assert.ok(plan(umbral).known.has("spell.shadow.darkness"));
  assert.equal(plan(umbral).groups.size, 0);
  const bard = await start("bard", 6, {}, "subclass.bard.muse-of-lore");
  const secrets = edit(bard, { learn: "class.bard.arcane-secrets" }).updated;
  const spell = learn(secrets, "spell.fire.fire-wall");
  assert.equal(plan(spell).groups.size, 0);
  const trained = edit(await start("arcanist", 6), {
    learn: "theme.arcane.spell-learner",
  }).updated;
  assert.equal(
    plan(learn(trained, "life", "train")).remaining,
    plan(trained).remaining + 1,
  );
  const { vesper } = await load("character/vesper.ts");
  const sample = round(fromCharacter(vesper));
  assert.deepEqual(
    plan(sample).spells.map((s) => s.contentId),
    ["spell.air.gust", "spell.air.lightning-bolt"],
  );
  assert.deepEqual(plan(sample).outstanding, []);
  console.log(
    "Magic editor passed",
    entries.length,
    "traditions,",
    count,
    "battle spells,",
    rituals.length,
    "rituals",
  );
}
