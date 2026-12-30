import ts from "typescript";
import { companionBlocks } from "../../src/content/companions.ts";
import { coreLines, prerequisiteLabel } from "../../src/content/classStats.ts";
import { contentId } from "../../src/utils/contentId.ts";
import type { SearchCategory, SearchEntry } from "../../src/search/model.ts";
import {
  list,
  array,
  field,
  optionalField,
  sharedRecord,
  cardFields,
  element,
  tag,
  prop,
  attr,
  walk,
  fail,
  literal,
  rules,
} from "./syntax.ts";

type RecordSource = {
  node: ts.Node;
  category: SearchCategory;
  name: string;
  path: string;
  fragment: string;
  metadata: Omit<
    SearchEntry,
    "name" | "normalizedName" | "href" | "category" | "id"
  >;
};

export function classEntries(
  app: ts.SourceFile,
  source: (path: string) => ts.SourceFile,
  presets: Map<string, string>,
) {
  const records: RecordSource[] = [];
  // Follow the actual routed lazy import, including Furyspawn's Vessel module.
  const modules = new Map<string, string>();
  const pages = new Map<string, string>();
  walk(app, (node) => {
    if (ts.isVariableDeclaration(node) && node.initializer) {
      const init = node.initializer;
      if (ts.isCallExpression(init) && init.expression.getText() === "lazy")
        walk(init, (call) => {
          if (
            ts.isCallExpression(call) &&
            call.expression.kind === ts.SyntaxKind.ImportKeyword
          )
            modules.set(node.name.getText(), literal(call.arguments[0]));
        });
    }
    if (!element(node) || tag(node) !== "Route") return;
    const path = attr(node, "path");
    if (!path?.startsWith("/classes/")) return;
    const target = prop(node, "element");
    if (
      !target ||
      !ts.isJsxExpression(target) ||
      !target.expression ||
      !element(target.expression)
    )
      fail(node, "expected class route element");
    const file = modules.get(tag(target.expression));
    if (!file?.startsWith("./pages/"))
      return fail(node, "expected lazy class page");
    pages.set(path, "src/" + file.slice(2) + "/index.tsx");
  });
  for (const [path, file] of pages) {
    const page = source(file);
    let published: ts.Node | undefined;
    walk(page, (node) => {
      if (element(node) && tag(node) === "PublishedClassPage") {
        const owner = prop(node, "owner");
        if (!owner) fail(node, "missing class owner");
        published = sharedRecord(owner);
      }
    });
    if (!published) fail(page, "missing published class owner");
    if (
      literal(field(published, "id")) !==
      "class." + path.slice("/classes/".length)
    )
      fail(published, "class owner does not match route");
    records.push(...publishedEntries(published, path, presets));
  }
  return records;
}

// Class Monster props come from the same reference formatter as the page.
// Leave rich trait JSX to the regular reader, preserving the original order.
function creatureText(node: ts.Node): (ts.Node | string)[] {
  if (!ts.isJsxSelfClosingElement(node) || tag(node) !== "Monster")
    return [node];
  const spread = node.attributes.properties.find(ts.isJsxSpreadAttribute);
  if (!spread) return [node];
  const block = Object.entries(companionBlocks).find(
    ([key]) => spread.expression.getText() === "companionBlocks." + key,
  )?.[1];
  if (!block) fail(node, "unknown class companion block");
  const traits = prop(node, "traits");
  const traitFields: (ts.Node | string)[] = [];
  if (traits) {
    if (!ts.isJsxExpression(traits) || !traits.expression)
      fail(traits, "expected class traits");
    for (const trait of list(
      node.getSourceFile(),
      traits.expression.getText(),
    )) {
      traitFields.push(
        literal(field(trait, "name")),
        field(trait, "description"),
      );
    }
  }
  return "resistances" in block
    ? [
        block.name,
        block.resistances,
        block.weaknesses,
        ...traitFields,
        block.basicMelee,
      ]
    : [
        block.name,
        block.basicMelee,
        ...("speeds" in block ? [block.speeds] : []),
        ...traitFields,
      ];
}

function publishedEntries(
  owner: ts.Node,
  path: string,
  presets: Map<string, string>,
) {
  const records: RecordSource[] = [];
  const className = literal(field(owner, "name"));
  const stats = field(owner, "stats");
  const strings = (key: string) => array(field(stats, key)).map(literal);
  const lines = coreLines({
    themes: strings("themes"),
    defenses: strings("defenses"),
    hp: Number(field(stats, "hp").getText()),
    recoveries: Number(field(stats, "recoveries").getText()),
    armor: strings("armor"),
    weapons: strings("weapons"),
  });
  const origins = optionalField(owner, "origins");
  const core = ts.factory.createStringLiteral(
    "Core Features " +
      Object.entries(lines)
        .map(([label, value]) => label + ": " + value)
        .join(" ") +
      " ",
  );
  records.push({
    node: owner,
    category: "class",
    name: className,
    path,
    fragment: "details",
    metadata: {
      theme: lines.Theme,
      description: body([field(owner, "description")]).mechanics,
      ...body([
        ...(origins && ts.isJsxFragment(origins)
          ? origins.children.filter(element)
          : []),
        core,
        field(owner, "equipment"),
      ]),
    },
  });
  function body(nodes: ts.Node[]) {
    const data = rules(nodes.flatMap(creatureText), presets);
    return {
      ...data,
      mechanics: data.mechanics
        .replace(/ +([.,;:!?])/g, "$1")
        // JSX line breaks between the sign and a shared bonus are invisible.
        .replace(/by \+ (\d)/g, "by +$1"),
    };
  }
  const collection = optionalField(owner, "reference");
  function contents(row: ts.Node): ts.Node[] {
    const creature = optionalField(row, "creature");
    if (optionalField(row, "card"))
      return [...cardFields(row, true), ...(creature ? [creature] : [])];
    const children = optionalField(row, "features");
    if (children)
      return [
        field(row, "description"),
        ts.factory.createStringLiteral(" "),
        ...array(children).flatMap((child) => {
          if (!optionalField(child, "card")) return contents(child);
          const block =
            optionalField(child, "creature") ??
            optionalField(child, "levelHeading");
          return block ? [block] : [];
        }),
      ];
    // The original adapter read sibling elements without indentation text.
    const value = field(row, "body");
    const nodes: ts.Node[] = ts.isJsxFragment(value)
      ? value.children.filter((n) => !ts.isJsxText(n) || n.text.trim())
      : [value];
    if (creature) nodes.push(creature);
    const grant = optionalField(row, "grant");
    if (grant) nodes.push(field(grant, "body"));
    const suits = optionalField(row, "suits");
    if (suits)
      for (const suit of array(suits))
        nodes.push(
          field(suit, "description"),
          ...contents(field(suit, "ability")),
        );
    const ability = optionalField(row, "wielderAbility");
    if (ability) nodes.push(...contents(ability));
    return nodes;
  }
  function add(
    row: ts.Node,
    prefix: string,
    subclass?: string,
    parent?: string,
  ) {
    const card = optionalField(row, "card");
    const name = literal(field(card ?? row, "name"));
    const anchor = optionalField(row, "anchor");
    const fragment = anchor ? literal(anchor) : contentId(prefix, name);
    const children = optionalField(row, "features");
    const subtitle =
      optionalField(row, "subtitle") ?? optionalField(row, "heading");
    const alias = subtitle && literal(subtitle);
    const gate = optionalField(row, "prerequisite");
    const requirement = optionalField(row, "requiresFeature");
    const required =
      requirement &&
      features.find((f) => literal(field(f, "id")) === literal(requirement));
    if (requirement && !required)
      fail(requirement, "unknown class feature prerequisite");
    const label = prerequisiteLabel(
      gate && literal(gate),
      required &&
        literal(field(optionalField(required, "card") ?? required, "name")),
    );
    const tier = optionalField(row, "tier");
    const data = body(contents(row));
    const description = card
      ? literal(field(card, "descriptor"))
      : (alias ?? data.mechanics.split("\n")[0]);
    const reference =
      collection && prefix.startsWith("reference")
        ? literal(field(collection, "name"))
        : undefined;
    records.push({
      node: row,
      category: children ? "subclass" : tier ? "classTalent" : "classFeature",
      name,
      path,
      fragment,
      metadata: {
        className,
        subclass,
        parent,
        reference,
        tier: tier ? Number(tier.getText()) : undefined,
        actionType: card ? literal(field(card, "actType")) : undefined,
        description:
          prefix === "talents" && label
            ? label + " · " + description
            : description,
        aliases: alias ? [alias] : undefined,
        keywords: data.keywords,
        mechanics: [label, data.mechanics].filter(Boolean).join("\n"),
      },
    });
    if (children)
      for (const child of array(children)) add(child, fragment, name);
    const suits = optionalField(row, "suits");
    // Suit cards are siblings of Mech Suit in the public fragment hierarchy.
    if (suits)
      for (const suit of array(suits))
        add(field(suit, "ability"), prefix, subclass);
    const ability = optionalField(row, "wielderAbility");
    if (ability) add(ability, fragment, undefined, name);
  }
  const features = array(field(owner, "features"));
  for (const f of features)
    if (field(f, "level").getText() === "1") add(f, "details");
  for (const s of array(field(owner, "subclasses"))) add(s, "details");
  for (const f of features)
    if (field(f, "level").getText() !== "1") add(f, "details");
  for (const t of array(field(owner, "talents"))) add(t, "talents");
  if (collection)
    for (const u of array(
      optionalField(collection, "upgrades") ??
        field(collection, "performances"),
    ))
      add(u, "reference");
  return records;
}
