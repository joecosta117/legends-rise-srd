// Run with node --experimental-strip-types scripts/search/check.mjs (Node 22.6+).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { dualPackages } from "../../src/content/dualClass.ts";
import { adventures } from "../../src/content/adventures/index.ts";
import { pregeneratedHeroes } from "../../src/character/pregeneratedHeroes.ts";
import { displayName } from "../../src/content/classStats.ts";
import { generateIndex } from "./extract.ts";
import { createSearch } from "../../src/search/engine.ts";

const entries = generateIndex();
const packages = entries.filter((e) =>
  e.href.startsWith("/optional-rules#dual-class/"),
);
assert.equal(packages.length, dualPackages.length);
for (const { id, title, intro, grants } of dualPackages) {
  const href =
    "/optional-rules#dual-class/" + id.slice(6) + "-dual-class-features";
  const row = packages.find((e) => e.href === href);
  assert.equal(row?.id, "gmRule:" + href, id);
  assert.equal(row.name, title, id);
  for (const line of [intro, ...grants.map((g) => g.text)])
    assert(
      row.mechanics.includes(line),
      id + " missing dual rule in search: " + line,
    );
}
// Companion formulas are shared with the reference. Preserve the original
// searchable fields and the placement of rich traits in each excerpt.
for (const [name, text] of [
  ["Conjure Minions", "Minor Summons\n1 physical per tier"],
  ["Conjure Summons", "Major Summons\nPB physical"],
  [
    "Primal Beast",
    "PB physical\nfly 1 (Air only), swim 1 (Water only)\nAquatic (Water only)",
  ],
  [
    "Empower Familiar",
    "holy (fiend and undead only)\nHex Challenger\nThe target of your hex is taunted by your familiar\nPB physical",
  ],
  ["Celestial Alignment", "Guard and Spirit increase by +1"],
  ["Special Adaptations", "Land speed increases to 2"],
]) {
  assert.ok(
    entries.some((e) => e.name === name && e.mechanics.includes(text)),
    name,
  );
}
const archetypes = entries.filter((e) => e.category === "archetype");
const archetypeFeatures = entries.filter(
  (e) => e.category === "archetypeFeature",
);
for (const owner of archetypes) {
  const heroic = owner.classification === "Heroic";
  assert.equal(owner.level, heroic ? 5 : 8);
  const children = archetypeFeatures.filter((e) =>
    e.href.startsWith(owner.href + "/"),
  );
  if (owner.reference === "Multiclass") {
    assert.equal(children.length, 0);
    assert.ok(
      owner.mechanics.startsWith(
        owner.description + " You gain the following features",
      ),
    );
  } else {
    assert.deepEqual(
      [...new Set(children.map((e) => e.level))],
      [owner.level, owner.level + 2],
    );
    for (const child of children) {
      assert.equal(child.parent, owner.name);
      assert.equal(child.classification, owner.classification);
      assert.equal(child.reference, owner.reference);
    }
  }
}
const byHref = new Map(entries.map((entry) => [entry.href, entry]));
assert.match(
  byHref.get("/rules/combat#rules/turns").mechanics,
  /Unless otherwise specified, a creature can use only one reaction per round, regardless of how many turns it takes\./,
);
const npcHealing = byHref.get("/rules/combat#rules/healing-npcs").mechanics;
assert.match(
  npcHealing,
  /^Most NPCs have 1 recovery, but unlike heroes, they cannot use the rally action\./,
);
assert.doesNotMatch(npcHealing, /tier|threat|role|per scene/i);
assert.match(
  npcHealing,
  /regain spent recoveries after a safe rest.*Adventuring companions have additional recoveries and can use the rally action/,
);
assert.match(
  byHref.get("/rules/combat#rules/npc-death").mechanics,
  /When an NPC drops to 0 hit points.*typically die.*finishing blow can instead choose to knock the foe unconscious.*GM can allow them to use a death action.*dramatic escape/s,
);
assert.match(
  byHref.get("/rules/combat#rules/recoveries").mechanics,
  /When you spend a recovery, you heal equal to your shaken value/,
);
assert.match(
  byHref.get("/rules/combat#dying").mechanics,
  /you risk dying and must make a death action/,
);
assert.match(
  byHref.get("/classes/ranger#details/beastheart/primal-beast").mechanics,
  /The primal beast heals equal to its shaken value when you heal by spending a recovery\./,
);
const companionRules = entries.filter((e) => e.href.startsWith("/companions#"));
assert.ok(companionRules.every((e) => e.category === "gmRule"));
assert.doesNotMatch(
  JSON.stringify(companionRules),
  /Suncrest|Leeka|Tomas|Groop|Umbral Dragon|in the pit|6\/10|4\/5/i,
);
const warden = "/classes/ranger#details/warden";
for (const href of [warden, warden + "/warden-training"]) {
  const option =
    "When choosing your starting equipment, you can choose heavy armor instead of light armor and a shield instead of one of your weapons.";
  assert.equal(byHref.get(href).mechanics.split(option).length, 2, href);
}
assert.ok(
  byHref
    .get("/rules/magic#rules/casting-spells-rules")
    .mechanics.includes(
      "Instead of moving your hands, you can instead wield an implement. Implements can be anything, such as a wand, staff, book, prayer beads, weapon, shield, or holy symbol. If you have an implement in one of your hands, you can cast spells as long as you can also speak. You can only use an implement if you have spent 10 minutes aligning your magical energy to it while holding the implement.",
    ),
);
for (const slug of [
  "arcanist",
  "bard",
  "cleric",
  "druid",
  "magesmith",
  "occultist",
  "summoner",
  "swordmage",
]) {
  const feature = entries.find(
    (e) =>
      e.href.startsWith("/classes/" + slug + "#details/") &&
      e.name.endsWith(" Magic") &&
      e.category === "classFeature",
  );
  assert.match(
    feature?.mechanics,
    /You also learn a tier 1 battle spell from (each of those traditions|that tradition)/,
    slug,
  );
  if (["arcanist", "cleric", "druid", "occultist"].includes(slug))
    assert.match(
      packages.find((e) => e.href.includes("/" + slug + "-dual-class-features"))
        .mechanics,
      /learn a tier 1 battle spell from that tradition/,
    );
}
const mythical = "/classes#rules/mythical-talents/mythical-";
assert.deepEqual(
  entries
    .filter((e) => e.href.startsWith(mythical))
    .map((e) => e.href.slice(mythical.length)),
  [
    "flight",
    "fortitude",
    "hero",
    "luck",
    "magic",
    "mana",
    "proficiency",
    "relic-user",
    "resistance",
    "sight",
    "speed",
  ],
);
assert.match(
  byHref.get(mythical + "mana").mechanics,
  /Requirement: Your maximum mana is 1 or higher\. Your mana increases/,
);
assert.match(
  byHref.get(mythical + "magic").mechanics,
  /Choose one of your known battle spells or learn a battle spell from any magic tradition/,
);
const eyeRay = byHref.get("/monsters#void-seer").mechanics;
assert.match(eyeRay, /1\. Control Ray \(Spirit\).*8\. Wither \(Spirit\)/s);
const touchHref = "/classes/paladin#talents/purifying-touch";
const touch = byHref.get(touchHref);
assert.equal(touch.name, "Cleansing Touch");
assert.equal(touch.id, "classTalent:" + touchHref);
assert.ok(!byHref.has("/classes/paladin#talents/cleansing-touch"));
const mech = "/classes/magesmith#details/magemech/";
assert.match(byHref.get(mech + "stalker-mode").mechanics, /hostile ability\.$/);
assert.match(byHref.get(mech + "mech-suit").mechanics, /Vanguard: This model/);
const gauntlets = "/relics#other-items/greater-gauntlets-of-giants-strength";
assert.equal(byHref.get(gauntlets).name, "Greater Gauntlets of Giant Strength");
assert.equal(
  byHref.get(gauntlets + "/giant-form").parent,
  byHref.get(gauntlets).name,
);
const weaponTypes = entries.filter((e) => e.classification === "Weapon Type");
assert.ok(weaponTypes.length);
for (const weapon of weaponTypes)
  assert.equal(
    weapon.mechanics.includes("All constructed weapons"),
    weapon.href !== "/weapons#item/natural-melee",
  );
for (const subclass of [
  "elementals",
  "angels",
  "constructs",
  "fiends",
  "shadows",
])
  assert.match(
    byHref.get("/classes/summoner#details/" + subclass).mechanics,
    /\. You gain the following features:/,
  );
const summoner = byHref.get("/heroic-archetypes#summoner-multiclass").mechanics;
assert.match(summoner, /You don't gain your subclass's theme/);
assert.match(summoner, /subclass's 3rd-level feature/);
assert.match(
  byHref.get("/heroic-archetypes#occultist-multiclass").mechanics,
  /weakening curse/,
);
const ancestryTraits = entries.filter((e) => e.category === "ancestryTrait");
for (const kind of ["Trait Choice", "Secondary Trait", "Primary Trait"])
  assert(
    ancestryTraits.some((e) => e.classification === kind),
    "Missing ancestry search classification " + kind,
  );
const themeTalents = entries.filter((e) => e.category === "themeTalent");
for (const theme of new Set(themeTalents.map((t) => t.theme)))
  for (const tier of [1, 2, 3])
    assert(
      themeTalents.some((t) => t.theme === theme && t.tier === tier),
      theme + " missing tier " + tier,
    );
const techniques = entries.filter((e) => e.category === "technique");
for (const style of entries.filter((e) => e.category === "style"))
  assert(
    techniques.some((t) => t.parent === style.name),
    style.href + " has no techniques",
  );
const basic = entries.filter(
  (e) =>
    e.category === "generalAction" && e.href.startsWith("/combat-abilities#"),
);
for (const type of ["Action", "Maneuver"])
  assert(
    basic.some((e) => e.actionType === type),
    type,
  );
assert(entries.some((e) => e.actionType === "Death Action"));
const bytes = Buffer.from(JSON.stringify(entries));
console.log(
  "Records",
  Object.fromEntries(
    Object.entries(Object.groupBy(entries, (x) => x.category)).map(
      ([key, rows]) => [key, rows.length],
    ),
  ),
);
console.log("JSON bytes", bytes.length, "gzip", gzipSync(bytes).length);
const start = performance.now();
const search = createSearch(entries);
const initialization = performance.now() - start;
const firstStart = performance.now();
const first = search("dazed");
const firstQuery = performance.now() - firstStart;
assert.equal(first[0].href, "/conditions#dazed");
console.log("Node in-memory index initialization ms", initialization);
console.log("First query ms (dazed)", firstQuery);
const library = entries.filter((e) => e.href.startsWith("/adventures"));
assert.equal(library.length, adventures.length + 1);
assert.equal(search("Adventures")[0].href, "/adventures");
for (const row of library) {
  assert.equal(row.category, "adventure");
  assert.ok(!row.mechanics && !row.href.includes("#"));
}
for (const adventure of adventures) {
  const href = "/adventures/" + adventure.id;
  const row = byHref.get(href);
  assert.equal(search(adventure.title)[0].href, href);
  assert.equal(row.name, adventure.title);
  assert.equal(row.description, adventure.description);
  assert.equal(row.level, adventure.level);
  assert.equal(row.kind, adventure.designation);
  assert.equal(row.reference, adventure.party + " · " + adventure.duration);
}
assert.doesNotMatch(
  JSON.stringify(library),
  /Leeka|Tomas|Groop|Deara|Umbral Dragon/i,
);
for (const { name, id, build } of pregeneratedHeroes) {
  const href = "/pregenerated-heroes#" + id;
  assert.equal(search(name)[0].href, href);
  assert.equal(
    search(displayName(build.classId), "pregeneratedHero")[0].href,
    href,
  );
}
for (const [name, label] of [
  ["Constant Helper", "Prerequisite: Quick Aid"],
  ["Divine Fury", "Prerequisite: Fury · Requirement: divine subclass"],
  ["Diverse Pathfinder", "Favored Environment or Monster Bestiary"],
  ["Origin Theme", "a Furyspawn origin"],
]) {
  const hit = search(name, "classTalent").find((e) => e.name === name);
  assert((hit?.excerpt || hit?.description)?.includes(label), name);
}
assert.match(
  entries.find((e) => e.name === "Elemental Link").mechanics,
  /Air:.*Earth:.*Fire:.*Ice:.*Water:/s,
);
assert.match(
  entries.find((e) => e.name === "Arcane Upgrades").mechanics,
  /knowing 4 upgrades/,
);
for (const entry of entries) {
  assert.equal(search(entry.name)[0].normalizedName, entry.normalizedName);
}
const byCategory = Object.groupBy(entries, (entry) => entry.category);
assert.equal(new Set(entries.map((e) => e.href)).size, entries.length);
assert.equal(new Set(entries.map((e) => e.id)).size, entries.length);
assert.equal(
  byCategory.classFeature.filter((e) => e.reference === "Bardic Performances")
    .length,
  6,
);
assert.equal(
  byCategory.classFeature.filter(
    (e) => e.reference === "Magesmith Upgrades" && !e.parent,
  ).length,
  17,
);
assert.equal(
  byCategory.classFeature.filter(
    (e) => e.reference === "Magesmith Upgrades" && e.parent,
  ).length,
  2,
);
for (const hero of byCategory.class) {
  assert.equal(search(hero.name)[0].href, hero.href);
  const options = entries.filter((e) => e.className === hero.name);
  assert.ok(options.some((e) => e.category === "subclass"));
  assert.ok(options.some((e) => e.category === "classFeature" && e.subclass));
  for (const tier of [1, 2, 3])
    assert.ok(
      options.some((e) => e.category === "classTalent" && e.tier === tier),
    );
}
const training = search("expanded training", "classTalent").filter(
  (e) => e.name === "Expanded Training",
);
assert.ok(training.length > 1);
assert.equal(new Set(training.map((e) => e.className)).size, training.length);
assert.equal(search("smite", "classFeature")[0].name, "Divine Smite");
assert.equal(search("avenger", "subclass")[0].className, "Paladin");
assert.equal(search("magesmith", "class")[0].theme, "Arcane");
assert.ok(search("dazed", "classTalent").length);
assert.deepEqual(search("spellstrike"), []);
assert.match(search("commanding presence")[0].mechanics, /3 fortune/);
assert.equal(search("primal connection", "ancestry")[0].name, "Beastkin");
assert.equal(search("time", "spell")[0].name, "Time Stop");
assert.equal(
  search("rapid downtime", "themeTalent").filter(
    (e) => e.name === "Rapid Downtime",
  ).length,
  5,
);
assert.equal(
  search("assassinate").filter((e) => e.name === "Assassinate").length,
  1,
);
assert.ok(
  search("archery")
    .slice(1, 6)
    .every((e) => e.category === "technique" && e.parent === "Archery"),
);
assert.ok(
  byCategory.ritual.every((e) => e.cast && e.tier === 3 && !e.tradition),
);
assert.deepEqual(
  search("greatsword").map((e) => e.name),
  ["Blades", "Heavy Melee"],
);
assert.equal(search("longsword", "equipment")[0].name, "Standard Melee");
assert.equal(
  search("staff", "property").filter((e) => e.aliases.includes("Staff")).length,
  2,
);
assert.ok(
  search("weapon type", "equipment").some((e) => e.name === "Thrown Ranged"),
);
assert.ok(
  search("4 physical damage", "equipment").some(
    (e) => e.name === "Heavy Melee",
  ),
);
assert.deepEqual(
  search("major hazard", "hazard")
    .map((entry) => entry.href)
    .sort(),
  byCategory.hazard
    .filter((entry) => entry.threat === "Major")
    .map((entry) => entry.href)
    .sort(),
);
assert.equal(search("poison", "hazard")[0].name, "Sporespawn Fungus");
assert.ok(
  search("dazed", "hazard").some(
    (e) => e.name === "Temporal Flux" && e.excerpt?.includes("dazed"),
  ),
);
assert.ok(
  search("fire damage", "hazard").some((e) => e.name === "Raging Fire"),
);
assert.equal(
  search("tier 2 relic shield", "magicItem")[0].name,
  "Animate Shield",
);
assert.equal(
  search("revealing dust").filter((e) => e.name === "Revealing Dust").length,
  1,
);
assert.deepEqual(
  search("animated weapon")
    .filter((e) => e.name === "Animated Weapon")
    .map((e) => e.category),
  ["magicItem", "monster"],
);
assert.equal(
  search("dimensional jaunt", "magicItem")[0].parent,
  "Dimensional Armor",
);
for (const category of ["condition", "keyword", "generalAction"]) {
  for (const entry of byCategory[category])
    assert.equal(search(entry.name)[0].href, entry.href);
}
assert.equal(search("dazed")[0].category, "condition");
assert.ok(search("dazed").some((e) => e.category === "hazard"));
assert.equal(search("fire", "rule")[0].name, "Fire Damage");
assert.equal(search("death", "tradition")[0].name, "Death");
assert.equal(
  search("leveling up", "rule")[0].href,
  "/classes#rules/leveling-up",
);
assert.equal(
  search("artillery", "gmRule").filter((e) => e.name === "Artillery").length,
  2,
);
assert.equal(
  search("mystical archetypes")[0].href,
  "/heroic-archetypes#rules/mystical",
);
assert.ok(
  !search("prepare", "generalAction").some((e) => e.name === "Prepare"),
);
assert.ok(
  !search("momentum die", "rule").some((e) => e.name === "Momentum Die"),
);
assert.ok(!byCategory.rule.some((e) => e.name === "Table of Contents"));
assert.equal(search("upgrading relics")[0].parent, "Skill Rules");
assert.ok(!search("craft", "rule")[0].mechanics.includes("Upgrading Relics"));
assert.ok(!search("combat rules", "rule")[0].mechanics?.includes("Drowning"));
const cases = {
  "adventuring companions": "/companions#rules",
  "companion stat generator": "/companions#companion-stat-generator",
  deara: "/companions#deara",
  "healing npcs": "/rules/combat#rules/healing-npcs",
  "npc death": "/rules/combat#rules/npc-death",
  dazed: "/conditions#dazed",
  dazedd: "/conditions#dazed",
  rechrge: "/abilities-and-keywords#rules/keywords/recharge",
  charge: "/combat-abilities#charge",
  "fortunes and misfortunes": "/rules/rolling#rules/fortunes-and-misfortunes",
  "critical success": "/rules/combat#rules/critical-success",
  "combat turns": "/rules/combat#rules/turns",
  "zones and movement": "/rules/combat#zones",
  "safe rest": "/rules/adventuring#resting",
  "character advancement": "/classes#rules/leveling-up",
  guard: "/hero-creation-steps#rules/guard",
  downtime: "/rules/skills#downtime-activities",
  "upgrading relics": "/rules/skills#rules/craft/upgrading-relics",
  "encounter difficulty": "/encounters#encounter-points",
  "monster tiers": "/building-threats#rules/monster-tiers",
  "building hazards": "/building-threats#hazards",
  "paladin dual class":
    "/optional-rules#dual-class/paladin-dual-class-features",
  "gm principles": "/gm-advice#rules/gm-principles",
  "heavy melee": "/weapons#item/heavy-melee",
  blades: "/weapons#item/blades",
  shield: "/armor#item/shield",
  "hevy armor": "/armor#item/heavy-armor",
  warhrse: "/mounts#mount/warhorse-tier-1-mount",
  "fancy lodgings": "/other-goods#item/fancy-lodgings",
  "potion of healing": "/consumables#tier-1/potion-of-healing",
  "animated shield": "/relics#armor/animated-shield",
  "animate shield": "/relics#armor/animated-shield/animate-shield",
  "raging fire": "/hazards#raging-fire",
  "necro slime": "/monsters#necro-ooze",
  "ghostly warrior": "/hazards#restless-tomb",
  "detached limb": "/monsters#flesh-golem",
  "rot spawn minion": "/monsters#rot-woodlord",
  "animated statue": "/monsters#medusa",
  "lesser werewolf": "/monsters#alpha-werewolf",
  "ancient storm dragon": "/monsters#ancient-storm-dragon",
  "adult storm dragon": "/monsters#adult-storm-dragon",
  "psychic death throes": "/monsters#void-herald",
  "eye ray": "/monsters#void-seer",
  "pixie dust": "/monsters#pixie",
  "bear charge": "/monsters#giant-bear",
  "giant wolf": "/monsters#giant-wolf",
  paladin: "/classes/paladin#details",
  warrior: "/classes/warrior#details",
  swordmage: "/classes/swordmage#details",
  magesmith: "/classes/magesmith#details",
  avenger: "/classes/paladin#details/avenger",
  "zealous hunter": "/classes/paladin#details/avenger",
  "oath of vengeance": "/classes/paladin#details/avenger/oath-of-vengeance",
  "student of lore": "/classes/bard#details/muse-of-lore/lore-drop",
  "paladin expanded training": "/classes/paladin#talents/expanded-training",
  "warrior expanded training": "/classes/warrior#talents/expanded-training",
  "gravity field": "/classes/magesmith#reference/gravity-upgrade/gravity-field",
  "performance of dread": "/classes/bard#reference/performance-of-dread",
  "enspell weapon": "/classes/swordmage#details/enspell-weapon",
  gust: "/battle-spells#air-gust",
  time: "/battle-spells#time",
  fire: "/battle-spells#fire",
  "fire tradition": "/battle-spells#fire",
  archery: "/fighting-styles#archery",
  "assisting shot": "/fighting-styles#archery/assisting-shot",
  drakkin: "/ancestries#drakkin",
  "drakkin breath weapon": "/ancestries#drakkin/drakkin-breath-weapon",
  "draconic resistance": "/ancestries#drakkin/draconic-resistance",
  "draconic heritage": "/ancestries#drakkin/draconic-heritage",
  ambusher: "/heroic-archetypes#ambusher",
  assassinate: "/heroic-archetypes#ambusher/assassinate-5th-level-feature",
  "legendary hero": "/legendary-archetypes#legendary-hero",
  "magic hero": "/legendary-archetypes#legendary-hero/magic-hero",
  "nature rapid downtime": "/theme-talents#nature/rapid-downtime",
  wish: "/rules/magic#ritual-wish",
  "divine smite": "/classes/paladin#details/divine-smite",
  "time stop": "/battle-spells#time-time-stop",
  firebal: "/battle-spells#fire-fireball",
  firebll: "/battle-spells#fire-fireball",
  beastkin: "/ancestries#beastkin",
  "primal connection": "/ancestries#beastkin/primal-connection",
  "Gust (Action)": "/battle-spells#air-gust",
  "air gust": "/battle-spells#air-gust",
  BEASTKN: "/ancestries#beastkin",
  "air-elemental": "/monsters#air-elemental",
  "elemental sprte": "/monsters#elemental-sprite",
  "sprite elemental": "/monsters#elemental-sprite",
  "fire ball": "/battle-spells#fire-fireball",
};
for (const [query, href] of Object.entries(cases)) {
  const hits = search(query);
  console.log(
    query,
    hits.slice(0, 3).map((x) => x.name),
  );
  assert.equal(hits[0]?.href, href);
}
assert.deepEqual(search("..."), []);
assert.deepEqual(search("zzqxyz"), []);
assert.deepEqual(search("stunned"), []);
assert.ok(
  search("dazed", "spell").some(
    (e) => e.name === "Slow" && e.excerpt?.includes("dazed"),
  ),
);
assert.deepEqual(
  search("gust").map((e) => e.name),
  ["Gust", "Adult Storm Dragon", "Ancient Storm Dragon"],
);
assert.deepEqual(
  search("gust", "monster").map((e) => e.excerpt),
  ["Wing Gust", "Wing Gust"],
);
assert.deepEqual(search("gust", "ancestry"), []);
for (const [term, tradition] of [
  ["time", "Time Tradition"],
  ["fire", "Fire Tradition"],
]) {
  const ranked = search(term);
  const names = entries.filter((e) => e.normalizedName.includes(term));
  const related = entries.filter(
    (e) => e.tradition === tradition && !names.includes(e),
  );
  assert.ok(
    ranked.slice(0, names.length).every((e) => e.normalizedName.includes(term)),
  );
  assert.deepEqual(
    ranked
      .slice(names.length, names.length + related.length)
      .map((e) => e.id)
      .sort(),
    related.map((e) => e.id).sort(),
  );
}
const dragons = search("dragon", "monster").map((e) => e.name);
assert.ok(
  dragons.indexOf("Flame Drake") > dragons.indexOf("Adult Storm Dragon"),
);
assert.ok(dragons.indexOf("Flame Drake") < dragons.indexOf("Chimera"));
assert.equal(search("dragon", "spell")[0].name, "Dragon Transformation");
assert.ok(search("magical range", "spell").some((x) => x.name === "Gust"));

for (const name of [
  "Death",
  "Teleportation",
  "Darkness",
  "Regeneration",
  "Leveling Up",
  "Artillery",
]) {
  const pair = search(name).slice(0, 2);
  assert.deepEqual(
    pair.map((entry) => entry.name),
    [name, name],
  );
  assert.notEqual(pair[0].href, pair[1].href);
  assert.notEqual(pair[0].parent, pair[1].parent);
}

const gust = search("gust")[0];
const excerptSearch = createSearch([
  {
    ...gust,
    description: "",
    mechanics:
      "Spend a recovery.\nYou may move first. You gain fortune on this roll.\nYou can spend a recovery to heal.",
  },
]);
assert.equal(
  excerptSearch("fortune")[0].excerpt,
  "You gain fortune on this roll.",
);
assert.equal(
  excerptSearch("recovery to heal")[0].excerpt,
  "You can spend a recovery to heal.",
);
const duplicate = { ...gust, id: "other", href: "/other#gust" };
const alias = {
  ...gust,
  id: "alias",
  name: "Gusto",
  normalizedName: "gusto",
  aliases: ["Gust"],
};
assert.deepEqual(createSearch([alias, duplicate, gust])("gust"), [
  duplicate,
  gust,
  alias,
]);

// A metadata hit must beat an alias, a description, a rule and a fuzzy name.
const fixtures = [
  { name: "Context", tradition: "Embers" },
  { name: "Alias", aliases: ["Embers"] },
  { name: "Keyword", keywords: ["Embers"] },
  { name: "Description", description: "Embers" },
  { name: "Rule", mechanics: "Embers" },
  { name: "Emberz" },
].map((row) => ({
  ...gust,
  aliases: [],
  ...row,
  normalizedName: row.name.toLowerCase(),
}));
assert.deepEqual(
  createSearch(fixtures)("embers").map((e) => e.name),
  fixtures.map((e) => e.name),
);

const times = [];
for (let i = 0; i < 50; i++)
  for (const query of Object.keys(cases)) {
    const t = performance.now();
    search(query);
    times.push(performance.now() - t);
  }
times.sort((a, b) => a - b);
console.log(
  "Warm query ms median / p95 (" + times.length + " calls)",
  (times[times.length / 2 - 1] + times[times.length / 2]) / 2,
  times[Math.ceil(times.length * 0.95) - 1],
);
// These probes reach files parsed by the reader. Direct imports such as
// dualPackages need a fresh module graph after editing an isolated copy.
function probeIndex(replacements, include = () => true) {
  const matched = new Set();
  try {
    return generateIndex((path) => {
      let text = readFileSync(path, "utf8");
      if (include(path))
        for (const [from, to] of replacements) {
          if (from instanceof RegExp ? !from.test(text) : !text.includes(from))
            continue;
          matched.add(from);
          text = text.replace(from, to);
        }
      return text;
    });
  } finally {
    for (const [from] of replacements)
      assert(
        matched.has(from),
        "Search fixture no longer matches. Check the owner and update the probe selector for " +
          from,
      );
  }
}
function change(from, to) {
  return probeIndex([[from, to]]);
}
const helper = "/classes/commander#talents/constant-helper";
assert.match(
  change('name: "Quick Aid"', 'name: "Timely Aid"').find(
    (e) => e.href === helper,
  ).description,
  /^Prerequisite: Timely Aid/,
);
assert.throws(
  () =>
    change(
      'requiresFeature: "class.commander.quick-aid"',
      'requiresFeature: "class.commander.missing"',
    ),
  /unknown class feature prerequisite/,
);
assert.throws(
  () =>
    change(
      'id: "archetype.ambusher.assassinate"',
      'id: "archetype.archer.assassinate"',
    ),
  /invalid or duplicate archetype feature ID/,
);
assert.throws(
  () =>
    change(
      'id: "archetype.ambusher.assassinate"',
      'id: "archetype.ambusher.dread-lurker"',
    ),
  /invalid or duplicate archetype feature ID/,
);
assert.throws(
  () => change('anchor: "cambion"', 'anchor: "beastkin"'),
  /duplicate ID/,
);
assert.throws(
  () => change('name: "Beastkin"', "name: dynamicName"),
  /expected static string/,
);
assert.throws(
  () => change('path="/ancestries"', 'path="/missing"'),
  /invalid destination/,
);
assert.throws(
  () => change('anchor: "beastkin"', 'anchor: "missing#fragment"'),
  /invalid destination/,
);

assert.throws(
  () => change('name: "Assisting Shot"', 'name: "Hail of Arrows"'),
  /duplicate ID/,
);
assert.throws(
  () => change('name: "Arcane Improviser"', "name: dynamicName"),
  /expected static string/,
);

assert.throws(
  () => change('name: "Heavy Melee"', 'name: "Standard Melee"'),
  /duplicate ID/,
);
assert.throws(
  () => change('name: "Storm Altar"', "name: dynamicName"),
  /expected static string/,
);

assert.throws(
  () => change('id="rules/keywords/aura"', 'id="rules/keywords/recharge"'),
  /duplicate ID/,
);
assert.throws(
  () => change('id="rules/keywords/aura"', ""),
  /missing definition id/,
);

for (const tradition of byCategory.tradition) {
  const spells = byCategory.spell.filter(
    (e) => e.tradition === tradition.fullName,
  );
  assert.ok(spells.length, tradition.name);
  for (const spell of spells) {
    assert.ok(spell.href.startsWith(tradition.href + "-"), spell.href);
    assert.equal(spell.id, "spell:" + spell.href.split("#")[1]);
  }
}

// Shared Air definitions supply mechanics without changing public identities.
const revised = change(
  /(id: "spell\.air\.gust",(?:(?!\bid:)[\s\S])*?damage:\s*)"[^"]*"/,
  '$1"pilotmarker"',
);
assert.match(
  revised.find((e) => e.id === "spell:air-gust").mechanics,
  /pilotmarker/,
);
assert.equal(
  change('name: "Gust",', 'name: "Renamed Gust",').find(
    (e) => e.name === "Renamed Gust",
  ).href,
  "/battle-spells#air-gust",
);
assert.throws(
  () => change('id: "spell.air.zap"', 'id: "spell.air.gust"'),
  /duplicate official spell ID/,
);

// Shared traditions must retain links' visible text, outcomes and summons.
const water = entries.filter((e) => e.tradition === "Water Tradition");
const waterSpell = (slug) => water.find((e) => e.id === "spell:water-" + slug);
assert.equal(waterSpell("caught-in-the-current").actionType, "Reaction");
assert.match(waterSpell("caught-in-the-current").mechanics, /move or teleport/);
assert.match(
  waterSpell("watery-cage").mechanics,
  /ongoing physical damage.*\n.*seized.*\n.*drowning while seized/,
);
assert.match(
  waterSpell("summon-water-elemental").mechanics,
  /Aquatic\nelemental can breathe underwater\nSlam/,
);
assert.throws(
  () => change("spellTiers(waterSpells)", "spellTiers(airSpells)"),
  /expected spellTiers/,
);
assert.throws(
  () => change("spell.water.splash", "spell.air.splash"),
  /invalid or duplicate official spell ID/,
);
assert.throws(
  () => change("Spell 2 (Water)", "Spell 2 (Air)"),
  /frequency must match/,
);

// Follow shared cards, passive text and the usable part of a larger feature
// through the existing hierarchy, including the combined ancestry record.
const features = probeIndex(
  [
    ['name: "Cleansing Touch"', 'name: "Renamed Touch"'],
    ["You can breathe underwater and gain a swim speed of 1.", "choiceprobe"],
    ["Your surprise attack leaves", "ambushprobe"],
    ["You gain the arcanist’s countermagic", "multiclassprobe"],
    ["You have saved the land", "legendprobe"],
    ["Your hit points increase by +10. You learn", "championprobe"],
    ["and you immediately learn", "sharedmagicprobe"],
    ["but you can't spend gold", "downtimeprobe"],
    ["you can learn a", "learnerprobe"],
    ["You are an expert in navigating", "natureprobe"],
    ["You see challenges as puzzles", "arcaneprobe"],
    ["damagePerTier: 1,", "damagePerTier: 72,"],
    ["mundaneGold = 1;", "mundaneGold = 47;"],
    ["1: 5, 2: 15", "1: 83, 2: 15"],
    ["shield shatters to pieces", "shieldprobe"],
    ["warm red liquid", "potionprobe"],
    ["damage equal to your tier. On a critically successful", "energyprobe"],
    ["weapon damage per your tier", "strikemarker"],
    ["You reposition yourself", "movemarker"],
    ["You sacrifice your life", "deathmarker"],
    [
      /(id: "technique\.skirmish\.double-charge",(?:(?!\bid:)[\s\S])*?effect:\s*\(\s*<span>)/,
      "$1techniquemarker ",
    ],
    ["to unholy damage", "passivemarker"],
    ["equal to your proficiency bonus", "encountermarker"],
    ["anywhere at tier 3", "grantmarker"],
    ["You cast a battle spell", "maneuvermarker"],
    ["You learn a technique or", "trainingprobe"],
    ["The primal beast can breathe only underwater", "primalprobe"],
    ["Hex Challenger", "familiarprobe"],
    ["With an intimidating performance", "performprobe"],
    ["Greater Fury (4 fury points)", "furyprobe"],
    ["Minions follow different rules", "minionprobe"],
    ["Your elemental summons unleashes", "elementalprobe"],
    ["You attack with unerring accuracy", "precisionprobe"],
    ["You gain a second reaction that", "swiftprobe"],
    ["You unleash the power of your upgrade to dampen", "gravityprobe"],
    ["You trace the outline of a rune", "runeprobe"],
    ["Target takes arcane damage", "reactionmarker"],
  ],
  (path) => path.startsWith("src/content/"),
);
const renamedTouch = features.find((e) => e.id === touch.id);
assert.equal(renamedTouch.href, touchHref);
assert.equal(renamedTouch.name, "Renamed Touch");
for (const [href, marker] of [
  ["/heroic-archetypes#ambusher/assassinate-5th-level-feature", "ambushprobe"],
  ["/heroic-archetypes#arcanist-multiclass", "multiclassprobe"],
  ["/legendary-archetypes#legendary-hero", "legendprobe"],
  ["/legendary-archetypes#legendary-hero/magic-hero", "championprobe"],
  [
    "/heroic-archetypes#chronomancer/time-magic-5th-level-feature",
    "sharedmagicprobe",
  ],
  ["/heroic-archetypes#bard-multiclass", "sharedmagicprobe"],
]) {
  const entry = features.find((e) => e.href === href);
  assert.ok(
    entry?.description.includes(marker) || entry?.mechanics.includes(marker),
    href,
  );
}
for (const [href, marker] of [
  ["bard#reference/performance-of-dread", "performprobe"],
  ["summoner#details/elementals/elemental-burst", "elementalprobe"],
  ["warrior#details/precision-attack", "precisionprobe"],
  ["magesmith#reference/gravity-upgrade/gravity-field", "gravityprobe"],
  ["magesmith#details/runesmith/etch-rune", "runeprobe"],
])
  assert.ok(
    features
      .find((e) => e.href === "/classes/" + href)
      ?.description.includes(marker),
    href,
  );
assert.ok(
  features
    .find((e) => e.href === "/combat-abilities#move")
    ?.description.includes("movemarker"),
);
assert.throws(
  () =>
    change(
      "technique.archery.assisting-shot",
      "technique.archery.hail-of-arrows",
    ),
  /invalid or duplicate technique ID/,
);
assert.throws(
  () =>
    change(
      "technique.archery.assisting-shot",
      "technique.medic.assisting-shot",
    ),
  /invalid or duplicate technique ID/,
);
for (const [href, marker] of [
  ["/theme-talents#overview/rules", "natureprobe"],
  ["/theme-talents#arcane/overview", "arcaneprobe"],
  ["/ancestries#beastkin", "choiceprobe"],
  ["/ancestries#beastkin/animal-characteristics", "choiceprobe"],
  ["/ancestries#beastkin/aquatic", "choiceprobe"],
  ["/weapons#item/blades", "+72 damage per your tier"],
  ["/weapons#item/standard-melee", "47 gold"],
  ["/armor#item/shield", "47 gold"],
  ["/relics#rules/buying-and-selling-relics", "83 gold"],
  ["/relics#armor/sacrificial-shield", "83 gold"],
  ["/relics#armor/sacrificial-shield", "shieldprobe"],
  ["/relics#armor/sacrificial-shield/sacrifice-shield", "shieldprobe"],
  ["/relics#weapons/greater-energy-weapon", "energyprobe"],
  ["/relics#weapons/superior-energy-weapon", "energyprobe"],
  ["/consumables#tier-1/potion-of-healing", "potionprobe"],
  ["/combat-abilities#strike", "strikemarker"],
  ["/rules/combat#rules/death/sacrifice", "deathmarker"],
  ["/fighting-styles#skirmish/double-charge", "techniquemarker"],
  ["/ancestries#cambion/infernal-heart", "passivemarker"],
  ["/ancestries#cambion/fiend-form", "encountermarker"],
  ["/ancestries#cambion", "passivemarker"],
  ["/ancestries#cambion", "encountermarker"],
  ["/classes/ranger#details/beastheart/primal-beast", "primalprobe"],
  ["/classes/occultist#details/binder/empower-familiar", "familiarprobe"],
  ["/classes/occultist#details/binder", "familiarprobe"],
  ["/classes/furyspawn#details/fury", "furyprobe"],
  ["/classes/summoner#details/minion-rules", "minionprobe"],
  ...training.map((e) => [e.href, "trainingprobe"]),
  ["/classes/warrior#talents/swift-interrupt", "swiftprobe"],
  ["/classes/swordmage#details/arcane-weapon", "grantmarker"],
  ["/classes/swordmage#details/enspell-weapon", "maneuvermarker"],
  [
    "/classes/swordmage#details/chaos-knight/destructive-enspell",
    "reactionmarker",
  ],
])
  assert.ok(
    features.find((e) => e.href === href)?.mechanics.includes(marker),
    href,
  );
assert.throws(
  () =>
    change("ancestry.cambion.fiend-form", "ancestry.cambion.infernal-heart"),
  /duplicate feature ID/,
);

for (const e of features.filter((e) => e.category === "themeTalent")) {
  if (e.name === "Rapid Downtime") assert.match(e.mechanics, /downtimeprobe/);
  if (e.name === "Spell Learner") assert.match(e.mechanics, /learnerprobe/);
}
assert.throws(
  () => change("theme.arcane.arcane-message", "theme.arcane.arcane-improviser"),
  /duplicate theme talent ID/,
);
assert.throws(
  () => change("theme.arcane.arcane-message", "theme.nature.arcane-message"),
  /invalid or duplicate theme talent ID/,
);

// Rituals retain the Magic Rules learning text and separate casting metadata.
assert.ok(byCategory.ritual.length);
for (const ritual of byCategory.ritual) {
  assert.equal(ritual.actionType, "Ritual");
  assert.match(ritual.mechanics, /can learn a ritual/);
  assert.ok(ritual.href.startsWith("/rules/magic#ritual-"));
}
const revisedRituals = probeIndex(
  [
    ['name: "Create Sanctuary"', 'name: "Renamed Sanctuary"'],
    ['cast: "1 day"', 'cast: "2 days", requirement: "materialmarker"'],
    ["Structure can be as large as a tower", "outcomemarker"],
  ],
  (path) => path.endsWith("/spells/rituals.tsx"),
);
const sanctuary = revisedRituals.find(
  (e) => e.id === "ritual:ritual-create-sanctuary",
);
assert.equal(sanctuary.name, "Renamed Sanctuary");
assert.equal(sanctuary.href, "/rules/magic#ritual-create-sanctuary");
assert.equal(sanctuary.cast, "2 days");
assert.match(sanctuary.mechanics, /materialmarker/);
assert.match(sanctuary.mechanics, /outcomemarker/);
assert.throws(
  () => change('id: "ritual.wish"', 'id: "ritual.resurrect"'),
  /duplicate ritual ID/,
);
