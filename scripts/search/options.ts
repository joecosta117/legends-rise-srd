import ts from "typescript";
import { normalize, routes } from "../../src/search/model.ts";
import { collectionId } from "../../src/utils/collectionId.ts";
import { contentId } from "../../src/utils/contentId.ts";
import type { AddEntry } from "./extract.ts";
import {
  type Element,
  array,
  sharedRecord,
  cardRules,
  attr,
  children,
  element,
  fail,
  field,
  list,
  literal,
  optionalField,
  rules,
  tag,
  text,
  walk,
} from "./syntax.ts";

function required(node: Element, key: string) {
  return attr(node, key) ?? fail(node, "missing " + key);
}

export function optionEntries(
  source: (path: string) => ts.SourceFile,
  presets: Map<string, string>,
  add: AddEntry,
  ancestries: ts.SourceFile,
) {
  const page = (name: string) => source("src/pages/" + name + "/index.tsx");
  function body(nodes: ts.Node[], card?: Element) {
    const data = rules(nodes, presets);
    return {
      ...data,
      // Passive options have no separate flavor text. The dialog can preview
      // mechanics directly without indexing rules twice as descriptions.
      description: (card && attr(card, "descriptor")) ?? "",
      actionType: card && attr(card, "actType"),
    };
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

  for (const classification of ["Heroic", "Legendary"]) {
    const path = "/" + classification.toLowerCase() + "-archetypes";
    const file = page(classification + "Archetypes");
    let entryLevel: number | undefined;
    walk(file, (node) => {
      if (!ts.isJsxText(node)) return;
      const match = node.text.trim().match(/^At (\d+)th level your hero/);
      if (match) entryLevel = Number(match[1]);
    });
    if (!entryLevel) fail(file, "missing archetype selection level");
    for (const row of list(file, "entries")) {
      const parent = literal(field(row, "title"));
      const fragment = collectionId(parent);
      const content = field(row, "content");
      if (!element(content)) fail(content, "expected archetype body");
      const blocks = children(content);
      const group = optionalField(row, "category");
      const context = { classification, reference: group && literal(group) };
      if (!blocks.length || tag(blocks[0]) !== "p")
        fail(content, "expected archetype introduction");
      const general = blocks.filter((b) => tag(b) !== "h3");
      const first = general.findIndex((b) => tag(b) === "FeatureHeading");
      add(
        row,
        "archetype",
        parent,
        {
          ...context,
          level: entryLevel,
          ...body(first < 0 ? general : general.slice(0, first)),
          description: body([blocks[0]]).mechanics,
        },
        "",
        { path, fragment },
      );
      let level: number | undefined;
      for (const [i, heading] of blocks.entries()) {
        if (["h4", "h5"].includes(tag(heading)))
          fail(heading, "use FeatureHeading for named features");
        if (tag(heading) !== "FeatureHeading") continue;
        const title = text(heading);
        const match = title.match(/^(.+) \((\d+)th-Level Feature\)$/);
        if (match) level = Number(match[2]);
        else if (attr(heading, "as") !== "h5")
          fail(heading, "expected level in feature heading");
        const name = match?.[1] ?? title;
        let end = i + 1;
        while (
          end < blocks.length &&
          !["FeatureHeading", "h3"].includes(tag(blocks[end]))
        )
          end++;
        const nodes = blocks.slice(i + 1, end);
        const cards = nodes.filter((b) => tag(b) === "AbilityCard");
        const same = cards.find(
          (c) => normalize(required(c, "name")) === normalize(name),
        );
        const metadata = { parent, level, ...context };
        add(
          heading,
          "archetypeFeature",
          name,
          { ...metadata, ...body(nodes, same) },
          "",
          { path, fragment: contentId(fragment, title) },
        );
        for (const card of cards) {
          if (card === same) continue;
          const ability = required(card, "name");
          add(
            card,
            "archetypeFeature",
            ability,
            { ...metadata, kind: "Archetype Ability", ...body([card], card) },
            "",
            { path, fragment: contentId(fragment, ability) },
          );
        }
      }
    }
  }

  for (const row of list(ancestries, "ancestries")) {
    const parent = literal(field(row, "name"));
    function trait(
      node: Element,
      name: string,
      classification: string | undefined,
      nodes: ts.Node[],
      card?: Element,
    ) {
      add(
        node,
        "ancestryTrait",
        name.replace(/:$/, ""),
        {
          parent,
          classification,
          kind: classification ? undefined : "Ancestry Feature",
          ...body(nodes, card),
        },
        "",
        {
          path: routes.ancestry,
          fragment: contentId(collectionId(parent), name),
        },
      );
    }
    for (const key of ["primary", "secondary", "features"]) {
      const part = optionalField(row, key);
      if (!part) continue;
      const classification =
        key === "features"
          ? undefined
          : key === "primary"
            ? "Primary Trait"
            : "Secondary Trait";
      if (element(part) && tag(part) === "AbilityCard") {
        trait(part, required(part, "name"), classification, [part], part);
        continue;
      }
      if (!ts.isJsxFragment(part))
        fail(part, "expected trait fragment or ability");
      const blocks = part.children.filter(element);
      if (!blocks.length || tag(blocks[0]) !== "FeatureHeading")
        fail(part, "expected named ancestry heading");
      for (const [i, heading] of blocks.entries()) {
        if (tag(heading) !== "FeatureHeading") continue;
        let end = i + 1;
        while (end < blocks.length && tag(blocks[end]) !== "FeatureHeading")
          end++;
        trait(heading, text(heading), classification, blocks.slice(i + 1, end));
      }
      walk(part, (n) => {
        if (element(n) && tag(n) === "FeatureHeading" && attr(n, "as") === "b")
          trait(n, text(n), "Trait Choice", [n.parent]);
      });
    }
  }

  // Follow only arrays mapped into the published theme tabs.
  const arrays = new Map<string, ts.Expression>();
  walk(page("ThemeTalents"), (node) => {
    if (ts.isVariableDeclaration(node) && node.initializer)
      arrays.set(node.name.getText(), node.initializer);
    if (
      !ts.isCallExpression(node) ||
      !ts.isPropertyAccessExpression(node.expression) ||
      node.expression.name.text !== "map"
    )
      return;
    const key = node.expression.expression.getText();
    if (key === "themes") return;
    const match = key.match(/^([a-z]+)T([123])Talents$/);
    const data = arrays.get(key);
    if (!match || !data) fail(node, "expected themeT1Talents style binding");
    const theme = match[1][0].toUpperCase() + match[1].slice(1);
    for (const row of array(data)) {
      const name = literal(field(row, "title"));
      add(
        row,
        "themeTalent",
        name,
        { theme, tier: Number(match[2]), ...body([field(row, "content")]) },
        "",
        { path: routes.themeTalent, fragment: contentId(match[1], name) },
      );
    }
  });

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
