import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Fragment, isValidElement } from "react";

// Compare the original authored component inputs, including rich child order,
// without invoking Monster, rendering HTML or relying on React's internal keys.
function semanticDigest(row) {
  function normalize(value) {
    if (isValidElement(value)) {
      const { type, props } = value;
      const tag =
        type === Fragment
          ? "Fragment"
          : typeof type === "string"
            ? type
            : (type.displayName ?? type.name ?? type.render?.name);
      assert(tag, "Unidentified rich component");
      // Page tools sit beside the published mechanics and carry the same definition.
      if (isValidElement(props.tools))
        return [tag, normalize({ ...props, tools: undefined })];
      return [tag, normalize(props)];
    }
    if (Array.isArray(value)) return value.map(normalize);
    if (value && typeof value === "object")
      return Object.fromEntries(
        Object.keys(value)
          .sort()
          .filter((k) => !["id", "attackRoll", "anchor"].includes(k))
          .map((k) => [k, normalize(value[k])]),
      );
    return value;
  }
  return createHash("sha256")
    .update(JSON.stringify(normalize(row)))
    .digest("hex");
}

const groups = [
  "traits",
  "actions",
  "maneuvers",
  "freeActions",
  "reactions",
  "bossActions",
];

function memberIds(block) {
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
  return members.map((item) => item.id + (item.attackRoll ? "*" : ""));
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
  const { default: hazards } = await load("/src/content/bestiary/hazards.tsx");
  const { hazardEntry } = await load(
    "/src/components/Bestiary/hazardEntry.tsx",
  );
  const { default: monsterSearch } = await load("virtual:search-index");
  const { default: hazardSearch } = await load("virtual:search-options");
  const snapshot = { monsters: {}, hazards: {} };
  const definitions = [...monsters, ...hazards];
  const ids = new Set();
  for (const [route, entries, project, search] of [
    ["monsters", monsters, monsterEntry, monsterSearch],
    ["hazards", hazards, hazardEntry, hazardSearch],
  ]) {
    for (const entry of entries) {
      const { primary, additional = [], anchor } = entry;
      assert.match(anchor, /^[a-z0-9-]+$/);
      assert(!Object.hasOwn(snapshot[route], anchor), anchor);
      assert.equal(primary.kind + "s", route);
      const members = {};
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
        members[block.id] = memberIds(block);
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
      const record = search.find(
        (item) => item.href === "/" + route + "#" + anchor,
      );
      assert.equal(record?.name, primary.name, anchor);
      snapshot[route][anchor] = {
        semantic: semanticDigest(published),
        search: createHash("sha256")
          .update(JSON.stringify(record))
          .digest("hex"),
        members,
      };
    }
  }
  const baseline = JSON.parse(
    await readFile(
      new URL("./bestiary-baseline.json", import.meta.url),
      "utf8",
    ),
  );
  if (process.env.PRINT_BESTIARY_BASELINE)
    console.log(JSON.stringify(snapshot, null, 2));
  for (const route of Object.keys(snapshot)) {
    assert.deepEqual(
      Object.keys(snapshot[route]),
      Object.keys(baseline[route]),
    );
    for (const anchor in snapshot[route])
      assert.deepEqual(
        snapshot[route][anchor],
        baseline[route][anchor],
        anchor,
      );
  }
  console.log(
    "Verified bestiary content, identity, ownership and search parity",
  );
}
