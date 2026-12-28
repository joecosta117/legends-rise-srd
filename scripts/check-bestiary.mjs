import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";

const groups = [
  "traits",
  "actions",
  "maneuvers",
  "freeActions",
  "reactions",
  "bossActions",
];

function checkMembers(block, record) {
  const members = [
    block.melee,
    block.ranged,
    ...groups.flatMap((g) => block[g] ?? []),
  ].filter(Boolean);
  const ids = new Set();
  for (const item of members) {
    assert.match(item.id, /^[a-z0-9-]+\.[a-z0-9-]+$/);
    assert(!ids.has(item.id), block.id + " repeated " + item.id);
    ids.add(item.id);
  }
  for (const item of members) {
    if (item.name)
      assert(
        record.mechanics
          .replaceAll("’", "'")
          .includes(item.name.replaceAll("’", "'")),
        block.id + " missing " + item.id + " in search mechanics",
      );
  }
}

export async function checkBestiary(server) {
  const load = (path) => server.ssrLoadModule(path);
  const { monsters } = await load("/src/content/bestiary/monsters/index.ts");
  const { majorMonster, bossMonster, majorHazard } = await load(
    "/src/content/bestiary/traits.tsx",
  );
  const { findDefinition } = await load("/src/content/bestiary/lookup.ts");
  const { monsterEntry } = await load(
    "/src/components/Bestiary/monsterEntry.tsx",
  );
  const { statblockClipboard } = await load(
    "/src/components/Bestiary/statblockClipboard.tsx",
  );
  const { clipboardContent } = await load("/src/utils/clipboardContent.ts");
  const origin = "https://example.org";
  for (const trait of [majorMonster, bossMonster]) {
    const { text } = clipboardContent(trait.description, origin);
    assert.match(text, /\b(?:two|2) non-?consecutive turns\b/i, trait.id);
    assert.match(
      text,
      /\b(?:one|1) reaction (?:per|each|a) round\b/i,
      trait.id,
    );
  }
  const { default: hazards } = await load("/src/content/bestiary/hazards.tsx");
  const { hazardEntry } = await load(
    "/src/components/Bestiary/hazardEntry.tsx",
  );
  const { default: monsterSearch } = await load("virtual:search-index");
  const { default: hazardSearch } = await load("virtual:search-options");
  // A whole omitted family disappears from both publication and search.
  const dir = "src/content/bestiary/monsters";
  for (const file of (await readdir(dir)).filter((f) => f.endsWith(".tsx"))) {
    const family = (await load("/" + dir + "/" + file)).default;
    assert(family.length, file + " has no monsters");
    for (const entry of family)
      assert(
        monsters.includes(entry),
        entry.primary.id +
          " in " +
          file +
          " must be registered in " +
          dir +
          "/index.ts",
      );
  }
  const { strikeText } = await load("/src/content/bestiary/strike.ts");
  const definitions = [...monsters, ...hazards];
  const ids = new Set();
  for (const [route, entries, project, search] of [
    ["monsters", monsters, monsterEntry, monsterSearch],
    ["hazards", hazards, hazardEntry, hazardSearch],
  ]) {
    const category = route.slice(0, -1);
    const rows = search.filter((item) => item.category === category);
    assert.deepEqual(
      rows.map((r) => r.href),
      entries.map((e) => "/" + route + "#" + e.anchor),
      route + " publication and search destinations differ",
    );
    const anchors = new Set();
    for (const [index, entry] of entries.entries()) {
      const { primary, additional = [], anchor } = entry;
      assert.match(anchor, /^[a-z0-9-]+$/);
      assert(!anchors.has(anchor), route + " duplicate anchor " + anchor);
      anchors.add(anchor);
      const record = rows[index];
      for (const key of ["name", "tier", "threat"])
        assert.equal(record[key], primary[key], primary.id + " search " + key);
      assert.equal(primary.kind + "s", route);

      for (const block of [primary, ...additional]) {
        assert(!ids.has(block.id), "Duplicate bestiary ID " + block.id);
        ids.add(block.id);
        for (const field of ["evn", "res", "mgt", "tn"])
          assert(!Object.hasOwn(block, field), block.id + " obsolete " + field);
        if (block === primary)
          assert.match(
            block.id,
            new RegExp("^" + primary.kind + "[.][a-z0-9-]+$"),
          );
        else {
          assert.equal(block.kind, "monster");
          assert(block.id.startsWith(primary.id + "."));
          assert.match(block.id.slice(primary.id.length + 1), /^[a-z0-9-]+$/);
        }
        const found = findDefinition(definitions, block.id);
        assert.equal(found.entry, entry, block.id);
        assert.equal(found.definition, block, block.id);
        assert([1, 2, 3].includes(block.tier));
        checkMembers(block, record);
        if (block.threat === "Major" || block.threat === "Boss") {
          const expected =
            block.kind === "hazard"
              ? majorHazard
              : block.threat === "Boss"
                ? bossMonster
                : majorMonster;
          assert(
            block.traits?.includes(expected),
            block.id + " missing shared trait",
          );
          if (block.kind === "monster") {
            const trait = clipboardContent(expected.description, origin);
            assert(record.mechanics.includes(trait.text), block.id);
            const copy = statblockClipboard(block, origin);
            for (const format of ["text", "html"])
              assert.equal(
                copy[format].split(trait[format]).length - 1,
                1,
                block.id + " shared trait in " + format,
              );
          }
        }
        if (block.kind === "hazard") {
          assert.equal(block.countdown, block.threat === "Major" ? "d8" : "d4");
          assert.equal(block.actions.length, 1);
          assert.equal("role" in block, false);
          assert(block.consequence);
          continue;
        }
        assert.equal(block.threat === "Minion", !block.role);
        for (const key of ["hp", "guard", "spirit", "tier", "pb"])
          assert(Number.isInteger(block[key]), block.id + " " + key);
        if (block.threat === "Boss")
          assert.deepEqual(
            block.bossActions.map((a) => a.round),
            ["1", "3", "5"],
          );
        else assert.equal(block.bossActions, undefined);
      }
      const published = project(entry);
      assert.equal(published.statBlock.props.tools.props.block, primary);
      assert.deepEqual(
        published.statBlock.props.tools.props.additional ?? [],
        additional,
      );
      for (const [i, child] of additional.entries()) {
        const tools = published.secondaryMonster[i].props.tools;
        assert.equal(tools.props.block, child);
        assert.equal(tools.props.additional, undefined);
      }
      // Compare the rendered component inputs and copy owner with the live definition.
      for (const [i, block] of [primary, ...additional].entries()) {
        const props = (
          i ? published.secondaryMonster[i - 1] : published.statBlock
        ).props;
        const { kind, id, tier, size, types, role, melee, ranged, ...fields } =
          block;
        assert.equal(props.tier, String(tier), id + " published tier");
        for (const [key, value] of Object.entries(fields)) {
          assert.deepEqual(
            props[key],
            typeof value === "number" ? String(value) : value,
            id + " published " + key,
          );
        }
        if (kind === "monster") {
          assert.equal(props.type, [size, ...types].join(" "), id);
          assert.equal(props.role, role ?? "", id);
          assert.equal(props.basicMelee, melee && strikeText(melee), id);
          assert.equal(props.basicRanged, ranged && strikeText(ranged), id);
        }
      }
    }
  }
  console.log(
    "Verified bestiary registration, identities, publication, copy owners and search",
  );
}
