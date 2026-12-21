import assert from "node:assert/strict";

export async function checkTalentEditor(server, ancestries) {
  const { newDraft, parseDraft, sheetConfig } = await server.ssrLoadModule(
    "/src/character/drafts.ts",
  );
  const { changeAncestry } = await server.ssrLoadModule(
    "/src/character/ancestry.ts",
  );
  const { changeClass, applyClass, classDetails, opportunities } =
    await server.ssrLoadModule("/src/character/classes.ts");
  const { loadClass, loadAbilities } = await server.ssrLoadModule(
    "/src/character/abilities.tsx",
  );
  const { gmTalent } = await server.ssrLoadModule("/src/character/model.ts");
  const { ambitious } = await server.ssrLoadModule("/src/character/talents.ts");
  const roundTrip = (draft) => parseDraft(JSON.stringify(draft));
  const start = async (id, level = 1, draft = newDraft(), subclassId) =>
    (await changeClass(draft, { id, picks: {}, subclassId }, level)).updated;
  const entries = (d) => d.sheet.abilities.filter((a) => a.talentSlot);
  const human = changeAncestry(newDraft(), ancestries, {
    primary: "ancestry.human",
  }).updated;
  function editor(owner) {
    const edit = (d, action) =>
      applyClass(d, d.classChoice, owner, undefined, d.level, owner, action);
    return {
      learn: (d, slug, options) =>
        roundTrip(
          edit(d, { learn: owner.id + "." + slug, ...options }).updated,
        ),
      remove: (d, id) => edit(d, { remove: id }),
      ops: (d) =>
        opportunities(
          classDetails(owner, d.classChoice, d.level, d.sheet.abilities),
          d,
        ),
    };
  }
  const warrior = await loadClass("class.warrior");
  const w = editor(warrior);
  const first = await start(warrior.id);
  assert.throws(() => w.learn(first, "tough"));
  const h = w.learn(await start(warrior.id, 1, human), "tough");
  assert.equal(entries(h)[0].talentSlot, ambitious);
  assert.equal(h.sheet.resources.maxHP, warrior.stats.hp + 2);
  assert.equal(h.sheet.resources.recoveries, warrior.stats.recoveries + 1);
  assert.equal(
    w.ops(h).some((o) => o.sourceId === ambitious),
    false,
  );
  const removed = w.remove(h, entries(h)[0].id);
  assert.match(removed.lost.join(), /Tough/);
  assert.equal(removed.updated.sheet.resources.maxHP, warrior.stats.hp);
  assert.equal(
    w.ops(removed.updated).find((o) => o.sourceId === ambitious).kind,
    "Class or theme talent",
  );
  const reserved = changeAncestry(h, ancestries, {
    ...h.ancestry,
    talent: "Theme Talent",
  }).updated;
  const changed = await changeClass(reserved, h.classChoice);
  assert.match(changed.lost.join(), /Tough/);
  assert.equal(
    w.ops(changed.updated).find((o) => o.sourceId === ambitious).kind,
    "Theme talent",
  );
  assert.throws(() => w.learn(changed.updated, "tough"));
  const two = w.learn(
    w.learn(await start(warrior.id, 4), "expanded-training"),
    "expanded-training",
  );
  assert.deepEqual(
    entries(two).map((a) => a.talentSlot),
    ["Class:2", "Class:4"],
  );
  const duplicate = structuredClone(two);
  entries(duplicate)[1].talentSlot = entries(duplicate)[0].talentSlot;
  assert.throws(() => roundTrip(duplicate));
  const training = w
    .ops(two)
    .filter((o) => o.kind === "Fighting style or technique");
  assert.equal(training.length, 2);
  assert.deepEqual(
    training.map((o) => o.sourceId),
    entries(two).map((a) => "talent:" + a.id),
  );
  const one = w.remove(two, entries(two)[0].id).updated;
  assert.deepEqual(entries(one), entries(two).slice(1));
  assert.equal(
    w.ops(one).filter((o) => o.kind === "Fighting style or technique").length,
    1,
  );
  const high = await start(warrior.id, 8);
  assert.throws(() => w.learn(high, "expanded-techniques"));
  assert.throws(() => w.learn(high, "swift-interrupt"));
  const mid = w.learn(high, "comeback-technique");
  assert.equal(entries(mid)[0].talentSlot, "Class:6");
  assert.throws(() => w.learn(mid, "comeback-technique"));
  assert.throws(() => w.learn(mid, "unyielding"));
  assert.throws(() =>
    w.learn(high, "comeback-technique", { slotId: "Class:2" }),
  );
  const third = w.learn(await start(warrior.id, 9), "swift-interrupt");
  assert.equal(entries(third)[0].talentSlot, "Class:9");
  const lower = await changeClass(third, third.classChoice, 8);
  assert.match(lower.lost.join(), /Swift Interrupt/);
  assert.equal(entries(lower.updated).length, 0);
  const exception = w.learn(first, "expanded-techniques", { exception: true });
  assert.equal(entries(exception)[0].talentSlot, gmTalent);
  const raised = (await changeClass(exception, exception.classChoice, 2))
    .updated;
  assert.equal(w.ops(raised).find((o) => o.kind === "Class talent").count, 1);
  assert.deepEqual(entries(raised), entries(exception));

  const summoner = await loadClass("class.summoner");
  const s = editor(summoner);
  const only = await start(summoner.id);
  const limited = summoner.features.find((f) => f.extraTalentTier).id;
  assert.equal(
    entries(s.learn(only, "summoner-warrior"))[0].talentSlot,
    limited,
  );
  const both = await start(summoner.id, 1, human);
  const trained = s.learn(both, "summoner-warrior");
  assert.equal(trained.sheet.resources.maxHP, 12);
  assert.ok(trained.sheet.statistics.armorTraining.includes("Shields"));
  assert.deepEqual(trained.sheet.statistics.weaponTraining, ["All weapons"]);
  assert.equal(entries(trained)[0].talentSlot, limited);
  assert.equal(s.ops(trained).find((o) => o.sourceId === ambitious).count, 1);
  const explicit = s.learn(both, "summoner-warrior", { slotId: ambitious });
  assert.equal(
    entries((await changeClass(explicit, explicit.classChoice, 2)).updated)[0]
      .talentSlot,
    ambitious,
  );
  const full = s.learn(trained, "explosive-sacrifice");
  assert.deepEqual(
    entries(full).map((a) => a.talentSlot),
    [limited, ambitious],
  );
  const sheet = sheetConfig(full);
  const powers = await loadAbilities(sheet.abilities);
  assert.equal(
    powers.find((a) => a.name === "Explosive Sacrifice").type,
    "Action",
  );
  assert.equal(
    powers.find((a) => a.name === "Summoner Warrior").type,
    undefined,
  );
  assert.ok(
    sheet.abilities.every((a) =>
      sheet.sources.some((src) => src.id === a.sourceId),
    ),
  );
  assert.throws(() => s.learn(full, "loyal-defender"));
  full.state.expended = [entries(full)[1].id];
  const after = s.remove(full, entries(full)[0].id).updated;
  assert.deepEqual(after.state.expended, full.state.expended);
  assert.equal(entries(after)[0].talentSlot, ambitious);
  const switched = await changeClass(full, first.classChoice);
  assert.match(switched.lost.join(), /Summoner Warrior/);
  assert.match(switched.lost.join(), /Explosive Sacrifice/);
  assert.deepEqual(switched.updated.state.expended, []);
  assert.equal(entries(roundTrip(switched.updated)).length, 0);
  const magic = s.learn(only, "expanded-summoner-magic");
  assert.equal(
    s.ops(magic).find((o) => o.kind === "Spell or tradition").sourceId,
    "talent:" + entries(magic)[0].id,
  );
  const cleric = await loadClass("class.cleric");
  const invoker = await start(
    cleric.id,
    2,
    newDraft(),
    "subclass.cleric.invoker",
  );
  assert.throws(() => editor(cleric).learn(invoker, "sanctified-energy"));
  assert.equal(
    editor(cleric)
      .ops(invoker)
      .find((o) => o.kind === "Class talent").count,
    1,
  );
  const arcanist = await loadClass("class.arcanist");
  const a = editor(arcanist);
  const reaction = a.learn(await start(arcanist.id, 6), "effortless-spell");
  const power = entries(reaction)[0];
  const [resolved] = await loadAbilities([power]);
  assert.equal(resolved.type, "Reaction");
  assert.equal(resolved.encounter, true);
  reaction.state.expended = [power.id];
  const advanced = roundTrip(
    (await changeClass(reaction, reaction.classChoice, 9)).updated,
  );
  assert.deepEqual(advanced.state.expended, [power.id]);
  assert.deepEqual(a.remove(advanced, power.id).updated.state.expended, []);
  const ranger = await loadClass("class.ranger");
  const r = editor(ranger);
  const nature = r.learn(await start(ranger.id, 2), "natures-magic");
  const tradition = nature.sources.find((s) => s.kind === "Magic Tradition");
  assert.equal(tradition.sourceId, entries(nature)[0].sourceId);
  assert.equal(tradition.contentId, "nature");
  assert.ok(
    !roundTrip(r.remove(nature, entries(nature)[0].id).updated).sources.some(
      (s) => s.id === tradition.id,
    ),
  );
  const bard = await loadClass("class.bard");
  const b = editor(bard);
  const music = b.learn(await start(bard.id, 2), "many-performances");
  const key = "talent:" + entries(music)[0].id;
  const performance = bard.reference.performances[2].id;
  const picked = (
    await changeClass(music, {
      ...music.classChoice,
      picks: { [key]: [performance] },
    })
  ).updated;
  assert.ok(picked.sheet.abilities.some((a) => a.contentId === performance));
  const forgotten = b.remove(picked, entries(music)[0].id);
  assert.ok(forgotten.lost.length >= 2);
  assert.ok(!(key in forgotten.updated.classChoice.picks));
  assert.ok(
    !roundTrip(forgotten.updated).sheet.abilities.some(
      (a) => a.contentId === performance,
    ),
  );
  const mastery = w.learn(
    await start(warrior.id, 6, newDraft(), "subclass.warrior.weapon-master"),
    "expanded-techniques",
  );
  const subclass = await changeClass(mastery, {
    ...mastery.classChoice,
    subclassId: "subclass.warrior.slayer",
  });
  assert.match(subclass.lost.join(), /Expanded Techniques/);
  assert.equal(entries(subclass.updated).length, 0);
  console.log(
    "Class talents, grants, allocations, benefits and removals verified",
  );
}
