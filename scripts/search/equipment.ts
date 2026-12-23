import { bladeEffect } from "../../src/content/equipment/weaponText.ts";
import { hazardProficiency } from "../../src/components/Hazard/proficiency.ts";
import ts from "typescript";
import type { AddEntry } from "./extract.ts";
import {
  bindPrices,
  cardFields,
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
  type Element,
} from "./syntax.ts";
import { collectionId } from "../../src/utils/collectionId.ts";
import { contentId } from "../../src/utils/contentId.ts";
import { normalize, routes } from "../../src/search/model.ts";

function required(node: Element, key: string) {
  return attr(node, key) ?? fail(node, "missing " + key);
}

export function equipmentEntries(
  source: (file: string) => ts.SourceFile,
  presets: Map<string, string>,
  add: AddEntry,
) {
  const page = (name: string) => {
    const file = source("src/pages/" + name + "/index.tsx");
    bindPrices(file, source("src/content/equipment/prices.ts"));
    return file;
  };
  const collection = (name: string) =>
    list(source("src/content/equipment/" + name + ".tsx"), name);
  const prose = (node: ts.Node) =>
    rules([node], presets).mechanics.replace(/\s+/g, " ").trim();

  for (const [section, path] of [
    ["Armor", "/armor"],
    ["Weapons", "/weapons"],
    ["Other Goods", "/other-goods"],
    ["Mounts", "/mounts"],
  ]) {
    const file = page(section);
    const costs = new Map<number, string>();
    let base = "";
    let illustration: RegExpMatchArray | null = null;
    walk(file, (n) => {
      if (!element(n)) return;
      if (tag(n) === "p") {
        const price = prose(n).match(
          /All (?:constructed weapons|armor) unless .*? gold\./,
        );
        if (price) base = price[0];
        if (section === "Weapons") {
          illustration ??= prose(n).match(
            /For example, a (.+?) could be (.+?)\./i,
          );
        }
      }
    });
    if (["Armor", "Weapons"].includes(section) && !base)
      fail(file, "missing default equipment tier and price");
    const tables =
      section === "Armor"
        ? ["armor"]
        : section === "Weapons"
          ? ["weapons", "groups"]
          : section === "Mounts"
            ? ["mountCosts"]
            : ["goods"];
    for (const table of tables) {
      for (const row of collection(table)) {
        const name = literal(field(row, "name"));
        const destination = { path, fragment: contentId("item", name) };
        const value = (key: string) => {
          const v = field(row, key);
          return ts.isNumericLiteral(v) ? v.text : prose(v);
        };
        if (section === "Weapons") {
          const examples = value("examples");
          // Weapon Creativity also illustrates a type/group combination in prose.
          const extra =
            illustration &&
            normalize(illustration[1]).includes(
              normalize(name).replace(/s$/, ""),
            )
              ? illustration[2]
              : "";
          const type = table === "weapons";
          const constructed =
            type && value("id") !== "item.weapons.natural-melee";
          const details = type
            ? [
                value("damage") + " physical damage",
                "Range " + value("range"),
                "Hands " + value("hands"),
              ].join(" · ")
            : "Critical Effect: " +
              (optionalField(row, "damagePerTier")
                ? bladeEffect(Number(value("damagePerTier")))
                : value("critical"));
          add(
            row,
            type ? "equipment" : "property",
            name,
            {
              classification: type ? "Weapon Type" : "Weapon Group",
              aliases: [...examples.split(/,\s*/), extra].filter(Boolean),
              description: [examples, extra].filter(Boolean).join(" · "),
              mechanics: [details, constructed && base]
                .filter(Boolean)
                .join("\n"),
            },
            "",
            destination,
          );
        } else if (section === "Armor") {
          const other = value("other");
          add(
            row,
            "equipment",
            name,
            {
              classification: "Armor Type",
              description: [value("defense"), other !== "-" && other]
                .filter(Boolean)
                .join(" · "),
              mechanics: [value("description"), base].join("\n"),
            },
            "",
            destination,
          );
        } else {
          const gold = value("gold");
          const tier = Number(value("tier")) || undefined;
          const cost = /^\d+$/.test(gold) ? gold + " gold" : "Gold: " + gold;
          if (section === "Mounts" && tier && gold !== "Special")
            costs.set(tier, cost);
          add(
            row,
            "equipment",
            name,
            {
              tier,
              classification: section,
              description: optionalField(row, "description")
                ? value("description")
                : cost,
              mechanics: [cost, !tier && value("tier")]
                .filter(Boolean)
                .join("\n"),
            },
            "",
            destination,
          );
        }
      }
    }
    if (section === "Mounts") {
      for (const row of collection("mounts")) {
        const n = field(row, "creature");
        if (!element(n) || tag(n) !== "Mount") fail(n, "expected mount");
        const fullName = required(n, "name");
        const match = fullName.match(/^(.+) \(Tier (\d+) Mount\)$/);
        if (!match) fail(n, "expected named tiered mount");
        const tier = Number(match[2]);
        const data = rules([n], presets);
        const stats = [
          "HP " + required(n, "hp"),
          "Guard " + required(n, "guard"),
          "Spirit " + required(n, "spirit"),
          "PB +" + required(n, "pb"),
        ];
        add(
          n,
          "equipment",
          match[1],
          {
            fullName,
            tier,
            classification: "Mount",
            creatureType: required(n, "type"),
            description: costs.get(tier) ?? fail(n, "missing mount price"),
            ...data,
            mechanics: [...stats, data.mechanics].join("\n"),
          },
          "",
          { path, fragment: contentId("mount", fullName) },
        );
      }
    }
  }
  for (const section of ["Consumables", "Relics"]) {
    const file = page(section);
    const prices = new Map<number, string>();

    walk(file, (n) => {
      if (element(n) && tag(n) === "li") {
        const price = prose(n).match(/^Tier (\d+): (\d+ gold)$/);
        if (price) prices.set(Number(price[1]), price[2]);
      }
    });
    walk(file, (tab) => {
      if (!element(tab) || tag(tab) !== "EquipmentTab") return;
      const label = required(tab, "label");
      const [title] = children(tab);
      if (!title || tag(title) !== "h2")
        fail(tab, "expected equipment section heading");
      const path = section === "Relics" ? routes.magicItem : "/consumables";
      const root = collectionId(label);
      const price = (tier: number) =>
        prices.get(tier) ?? fail(tab, "missing price for tier " + tier);
      if (section === "Consumables") {
        const tier = Number(label.match(/^Tier (\d+)$/)?.[1]);
        for (const node of collection("consumables")) {
          if (Number(field(node, "tier").getText()) !== tier) continue;
          const name = literal(field(node, "name"));
          const content = field(node, "body");
          const data = rules([content], presets);
          add(
            node,
            "magicItem",
            name,
            {
              tier,
              classification: "Consumable",
              description: "",
              ...data,
              mechanics: data.mechanics + "\n" + price(tier),
            },
            "",
            { path, fragment: contentId(root, name) },
          );
        }
        return;
      }
      const heading = text(title);
      const key =
        new Map([
          ["Armor", "relicArmor"],
          ["Weapons", "relicWeapons"],
          ["Implements", "relicImplements"],
          ["Other Items", "relicOther"],
        ]).get(label) ?? fail(tab, "unknown relic collection");
      for (const row of collection(key)) {
        const name = literal(field(row, "name")),
          tier = Number(field(row, "tier").getText());
        const anchor = optionalField(row, "anchor");
        const fragment = anchor ? literal(anchor) : contentId(root, name);
        const intro = optionalField(row, "description"),
          ability = optionalField(row, "ability");
        const card = ability && field(ability, "card");
        const fields = ability ? cardFields(ability, true) : [];
        let body = optionalField(row, "body");
        if (body && ts.isIdentifier(body)) {
          const name = body.text;
          body =
            row
              .getSourceFile()
              .statements.filter(ts.isVariableStatement)
              .flatMap((statement) => [
                ...statement.declarationList.declarations,
              ])
              .find((d) => d.name.getText() === name)?.initializer ??
            fail(body, "unknown shared effect");
        }
        const data = rules([body, ...fields], presets);
        const actionType = card && literal(field(card, "actType"));
        add(
          row,
          "magicItem",
          name,
          {
            tier,
            classification: heading,
            description: intro ? prose(intro) : "",
            ...data,
            actionType,
            mechanics: data.mechanics + "\n" + price(tier),
          },
          "",
          { path, fragment },
        );
        if (card) {
          const ability = literal(field(card, "name"));
          if (normalize(ability) === normalize(name)) continue;
          add(
            card,
            "magicItem",
            ability,
            {
              kind: "Relic Ability",
              parent: name,
              tier,
              classification: heading,
              actionType,
              description: literal(field(card, "descriptor")),
              ...rules(fields, presets),
            },
            "",
            { path, fragment: contentId(fragment, ability) },
          );
        }
      }
    });
  }
  for (const row of list(
    source("src/pages/Hazards/hazardList.tsx"),
    "HazardList",
  )) {
    const get = (key: string) => literal(field(row, key));
    const block = field(row, "statBlock");
    if (!element(block) || tag(block) !== "Hazard")
      fail(block, "expected hazard stat block");
    const data = rules(
      [block, optionalField(row, "secondaryMonster")],
      presets,
    );
    const tier = Number(get("tier"));
    if (!Number.isInteger(tier)) fail(row, "invalid hazard tier");
    add(row, "hazard", get("name"), {
      tier,
      kind: "Hazard",
      threat: get("threat"),
      description: get("description"),
      ...data,
      mechanics: [
        "Countdown Die " + required(block, "countdown"),
        "PB +" + hazardProficiency(required(block, "tier")),
        "Consequence: " + required(block, "consequence"),
        data.mechanics,
      ].join("\n"),
    });
  }
}
