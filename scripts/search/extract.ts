import { ruleEntries } from "./ruleEntries.ts";
import { equipmentEntries } from "./equipment.ts";
import ts from "typescript";
import {
  normalize,
  routes,
  type SearchEntry,
  type SearchCategory,
} from "../../src/search/model.ts";
import { collectionId } from "../../src/utils/collectionId.ts";

import {
  bindFeatures,
  fail,
  literal,
  description,
  rules,
  field,
  list,
  optionalField,
} from "./syntax.ts";
import { optionEntries } from "./options.ts";
import { classEntries } from "./classes.ts";

export type AddEntry = (
  node: ts.Node,
  category: SearchCategory,
  name: string,
  metadata: Omit<
    SearchEntry,
    "category" | "href" | "name" | "id" | "normalizedName"
  >,
  prefix?: string,
  destination?: { path?: string; fragment: string },
) => void;

export function generateIndex(read = ts.sys.readFile) {
  const featureIds = new Map<string, ts.Node>();
  const files = new Map<string, ts.SourceFile>();
  function source(path: string): ts.SourceFile {
    const cached = files.get(path);
    if (cached) return cached;
    const text = read(path);
    if (text === undefined) throw new Error("Search: cannot read " + path);
    const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
    files.set(path, file);
    if (path.startsWith("src/pages/")) bindFeatures(file, source, featureIds);
    return file;
  }
  // Use the rendered tooltip trigger labels without copying their definitions.
  const presets = new Map<string, string>();
  function collectPreset(node: ts.Node) {
    if (ts.isCaseClause(node)) {
      for (const statement of node.statements) {
        if (!ts.isExpressionStatement(statement)) continue;
        const call = statement.expression;
        if (
          ts.isCallExpression(call) &&
          call.expression.getText() === "setInitText"
        )
          presets.set(literal(node.expression), literal(call.arguments[0]));
      }
    }
    ts.forEachChild(node, collectPreset);
  }
  collectPreset(source("src/components/ToolTip/index.tsx"));
  const app = source("src/App.tsx");
  const active = new Set<string>();
  function visit(node: ts.Node) {
    if (
      ts.isJsxSelfClosingElement(node) &&
      node.tagName.getText() === "Route"
    ) {
      for (const attr of node.attributes.properties) {
        if (
          ts.isJsxAttribute(attr) &&
          attr.name.getText() === "path" &&
          attr.initializer
        )
          active.add(literal(attr.initializer));
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(app);
  const entries: SearchEntry[] = [];
  const parents = new Set<string>();
  const ids = new Set<string>();
  const destinations = new Set<string>();
  const add: AddEntry = function (
    node,
    category,
    name,
    metadata,
    prefix = "",
    destination,
  ) {
    const path = destination?.path ?? routes[category];
    const fragment = destination?.fragment ?? prefix + collectionId(name);
    const href = path + "#" + fragment;
    const id =
      category + ":" + (destination?.path ? path + "#" : "") + fragment;
    const normalizedName = normalize(name);
    if (
      !normalizedName ||
      !active.has(path) ||
      !fragment.split("/").every((part) => /^[a-z0-9-]+$/.test(part))
    )
      fail(node, "invalid destination " + href);
    if (ids.has(id)) fail(node, "duplicate ID " + id);
    if (destinations.has(href)) fail(node, "duplicate destination " + href);
    ids.add(id);
    destinations.add(href);
    const summary = metadata.description.replace(/\s+/g, " ").trim();
    entries.push({
      id,
      category,
      name,
      normalizedName,
      href,
      ...metadata,
      description:
        summary.length <= 240
          ? summary
          : summary.slice(0, 240).replace(/\s+\S*$/, "") + "…",
    });
  };
  const ancestries = source("src/pages/Ancestries/ancestries.tsx");
  for (const row of list(ancestries, "ancestries")) {
    add(row, "ancestry", literal(field(row, "name")), {
      description: description(field(row, "description")),
      ...rules(
        [
          field(row, "primary"),
          field(row, "secondary"),
          optionalField(row, "features"),
        ],
        presets,
        true,
      ),
    });
  }
  const traditions = source("src/pages/BattleSpells/index.tsx");
  for (const group of list(traditions, "entries")) {
    const parent = literal(field(group, "id"));
    if (!/^[a-z0-9]+$/.test(parent))
      fail(group, "unsupported tradition fragment");
    if (parents.has(parent)) fail(group, "duplicate tradition ID " + parent);
    parents.add(parent);
    const tradition = literal(field(group, "title"));
    add(
      group,
      "tradition",
      tradition.replace(/ Tradition$/, ""),
      {
        fullName: tradition,
        description: description(field(group, "description")),
      },
      "",
      { path: routes.tradition, fragment: parent },
    );
    const tiers = field(group, "tiers");
    if (!ts.isCallExpression(tiers)) fail(tiers, "expected shared spell tiers");
    const binding = parent + "Spells";
    if (
      tiers.expression.getText() !== "spellTiers" ||
      tiers.arguments.length !== 1 ||
      tiers.arguments[0].getText() !== binding
    )
      fail(tiers, "expected spellTiers(" + binding + ")");
    const shared = source("src/content/spells/" + parent + ".tsx");
    const label = tradition.replace(/ Tradition$/, "");
    const officialIds = new Set<string>();
    for (const row of list(shared, binding)) {
      const id = literal(field(row, "id"));
      if (
        !id.startsWith("spell." + parent + ".") ||
        !/^spell\.[a-z0-9]+\.[a-z0-9-]+$/.test(id) ||
        officialIds.has(id)
      )
        fail(row, "invalid or duplicate official spell ID " + id);
      officialIds.add(id);
      const anchor = literal(field(row, "anchor"));
      if (!anchor.startsWith(parent + "-")) fail(row, "invalid spell anchor");
      const name = literal(field(row, "name"));
      const actionType = literal(field(row, "actionType"));
      const tierNode = field(row, "tier");
      if (!ts.isNumericLiteral(tierNode))
        fail(row, "expected literal spell tier");
      const tier = Number(tierNode.text);
      const card = field(row, "card");
      if (!ts.isObjectLiteralExpression(card))
        fail(card, "expected spell fields");
      if (literal(field(card, "frequency")) !== `Spell ${tier} (${label})`)
        fail(card, "frequency must match spell tier and tradition");
      const mechanics = card.properties.filter((prop) => {
        if (!ts.isPropertyAssignment(prop))
          fail(prop, "expected explicit spell field");
        return prop.name.getText() !== "descriptor";
      });
      add(
        row,
        "spell",
        name,
        {
          tradition,
          tier,
          actionType,
          aliases: [name + " (" + actionType + ")"],
          description: literal(field(card, "descriptor")),
          ...rules([...mechanics, optionalField(row, "supplement")], presets),
        },
        "",
        { fragment: anchor },
      );
    }
  }
  const monsters = source("src/pages/Monsters/index.tsx");
  for (const item of list(monsters, "MonsterList")) {
    if (!ts.isSpreadElement(item))
      fail(item, "expected monster collection spread");
    const binding = item.expression.getText();
    const statement = monsters.statements.find(
      (s) =>
        ts.isImportDeclaration(s) && s.importClause?.name?.text === binding,
    );
    if (!statement || !ts.isImportDeclaration(statement))
      fail(item, "missing monster import");
    const path = literal(statement.moduleSpecifier);
    if (!/^\.\/AllMonsters\/\w+$/.test(path))
      fail(statement, "unexpected monster module");
    const file = source("src/pages/Monsters/" + path.slice(2) + ".tsx");
    const exported = file.statements.find(ts.isExportAssignment);
    if (!exported) fail(file, "missing monster default export");
    for (const row of list(file, exported.expression.getText())) {
      const get = (key: string) => literal(field(row, key));
      const tier = Number(get("tier"));
      if (!Number.isInteger(tier)) fail(row, "invalid monster tier");
      add(row, "monster", get("name"), {
        tier,
        creatureType: get("type"),
        role: get("role"),
        threat: get("threat"),
        description: get("description"),
        ...rules(
          [field(row, "statBlock"), optionalField(row, "secondaryMonster")],
          presets,
        ),
      });
    }
  }
  for (const { node, category, name, metadata, path, fragment } of classEntries(
    app,
    source,
    presets,
  )) {
    add(node, category, name, metadata, "", { path, fragment });
  }
  optionEntries(source, presets, add, ancestries);
  equipmentEntries(source, presets, add);
  ruleEntries(source, presets, add);
  for (const category of Object.keys(routes)) {
    if (!entries.some((entry) => entry.category === category))
      throw new Error("Search: empty collection " + category);
  }
  return entries;
}
