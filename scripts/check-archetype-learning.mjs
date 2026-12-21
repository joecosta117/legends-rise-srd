import assert from "node:assert/strict";

export async function checkArchetypeLearning(server) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name);
  const { catalog, selectPath } = await load("archetypes.ts");
  const classes = await load("classes.ts");
  const { applyClass, changeClass, changePaths } = classes;
  const { loadClass, loadStyles } = await load("abilities.tsx");
  const { newDraft, parseDraft } = await load("drafts.ts");
  const { learnMagic, reconcileMagic } = await load("magic.ts");
  const { learnTraining, reconcileTraining } = await load("training.ts");
  const { classSummary, sectionProgress } = await server.ssrLoadModule(
    "/src/pages/HeroEditor/progress.ts",
  );
  const heroic = await catalog("heroic"),
    legendary = await catalog("legendary");
  const all = [...heroic, ...legendary];
  assert.deepEqual([heroic.length, legendary.length], [48, 20]);
  const root = (title, branch) => {
    const source = selectPath(all.find((o) => o.title === title));
    if (branch)
      source.archetype.picks.branch =
        "archetype.legendary-hero." + branch + "-hero";
    return source;
  };
  const owners = await Promise.all(
    ["class.warrior", "class.arcanist"].map(loadClass),
  );
  const owner = (d) => owners.find((o) => o.id === d.classChoice.id);
  const round = (d) => parseDraft(JSON.stringify(d));
  const start = async (level, caster = false) =>
    round(
      (
        await changeClass(
          newDraft(),
          { id: owners[Number(caster)].id, picks: {} },
          level,
        )
      ).updated,
    );
  const advance = async (d, level) =>
    round((await changeClass(d, d.classChoice, level)).updated);
  const choose = async (d, ...roots) =>
    round((await changePaths(d, roots)).updated);
  const plan = (d) =>
    sectionProgress(
      d,
      classSummary(d, { classes, owner: owner(d) }, d.classChoice),
      [],
      0,
    );
  const magic = (d, id) => round(learnMagic(d, plan(d).magic, id));
  const train = (d, style, i) =>
    round(
      learnTraining(
        d,
        plan(d).training,
        style,
        i === undefined ? undefined : style.techniques[i].id,
      ),
    );
  const ids = (slots) => slots.map((s) => s.id);
  const styles = await loadStyles();
  const archery = styles.find((s) => s.id === "style.archery");
  const bastion = styles.find((s) => s.id === "style.bastion");

  // Check the published clauses, including shared JSX and both branches,
  // independently of the permission metadata.
  function text(node) {
    if (typeof node === "string") return node;
    if (Array.isArray(node)) return node.map(text).join("");
    return node?.props ? text(node.props.children) : "";
  }
  for (const [list, totals] of [
    [heroic, [28, 12]],
    [legendary, [7, 4]],
  ]) {
    const counts = [0, 0];
    for (const o of list) {
      for (const f of o.features.flatMap((f) => [f, ...(f.choices ?? [])])) {
        const body = text(f.body).replace(/\s+/g, " ");
        const magic =
          /when you gain a class talent, you can instead learn a magic tradition or battle spell/i.test(
            body,
          );
        const combat =
          /when you pick a class talent, you can instead learn a (technique or fighting style|fighting style or technique)/i.test(
            body,
          );
        assert.equal(!!f.insteadOfClassTalent?.spellOrTradition, magic, f.id);
        assert.equal(!!f.insteadOfClassTalent?.from, combat, f.id);
        if (combat)
          assert.deepEqual(f.insteadOfClassTalent.from, ["style", "technique"]);
        counts[0] += Number(magic);
        counts[1] += Number(combat);
      }
    }
    assert.deepEqual(counts, totals);
  }
  const pyro = root("Pyromancer"),
    archer = root("Archer"),
    saint = root("Saint");
  const atFive = await choose(await start(5), pyro);
  assert.deepEqual(plan(atFive).magic.alternatives, []);
  const six = await advance(atFive, 6);
  const direct = await choose(await start(6), pyro);
  for (const d of [six, direct]) {
    const p = plan(d);
    assert.deepEqual(ids(p.magic.alternatives), ["Class:6"]);
    assert.equal(p.pending.talents.length, 3);
    assert.equal(p.pending.magic.length, 3);
    assert.equal(p.magic.offer("spell.fire.meteor-fall"), undefined);
    assert.equal(
      p.magic.offer("spell.fire.fire-wall").id,
      "archetype.pyromancer.flame-magic:spell:0",
    );
    assert.equal(p.magic.offer("air").id, "Class:6");
    assert.equal(p.magic.offer("spell.air.gust"), undefined);
  }
  const air = magic(six, "air");
  assert.equal(plan(air).pending.talents.length, 2);
  assert.equal(plan(air).pending.magic.length, 4);
  const gust = magic(air, "spell.air.gust");
  assert.equal(plan(gust).pending.magic.length, 3);
  assert.throws(() =>
    applyClass(gust, gust.classChoice, owner(gust), undefined, 6, owner(gust), {
      learn: "class.warrior.tough",
      slotId: "Class:6",
    }),
  );
  const fire = magic(
    magic(magic(six, "spell.fire.flame-bolt"), "spell.fire.fireball"),
    "spell.fire.fire-wall",
  );
  const extra = magic(fire, "spell.fire.summon-fire-elemental");
  const purchase = plan(extra).magic.spells.find(
    (a) => a.magicSlot === "Class:6",
  );
  assert.equal(purchase.contentId, "spell.fire.summon-fire-elemental");
  assert.equal(plan(extra).pending.magic.length, 0);
  assert.equal(
    plan(round(reconcileMagic(extra, plan(extra).details, purchase.id).updated))
      .pending.talents.length,
    3,
  );
  const advanced = await advance(gust, 9);
  assert.deepEqual(ids(plan(advanced).magic.alternatives), ["Class:9"]);
  assert.equal(plan(advanced).magic.offer("spell.fire.meteor-fall").tier, 3);
  const repeated = await choose(advanced, pyro, saint);
  assert.deepEqual(ids(plan(repeated).magic.alternatives), ["Class:9"]);
  assert.deepEqual(
    plan(repeated).pending.talents,
    plan(advanced).pending.talents,
  );
  const refreshed = await choose(repeated, root("Geomancer"), saint);
  assert.equal(
    plan(refreshed).magic.groups.get("air")[0].id,
    plan(gust).magic.groups.get("air")[0].id,
  );
  assert.ok(plan(refreshed).magic.known.has("spell.air.gust"));
  const loss = await changePaths(refreshed, [saint]);
  assert.ok(loss.lost.includes("Air") && loss.lost.includes("Gust"));
  assert.equal(plan(round(loss.updated)).pending.talents.length, 4);
  assert.ok(plan(refreshed).magic.known.has("spell.air.gust"));

  const caster = await choose(await start(6, true), archer);
  const p = plan(caster);
  assert.deepEqual(ids(p.training.alternatives), ["Class:6"]);
  assert.equal(p.pending.styles.length, 1);
  const first = train(caster, archery, 0);
  assert.equal(plan(first).pending.talents.length, 3);
  const second = train(first, archery, 1);
  assert.equal(plan(second).pending.talents.length, 2);
  assert.equal(plan(second).training.techniques[1].trainingSlot, "Class:6");
  const style = train(first, bastion);
  const technique = train(style, bastion, 0);
  const acquired = plan(technique).training.styles.find(
    (s) => s.contentId === bastion.id,
  );
  assert.equal(acquired.trainingSlot, "Class:6");
  const move = plan(technique).training.techniques.find(
    (a) => a.sourceId === acquired.id,
  );
  technique.state.expended.push(move.id);
  const swap = await choose(technique, root("Brawler"));
  assert.ok(plan(swap).training.styles.some((s) => s.id === acquired.id));
  assert.deepEqual(swap.state.expended, [move.id]);
  const removed = await changePaths(technique, []);
  assert.match(removed.lost.join(), /Bastion/);
  assert.match(removed.lost.join(), /Expended/);
  assert.equal(plan(round(removed.updated)).pending.talents.length, 3);
  const refund = reconcileTraining(
    technique,
    plan(technique).details,
    acquired.id,
  );
  assert.equal(plan(round(refund.updated)).pending.talents.length, 3);

  const both = await choose(await start(9, true), archer, saint);
  assert.deepEqual(ids(plan(both).training.alternatives), [
    "Class:6",
    "Class:9",
  ]);
  assert.deepEqual(ids(plan(both).magic.alternatives), ["Class:9"]);
  assert.equal(plan(both).pending.talents.length, 4);
  const shared = train(both, bastion);
  const paid = magic(shared, "nature");
  assert.equal(plan(paid).magic.groups.get("nature")[0].magicSlot, "Class:9");
  assert.equal(plan(paid).pending.talents.length, 2);
  assert.equal(plan(paid).training.alternatives.length, 0);
  assert.equal(plan(paid).magic.alternatives.length, 0);
  const invalid = structuredClone(paid);
  invalid.sources.find((s) => s.trainingSlot === "Class:6").trainingSlot =
    "Class:9";
  assert.throws(() => round(invalid));
  const ordinary = applyClass(
    both,
    both.classChoice,
    owner(both),
    undefined,
    9,
    owner(both),
    { learn: "class.arcanist.far-spell", slotId: "Class:9" },
  ).updated;
  assert.deepEqual(plan(ordinary).magic.alternatives, []);
  assert.deepEqual(ids(plan(ordinary).training.alternatives), ["Class:6"]);
  const saintEight = await choose(await start(8), saint);
  assert.deepEqual(plan(saintEight).magic.alternatives, []);
  assert.deepEqual(ids(plan(await advance(saintEight, 9)).magic.alternatives), [
    "Class:9",
  ]);
  const champion = await choose(
    await start(10),
    archer,
    root("Legendary Hero", "magic"),
  );
  const bonus = "archetype.legendary-hero.incredible-achievements:Class:0";
  assert.deepEqual(ids(plan(champion).magic.alternatives), ["Class:9", bonus]);
  assert.deepEqual(ids(plan(champion).training.alternatives), [
    "Class:6",
    "Class:9",
    bonus,
  ]);
  assert.equal(plan(champion).pending.talents.length, 5);
  const spentBonus = magic(magic(magic(champion, "fire"), "air"), "life");
  const purchased = plan(spentBonus);
  assert.equal(purchased.magic.groups.get("air")[0].magicSlot, "Class:9");
  assert.equal(purchased.magic.groups.get("life")[0].magicSlot, bonus);
  assert.deepEqual(ids(purchased.training.alternatives), ["Class:6"]);
  assert.equal(purchased.pending.talents.length, 3);
  const reduced = plan(await advance(spentBonus, 9));
  assert.equal(reduced.magic.groups.has("life"), false);
  assert.equal(reduced.magic.groups.get("air")[0].magicSlot, "Class:9");
  const martial = await choose(
    champion,
    archer,
    root("Legendary Hero", "martial"),
  );
  assert.deepEqual(plan(martial).magic.alternatives, []);
  assert.deepEqual(ids(plan(martial).training.alternatives), [
    "Class:6",
    "Class:9",
    bonus,
  ]);
  const negative = await choose(
    await start(10),
    root("Draconic Scion"),
    root("Archangel"),
  );
  assert.deepEqual(plan(negative).magic.alternatives, []);
  assert.deepEqual(plan(negative).training.alternatives, []);

  const reserved = root("Pyromancer");
  reserved.archetype.picks["Class:6"] = "Magic";
  const legacy = magic(await choose(await start(6), reserved), "air");
  assert.equal(
    plan(legacy).magic.groups.get("air")[0].magicSlot,
    "archetype.pyromancer:Class:6",
  );
  const retained = await choose(legacy, root("Geomancer"));
  assert.equal(plan(retained).magic.groups.get("air")[0].magicSlot, "Class:6");
  const restored = await changePaths(legacy, [
    { ...reserved, archetype: { picks: {} } },
  ]);
  assert.ok(restored.lost.includes("Air"));
  console.log(
    "Archetype class talent permissions · 68 paths, both branches, shared spending, replacement and persistence",
  );
}
