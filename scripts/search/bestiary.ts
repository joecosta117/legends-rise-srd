import { hazardProficiency } from "../../src/components/Hazard/proficiency.ts";
import ts from "typescript";
import { strikeText } from "../../src/content/bestiary/strike.ts";
import type { AddEntry } from "./extract.ts";
import {
  array,
  fail,
  field,
  list,
  literal,
  optionalField,
  rules,
} from "./syntax.ts";

type Source = (path: string) => ts.SourceFile;
const root = "src/content/bestiary/";

function number(node: ts.Node) {
  if (!ts.isNumericLiteral(node)) fail(node, "expected number");
  return Number(node.text);
}

function strike(node: ts.Node) {
  const text = optionalField(node, "text");
  if (text) return literal(text);
  const zones = optionalField(node, "zones");
  return strikeText({
    id: literal(field(node, "id")),
    amount: number(field(node, "amount")),
    damageType: literal(field(node, "damageType")),
    zones: zones && number(zones),
  });
}

// Keep the legacy excerpt order, including nested records, without indexing
// IDs, roll flags, tactics, or metadata as searchable rule text.
function mechanics(block: ts.Node, traits: ts.SourceFile) {
  const parts: (ts.Node | string)[] = [];
  if (!ts.isObjectLiteralExpression(block)) fail(block, "expected stat block");
  for (const prop of block.properties) {
    if (!ts.isPropertyAssignment(prop)) fail(prop, "expected field");
    const key = prop.name.getText();
    if (["name", "speeds", "vision", "resistances", "weaknesses"].includes(key))
      parts.push(prop);
    if (key === "melee" || key === "ranged")
      parts.push(strike(prop.initializer));
    if (
      ![
        "traits",
        "actions",
        "maneuvers",
        "freeActions",
        "reactions",
        "bossActions",
      ].includes(key)
    )
      continue;
    for (const item of array(prop.initializer)) {
      let record: ts.Node = item;
      if (ts.isIdentifier(item)) {
        const declaration = traits.statements
          .filter(ts.isVariableStatement)
          .flatMap((s) => Array.from(s.declarationList.declarations))
          .find((d) => d.name.getText() === item.text);
        const init = declaration?.initializer;
        if (
          !init ||
          !ts.isSatisfiesExpression(init) ||
          !ts.isAsExpression(init.expression)
        )
          fail(item, "unknown shared trait");
        record = init.expression.expression;
      }
      if (!ts.isObjectLiteralExpression(record))
        fail(record, "expected trait or ability");
      for (const part of record.properties) {
        if (!ts.isPropertyAssignment(part))
          fail(part, "expected explicit field");
        if (!["id", "attackRoll"].includes(part.name.getText()))
          parts.push(part);
      }
    }
  }
  return parts;
}

function entryRules(
  row: ts.Node,
  traits: ts.SourceFile,
  presets: Map<string, string>,
) {
  const additional = optionalField(row, "additional");
  const blocks = [
    field(row, "primary"),
    ...(additional ? array(additional) : []),
  ];
  return rules(
    blocks.flatMap((b) => mechanics(b, traits)),
    presets,
  );
}

export function hazardEntries(
  source: Source,
  presets: Map<string, string>,
  add: AddEntry,
) {
  const traits = source(root + "traits.tsx");
  for (const row of list(source(root + "hazards.tsx"), "hazards")) {
    const block = field(row, "primary");
    const tier = number(field(block, "tier"));
    const data = entryRules(row, traits, presets);
    add(
      row,
      "hazard",
      literal(field(block, "name")),
      {
        tier,
        kind: "Hazard",
        threat: literal(field(block, "threat")),
        description: literal(field(row, "description")),
        ...data,
        mechanics: [
          "Countdown Die " + literal(field(block, "countdown")),
          "PB +" + hazardProficiency(String(tier)),
          "Consequence: " + literal(field(block, "consequence")),
          data.mechanics,
        ].join("\n"),
      },
      "",
      { fragment: literal(field(row, "anchor")) },
    );
  }
}

function sharedFamily(
  family: string,
  source: Source,
  presets: Map<string, string>,
  add: AddEntry,
) {
  const file = source(root + "monsters/" + family + ".tsx");
  const traits = source(root + "traits.tsx");
  for (const row of list(file, family)) {
    const block = field(row, "primary");
    const role = optionalField(block, "role");
    add(
      row,
      "monster",
      literal(field(block, "name")),
      {
        tier: number(field(block, "tier")),
        creatureType: array(field(block, "types")).map(literal).join(" "),
        role: role ? literal(role) : "",
        threat: literal(field(block, "threat")),
        description: literal(field(row, "description")),
        ...entryRules(row, traits, presets),
      },
      "",
      { fragment: literal(field(row, "anchor")) },
    );
  }
}

export function monsterEntries(
  source: Source,
  presets: Map<string, string>,
  add: AddEntry,
) {
  const catalog = source(root + "monsters/index.ts");
  for (const item of list(catalog, "monsters")) {
    if (!ts.isSpreadElement(item) || !ts.isIdentifier(item.expression))
      fail(item, "expected a monster family spread");
    sharedFamily(item.expression.text, source, presets, add);
  }
}
