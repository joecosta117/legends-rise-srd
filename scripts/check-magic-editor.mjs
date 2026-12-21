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
  assert.equal(entries.length, 22);
  assert.equal(rituals.length, 5);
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
      assert.equal(a.detail, s.tier + " mana");
    }
  }
  assert.equal(count, 198);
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
  const sword = learn(await start("swordmage"), "fire");
  const ready = learn(
    learn(sword, "spell.fire.flame-bolt"),
    "spell.fire.fireball",
  );
  assert.equal(plan(ready).remaining, 0);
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
  assert.equal(plan(sample).spells[0].id, "gust");
  assert.ok(!plan(sample).outstanding.some((s) => s.tier === 0));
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
