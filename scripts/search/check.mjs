// Run with node --experimental-strip-types scripts/search/check.mjs (Node 22.6+).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { generateIndex } from "./extract.ts";
import { createSearch } from "../../src/search/engine.ts";

const entries = generateIndex();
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
console.log("Initialization ms", performance.now() - start);
for (const entry of entries) {
  assert.equal(search(entry.name)[0].normalizedName, entry.normalizedName);
}
const byCategory = Object.groupBy(entries, (entry) => entry.category);
assert.deepEqual(
  [
    byCategory.ancestry.length,
    byCategory.spell.length,
    byCategory.monster.length,
  ],
  [20, 198, 240],
);
assert.equal(new Set(entries.map((e) => e.href)).size, entries.length);
assert.equal(new Set(entries.map((e) => e.id)).size, entries.length);
assert.equal(byCategory.class.length, 15);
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
assert.equal(training.length, 8);
assert.equal(new Set(training.map((e) => e.className)).size, 8);
assert.equal(search("smite", "classFeature")[0].name, "Divine Smite");
assert.equal(search("avenger", "subclass")[0].className, "Paladin");
assert.equal(search("magesmith", "class")[0].theme, "Arcane");
assert.ok(search("dazed", "classTalent").length);
assert.deepEqual(search("spellstrike"), []);
assert.match(search("commanding presence")[0].mechanics, /3 fortune/);
const cases = {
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
  time: "/battle-spells#time-time-stop",
  "time stop": "/battle-spells#time-time-stop",
  firebal: "/battle-spells#fire-fireball",
  firebll: "/battle-spells#fire-fireball",
  beastkin: "/ancestries#beastkin",
  "primal connection": "/ancestries#beastkin",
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

const gust = search("gust")[0];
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
  "Query ms median / p95",
  times[times.length / 2],
  times[Math.floor(times.length * 0.95)],
);
function change(from, to) {
  return generateIndex((path) => readFileSync(path, "utf8").replace(from, to));
}
assert.throws(
  () => change('name: "Cambion"', 'name: "Beastkin"'),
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
  () => change('name: "Beastkin"', 'name: "missing#fragment"'),
  /invalid destination/,
);
