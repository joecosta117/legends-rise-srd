import ts from "typescript";
import { routes } from "../../src/search/model.ts";
import { collectionId } from "../../src/utils/collectionId.ts";
import { contentId } from "../../src/utils/contentId.ts";
import type { AddEntry } from "./extract.ts";
import {
  type Element,
  array,
  sharedRecord,
  cardRules,
  element,
  fail,
  field,
  list,
  literal,
  optionalField,
  rules,
  tag,
  walk,
} from "./syntax.ts";

export function optionEntries(
  source: (path: string) => ts.SourceFile,
  presets: Map<string, string>,
  add: AddEntry,
  addTraits: () => void,
) {
  const page = (name: string) => source("src/pages/" + name + "/index.tsx");
  function body(nodes: ts.Node[]) {
    return { ...rules(nodes, presets), description: "" };
  }

  const techniqueIds = new Set<string>();
  for (const ref of list(page("FightingStyles"), "styles")) {
    const style = sharedRecord(ref);
    const prefix =
      literal(field(style, "id")).replace(/^style\./, "technique.") + ".";
    const parent = literal(field(style, "name"));
    add(style, "style", parent, {
      description: literal(field(style, "description")),
    });
    for (const row of array(field(style, "techniques"))) {
      const id = literal(field(row, "id"));
      if (
        !id.startsWith(prefix) ||
        !/^[a-z0-9-]+$/.test(id.slice(prefix.length)) ||
        techniqueIds.has(id)
      )
        fail(row, "invalid or duplicate technique ID " + id);
      techniqueIds.add(id);
      const { name, data } = cardRules(row, presets, true);
      add(row, "technique", name, { parent, ...data }, "", {
        path: routes.style,
        fragment: contentId(collectionId(parent), name),
      });
    }
  }

  const archetypeIds = new Set<string>();
  for (const classification of ["Heroic", "Legendary"]) {
    const group = classification.toLowerCase();
    const path = "/" + group + "-archetypes";
    const collection = source("src/content/archetypes/" + group + ".ts");
    for (const ref of list(collection, group + "Archetypes")) {
      const owner = sharedRecord(ref);
      const prefix = literal(field(owner, "id")) + ".";
      const parent = literal(field(owner, "title"));
      const fragment = collectionId(parent);
      const category = optionalField(owner, "category");
      const reference = category && literal(category);
      const context = { classification, reference };
      const entryLevel = Number(field(owner, "level").getText());
      if (
        literal(field(owner, "classification")) !== classification ||
        entryLevel !== (classification === "Heroic" ? 5 : 8)
      )
        fail(owner, "incorrect archetype classification or selection level");
      const description = field(owner, "description");
      const features = array(field(owner, "features"));
      const multiclass = reference === "Multiclass";
      // Multiclass level lists have a single public destination.
      const introduction = multiclass
        ? features.flatMap((f) => {
            const block = field(f, "body");
            return ts.isJsxFragment(block)
              ? block.children.filter(element)
              : [block];
          })
        : [optionalField(owner, "introduction")];
      add(
        owner,
        "archetype",
        parent,
        {
          ...context,
          level: entryLevel,
          ...rules(
            [
              description,
              multiclass ? ts.factory.createStringLiteral(" ") : undefined,
              ...introduction,
            ],
            presets,
          ),
          description: rules([description], presets).mechanics,
        },
        "",
        { path, fragment },
      );
      function addFeature(row: ts.Node, choice = false) {
        const id = literal(field(row, "id"));
        const level = Number(field(row, "level").getText());
        if (
          !id.startsWith(prefix) ||
          !/^[a-z0-9-]+$/.test(id.slice(prefix.length)) ||
          archetypeIds.has(id)
        )
          fail(row, "invalid or duplicate archetype feature ID " + id);
        archetypeIds.add(id);
        if (level !== entryLevel && level !== entryLevel + 2)
          fail(row, "invalid archetype progression");
        if (multiclass) return;
        const { name, data } = optionalField(row, "card")
          ? cardRules(row, presets, true)
          : {
              name: literal(field(row, "name")),
              data: body([field(row, "body")]),
            };
        const title = choice ? name : name + " (" + level + "th-Level Feature)";
        add(
          row,
          "archetypeFeature",
          name,
          { parent, level, ...context, ...data },
          "",
          { path, fragment: contentId(fragment, title) },
        );
        const choices = optionalField(row, "choices");
        if (choices)
          for (const option of array(choices)) addFeature(option, true);
      }
      for (const feature of features) addFeature(feature);
    }
  }

  addTraits();

  const talentIds = new Set<string>();
  for (const ref of list(source("src/content/themes/index.ts"), "themes")) {
    const owner = sharedRecord(ref);
    const theme = literal(field(owner, "name"));
    const anchor = literal(field(owner, "anchor"));
    const prefix = literal(field(owner, "id")) + ".";
    for (const row of array(field(owner, "talents"))) {
      const name = literal(field(row, "name"));
      const id = literal(field(row, "id"));
      if (
        !id.startsWith(prefix) ||
        !/^[a-z0-9-]+$/.test(id.slice(prefix.length)) ||
        talentIds.has(id)
      )
        fail(row, "invalid or duplicate theme talent ID " + id);
      talentIds.add(id);
      const tier = field(row, "tier");
      if (!ts.isNumericLiteral(tier) || !/^[123]$/.test(tier.text))
        fail(tier, "expected theme talent tier");
      add(
        row,
        "themeTalent",
        name,
        { theme, tier: Number(tier.text), ...body([field(row, "body")]) },
        "",
        { path: routes.themeTalent, fragment: contentId(anchor, name) },
      );
    }
  }

  const magic = page("MagicRules");
  let publishesRituals = false;
  let learning: Element | undefined;
  let tier: number | undefined;
  walk(magic, (node) => {
    if (
      ts.isCallExpression(node) &&
      node.expression.getText() === "rituals.map"
    )
      publishesRituals = true;
    if (!element(node) || tag(node) !== "p") return;
    const paragraph = rules([node], presets).mechanics;
    const match = paragraph.match(/All rituals are tier (\d+)/);
    if (match) tier = Number(match[1]);
    if (paragraph.includes("can learn a ritual")) learning = node;
  });
  if (!tier || !learning)
    fail(magic, "missing ritual tier or learning requirements");
  if (!publishesRituals) fail(magic, "missing published ritual collection");
  const rituals = source("src/content/spells/rituals.tsx");
  const ids = new Set<string>();
  for (const row of list(rituals, "rituals")) {
    const id = literal(field(row, "id"));
    if (!/^ritual\.[a-z0-9-]+$/.test(id) || ids.has(id))
      fail(row, "invalid or duplicate ritual ID " + id);
    ids.add(id);
    const anchor = literal(field(row, "anchor"));
    if (!anchor.startsWith("ritual-")) fail(row, "invalid ritual anchor");
    const card = field(row, "card");
    if (!ts.isObjectLiteralExpression(card))
      fail(card, "expected ritual fields");
    // Preserve the existing distinction between metadata and searchable mechanics.
    const mechanics = card.properties.filter((prop) => {
      if (!ts.isPropertyAssignment(prop))
        fail(prop, "expected explicit ritual field");
      return !["name", "descriptor", "actType", "cast"].includes(
        prop.name.getText(),
      );
    });
    add(
      row,
      "ritual",
      literal(field(card, "name")),
      {
        ...rules([...mechanics, learning], presets),
        description: literal(field(card, "descriptor")),
        actionType: literal(field(card, "actType")),
        tier,
        cast: literal(field(card, "cast")),
      },
      "",
      { fragment: anchor },
    );
  }
}
