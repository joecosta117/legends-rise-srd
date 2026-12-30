import assert from "node:assert/strict";

const base = "class.paladin.restorative-touch";
const ids = [
  "class.paladin.communal-restoration",
  "class.paladin.purifying-touch",
  "class.paladin.rejuvenating-touch",
];

function validateLinks(features) {
  const targets = new Set(features.map((f) => f.id));
  for (const { id, upgradesAbilityIds: links, upgradeBody } of features) {
    if (upgradeBody) assert(links, id + " excerpt without an upgrade target");
    if (links === undefined) continue;
    assert(
      Array.isArray(links) && links.length,
      id + " invalid upgradesAbilityIds",
    );
    assert.equal(
      new Set(links).size,
      links.length,
      id + " duplicate upgrade target",
    );
    for (const target of links) {
      assert.notEqual(target, id, id + " self-link");
      assert(targets.has(target), id + " unknown upgrade target " + target);
    }
  }
}

export async function upgradeFixtures(server) {
  const load = (name) => server.ssrLoadModule("/src/character/" + name);
  const { newDraft, parseDraft } = await load("drafts.ts");
  const { changeClass, applyClass } = await load("classes.ts");
  const { loadClassInput } = await load("dualClass.tsx");
  const start = async (choice, level = 9) =>
    (await changeClass({ ...newDraft(), name: "Alina Vale" }, choice, level))
      .updated;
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
    return parseDraft(JSON.stringify(result.updated));
  }
  const none = await start({
    id: "class.paladin",
    subclassId: "subclass.paladin.guardian",
    picks: {},
  });
  const singles = await Promise.all(ids.map((learn) => edit(none, { learn })));
  const all = await edit(await edit(singles[2], { learn: ids[1] }), {
    learn: ids[0],
  });
  async function build(owner, sub, talents, picks = {}) {
    const id = "class." + owner;
    let d = await start({
      id,
      subclassId: "subclass." + owner + "." + sub,
      picks,
    });
    for (const talent of talents)
      d = await edit(d, { learn: id + "." + talent });
    return d;
  }
  const commander = await build("commander", "tactician", [
    "constant-helper",
    "uplifting-aid",
    "expert-helper",
  ]);
  const bard = await build("bard", "muse-of-valor", ["greater-performance"], {
    "class.bard.bardic-performance": ["class.bard.performance-of-rock"],
  });
  const fury = await build("furyspawn", "beast", [
    "frightening-howl",
    "accelerated-fury",
  ]);
  const warden = await build("ranger", "warden", ["relentless-hunter"]);
  const beast = await build("ranger", "beastheart", ["dual-predators"], {
    "subclass.ranger.beastheart.primal-beast": ["land"],
  });
  const cleric = await build("cleric", "shepherd", []);
  const mass = await edit(cleric, { learn: "class.cleric.mass-inspiration" });
  const greater = await edit(mass, {
    learn: "class.cleric.greater-inspiration",
  });
  const summoner = await build("summoner", "fiends", ["damning-summons"]);
  return {
    none,
    singles,
    all,
    edit,
    start,
    build,
    commander,
    bard,
    fury,
    warden,
    beast,
    cleric,
    mass,
    greater,
    summoner,
  };
}

async function checkRegister(server, features) {
  const { loadAbilities, loadClass, requiresAttack } =
    await server.ssrLoadModule("/src/character/abilities.tsx");
  const { abilityFields, abilityUpgrades } = await server.ssrLoadModule(
    "/src/pages/CharacterSheet/abilityMessage.ts",
  );
  const { abilityClipboard } = await server.ssrLoadModule(
    "/src/components/AbilityCard/abilityClipboard.tsx",
  );
  const links = features.flatMap((f) =>
    (f.upgradesAbilityIds ?? []).map((target) => [f.id, target]),
  );
  assert.equal(links.length, 113);
  const ids = [...new Set(links.flat())].reverse();
  assert(!ids.some((id) => /^(combat|item)\./.test(id)));
  const entries = ids.map((contentId) => ({
    contentId,
    id: "test-" + contentId,
    sourceId: "test",
  }));
  const resolved = await loadAbilities(entries);
  const originals = new Map(features.map((feature) => [feature.id, feature]));
  const compact = (value) => value.replace(/\s+/g, " ").trim();
  const powers = new Map(ids.map((id, i) => [id, resolved[i]]));
  const upgrades = (id) => powers.get(id).upgrades?.map((u) => u.id) ?? [];
  for (const id of ids) {
    const expected = links
      .filter(([, target]) => target === id)
      .map(([source]) => source);
    assert.deepEqual(upgrades(id).sort(), expected.sort(), id);
    const power = powers.get(id);
    const chat = abilityUpgrades(power) ?? [];
    assert.equal(chat.length, expected.length);
    if (!expected.length) continue;
    const copy = abilityClipboard(
      {
        name: power.name,
        card:
          power.body.descriptor === undefined
            ? { descriptor: "", effect: power.body }
            : power.body,
        upgrades: power.upgrades,
      },
      "https://example.test",
    );
    const section = copy.text.split("Ability Upgrades\n");
    assert.equal(section.length, 2, id);
    assert.equal(
      compact(section[1]),
      compact(chat.map((item) => item.name + " " + item.body).join(" ")),
      id,
    );
    for (const [index, upgrade] of power.upgrades.entries()) {
      const original = originals.get(upgrade.id);
      assert.equal(
        upgrade.body,
        original.upgradeBody ?? original.body,
        upgrade.id,
      );
      assert.equal(chat[index].name, original.name);
      assert(chat[index].body.length > 0, upgrade.id);
    }
  }
  const targets = (id) =>
    links.filter(([source]) => source === id).map(([, target]) => target);
  const bard = await loadClass("class.bard");
  const performances = [
    "class.bard.performance-of-courage",
    ...bard.reference.performances.map((p) => p.id),
  ];
  assert.deepEqual(targets("class.bard.greater-performance"), performances);
  for (const id of performances)
    assert.deepEqual(upgrades(id), ["class.bard.greater-performance"]);
  const text = (power) =>
    abilityFields(power, true)
      .map(([, v]) => v)
      .join(" ");
  assert(
    text(powers.get("class.bard.greater-performance")).includes(
      "The damage dealt by performance of rock equals double your tier.",
    ),
  );
  assert.match(
    text(powers.get("class.bard.performance-of-rock")),
    /1 physical damage per your tier/,
  );
  assert.deepEqual(upgrades("class.commander.quick-aid"), [
    "class.commander.expert-helper",
    "class.commander.uplifting-aid",
    "class.commander.constant-helper",
  ]);
  const howl = "class.furyspawn.frightening-howl";
  assert(requiresAttack(powers.get(howl)));
  assert.deepEqual(targets(howl).sort(), [
    "class.furyspawn.fury",
    "class.furyspawn.monstrous-form",
  ]);
  assert.deepEqual(targets("class.furyspawn.divine-transformation"), [
    "class.furyspawn.monstrous-form",
  ]);
  assert(
    !upgrades("class.furyspawn.monstrous-form").includes(
      "class.furyspawn.greater-calamity",
    ),
  );
  const inspiration = "subclass.cleric.shepherd.divine-inspiration";
  for (const id of [
    "class.cleric.mass-inspiration",
    "class.cleric.greater-inspiration",
  ])
    assert.deepEqual(targets(id), [inspiration]);
  assert.deepEqual(targets("class.ranger.dual-predators"), [
    "class.ranger.mark-prey",
  ]);
  for (const id of [
    "class.occultist.greater-familiar",
    "subclass.occultist.binder.binders-familiar",
    "class.ranger.diverse-pathfinder",
    "subclass.rogue.swashbuckler.panache",
    "class.summoner.umbral-entrance",
  ])
    assert.deepEqual(targets(id), []);
  const fragments = powers
    .get("class.ranger.mark-prey")
    .upgrades.filter((f) => originals.get(f.id).upgradeBody);
  assert.equal(fragments.length, 2);
  for (const feature of fragments) {
    const excerpt = text(feature);
    assert.equal(
      excerpt,
      feature.id === "class.ranger.dual-predators"
        ? "When you use mark prey, you can command your primal beast."
        : "The target of your mark prey is also taunted by you.",
    );
    assert(text(powers.get(feature.id)).includes(excerpt));
  }
}

export async function checkAbilityUpgrades(server, features) {
  validateLinks(features);
  await checkRegister(server, features);
  const invalid = (...links) =>
    validateLinks([{ id: base }, { id: ids[0], upgradesAbilityIds: links }]);
  assert.throws(() => invalid("unknown"), /unknown upgrade target/);
  assert.throws(() => invalid(ids[0]), /self-link/);
  assert.throws(() => invalid(base, base), /duplicate upgrade target/);
  const load = (name) => server.ssrLoadModule("/src/character/" + name);
  const { loadAbilities } = await load("abilities.tsx");
  const { resolveHero } = await load("resolve.ts");
  const { catalog, selectPath } = await load("archetypes.ts");
  const { changePaths } = await load("classes.ts");
  const { none, singles, all, edit, start, build } =
    await upgradeFixtures(server);
  for (const [suit, action] of [
    ["stalker", "stalker-mode"],
    ["vanguard", "vanguard-challenge"],
  ]) {
    const mech = "subclass.magesmith.magemech.";
    const d = await build(
      "magesmith",
      "magemech",
      ["advanced-mech", "superior-mech"],
      {
        [mech + "mech-suit"]: [mech + suit],
      },
    );
    const { hero } = await resolveHero(d);
    const definitions = await loadAbilities(hero.abilities);
    const sources = definitions.flatMap(
      (p, i) =>
        p.upgrades?.map((u) => [hero.abilities[i].contentId, u.id]) ?? [],
    );
    assert.deepEqual(
      sources.sort(),
      [
        [mech + "mech-suit", "class.magesmith.superior-mech"],
        [mech + action, "class.magesmith.advanced-mech"],
        ["theme.arcane.artificer", "class.magesmith.talented-artificer"],
      ].sort(),
    );
  }
  const original = features.find((f) => f.id === base).card;
  async function verify(draft, expected, count = 1) {
    const json = JSON.stringify(draft);
    assert.equal(draft.version, 1);
    assert.doesNotMatch(json, /upgradesAbilityIds/);
    const { hero, defense } = await resolveHero(draft);
    const entries = hero.abilities;
    const effective = hero.classChoice?.dual
      ? defense.classDetails.features
      : undefined;
    const pending = loadAbilities(entries, effective);
    assert.equal(loadAbilities(entries, effective), pending);
    const definitions = await pending;
    let found = 0;
    definitions.forEach((ability, i) => {
      if (entries[i].contentId !== base) {
        if (entries[i].contentId === "class.ranger.mark-prey") {
          assert.deepEqual(
            ability.upgrades.map((u) => u.id),
            ["subclass.ranger.hunter.stalkers-fury"],
          );
        } else assert.equal(ability.upgrades, undefined);
        return;
      }
      found++;
      assert.equal(ability.body.effect, original.effect);
      assert.equal(ability.body.frequency, original.frequency);
      assert.deepEqual(ability.upgrades?.map((f) => f.id) ?? [], expected);
      for (const f of ability.upgrades ?? [])
        assert.equal(f.body, features.find((item) => item.id === f.id).body);
    });
    assert.equal(found, count);
    assert.equal(JSON.stringify(draft), json);
  }
  await verify(none, []);
  for (const [i, d] of singles.entries()) await verify(d, [ids[i]]);
  await verify(all, ids);
  await verify(
    await edit(all, {
      remove: all.sheet.abilities.find((a) => a.contentId === ids[1]).id,
    }),
    [ids[0], ids[2]],
  );
  const grant = (draft, ...contentIds) => {
    const d = structuredClone(draft);
    d.sources.push({ kind: "Custom", id: "independent", name: "GM grant" });
    contentIds.forEach((contentId, i) =>
      d.sheet.abilities.push({
        id: "gift-" + i,
        sourceId: "independent",
        contentId,
      }),
    );
    return d;
  };
  await verify(grant(all, base, ids[0]), ids, 2);
  const ranger = await start({
    id: "class.ranger",
    subclassId: "subclass.ranger.hunter",
    picks: {},
  });
  const path = selectPath(
    (await catalog("heroic")).find((p) => p.title === "Paladin Multiclass"),
  );
  const multi = (await changePaths(ranger, [path])).updated;
  await verify(multi, []);
  await verify(grant(multi, ids[1]), [ids[1]]);
  const dual = await start(
    {
      id: "class.rogue",
      picks: {},
      dual: {
        classId: "class.paladin",
        defenseClassId: "class.rogue",
        equipmentClassId: "class.paladin",
      },
    },
    2,
  );
  const override = await edit(dual, { learn: ids[2], exception: true });
  assert(override.sheet.abilities.some((a) => a.contentId === ids[2]));
  await verify(override, [], 0);
  await verify(grant(override, base), [ids[2]]);
  await verify(await edit(grant(dual, base), { learn: ids[0] }), [ids[0]]);
  console.log(
    "Verified direct upgrades, owned grants, ordering, removal and GM exceptions",
  );
}
