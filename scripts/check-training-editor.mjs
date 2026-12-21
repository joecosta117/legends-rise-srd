import assert from "node:assert/strict";

export async function checkTrainingEditor(server, ancestries) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name + ".ts");
  const { loadStyles, loadAbilities, loadClass, classIds } =
    await server.ssrLoadModule("/src/character/abilities.tsx");
  const { newDraft, parseDraft, fromCharacter, sheetConfig } =
    await load("drafts");
  const { trainingPlan, learnTraining, reconcileTraining } =
    await load("training");
  const { changeClass, applyClass, classDetails, currentClass, opportunities } =
    await load("classes");
  const { vesper } = await load("vesper");
  const owners = await Promise.all(classIds().map(loadClass));
  const styles = await loadStyles();
  assert.ok(styles.length >= 12);
  const count = styles.flatMap((s) => s.techniques).length;
  assert.ok(count >= 60);
  const archery = styles.find((s) => s.id === "style.archery");
  const bastion = styles.find((s) => s.id === "style.bastion");
  const owner = (d) => owners.find((o) => o.id === currentClass(d)?.id);
  const details = (d) =>
    owner(d) &&
    classDetails(owner(d), currentClass(d), d.level, d.sheet.abilities);
  const plan = (d) => trainingPlan(d, details(d));
  const round = (d) => parseDraft(JSON.stringify(d));
  const start = async (id, level = 1, d = newDraft()) =>
    round((await changeClass(d, { id, picks: {} }, level)).updated);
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
  const learn = (d, s, index, mode) =>
    round(learnTraining(d, plan(d), s, s.techniques[index]?.id, mode));
  const drop = (d, entry) => reconcileTraining(d, details(d), entry.id);
  for (const o of owners) {
    const d = await start(o.id);
    const expected = [
      "Commander",
      "Furyspawn",
      "Paladin",
      "Ranger",
      "Rogue",
      "Seeker",
      "Swordmage",
      "Warrior",
    ].includes(o.name);
    assert.equal(plan(d).outstanding.length, Number(expected), o.name);
    assert.ok(
      !opportunities(details(d), d).some((o) => o.kind === "Technique"),
    );
  }
  const sword = await start("class.swordmage");
  for (const s of styles) {
    const partial = learn(sword, s);
    assert.deepEqual(
      plan(partial).outstanding.map((o) => o.eligible),
      [[s.id]],
    );
    assert.throws(() => learn(partial, s));
    assert.throws(() => learn(partial, s === archery ? bastion : archery, 0));
    for (const [i, t] of s.techniques.entries()) {
      const d = learn(partial, s, i);
      const [entry] = plan(d).techniques;
      assert.equal(entry.contentId, t.id);
      assert.equal(entry.sourceId, plan(d).styles[0].id);
      assert.equal(plan(d).outstanding.length, 0);
      assert.equal(
        (await loadAbilities(sheetConfig(d).abilities)).some(
          (a) => a.name === t.card.name,
        ),
        true,
      );
      assert.equal(plan(drop(d, entry).updated).outstanding.length, 1);
    }
  }
  const expanded = (d) =>
    round(edit(d, { learn: "class.warrior.expanded-training" }).updated);
  const warrior = expanded(expanded(await start("class.warrior", 4)));
  const first = learn(warrior, archery);
  assert.equal(plan(first).outstanding.length, 3);
  const second = learn(first, bastion);
  assert.equal(plan(second).outstanding.length, 3);
  const both = learn(learn(second, bastion, 0), archery, 0);
  assert.equal(plan(both).outstanding.length, 1);
  const full = learn(both, archery, 1);
  assert.equal(plan(full).outstanding.length, 0);
  const [a, b] = details(full).acquired;
  assert.equal(plan(full).styles[1].trainingSlot, a.key + ":0");
  assert.equal(plan(full).techniques[2].trainingSlot, b.key + ":0");
  const trained = learn(full, bastion, 1, "train");
  const gm = learn(trained, bastion, 2, "gm");
  const dependent = plan(gm).techniques[0];
  gm.state.expended = [dependent.id, plan(gm).techniques[1].id];
  const removed = edit(gm, { remove: a.entry.id });
  assert.match(removed.lost.join(), /Bastion/);
  assert.match(removed.lost.join(), /Fortify · Expended/);
  const kept = plan(round(removed.updated));
  assert.deepEqual(
    kept.techniques.map((t) => t.id),
    plan(gm)
      .techniques.filter((t) => t.sourceId !== dependent.sourceId)
      .map((t) => t.id),
  );
  assert.equal(kept.outstanding.length, 0);
  assert.deepEqual(removed.updated.state.expended, [plan(gm).techniques[1].id]);
  const reduced = await changeClass(gm, gm.classChoice, 2);
  assert.equal(plan(round(reduced.updated)).techniques.length, 4);
  const changed = await changeClass(gm, { id: "class.arcanist", picks: {} });
  assert.equal(plan(round(changed.updated)).techniques.length, 1);
  assert.equal(plan(changed.updated).styles.length, 0);
  const pre = learn(newDraft(), archery, undefined, "gm");
  assert.equal(plan(pre).outstanding.length, 1);
  const caster = await start("class.arcanist", 1, learn(pre, archery, 0));
  assert.equal(plan(caster).outstanding.length, 0);
  assert.equal(plan(caster).techniques.length, 1);
  assert.throws(() => learn(caster, bastion, 1, "train"));
  const broken = round(full);
  plan(broken).techniques[0].trainingSlot = plan(broken).styles[1].trainingSlot;
  assert.throws(() => round(broken));
  const learner = round(
    edit(await start("class.warrior", 6), {
      learn: "theme.martial.technique-learner",
    }).updated,
  );
  assert.equal(plan(learner).outstanding.length, 1);
  const practice = learn(
    learn(learner, archery, undefined, "train"),
    bastion,
    undefined,
    "train",
  );
  assert.equal(plan(practice).outstanding.length, 3);
  const lostPractice = edit(learn(practice, archery, 0), {
    remove: details(practice).themeAcquired[0].entry.id,
  });
  assert.equal(plan(round(lostPractice.updated)).styles.length, 0);
  assert.equal(lostPractice.lost.length, 4);
  const master = (
    await changeClass(
      newDraft(),
      {
        id: "class.warrior",
        subclassId: "subclass.warrior.weapon-master",
        picks: {},
      },
      6,
    )
  ).updated;
  const extra = round(
    edit(master, { learn: "class.warrior.expanded-techniques" }).updated,
  );
  const mixed = learn(
    learn(learn(learn(extra, archery), bastion), archery, 0),
    archery,
    1,
  );
  assert.equal(plan(mixed).outstanding.length, 1);
  const noMaster = await changeClass(mixed, { id: "class.warrior", picks: {} });
  assert.equal(plan(round(noMaster.updated)).styles.length, 1);
  assert.equal(plan(noMaster.updated).techniques.length, 1);
  const { changeAncestry } = await load("ancestry");
  const human = changeAncestry(newDraft(), ancestries, {
    primary: "ancestry.human",
  }).updated;
  const ambitious = learn(
    learn(expanded(await start("class.warrior", 1, human)), archery),
    bastion,
  );
  const reserved = changeAncestry(ambitious, ancestries, {
    ...human.ancestry,
    talent: "Theme Talent",
  }).updated;
  const lostTraining = await changeClass(reserved, reserved.classChoice);
  assert.match(lostTraining.lost.join(), /Bastion/);
  assert.equal(plan(round(lostTraining.updated)).styles.length, 1);
  const legacy = round(fromCharacter(vesper));
  assert.equal(plan(legacy).outstanding.length, 0);
  assert.equal(
    plan(drop(legacy, plan(legacy).techniques[0]).updated).outstanding.length,
    1,
  );
  const refreshed = round(
    (await changeClass(legacy, currentClass(legacy))).updated,
  );
  assert.equal(plan(refreshed).outstanding.length, 0);
  assert.equal(plan(refreshed).techniques[0].id, "double-charge");
  console.log(
    "Verified " +
      styles.length +
      " styles, " +
      count +
      " techniques, flexible grants, downtime, exceptions and legacy saves",
  );
}
