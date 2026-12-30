import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

export async function checkCompanionContent(server) {
  const { loadClass } = await server.ssrLoadModule(
    "/src/character/abilities.tsx",
  );
  const { newDraft, parseDraft } = await server.ssrLoadModule(
    "/src/character/drafts.ts",
  );
  const classes = await server.ssrLoadModule("/src/character/classes.ts");
  const { sectionProgress, classSummary } = await server.ssrLoadModule(
    "/src/pages/HeroEditor/progress.ts",
  );
  const { companions, companionBlocks } = await server.ssrLoadModule(
    "/src/content/companions.ts",
  );
  const { applyClass, changeClass } = classes;
  const owner = await loadClass("class.summoner");
  const [elementals, angels, constructs, fiends, shadows] =
    owner.subclasses.map((s) => s.alignment);
  assert.deepEqual(Object.keys(elementals.elements), elementals.traditions);
  assert.equal(elementals.elements.earth.majorHpPerPB, 1);
  assert.equal(constructs.summons.majorHpPerPB, 1);
  assert.equal(angels.summons.guardAndSpirit, 1);
  assert.equal(fiends.summons.majorDamagePerTier, 3);
  assert.equal(shadows.summons.strike, "necrotic");
  const benefit = (slug) =>
    owner.talents.find((t) => t.id === owner.id + "." + slug).summonBenefit;
  assert.equal(benefit("loyal-defender").majorHpPerPB, 1);
  assert.equal(benefit("winged-terrors").majorDamagePerTier, 4);
  assert.equal(benefit("ranged-combatant").farStrikeRange, 3);
  // Search normalizes whitespace, while JSX can drop it after an expression.
  const { MemoryRouter } = await server.ssrLoadModule("react-router-dom");
  const html = (node) =>
    renderToStaticMarkup(createElement(MemoryRouter, null, node));
  const text = (node) =>
    html(node)
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " ");
  const talentBody = (id) =>
    owner.talents.find((t) => t.id === "class.summoner." + id).body;
  assert.match(
    text(talentBody("loyal-defender")),
    /hit points increase by your proficiency bonus.*use your reaction/,
  );
  assert.match(html(talentBody("loyal-defender")), /#attack-roll.*#engaged/);
  assert.match(
    text(talentBody("spell-conduit")),
    /minor and major summons’ place. Furthermore,.*gain the same benefit/,
  );
  assert.match(
    text(talentBody("elemental-throes")),
    /tier .*proficiency bonus .*all engaged enemies.*physical .*fire .*cold/,
  );
  for (const [id, recipient] of [
    ["constructs.sentrys-slam", "choose an ally within the same zone to gain"],
    ["shadows.draining-touch", "they gain"],
  ]) {
    const card = owner.subclasses
      .flatMap((s) => s.features)
      .find((f) => f.id === "subclass.summoner." + id).card;
    assert.equal(
      text(card.effect),
      "Your major summons can melee strike, and on a success or higher, " +
        recipient +
        " temporary hit points equal to your tier (scene ends).",
    );
  }
  const greater = (await loadClass("class.occultist")).talents.find(
    (t) => t.id === "class.occultist.greater-familiar",
  );
  assert.match(
    text(greater.body),
    /Aberration: On a successful strike .*dazed .*Fiend: .*fly speed of 1.*Undead: .*overcome roll.*1 hit point.*critical success or holy damage/,
  );
  const beast = (await loadClass("class.ranger")).subclasses
    .flatMap((s) => s.features)
    .find((f) => f.id === "subclass.ranger.beastheart.primal-beast");
  assert.match(
    text(beast.body),
    /air, water, or land based animal.*once per turn.*safe rest/,
  );
  const alignmentText = (name) => {
    const feature = owner.subclasses.find((s) => s.name === name).features[0];
    return renderToStaticMarkup(
      createElement(MemoryRouter, null, feature.body),
    );
  };
  const { loadClassInput } = await server.ssrLoadModule(
    "/src/character/dualClass.tsx",
  );
  for (const sub of owner.subclasses) {
    const input = await loadClassInput(
      {
        id: owner.id,
        picks: {},
        dual: {
          classId: "class.warrior",
          defenseClassId: owner.id,
          equipmentClassId: owner.id,
          summonerSubclassId: sub.id,
        },
      },
      1,
    );
    const limited = renderToStaticMarkup(
      createElement(MemoryRouter, null, input.subclasses[0].features[0].body),
    );
    const original = alignmentText(sub.name);
    assert.match(original, /Magic Traditions?:/);
    assert.doesNotMatch(limited, /magic tradition/i);
    assert.match(limited, /Summons:/);
    assert.equal(
      limited.slice(limited.indexOf("Theme:")),
      original.slice(original.indexOf("Theme:")),
    );
  }
  const elemental = alignmentText("Elementals");
  assert.match(elemental, /strike damage deals fire damage/);
  assert.match(elemental, /strike damage deals cold damage/);
  assert.match(elemental, /href="\/conditions#seized"[^>]*>seized<\/a>/);
  assert.match(
    alignmentText("Fiends"),
    /major summons deals 3 damage per your tier/,
  );
  assert.match(alignmentText("Angels"), /Guard and Spirit increase by \+1/);
  const round = (d) => parseDraft(JSON.stringify(d));
  const summary = (d) => classSummary(d, { classes, owner }, d.classChoice);
  const picks = (d) => summary(d).details.summonChoices;
  const edit = (d, action) =>
    applyClass(d, d.classChoice, owner, undefined, d.level, owner, action);
  const learn = (d, choice, slug = "special-adaptations", exception = false) =>
    round(edit(d, { learn: owner.id + "." + slug, choice, exception }).updated);
  const select = (d, key, value) =>
    changeClass(d, {
      ...d.classChoice,
      picks: { ...d.classChoice.picks, [key]: [value] },
    });
  const element = "subclass.summoner.elementals.elemental-alignment";
  const start = round(
    (
      await changeClass(
        newDraft(),
        {
          id: owner.id,
          subclassId: "subclass.summoner.elementals",
          picks: { [element]: ["earth"] },
        },
        6,
      )
    ).updated,
  );
  assert.throws(() => learn(start), /Choose an available/);
  assert.throws(() => learn(start, "burrow"));
  const first = learn(start, "fly");
  assert.throws(() => learn(first, "fly"));
  assert.throws(() => learn(first, "fly", "special-adaptations", true));
  const twice = learn(first, "night-vision");
  const complete = ["land", "climb", "swim"].reduce(
    (d, v) => learn(d, v, "special-adaptations", true),
    twice,
  );
  assert.equal(picks(complete).length, 5);
  assert.throws(() => learn(complete, "swim", "special-adaptations", true));
  const aura = "destructive-aura";
  assert.throws(() => learn(twice, undefined, aura));
  assert.throws(() => learn(twice, "Direct", aura));
  const saved = learn(twice, "Psychic", aura);
  const [fly, night, damage] = picks(saved);
  assert.deepEqual(
    picks(saved).map((p) => p.value),
    ["fly", "night-vision", "Psychic"],
  );
  assert.equal(damage.options.length, 10);
  assert.equal(
    summary(saved).details.choiceBenefits.some(
      (b) => b.resistance === "Psychic",
    ),
    false,
  );
  assert(!fly.options.includes(night.value));
  assert(!night.options.includes(fly.value));
  await assert.rejects(select(saved, fly.key, night.value));
  await assert.rejects(select(saved, night.key, fly.value));
  const changed = round((await select(saved, fly.key, "swim")).updated);
  const raised = round(
    (await changeClass(changed, changed.classChoice, 8)).updated,
  );
  assert.deepEqual(raised.classChoice.picks, changed.classChoice.picks);
  const removed = edit(raised, { remove: fly.id });
  assert.match(removed.lost.join(), /Special Adaptations · Swim/);
  assert.equal(removed.updated.classChoice.picks[fly.key], undefined);
  assert.deepEqual(
    picks(round(removed.updated)).map((p) => p.value),
    ["night-vision", "Psychic"],
  );
  assert(picks(removed.updated)[0].options.includes("swim"));
  const legacy = round(saved);
  delete legacy.classChoice.picks[night.key];
  delete legacy.classChoice.picks[damage.key];
  const reopened = round(
    (await changeClass(round(legacy), legacy.classChoice)).updated,
  );
  assert.deepEqual(
    sectionProgress(reopened, summary(reopened), [], 0).pending.class,
    ["Special Adaptations", "Destructive Aura"],
  );
  assert.equal(picks(reopened)[1].value, undefined);
  const repaired = round((await select(reopened, night.key, "land")).updated);
  assert.equal(picks(repaired)[1].id, night.id);
  assert.equal(repaired.classChoice.picks[element][0], "earth");

  for (const [id, subclass, key, types] of [
    ["ranger", "beastheart", "beast", ["air", "water", "land"]],
    ["occultist", "binder", "empowered", ["aberration", "fiend", "undead"]],
  ]) {
    const c = await loadClass("class." + id);
    const sub = c.subclasses.find(
      (s) => s.id === "subclass." + id + "." + subclass,
    );
    const feature = sub.features.find((f) => f.companionTypes);
    assert.deepEqual(feature.companionTypes, types);
    for (const value of types) {
      const hero = round(
        (
          await changeClass(newDraft(), {
            id: c.id,
            subclassId: sub.id,
            picks: { [feature.id]: [value] },
          })
        ).updated,
      );
      assert.deepEqual(hero.classChoice.picks[feature.id], [value]);
    }
    const block = sub.features.find((f) => f.creature).creature.props;
    assert.equal(block.name, companions[key].name);
    assert.equal(block.hp, "8 per your tier");
    assert.equal(block.basicMelee, "PB physical");
    assert(block.traits.length);
  }
  assert.deepEqual(Object.keys(companions), [
    "minor",
    "major",
    "beast",
    "empowered",
  ]);
  assert.deepEqual(
    owner.features.filter((f) => f.creature).map((f) => f.creature.props.hp),
    ["your proficiency bonus (PB)", "10 per your tier"],
  );
  assert.equal(companionBlocks.minor.basicMelee, "1 physical per tier");
  assert.equal(
    companionBlocks.beast.speeds,
    "fly 1 (Air only), swim 1 (Water only)",
  );
  assert.equal(
    companionBlocks.empowered.weaknesses,
    "holy (fiend and undead only)",
  );
}
