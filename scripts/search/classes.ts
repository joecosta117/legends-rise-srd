import ts from "typescript";
import { contentId } from "../../src/utils/contentId.ts";
import type { SearchCategory, SearchEntry } from "../../src/search/model.ts";
import {
  array,
  field,
  optionalField,
  sharedRecord,
  cardFields,
  element,
  tag,
  prop,
  attr,
  text,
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

function publishedEntries(
  owner: ts.Node,
  path: string,
  presets: Map<string, string>,
) {
  const records: RecordSource[] = [];
  const className = literal(field(owner, "name"));
  const core = field(owner, "core");
  let theme: string | undefined;
  walk(core, (node) => {
    if (
      ts.isJsxElement(node) &&
      tag(node) === "b" &&
      text(node) === "Theme:" &&
      ts.isJsxElement(node.parent)
    )
      theme = text(node.parent).slice(6).trim();
  });
  if (!theme) fail(core, "missing theme");
  records.push({
    node: owner,
    category: "class",
    name: className,
    path,
    fragment: "details",
    metadata: {
      theme,
      description: body([field(owner, "description")]).mechanics,
      ...body(ts.isJsxFragment(core) ? core.children.filter(element) : [core]),
    },
  });
  function body(nodes: ts.Node[]) {
    const data = rules(nodes, presets);
    return {
      ...data,
      mechanics: data.mechanics.replace(/ +([.,;:!?])/g, "$1"),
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
    following?: ts.Node,
  ) {
    const card = optionalField(row, "card");
    const name = literal(field(card ?? row, "name"));
    const fragment = contentId(prefix, name);
    const children = optionalField(row, "features");
    const subtitle =
      optionalField(row, "subtitle") ?? optionalField(row, "heading");
    const alias = subtitle && literal(subtitle);
    const gate = optionalField(row, "prerequisite");
    const tier = optionalField(row, "tier");
    const data = body([...contents(row), ...(following ? [following] : [])]);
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
        description: card
          ? literal(field(card, "descriptor"))
          : (alias ?? data.mechanics.split("\n")[0]),
        aliases: alias ? [alias] : undefined,
        keywords: data.keywords,
        mechanics: [gate && literal(gate), data.mechanics]
          .filter(Boolean)
          .join("\n"),
      },
    });
    if (children)
      for (const child of array(children)) add(child, fragment, name);
    const suits = optionalField(row, "suits");
    // The published list indexes each card with prose up to the next card.
    // Suit cards are siblings of Mech Suit in the public fragment hierarchy.
    if (suits)
      array(suits).forEach((suit, i, all) => {
        const next = all[i + 1];
        add(
          field(suit, "ability"),
          prefix,
          subclass,
          undefined,
          next && field(next, "description"),
        );
      });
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
