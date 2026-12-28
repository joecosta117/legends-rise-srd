import { hazardEntries, monsterEntries } from "./bestiary.ts";
import { tooltipLabels } from "../../src/components/ToolTip/labels.ts";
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
import { displayName } from "../../src/content/classStats.ts";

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
import { ancestryEntries } from "./ancestries.ts";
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
  destination?: { path?: string; fragment: string | null },
) => void;

export function generateIndex(
  read = ts.sys.readFile,
  spellTiers?: Map<string, number>,
  traditionDescriptions?: Map<string, string>,
) {
  const featureIds = new Map<string, ts.Node>();
  const files = new Map<string, ts.SourceFile>();
  function source(path: string): ts.SourceFile {
    const cached = files.get(path);
    if (cached) return cached;
    const text = read(path);
    if (text === undefined) throw new Error("Search: cannot read " + path);
    const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
    files.set(path, file);
    if (
      path.startsWith("src/pages/") ||
      path === "src/content/ancestries/index.ts" ||
      path.startsWith("src/content/archetypes/") ||
      path.startsWith("src/content/classes/") ||
      path.startsWith("src/content/themes/")
    )
      bindFeatures(file, source, featureIds);
    return file;
  }
  // Use the rendered tooltip trigger labels without copying their definitions.
  const presets = new Map(Object.entries(tooltipLabels));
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
    const fragment = destination
      ? destination.fragment
      : prefix + collectionId(name);
    const href = fragment === null ? path : path + "#" + fragment;
    const id =
      category +
      ":" +
      (destination?.path || fragment === null ? href : fragment);
    const normalizedName = normalize(name);
    if (
      !normalizedName ||
      !active.has(path) ||
      (fragment !== null &&
        !fragment.split("/").every((part) => /^[a-z0-9-]+$/.test(part)))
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
  const adventures = source("src/content/adventures/index.ts");
  add(
    adventures,
    "adventure",
    "Adventures",
    {
      kind: "Adventure Library",
      description:
        "Browse published adventures by level, party size and play time.",
    },
    "",
    { fragment: null },
  );
  for (const row of list(adventures, "adventures")) {
    const slug = literal(field(row, "id"));
    if (!/^[a-z0-9-]+$/.test(slug)) fail(row, "invalid adventure ID");
    add(
      row,
      "adventure",
      literal(field(row, "title")),
      {
        description: literal(field(row, "description")),
        kind: literal(field(row, "designation")),
        level: Number(field(row, "level").getText()),
        reference:
          literal(field(row, "party")) +
          " · " +
          literal(field(row, "duration")),
      },
      "",
      { path: routes.adventure + "/" + slug, fragment: null },
    );
  }
  const catalog = source("src/character/pregeneratedHeroes.ts");
  for (const row of list(catalog, "pregeneratedHeroes")) {
    const build = field(row, "build");
    const ancestry = field(row, "ancestry");
    const heritage = optionalField(ancestry, "elven");
    add(
      row,
      "pregeneratedHero",
      literal(field(row, "name")),
      {
        description: literal(field(row, "title")),
        className: displayName(literal(field(build, "classId"))),
        reference: displayName(literal(field(build, "subclassId"))),
        parent: heritage
          ? literal(heritage)
          : displayName(literal(field(ancestry, "primary"))),
        aliases: ["Pregenerated Heroes", "Pregenerated Hero"],
      },
      "",
      { fragment: literal(field(row, "id")) },
    );
  }
  const addTraits = ancestryEntries(
    source("src/content/ancestries/index.ts"),
    presets,
    add,
  );
  const traditions = source("src/pages/BattleSpells/traditions.tsx");
  for (const group of list(traditions, "entries")) {
    const parent = literal(field(group, "id"));
    if (!/^[a-z0-9]+$/.test(parent))
      fail(group, "unsupported tradition fragment");
    if (parents.has(parent)) fail(group, "duplicate tradition ID " + parent);
    parents.add(parent);
    const tradition = literal(field(group, "title"));
    const introduction = description(field(group, "description"));
    traditionDescriptions?.set(parent, introduction);
    add(
      group,
      "tradition",
      tradition.replace(/ Tradition$/, ""),
      {
        fullName: tradition,
        description: introduction,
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
      spellTiers?.set(id, tier);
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
  monsterEntries(source, presets, add);
  for (const { node, category, name, metadata, path, fragment } of classEntries(
    app,
    source,
    presets,
  )) {
    add(node, category, name, metadata, "", { path, fragment });
  }
  optionEntries(source, presets, add, addTraits);
  equipmentEntries(source, presets, add);
  hazardEntries(source, presets, add);
  ruleEntries(source, presets, add);
  for (const category of Object.keys(routes)) {
    if (!entries.some((entry) => entry.category === category))
      throw new Error("Search: empty collection " + category);
  }
  return entries;
}
