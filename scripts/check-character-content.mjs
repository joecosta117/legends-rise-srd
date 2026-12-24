import { checkProjections } from "./check-projections.mjs";
import { checkDualLifecycle } from "./check-dual-lifecycle.mjs";
import { checkDualTalents } from "./check-dual-talents.mjs";
import { checkDualClass } from "./check-dual-class.mjs";
import { checkMythicalTalents } from "./check-mythical-talents.mjs";
import { checkBestiary } from "./check-bestiary.mjs";
import { checkCompanionResolver } from "./check-companion-resolver.mjs";
import { checkCompanionContent } from "./check-companion-content.mjs";
import { checkArchetypeLearning } from "./check-archetype-learning.mjs";
import { checkPermanentBenefits } from "./check-permanent-benefits.mjs";
import { checkStatAdjustments } from "./check-stat-adjustments.mjs";
import { checkMagesmith } from "./check-magesmith-editor.mjs";
import { checkHeroReview } from "./check-hero-review.mjs";
import { checkArchetypeEditor } from "./check-archetype-editor.mjs";
import { checkMagicEditor } from "./check-magic-editor.mjs";
import { checkTrainingEditor } from "./check-training-editor.mjs";
import { checkThemeEditor } from "./check-theme-editor.mjs";
import { checkTalentEditor } from "./check-talent-editor.mjs";
import { checkDefenses } from "./check-defenses.mjs";
import { checkEquipmentEditor } from "./check-equipment-editor.mjs";
import { checkClassEditor } from "./check-class-editor.mjs";
// Run from the repository root with node scripts/check-character-content.mjs.
// Use Vite's TSX and asset loaders without opening a browser or HTTP server.
import { checkAncestryEditor } from "./check-ancestry-editor.mjs";
import { checkMythicProgression } from "./check-mythic-progression.mjs";
import { checkDrafts } from "./check-drafts.mjs";
import { checkInventory } from "./check-inventory.mjs";
import assert from "node:assert/strict";
import { createServer } from "vite";

const server = await createServer({
  server: { middlewareMode: true, ws: false, watch: null },
  ssr: {
    // Load the ESM router exports used by the published Link elements.
    noExternal: ["react-router-dom", "react-router"],
    resolve: { conditions: ["module", "import"] },
  },
  optimizeDeps: { noDiscovery: true },
});

try {
  await checkProjections(server);
  await checkBestiary(server);
  const { GrantContext } = await server.ssrLoadModule(
    "/src/components/ClassHeader/grantContext.ts",
  );
  await checkDrafts(server);
  await checkMythicProgression(server);
  await checkDualClass(server);
  const reviewedLabels = await checkDualTalents(server);
  await checkDualLifecycle(server);
  await checkMythicalTalents(server);
  await checkEquipmentEditor(server);
  await checkDefenses(server);
  const { files, published, indexed, complete } = await checkInventory(server);
  const { loadAbilities, requiresAttack } = await server.ssrLoadModule(
    "/src/character/abilities.tsx",
  );
  const { powerLimit } = await server.ssrLoadModule("/src/character/model.ts");
  const limited = await loadAbilities(
    [
      "theme.martial.mighty-deed",
      "class.cleric.prayer-of-healing",
      "ancestry.umbraling.umbral-magic",
      "archetype.dragon-ascendant.dragon-form",
      "class.magesmith.dimensional-upgrade",
    ].map((contentId) => ({ contentId })),
  );
  for (const ability of limited)
    assert.equal(powerLimit(ability), "Once per scene", ability.name);
  assert.equal(powerLimit(limited.at(-1).wielder), "Once per scene");
  assert.equal(
    powerLimit({ body: "Legacy ability", encounter: true }),
    "Encounter",
  );
  assert.equal(
    powerLimit({ body: { frequency: "Once per spell" } }),
    undefined,
  );
  const attacks = [
    "combat.charge",
    "combat.disrupt",
    "combat.overpower",
    "technique.skirmish.double-charge",
    "spell.air.gust",
    "spell.air.wind-wall",
    "class.warrior.interrupt-attack",
    "class.furyspawn.frightening-howl",
    "subclass.swordmage.mage-hunter.dimensional-interrupt",
    "ancestry.kobold.distracting-cry",
    "archetype.archer.volley",
    "archetype.archangel.celestial-ascension",
    "item.relicweapons.animated-weapon.animate-weapon",
  ];
  const examples = [
    ...attacks,
    "combat.help",
    "combat.rally",
    "technique.skirmish.careful-stride",
    "spell.air.gentle-descent",
    "class.swordmage.enspell-weapon",
    "ancestry.kobold.strength-in-numbers",
    "theme.martial.adrenaline-rush",
  ];
  const cards = await loadAbilities(
    examples.map((contentId) => ({
      id: contentId,
      sourceId: "example",
      contentId,
    })),
  );
  cards.forEach((card, index) =>
    assert.equal(
      requiresAttack(card),
      attacks.includes(examples[index]),
      examples[index],
    ),
  );
  const { abilityFields } = await server.ssrLoadModule(
    "/src/pages/CharacterSheet/abilityMessage.ts",
  );
  const fields = (id, full = false) =>
    Object.fromEntries(abilityFields(cards[examples.indexOf(id)], full));
  // Reuse the published list to check identical formatting in each card field.
  const enspell = "class.swordmage.enspell-weapon";
  const list = cards[examples.indexOf(enspell)].body.effect;
  const lines = fields(enspell, true).Effect;
  assert.equal(lines.split("\n• ").length, 4);
  for (const full of [false, true]) {
    const formatted = Object.fromEntries(
      abilityFields(
        { body: { damage: list, effect: list, success: list } },
        full,
      ),
    );
    assert.deepEqual(formatted, {
      Attack: lines,
      Effect: lines,
      Success: lines,
    });
  }
  const angel = "archetype.archangel.celestial-ascension";
  assert.match(fields(angel).Effect, /^Make an attack roll.*Spirit.*blinded/);
  assert.doesNotMatch(fields(angel).Effect, /safe rest|heavens/);
  assert.match(
    fields(angel, true).Effect,
    /safe rest.*shaken value\.\nAt the end.*heavens/,
  );
  assert.match(
    fields("combat.rally", true).Effect,
    /attack rolls against you take \+1 Misfortune/,
  );
  assert.match(
    fields("class.furyspawn.frightening-howl").Effect,
    /\n• Critical:.*hindered.*\n• Success:/,
  );
  const { ancestries } = await server.ssrLoadModule(
    "/src/content/ancestries/index.ts",
  );
  const { themes } = await server.ssrLoadModule("/src/content/themes/index.ts");
  await checkAncestryEditor(server, ancestries);
  await checkTalentEditor(server, ancestries);
  await checkCompanionContent(server);
  await checkCompanionResolver(server);
  await checkThemeEditor(server, ancestries);
  await checkTrainingEditor(server, ancestries);
  await checkMagicEditor(server, ancestries);
  await checkArchetypeEditor(server);
  await checkArchetypeLearning(server);
  await checkHeroReview(server, ancestries);
  await checkPermanentBenefits(server);
  await checkMagesmith(server, ancestries);
  await checkStatAdjustments(server, ancestries);
  await published("ancestries", ancestries);
  await published("themes", themes);
  const ids = new Set();
  function unique(id) {
    assert.match(id, /^[a-z0-9-]+(\.[a-z0-9-]+)+$/);
    assert.ok(!ids.has(id), "Duplicate official ID " + id);
    ids.add(id);
  }
  const grants = [];
  const selections = [];
  const expected = [];
  for (const owner of [...ancestries, ...themes]) {
    unique(owner.id);
    if (owner.traits)
      indexed("ancestry", owner, { href: "/ancestries#" + owner.anchor });
    const features =
      owner.talents ??
      owner.traits.flatMap((trait) => [trait, ...(trait.choices ?? [])]);
    for (const feature of features) {
      unique(feature.id);
      assert.ok(feature.id.startsWith(owner.id + "."), feature.id);
      if (owner.talents)
        indexed("themeTalent", feature, {
          theme: owner.name,
          tier: feature.tier,
        });
      else
        indexed("ancestryTrait", feature, {
          parent: owner.name,
          classification: feature.slot
            ? { primary: "Primary Trait", secondary: "Secondary Trait" }[
                feature.slot
              ]
            : "Trait Choice",
        });
      selections.push({
        id: "instance-" + selections.length,
        sourceId: owner.id,
        contentId: feature.id,
      });
      expected.push(feature.card ?? feature);
      grants.push(...(feature.spellGrants ?? []));
    }
  }
  assert.ok(
    selections.length >= 123,
    "Below migration inventory: selections.length",
  );
  const pending = loadAbilities(selections);
  assert.equal(loadAbilities(selections), pending);
  const resolved = await pending;
  assert.equal(resolved.length, expected.length);
  resolved.forEach((power, i) => {
    const feature = expected[i];
    assert.equal(power.name, feature.name);
    assert.equal(
      power.type,
      feature.actType === "Free" ? "Free Action" : feature.actType,
    );
    assert.equal(power.detail, undefined, "Talent tiers are not mana costs");
    if (feature.descriptor) {
      assert.equal(power.body.descriptor, feature.descriptor);
      assert.equal(power.encounter, feature.frequency === "Encounter");
    }
  });
  const spells = await loadAbilities(
    grants.map(({ contentId }, i) => ({
      id: "grant-" + i,
      sourceId: "ancestry",
      contentId,
    })),
  );
  assert.deepEqual(
    spells.map((spell, i) => [grants[i].soul, spell.name]),
    [
      ["air", "Lightning Bolt"],
      ["earth", "Stone Armor"],
      ["fire", "Fireball"],
      ["ice", "Frozen Prison"],
      ["water", "Crashing Wave"],
      [undefined, "Darkness"],
    ],
  );
  // Check the full set of powers available to class selections and grants.
  const library = [];
  for (const group of ["spells", "styles"]) {
    for (const file of files[group]) {
      const module = await server.ssrLoadModule(
        "/src/content/" + group + "/" + file,
      );
      for (const source of Object.values(module)) {
        if (group === "styles") {
          unique(source.id);
          assert.equal(source.id, "style." + file.split(".")[0]);
          assert.ok(source.techniques.length, file);
          indexed("style", source);
          for (const technique of source.techniques) {
            assert.ok(
              technique.id.startsWith("technique." + source.id.slice(6) + "."),
            );
            indexed("technique", technique, { parent: source.name });
          }
          library.push(...source.techniques);
        } else {
          const ritual = file === "rituals.tsx";
          const slug = file.split(".")[0];
          const tradition = ritual
            ? null
            : indexed(
                "tradition",
                { id: slug },
                { href: "/battle-spells#" + slug },
              );
          assert.ok(source.length, file);
          for (const spell of source) {
            if (ritual)
              indexed("ritual", spell, {
                href: "/rules/magic#" + spell.anchor,
              });
            else {
              assert.ok(
                Number.isInteger(spell.tier) &&
                  spell.tier >= 0 &&
                  spell.tier <= 3,
                spell.id,
              );
              indexed("spell", spell, {
                href: "/battle-spells#" + spell.anchor,
                tradition: tradition.fullName,
                tier: spell.tier,
              });
            }
          }
          library.push(...source);
        }
      }
    }
  }
  // Basic re-exports Strike, so collect its ID only through that module.
  for (const group of ["basic", "death"]) {
    const actions = Object.values(
      await server.ssrLoadModule("/src/content/combat/" + group + ".tsx"),
    );
    for (const action of actions)
      indexed(
        "generalAction",
        action,
        group === "death"
          ? { actionType: "Death Action" }
          : { href: "/combat-abilities#" + action.anchor },
      );
    library.push(...actions);
  }
  assert.ok(library.length >= 276, "Below migration inventory: library.length");
  const available = await loadAbilities(
    library.map((f) => {
      unique(f.id);
      return { id: "library-" + f.id, sourceId: "library", contentId: f.id };
    }),
  );
  available.forEach((result, i) => {
    const entry = library[i];
    assert.equal(result.name, entry.name ?? entry.card.name);
    const action = entry.actionType ?? entry.card?.actType;
    assert.equal(
      result.type,
      action === "Free" ? "Free Action" : action,
      entry.id,
    );
    if (entry.card)
      assert.equal(result.body.effect, entry.card.effect, entry.id);
  });
  for (const id of [
    "spell.shadow.animate-shadow",
    "spell.illusion.illusionary-creature",
    "spell.death.word-of-death",
  ]) {
    const { guard, spirit, pb } =
      available[library.findIndex((f) => f.id === id)].supplement.props;
    assert.equal(guard, "10 + double ST");
    assert.equal(spirit, "8 + double ST");
    assert.equal(pb, "double ST");
  }
  const { talentLevels } = await server.ssrLoadModule(
    "/src/content/classes/types.ts",
  );
  assert.deepEqual(talentLevels, [2, 4, 6, 9]);
  const classes = {
    summoner: {
      levels: [1, 1, 1, 1, 1, 1, 3],
      subclasses: ["elementals", "angels", "constructs", "fiends", "shadows"],
      repeat: ["expanded-summoner-magic", "special-adaptations"],
      talents:
        "coordinated-movement expanded-summoner-magic explosive-sacrifice loyal-defender ranged-combatant special-adaptations spell-conduit summoner-warrior absorb-life damning-summons destructive-aura elemental-link invigorating-summons sentinels-sacrifice supernatural-growth double-conjuring elemental-throes endless-army greater-angels rapid-reconstruction umbral-entrance winged-terrors",
    },
    furyspawn: {
      levels: [1, 1, 1, 1, 3],
      subclasses: ["beast", "calamity", "divine", "undeath"],
      repeat: ["expanded-training"],
      talents:
        "accelerated-fury expanded-training origin-magic origin-theme rapid-transformation divine-fury dual-calamity explosive-fury monstrous-titan savage-rend wraith-form always-angry divine-transformation greater-calamity greater-drain frightening-howl unkillable-monster",
    },
    bard: {
      levels: [1, 1, 1, 3],
      subclasses: ["muse-of-drama", "muse-of-lore", "muse-of-valor"],
      repeat: ["expanded-bardic-magic", "many-performances", "arcane-secrets"],
      talents:
        "expanded-bardic-magic inspiring-spell many-performances running-performance vicious-performance arcane-secrets aggressive-performance next-song inspiring-drama violent-rewards bloodlust-performance favorite-performance greater-performance heroic-encore loremaster",
    },
    occultist: {
      levels: [1, 1, 3],
      subclasses: ["warlock", "binder", "curseblade"],
      repeat: ["expanded-occultist-magic"],
      talents:
        "curse-spell dark-favor expanded-occultist-magic punishing-spell rapid-hex blinding-spell burning-hex defensive-sacrifice dimensional-hex risky-exchange constant-curse dark-link greater-familiar lifedrinker twin-hex",
    },
    ranger: {
      levels: [1, 1, 1, 1, 1, 3],
      subclasses: ["hunter", "beastheart", "warden"],
      repeat: ["expanded-training", "diverse-pathfinder"],
      talents:
        "expanded-training natures-magic relentless-hunter spring-the-trap study-prey diverse-pathfinder dual-predators hunters-defenses studious-slayer wardens-grasp double-prey predator-sight undying-companion predators-camouflage wardens-vigor",
    },
    druid: {
      levels: [1, 1, 3],
      subclasses: ["elementalist", "shaman", "shifter"],
      repeat: ["expanded-druid-magic"],
      talents:
        "dangerous-terrain elemental-spell expanded-druid-magic grasping-spell safe-terrain behemoth-form dual-attunement natures-shield spirits-aid wider-terrain elemental-rage natures-respite perfect-transformation spirit-shift terrain-manipulator",
    },
    cleric: {
      levels: [1, 1, 1, 3],
      subclasses: ["shepherd", "champion", "invoker"],
      repeat: ["expanded-cleric-magic"],
      talents:
        "cleansing-prayer expanded-cleric-magic guiding-spell sanctified-energy vitality-spell invigorating-prayer mass-inspiration purifying-spell wartime-healing wrathful-healing battle-blessings greater-inspiration greater-opening-prayer opening-condemnation plentiful-prayers",
    },
    arcanist: {
      levels: [1, 1, 3],
      subclasses: ["wizard", "sorcerer", "warmage"],
      repeat: ["expanded-arcanist-magic"],
      talents:
        "expanded-arcanist-magic far-spell powerful-spell safe-spell substitute-spell advanced-learning arcane-vitality effortless-spell magic-surge immediate-spell all-knowing arcane-ascension master-arcanist overpower-magic unparalleled-magic",
    },
    rogue: {
      levels: [1, 1, 1, 1, 1, 3],
      subclasses: ["shadow", "investigator", "swashbuckler"],
      repeat: ["expanded-training"],
      talents:
        "cull-the-weak expanded-training feint-attack finish-the-wounded poisonous-attack insightful-movement low-blow meld-the-shadows start-with-style vanish cunning-precision investigators-sight mobile-panache shadow-afterimage vicious-rhythm",
    },
    seeker: {
      levels: [1, 1, 1, 1, 3],
      subclasses: ["sentinel", "sage", "echo-warrior"],
      repeat: ["expanded-training"],
      talents:
        "essence-blast expanded-training force-shift greater-shatter phase-rush dimensional-echo effortless-manipulations expanded-telekinesis purge-essence spirit-jaunt dual-manipulations sacrifice-echo spirit-sight total-harmony vigilant-sentinel",
    },
    paladin: {
      levels: [1, 1, 1, 1, 3],
      subclasses: ["guardian", "avenger", "censor"],
      repeat: ["expanded-training"],
      talents:
        "burning-smite communal-restoration divine-magic expanded-training punishing-smite blinding-smite divine-martyr purifying-touch triumphant-blessing vengeful-reprisal avengers-aura banishing-smite omnipresent-shield rejuvenating-touch relentless-judgement",
    },
    commander: {
      levels: [1, 1, 1, 1, 1, 1, 3],
      subclasses: ["inspirer", "tactician", "warlord"],
      repeat: ["expanded-training"],
      talents:
        "debilitate-command inspiring-command expanded-training expert-helper greater-inspiration dread-presence final-gambit inspiring-presence tactical-presence uplifting-aid constant-helper tactical-stratagem terrifying-attack twin-command uplifting-attack",
    },
    magesmith: {
      levels: [1, 1, 1, 3],
      subclasses: ["machinist", "magemech", "runesmith"],
      repeat: ["additional-upgrades", "expanded-magesmith-magic"],
      talents:
        "additional-upgrades expanded-magesmith-magic infuse-armor infuse-weapon rapid-upgrade advanced-mech mass-rune recharge-magic-item skittering-turret spell-store dual-functioning-turret legendary-relic-user master-upgrader signature-rune superior-mech",
      traditions: ["arcane", "life", "protection", "teleportation", "war"],
    },
    swordmage: {
      levels: [1, 1, 1, 1, 3],
      subclasses: ["chaos-knight", "aegis", "mage-hunter"],
      repeat: ["expanded-swordmage-magic", "expanded-training"],
      talents:
        "expanded-swordmage-magic expanded-training focused-enspell safe-enspell studious-enspell arcane-interrupt dimensional-lunge dimensional-switch greater-destructive-enspell spell-parry dimensional-assault frequent-interrupt rapid-aegis supreme-swordmage unleash-chaos",
      traditions: [
        "air",
        "arcane",
        "earth",
        "fire",
        "ice",
        "protection",
        "teleportation",
        "war",
        "water",
      ],
    },
    warrior: {
      levels: [1, 1, 1, 1, 3],
      subclasses: ["slayer", "juggernaut", "weapon-master"],
      repeat: ["expanded-training"],
      talents:
        "expanded-training greater-interrupt tough unmatched-precision warriors-charge comeback-technique expanded-techniques undying unerring-accuracy unyielding greater-technique juggernauts-comeback mega-critical swift-interrupt weapon-flexibility",
    },
  };
  const grantRecords = [];
  let classEntries = 0;
  for (const slug of Object.keys(classes))
    assert.ok(files.classes.includes(slug + ".tsx"), "Missing class " + slug);
  for (const file of files.classes) {
    const slug = file.split(".")[0];
    const snapshot = classes[slug];
    assert.ok(
      snapshot,
      "Add progression checks for " +
        file +
        " in scripts/check-character-content.mjs",
    );
    const owner = (
      await server.ssrLoadModule("/src/content/classes/" + slug + ".tsx")
    )[slug];
    await checkClassEditor(server, owner);
    const prefix = "class." + slug;
    unique(owner.id);
    indexed("class", owner, { href: "/classes/" + slug + "#details" });
    // Preserve the original order, tiers and gates without capping new choices.
    const originalIds = snapshot.talents
      .split(" ")
      .map((id) => prefix + "." + id);
    const original = owner.talents.filter((t) => originalIds.includes(t.id));
    for (const tradition of snapshot.traditions ?? []) {
      assert.ok(
        library.some((f) => f.id.startsWith("spell." + tradition + ".")),
        tradition,
      );
    }
    const magic = owner.features.find((f) => f.magic)?.magic;
    if (magic) assert.equal(magic.startingSpellTier, 1);
    if (["arcanist", "cleric", "druid", "occultist"].includes(slug)) {
      assert.deepEqual(magic.mana, { 1: 2, 5: 5, 8: 8 });
      assert.deepEqual(magic.spellOrTraditionLevels, [2, 4, 6, 9]);
      assert.equal(magic.startingTraditions, 2);
      assert.equal(magic.startingSpellsFromTradition, 1);
      assert.equal(original.filter((t) => t.spellOrTradition).length, 1);
      for (const id of [
        magic.fixedTradition,
        ...(magic.traditions ?? []),
        ...(magic.firstTraditions ?? []),
        ...(magic.excludedTraditions ?? []),
      ].filter(Boolean))
        assert.ok(library.some((f) => f.id.startsWith("spell." + id + ".")));
      if (slug === "arcanist") {
        assert.equal(magic.fixedTradition, "arcane");
        assert.deepEqual(magic.excludedTraditions, [
          "eldritch",
          "holy",
          "nature",
          "unholy",
        ]);
      }
      if (slug === "cleric") {
        assert.equal(
          owner.talents.find((t) => t.chooseDeityDamageType).id,
          "class.cleric.sanctified-energy",
        );
        assert.equal(owner.features[0].faithTraditions, 3);
        assert.ok(magic.fromFaith);
        assert.deepEqual(magic.firstTraditions, ["holy", "unholy"]);
      }
      if (slug === "druid") {
        assert.equal(
          owner.talents.find((t) => t.attunementCount).attunementCount,
          2,
        );
        assert.equal(magic.fixedTradition, "nature");
        assert.equal(magic.traditions.length, 9);
      }
      if (slug === "occultist") assert.equal(magic.traditions.length, 9);
    }
    if (snapshot.traditions) {
      assert.deepEqual(magic, {
        mana: { 1: 1, 5: 3, 8: 5 },
        traditions: snapshot.traditions,
        startingSpellTier: 1,
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        spellOrTraditionLevels: [3, 6, 9],
      });
      assert.equal(original.filter((t) => t.spellOrTradition).length, 1);
    }
    if (["summoner", "bard"].includes(slug)) {
      assert.deepEqual(magic.mana, { 1: 1, 5: 3, 8: 5 });
      assert.deepEqual(magic.spellOrTraditionLevels, [3, 6, 9]);
      assert.equal(magic.startingTraditions, 1);
      assert.equal(magic.startingSpellsFromTradition, 1);
      assert.equal(original.filter((t) => t.spellOrTradition).length, 1);
    }
    if (snapshot.repeat.includes("expanded-training")) {
      assert.deepEqual(owner.features[0].training, {
        choose: 1,
        from: ["style"],
      });
      assert.deepEqual(
        original.filter((t) => t.training).map((t) => t.training.choose),
        slug === "warrior" ? [1, 2] : [1],
      );
    }
    assert.equal(owner.id, prefix);
    assert.equal(owner.subclassLevel, 1);
    if (slug === "paladin") {
      const touch = owner.talents.find(
        (t) => t.id === "class.paladin.purifying-touch",
      );
      assert.equal(touch.name, "Cleansing Touch");
      assert.equal(touch.anchor, "talents/purifying-touch");
    }
    assert.deepEqual(
      owner.features.map((f) => f.level),
      snapshot.levels,
    );
    assert.deepEqual(
      owner.subclasses.map((s) => s.id),
      snapshot.subclasses.map((id) => "subclass." + slug + "." + id),
    );
    assert.deepEqual(
      original.map((t) => t.id),
      originalIds,
    );
    assert.deepEqual(
      original.filter((t) => t.repeatable).map((t) => t.id),
      snapshot.repeat.map((id) => prefix + "." + id),
    );
    const powers = [...owner.features, ...owner.talents];
    const subclassNames = new Map();
    for (const f of powers) assert.ok(f.id.startsWith(prefix + "."));
    for (const sub of owner.subclasses) {
      unique(sub.id);
      indexed("subclass", sub, { className: owner.name });
      assert.deepEqual(
        sub.features.map((f) => f.level),
        slug === "summoner"
          ? [1, 3]
          : ["subclass.rogue.shadow", "subclass.occultist.binder"].includes(
                sub.id,
              )
            ? [1, 1]
            : [1],
      );
      for (const f of sub.features) {
        assert.ok(f.id.startsWith(sub.id + "."));
        subclassNames.set(f.id, sub.name);
        for (const suit of f.suits ?? [])
          subclassNames.set(suit.ability.id, sub.name);
        powers.push(f);
      }
      assert.deepEqual(
        original
          .filter((t) => t.requiresSubclass === sub.id)
          .map((t) => t.tier),
        [2, 3],
      );
    }
    const counts =
      slug === "furyspawn"
        ? [5, 6, 6]
        : slug === "summoner"
          ? [8, 7, 7]
          : [5, 5, 5];
    assert.deepEqual(
      original.map((t) => t.tier),
      counts.flatMap((count, index) => Array(count).fill(index + 1)),
    );
    owner.talents.forEach((t, i) => {
      assert.ok(
        t.tier >= (owner.talents[i - 1]?.tier ?? 1),
        "Out of tier order: " + t.id,
      );
      if (t.training)
        assert.ok(
          Number.isInteger(t.training.choose) &&
            t.training.choose > 0 &&
            t.training.from.length,
          t.id,
        );
      const required = owner.subclasses.find(
        (s) => s.id === t.requiresSubclass,
      );
      if (t.requiresSubclass)
        assert.ok(required, "Unknown subclass for " + t.id);
      if (required)
        assert.equal(
          t.prerequisite,
          "Requirement: " + required.name.toLowerCase() + " subclass",
          t.id,
        );
    });
    if (slug === "summoner") {
      assert.ok(magic.fromSubclass);
      assert.deepEqual(magic.spellOrTraditionLevels, [3, 6, 9]);
      assert.deepEqual(
        owner.features
          .filter((f) => f.extraTalentTier)
          .map((f) => [f.level, f.extraTalentTier]),
        [[1, 1]],
      );
      assert.deepEqual(
        powers.filter((f) => f.creature).map((f) => f.creature.props.name),
        ["Minor Summons", "Major Summons"],
      );
      assert.deepEqual(
        Object.keys(powers.find((f) => f.adaptations).adaptations),
        ["fly", "climb", "land", "swim", "night-vision"],
      );
      assert.deepEqual(
        owner.subclasses.map((s) => [
          s.alignment.theme,
          ...s.alignment.traditions,
        ]),
        [
          ["theme.nature", "air", "earth", "fire", "ice", "water"],
          ["theme.divine", "holy", "life", "protection"],
          ["theme.arcane", "arcane", "enchantment", "protection"],
          ["theme.divine", "fire", "toxic", "unholy"],
          ["theme.arcane", "death", "illusion", "shadow"],
        ],
      );
      for (const sub of owner.subclasses) {
        assert.ok(ids.has(sub.alignment.theme));
        for (const t of sub.alignment.traditions)
          assert.ok(library.some((f) => f.id.startsWith("spell." + t + ".")));
      }
    }
    if (slug === "furyspawn") {
      for (const sub of owner.subclasses) {
        const origin = sub.features[0].origin;
        assert.ok(themes.some((t) => t.id === origin.theme));
        for (const tradition of origin.tradition
          ? [origin.tradition]
          : Object.values(origin.byForm))
          assert.ok(
            library.some((f) => f.id.startsWith("spell." + tradition + ".")),
          );
      }
    }
    if (slug === "bard") {
      const performances = owner.reference.performances;
      assert.deepEqual(
        performances.map((p) => p.id),
        ["alacrity", "dread", "discord", "harmony", "restoration", "rock"].map(
          (s) => "class.bard.performance-of-" + s,
        ),
      );
      assert.deepEqual(
        owner.features
          .filter((f) => f.learnPerformances)
          .map((f) => [f.level, f.learnPerformances]),
        [
          [1, 1],
          [3, 1],
        ],
      );
      assert.equal(
        owner.features.find((f) => f.id === "class.bard.performance-of-courage")
          .grantedBy,
        "class.bard.bardic-performance",
      );
      assert.equal(
        owner.talents.find((f) => f.learnPerformances).repeatable,
        true,
      );
      assert.equal(magic.traditions.length, 5);
      powers.push(...performances);
    }
    if (slug === "ranger") {
      const bestiary = powers.find((f) => f.bestiary).bestiary;
      assert.deepEqual(bestiary.picks, { 1: 2, 5: 1, 8: 1 });
      assert.equal(new Set(bestiary.types).size, 14);
      assert.equal(powers.find((f) => f.environments).environments.length, 7);
      assert.equal(
        powers.find((f) => f.creature).creature.props.name,
        "Primal Beast",
      );
    }
    if (slug === "occultist") {
      assert.equal(
        powers.find((f) => f.creature).creature.props.name,
        "Empowered Familiar",
      );
      assert.ok(powers.some((f) => f.themeGrant === "theme.arcane.familiar"));
    }
    if (slug === "magesmith") {
      const suit = powers.find((f) => f.suits);
      assert.equal(suit.choose, 1);
      assert.deepEqual(
        suit.suits.map((s) => s.id),
        [
          "subclass.magesmith.magemech.stalker",
          "subclass.magesmith.magemech.vanguard",
        ],
      );
      for (const s of suit.suits) {
        unique(s.id);
        assert.equal(
          s.ability.id,
          s.id + (s.id.endsWith("stalker") ? "-mode" : "-challenge"),
        );
        powers.push(s.ability);
      }
      const upgrades = owner.reference.upgrades;
      assert.deepEqual(
        upgrades.map((u) => u.id),
        "aegis aether awareness climb destruction dimensional elemental explosive fly fortitude gravity keen phase resistance shield sight water"
          .split(" ")
          .map((n) => prefix + "." + n + "-upgrade"),
      );
      assert.deepEqual(
        owner.features.find((f) => f.upgradesLearned).upgradesLearned,
        { 1: 4, 5: 1, 8: 1 },
      );
      assert.equal(original[0].learnUpgrades, 2);
      assert.equal(upgrades.filter((u) => u.minimumTier === 2).length, 7);
      assert.equal(upgrades.filter((u) => u.weaponOnly).length, 3);
      for (const u of upgrades) {
        assert.equal(
          u.prerequisite,
          u.weaponOnly
            ? "Requirement: only on weapons"
            : u.minimumTier
              ? "Requirement: tier 2"
              : undefined,
        );
        powers.push(u);
        if (u.wielderAbility) powers.push(u.wielderAbility);
      }
      assert.deepEqual(
        upgrades
          .filter((u) => u.wielderAbility)
          .map((u) => u.wielderAbility.id),
        ["class.magesmith.destruction-field", "class.magesmith.gravity-field"],
      );
    }
    classEntries += powers.length;
    for (const f of powers) {
      if (owner.talents.includes(f)) {
        const result = indexed("classTalent", f, {
          className: owner.name,
          tier: f.tier,
          ...(f.anchor && { href: "/classes/" + slug + "#" + f.anchor }),
        });
        const expected = reviewedLabels.get(f.id).replaceAll("’", "'");
        if (expected)
          for (const value of [result.description, result.mechanics])
            assert(
              value.replaceAll("’", "'").startsWith(expected),
              f.id + " missing search prerequisite " + expected,
            );
      } else
        indexed("classFeature", f, {
          className: owner.name,
          subclass: subclassNames.get(f.id),
        });
      const grants = [
        f.talentGrant,
        f.themeGrant,
        ...(f.spellGrants ?? []).map((g) => g.contentId),
      ].filter(Boolean);
      for (const contentId of grants)
        grantRecords.push({
          id: "grant-" + grantRecords.length,
          sourceId: f.id,
          contentId,
        });
      if (f.talentGrant)
        assert.ok(owner.talents.some((t) => t.id === f.talentGrant));
      for (const grant of f.spellGrants ?? [])
        assert.ok(library.some((spell) => spell.id === grant.contentId));
      if (f.grantedBy)
        assert.ok(
          powers.some((parent) => parent.id === f.grantedBy && !parent.card),
        );
      if (f.themeGrant) assert.ok(ids.has(f.themeGrant));
      if (f.themeTalentChoice)
        assert.ok(themes.some((t) => t.id === f.themeTalentChoice));
      for (const choice of f.traditionChoice ?? [])
        assert.ok(
          library.some((spell) => spell.id.startsWith("spell." + choice + ".")),
        );
    }
    const learned = powers.map((f) => {
      unique(f.id);
      return { id: "test-" + f.id, sourceId: prefix, contentId: f.id };
    });
    const actual = await loadAbilities(learned);
    actual.forEach((result, i) => {
      const f = powers[i],
        card = f.card;
      assert.equal(result.supplement, card ? f.creature : undefined);
      assert.equal(result.name, card?.name ?? f.name);
      assert.equal(
        result.type,
        card?.actType === "Free"
          ? "Free Action"
          : (card?.actType ?? f.grant?.actType),
      );
      assert.equal(result.detail, undefined);
      if (result.body?.type === GrantContext.Provider) {
        const grant = powers.find((item) => item.grantedBy === f.id);
        assert.equal(result.body.props.value, grant.card.name);
        assert.equal(result.body.props.children, f.body);
      } else if (card) {
        assert.equal(result.body.effect, card.effect);
        assert.equal(result.encounter, card.frequency === "Encounter");
      } else if (f.creature || f.supplement || f.suits || f.wielderAbility)
        assert.equal(result.body.props.entry, f);
      else if (!f.grant) assert.equal(result.body, f.body);
    });
    console.log(
      owner.name,
      actual.length,
      "class features and options resolved",
    );
  }
  assert.ok(classEntries >= 388, "Below migration inventory: classEntries");
  const benefits = await loadAbilities(grantRecords);
  const originalGrantsBySource = {
    "class.commander.commanding-presence": [
      "theme.martial.natural-leader",
      "Natural Leader",
    ],
    "class.cleric.prayer-of-healing": ["spell.life.quick-heal", "Quick Heal"],
    "subclass.cleric.invoker.divine-wrath": [
      "class.cleric.sanctified-energy",
      "Sanctified Energy",
    ],
    "subclass.occultist.binder.binders-familiar": [
      "theme.arcane.familiar",
      "Familiar",
    ],
    "class.magesmith.talented-artificer": [
      "theme.arcane.artificer",
      "Artificer",
    ],
    "class.magesmith.dimensional-upgrade": [
      "spell.teleportation.dimensional-step",
      "Dimensional Step",
    ],
  };
  for (const [source, [target, name]] of Object.entries(
    originalGrantsBySource,
  )) {
    const index = grantRecords.findIndex(
      (r) => r.sourceId === source && r.contentId === target,
    );
    assert.equal(benefits[index]?.name, name, source);
  }
  console.log(
    classEntries,
    "class entries and",
    benefits.length,
    "grants resolved",
  );
  const { heroicArchetypes } = await server.ssrLoadModule(
    "/src/content/archetypes/heroic.ts",
  );
  const { legendaryArchetypes } = await server.ssrLoadModule(
    "/src/content/archetypes/legendary.ts",
  );
  // Owners identify selections. Only their features and named choices resolve.
  const owners = [...heroicArchetypes, ...legendaryArchetypes];
  await published("archetypes", owners);
  const records = [];
  const references = new Set();
  const training = { choose: 1, from: ["style", "technique"] };
  const expectedClasses = {
    arcanist: ["high-magic", "countermagic"],
    bard: [
      "bardic-performance performance-of-courage",
      "expanded-performances",
    ],
    cleric: ["prayer-of-healing", "opening-prayer"],
    commander: [
      "commanding-attack inspiring-attack tactical-assistance quick-aid",
      "strategic-start",
    ],
    druid: ["shape-terrain", "natures-ally"],
    magesmith: ["arcane-upgrades", "expert-relic-user"],
    occultist: ["hex", "weakening-curse"],
    paladin: [
      "protective-smite divine-smite restorative-touch",
      "blessed-aura",
    ],
    ranger: [
      "studied-attack mark-prey monster-bestiary",
      "favored-environment",
    ],
    rogue: ["cloak-and-dagger cunning-strike cheap-shot", "slippery"],
    seeker: ["spirit-strike shatter-essence mystic-deflection", "seeker-speed"],
    summoner: ["conjure-minions conjure-summons", "summons-enhancement"],
    swordmage: ["enspell-weapon arcane-weapon", "dimensional-enspell"],
    furyspawn: [
      "reckless-attack monstrous-form fury",
      "monstrous-regeneration",
    ],
    warrior: [
      "precision-attack comeback-attack interrupt-attack",
      "indomitable",
    ],
  };
  const ownerSlugs = owners.map((o) => o.id.slice("archetype.".length));
  const originalOwners =
    "ambusher arcanist-multiclass archer bard-multiclass brawler chronomancer cleric-multiclass combat-medic commander-multiclass cryomancer demonologist draconic-scion dreadnought druid-multiclass dual-wielder duelist enchanter geomancer graviturgist hydromancer illusionist jumper knave lifeweaver magesmith-multiclass mage-knight necromancer occultist-multiclass paladin-multiclass poisoner protector psychic pyromancer ranger-multiclass rogue-multiclass seeker-multiclass seraph shadowmancer skirmisher solarian stormancer summoner-multiclass swordmage-multiclass thrower furyspawn-multiclass warder warrior-multiclass wrecker archangel archmage avatar-of-war demigod demon-lord dragon-ascendant emergent-primordial eternal-trickster faerie-lord forged-eternal godslayer infinite-wanderer legendary-hero legendary-sovereign lich nameless-one primal-aspect saint timeless-oracle warden-of-the-veil".split(
      " ",
    );
  assert.deepEqual(
    ownerSlugs.filter((slug) => originalOwners.includes(slug)),
    originalOwners,
  );
  for (const owner of owners) {
    unique(owner.id);
    indexed("archetype", owner, {
      name: owner.title,
      classification: owner.classification,
      reference: owner.category,
    });
    const heroic = heroicArchetypes.includes(owner);
    assert.equal(owner.classification, heroic ? "Heroic" : "Legendary");
    assert.equal(owner.level, heroic ? 5 : 8);
    const first = owner.features[0];
    const levels = owner.features.map((f) => f.level);
    if (!heroic) {
      assert.equal(owner.category, undefined);
      assert.deepEqual(
        levels,
        owner.id === "archetype.godslayer" ? [8, 8, 8, 10, 10] : [8, 8, 10, 10],
      );
    } else if (owner.category === "Multiclass") {
      assert.deepEqual(levels, [5, 7]);
      assert.ok(ids.has(owner.secondClass));
      const slug = owner.secondClass.slice(6);
      assert.equal(owner.id, "archetype." + slug + "-multiclass");
      assert.deepEqual(
        owner.features.map((f) =>
          (f.classGrants ?? [])
            .map((id) => {
              assert.ok(id.startsWith(owner.secondClass + "."));
              return id.split(".").at(-1);
            })
            .join(" "),
        ),
        expectedClasses[slug],
      );
      if (slug === "summoner") {
        assert.equal(first.excludeSubclassTheme, true);
        assert.deepEqual(
          owner.features.map((f) => [f.level, f.subclassFeatureLevel]),
          [
            [5, 1],
            [7, 3],
          ],
        );
      }
      if (slug === "ranger")
        assert.deepEqual(first.excludedBestiaryLevels, [5, 8]);
      if (slug === "magesmith")
        assert.deepEqual(first.upgrades, { initial: 2, perClassTalent: 2 });
      if (slug === "bard") assert.equal(first.learnPerformances, 0);
    } else if (owner.category === "Combat Style") {
      assert.deepEqual(levels, [5, 5, 5, 7]);
      assert.ok(ids.has(first.style));
      assert.deepEqual(first.ifStyleKnown, training);
      assert.deepEqual(first.insteadOfClassTalent, training);
    } else {
      assert.equal(owner.category, "Mystical");
      assert.deepEqual(levels, [5, 5, 7]);
    }
    if (owner.id === "archetype.legendary-hero") {
      assert.equal(owner.hitPoints, undefined);
      assert.equal(first.choose, 1);
      assert.deepEqual(
        first.choices.map((c) => [c.name, c.level, c.hitPoints]),
        [
          ["Magic Hero", 8, 10],
          ["Martial Hero", 8, 14],
        ],
      );
      assert.deepEqual(owner.features[2].talents, { class: 1, theme: 1 });
    } else {
      assert.ok([10, 12, 14].includes(owner.hitPoints));
      assert.ok(
        JSON.stringify(owner.introduction ?? first.body, (k, v) =>
          k.startsWith("_") ? undefined : v,
        ).includes("Your hit points increase by +" + owner.hitPoints),
      );
    }
    for (const feature of owner.features.flatMap((f) => [
      f,
      ...(f.choices ?? []),
    ])) {
      unique(feature.id);
      assert.equal(feature.id.slice(0, feature.id.lastIndexOf(".")), owner.id);
      if (!owner.secondClass)
        indexed("archetypeFeature", feature, {
          parent: owner.title,
          level: feature.level,
        });
      records.push(feature);
      const magic = feature.magic;
      if (magic) {
        assert.equal(magic.startingTraditions, 1);
        assert.equal(magic.startingSpellsFromTradition, 1);
        assert.deepEqual(
          magic.withoutMana,
          heroic
            ? { mana: { 5: 3, 8: 5 }, spellTiers: { 5: [1], 9: [3] } }
            : { mana: { 8: 5 }, spellTiers: { 8: [1, 2] } },
        );
        assert.deepEqual(feature.insteadOfClassTalent, {
          spellOrTradition: true,
        });
        for (const tradition of magic.traditions ??
          [magic.fixedTradition].filter(Boolean))
          assert.ok(
            library.some((s) => s.id.startsWith("spell." + tradition + ".")),
          );
      }
      if (feature.training) assert.deepEqual(feature.training, training);
      if (feature.ifTechniqueKnown)
        assert.ok(ids.has(feature.ifTechniqueKnown.style));
      for (const ref of [
        ...(feature.classGrants ?? []),
        ...(feature.spellGrants ?? []).map((g) => g.contentId),
        feature.ritualGrant,
        feature.techniqueGrant,
        feature.ifTechniqueKnown?.contentId,
        magic?.traditionsFrom,
      ]) {
        if (ref) references.add(ref);
      }
    }
  }
  const grace = records.find(
    (f) => f.id === "archetype.archangel.grace-of-the-heavens",
  );
  assert.equal(grace.card.actType, "Maneuver");
  assert.equal(grace.card.frequency, "Encounter");
  const grantIds = records.flatMap((f) =>
    [
      ...(f.spellGrants ?? []).map((g) => g.contentId),
      f.ritualGrant,
      f.techniqueGrant,
    ].filter(Boolean),
  );
  const originalGrants = [
    "spell.time.chronal-adjustment",
    "technique.medic.doctors-visit",
    "ritual.wish",
    "spell.unholy.summon-fiend",
    "spell.arcane.dragon-transformation",
    "ritual.dimensional-travel",
    "ritual.realm-shift",
    "spell.eldritch.twist-reality",
    "spell.holy.banish",
  ];
  for (const id of originalGrants)
    assert.ok(grantIds.includes(id), "Missing archetype grant " + id);
  assert.ok(references.size >= 63);
  assert.ok(records.length >= 224);
  assert.ok(records.filter((f) => f.card).length >= 25);
  assert.ok(records.filter((f) => f.magic).length >= 35);
  const learned = records.map((f) => ({
    id: "test-" + f.id,
    contentId: f.id,
    sourceId: f.id.slice(0, f.id.lastIndexOf(".")),
  }));
  const powers = loadAbilities(learned);
  assert.equal(loadAbilities(learned), powers);
  const archetypePowers = await powers;
  assert.equal(archetypePowers.length, records.length);
  archetypePowers.forEach((power, i) => {
    const feature = records[i];
    if (feature.card) {
      const { name, actType, ...body } = feature.card;
      assert.equal(power.name, name);
      assert.equal(power.type, actType === "Free" ? "Free Action" : actType);
      assert.equal(power.encounter, body.frequency === "Encounter");
      assert.deepEqual(power.body, body);
    } else {
      assert.equal(power.name, feature.name);
      assert.equal(power.body, feature.body);
      assert.equal(power.type, undefined);
    }
  });
  await loadAbilities(
    Array.from(references, (contentId) => ({
      id: "reference-" + contentId,
      sourceId: "archetype",
      contentId,
    })),
  );
  console.log(
    owners.length,
    "archetypes,",
    records.length,
    "features and",
    references.size,
    "distinct external references resolved",
  );
  const { loadEquipment, loadAttacks, itemLabel } = await server.ssrLoadModule(
    "/src/character/equipment.ts",
  );
  const {
    vesper: { config: hero, state: sampleState },
  } = await server.ssrLoadModule("/src/character/vesper.ts");
  // Migration lower bounds guard against losses even if both consumers agree.
  const inventory = {
    weapons: 6,
    groups: 11,
    armor: 4,
    goods: 5,
    mountCosts: 4,
    mounts: 3,
    consumables: 23,
    relicArmor: 13,
    relicWeapons: 16,
    relicImplements: 9,
    relicOther: 27,
  };
  for (const file of files.equipment)
    assert.ok(
      file.split(".")[0] in inventory,
      "Missing equipment inventory in scripts/check-character-content.mjs for " +
        file,
    );
  const beforeEquipment = ids.size;
  const itemPowers = [];
  const itemGrants = [];
  for (const [source, count] of Object.entries(inventory)) {
    const rows = (
      await server.ssrLoadModule("/src/content/equipment/" + source + ".tsx")
    )[source];
    assert.ok(rows.length >= count, "Below migration inventory for " + source);
    let tier = 1;
    for (const row of rows) {
      unique(row.id);
      assert.ok(row.id.startsWith("item." + source.toLowerCase() + "."));
      assert.equal(await loadEquipment(row.id), row);
      if (source.startsWith("relic") || source === "consumables") {
        assert.ok(row.tier >= tier && row.tier <= 3);
        tier = row.tier;
        assert.ok(row.body || row.ability);

        const parent = indexed("magicItem", row, {
          tier: row.tier,
          parent: undefined,
        });
        if (row.ability && row.ability.card.name !== row.name) {
          const child = indexed("magicItem", row.ability, { parent: row.name });
          assert.ok(child.href.startsWith(parent.href + "/"), child.href);
        }
      } else if (row.creature) {
        assert.ok(
          row.creature.props.name.endsWith("(Tier " + row.tier + " Mount)"),
        );
        indexed("equipment", row, { fullName: row.creature.props.name });
      } else indexed(source === "groups" ? "property" : "equipment", row);
      for (const grant of row.grants ?? []) itemGrants.push([row.id, grant]);
      if (!row.ability) continue;
      const { id, card } = row.ability;
      unique(id);
      assert.ok(id.startsWith(row.id + "."));
      itemPowers.push({ id: "test-" + id, sourceId: row.id, contentId: id });
      const [power] = await loadAbilities([itemPowers.at(-1)]);
      const { name, actType, ...body } = card;
      assert.equal(power.name, name);
      assert.equal(power.type, actType === "Free" ? "Free Action" : actType);
      assert.equal(power.encounter, body.frequency === "Encounter");
      assert.deepEqual(power.body, body);
    }
  }
  const gauntlets = await loadEquipment(
    "item.relicother.greater-gauntlets-of-giants-strength",
  );
  assert.equal(gauntlets.name, "Greater Gauntlets of Giant Strength");
  assert.equal(gauntlets.ability.id, gauntlets.id + ".giant-form");
  assert.ok(
    itemPowers.length >= 15,
    "Below migration inventory: itemPowers.length",
  );
  assert.deepEqual(
    itemGrants.filter(([id]) => id === "item.relicother.dimensional-boots"),
    [
      [
        "item.relicother.dimensional-boots",
        "spell.teleportation.dimensional-step",
      ],
    ],
  );
  for (const [sourceId, contentId] of itemGrants)
    await loadAbilities([{ sourceId, contentId, id: "grant-" + sourceId }]);
  await assert.rejects(
    loadEquipment("item.armor.missing"),
    /Unknown official equipment/,
  );
  await assert.rejects(
    loadAbilities([
      { contentId: "item.relicarmor.energy-armor.sacrifice-shield" },
    ]),
    /Unknown official ability/,
  );
  complete();
  const equipmentCount = ids.size - beforeEquipment;
  assert.ok(equipmentCount >= 136, "Below migration inventory: equipmentCount");
  assert.deepEqual(hero.equipment.equippedIds, ["scimitar", "light"]);
  assert.equal(await itemLabel(hero.equipment.armor[0]), "Light armor");
  assert.deepEqual(hero.equipment.items, []);
  assert.equal(sampleState.miscellaneousGear, "Rope, lantern, journal");
  for (const w of hero.equipment.weapons) {
    assert.ok((await loadEquipment(w.weaponType)).damage);
    assert.ok((await loadEquipment(w.weaponGroup)).examples);
  }
  assert.deepEqual(hero.attacks[0].card, {});
  assert.equal(loadAttacks(hero), loadAttacks(hero));
  const [scimitar] = await loadAttacks(hero);
  assert.equal(scimitar.properties, "Standard melee blade · 1 hand");
  assert.deepEqual(scimitar.card, {
    keywords: "Weapon, Melee",
    target: "1 engaged creature",
    failure: "1 physical damage",
    success: "3 physical damage",
    critical: "6 physical damage including the blade critical effect",
  });
  const custom = {
    id: "own",
    weaponId: "custom",
    properties: "own rules",
    card: { success: "custom damage" },
  };
  const other = {
    ...hero,
    equipment: {
      ...hero.equipment,
      weapons: [{ id: "custom", name: "Custom" }],
    },
    attacks: [custom],
  };
  assert.deepEqual(await loadAttacks(other), [custom]);
  console.log(
    equipmentCount,
    "equipment definitions including",
    itemPowers.length,
    "relic cards resolved",
  );
  console.log(
    ids.size,
    "unique IDs,",
    equipmentCount +
      classEntries +
      resolved.length +
      available.length +
      records.length,
    "total resolved,",
    resolved.length,
    "ancestry and theme entries,",
    available.length,
    "spell, ritual, technique and combat entries resolved",
  );
} finally {
  await server.close();
}
