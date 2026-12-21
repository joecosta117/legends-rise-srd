import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import ts from "typescript";

function dynamicImports(path) {
  const imports = new Set();
  function visit(node) {
    if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      ts.isStringLiteral(node.arguments[0])
    )
      imports.add(node.arguments[0].text);
    ts.forEachChild(node, visit);
  }
  visit(
    ts.createSourceFile(
      path,
      readFileSync(path, "utf8"),
      ts.ScriptTarget.Latest,
    ),
  );
  return imports;
}

// Follow the actual search reader and compare with independently loaded TSX.
// Keep this out of the application so registration stays explicit and lazy.
export async function checkInventory(server) {
  const { generateIndex } = await server.ssrLoadModule(
    "/scripts/search/extract.ts",
  );
  const read = new Set();
  const entries = generateIndex((path) => {
    read.add(path);
    return readFileSync(path, "utf8");
  });
  const publication = {
    ancestries: "ancestries/index.ts",
    themes: "themes/index.ts",
    archetypes: "archetypes/heroic.ts or legendary.ts",
    classes: "routed PublishedClassPage in src/App.tsx and src/pages",
    combat: "CombatActs or CombatRules",
    equipment: "equipment page and scripts/search/equipment.ts",
    spells: "BattleSpells or MagicRules",
    styles: "FightingStyles",
  };
  const helpers = new Set([
    "ancestries/index.ts",
    "themes/index.ts",
    "themes/shared.tsx",
    "classes/shared.tsx",
    "archetypes/shared.tsx",
    "archetypes/heroic.ts",
    "archetypes/legendary.ts",
    "equipment/prices.ts",
    "equipment/weaponText.ts",
  ]);
  const abilities = "src/character/abilities.tsx";
  const equipment = "src/character/equipment.ts";
  const loaders = new Map(
    [abilities, equipment].map((path) => [path, dynamicImports(path)]),
  );
  const files = {};
  const missing = [];
  for (const [group, target] of Object.entries(publication)) {
    const loader = group === "equipment" ? equipment : abilities;
    files[group] = readdirSync("src/content/" + group).filter(
      (file) =>
        /\.tsx?$/.test(file) &&
        file !== "types.ts" &&
        !helpers.has(group + "/" + file),
    );
    for (const file of files[group]) {
      const path = "src/content/" + group + "/" + file;
      if (!read.has(path))
        missing.push(
          path + ": missing publication/search registration in " + target,
        );
      // Strike is re-exported by combat/basic.
      if (
        path !== "src/content/combat/strike.tsx" &&
        !loaders.get(loader).has("../" + path.slice(4).replace(/\.tsx?$/, ""))
      )
        missing.push(path + ": missing owner import in " + loader);
    }
  }
  assert.ok(!missing.length, missing.join("\n"));

  // An import alone doesn't publish an owner. Check the actual collection
  // objects too, even if an unused import was followed during extraction.
  async function published(group, owners) {
    for (const file of files[group]) {
      const path = "src/content/" + group + "/" + file;
      const module = await server.ssrLoadModule("/" + path);
      assert.ok(
        Object.values(module).some((owner) => owners.includes(owner)),
        path + ": add the owner to " + publication[group],
      );
    }
  }

  // Consume each result once. Multiple owners may publish the same name.
  const remaining = new Map();
  function indexed(category, record, fields = {}) {
    if (!remaining.has(category))
      remaining.set(
        category,
        entries.filter((e) => e.category === category),
      );
    const candidates = remaining.get(category);
    const expected = { category, ...fields };
    if (record.name || record.card)
      expected.name = record.name ?? record.card.name;
    if (record.card)
      expected.actionType = record.actionType ?? record.card.actType;
    const keys = Object.keys(expected);
    const index = candidates.findIndex((e) =>
      keys.every((k) => e[k] === expected[k]),
    );
    assert.ok(
      index >= 0,
      "Missing or misclassified search result for " +
        record.id +
        ": " +
        JSON.stringify(expected),
    );
    return candidates.splice(index, 1)[0];
  }
  function complete() {
    for (const rows of remaining.values())
      assert.equal(rows.length, 0, "Unmatched search result " + rows[0]?.href);
  }
  return { files, published, indexed, complete };
}
