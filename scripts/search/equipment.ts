import { hazardProficiency } from "../../src/components/Hazard/proficiency.ts";
import ts from "typescript";
import type { AddEntry } from "./extract.ts";
import {
  array,
  attr,
  children,
  element,
  fail,
  field,
  list,
  literal,
  optionalField,
  prop,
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
  const page = (name: string) => source("src/pages/" + name + "/index.tsx");
  const prose = (node: ts.Node) =>
    rules([node], presets).mechanics.replace(/\s+/g, " ").trim();

  for (const [section, path] of [
    ["Armor", "/armor"],
    ["Weapons", "/weapons"],
    ["Other Goods", "/other-goods"],
    ["Mounts", "/mounts"],
  ]) {
    const file = page(section);
    const notes = new Map<string, string>();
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
      if (!["h4", "h2"].includes(tag(n)) || !element(n.parent)) return;
      const blocks = children(n.parent);
      const next = blocks[blocks.indexOf(n) + 1];
      if (next && tag(next) === "p") notes.set(text(n), prose(next));
    });
    if (["Armor", "Weapons"].includes(section) && !base)
      fail(file, "missing default equipment tier and price");
    walk(file, (n) => {
      if (!element(n)) return;
      if (tag(n) === "Mount") {
        const fullName = required(n, "name");
        const match = fullName.match(/^(.+) \(Tier (\d+) Mount\)$/);
        if (!match) fail(n, "expected named tiered mount");
        const tier = Number(match[2]);
        const data = rules([n], presets);
        const stats = [
          "HP " + required(n, "hp"),
          "Guard " + required(n, "evn"),
          "Spirit " + required(n, "res"),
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
        return;
      }
      if (tag(n) !== "ScrollableTable") return;
      const [head, table] = children(n);
      if (!table || tag(table) !== "tbody")
        fail(n, "expected equipment table body");
      const headerRow = children(head)[0];
      if (!headerRow) fail(head, "missing equipment table headers");
      const headers = children(headerRow).map(text);

      for (const row of children(table)) {
        if (tag(row) !== "EquipmentRow") fail(row, "expected EquipmentRow");
        const name = required(row, "name");
        const cells = children(row).map(prose);
        if (cells.length !== headers.length - 1)
          fail(row, "equipment column count mismatch");
        const destination = { path, fragment: contentId("item", name) };
        const values = new Map(
          headers.slice(1).map((key, i) => [key, cells[i]]),
        );
        const value = (key: string) =>
          values.get(key) ?? fail(row, "missing " + key + " column");
        if (section === "Weapons") {
          const examples = value("Examples");
          // Weapon Creativity also illustrates a type/group combination in prose.
          const extra =
            illustration &&
            normalize(illustration[1]).includes(
              normalize(name).replace(/s$/, ""),
            )
              ? illustration[2]
              : "";
          const type = headers[0] === "Weapon Type";
          const details = type
            ? [
                value("Damage") + " physical damage",
                "Range " + value("Range"),
                "Hands " + value("Hands"),
              ].join(" · ")
            : "Critical Effect: " + value("Critical Effect");
          add(
            row,
            type ? "equipment" : "property",
            name,
            {
              classification: headers[0],
              aliases: [...examples.split(/,\s*/), extra].filter(Boolean),
              description: [examples, extra].filter(Boolean).join(" · "),
              mechanics: [details, type && base].filter(Boolean).join("\n"),
            },
            "",
            destination,
          );
        } else if (section === "Armor") {
          const other = value("Other");
          add(
            row,
            "equipment",
            name,
            {
              classification: headers[0],
              description: [value("Defense Bonus"), other !== "-" && other]
                .filter(Boolean)
                .join(" · "),
              mechanics: [notes.get(name) ?? notes.get(name + "s"), base].join(
                "\n",
              ),
            },
            "",
            destination,
          );
        } else {
          const gold = value("Gold");
          const tier = Number(value("Item Tier")) || undefined;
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
              description:
                values.get("Description") ?? notes.get("Mount " + name) ?? cost,
              mechanics: [cost, !tier && value("Item Tier")]
                .filter(Boolean)
                .join("\n"),
            },
            "",
            destination,
          );
        }
      }
    });
  }

  for (const section of ["Consumables", "Relics"]) {
    const file = page(section);
    const prices = new Map<number, string>();
    const arrays = new Map<string, ts.Expression>();
    walk(file, (n) => {
      if (ts.isVariableDeclaration(n) && n.initializer)
        arrays.set(n.name.getText(), n.initializer);
      if (element(n) && tag(n) === "li") {
        const price = prose(n).match(/^Tier (\d+): (\d+ gold)$/);
        if (price) prices.set(Number(price[1]), price[2]);
      }
    });
    walk(file, (tab) => {
      if (!element(tab) || tag(tab) !== "EquipmentTab") return;
      const label = required(tab, "label");
      const [title, ...items] = children(tab);
      if (!title || tag(title) !== "h2")
        fail(tab, "expected equipment section heading");
      const path = section === "Relics" ? routes.magicItem : "/consumables";
      const root = collectionId(label);
      const price = (tier: number) =>
        prices.get(tier) ?? fail(tab, "missing price for tier " + tier);
      if (section === "Consumables") {
        const tier = Number(label.match(/^Tier (\d+)$/)?.[1]);
        for (const node of items) {
          if (tag(node) !== "InfoAccordion")
            fail(node, "expected consumable accordion");
          const name = required(node, "title");
          const content =
            prop(node, "content") ?? fail(node, "missing consumable content");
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
      let found = false;
      walk(tab, (node) => {
        if (
          !ts.isCallExpression(node) ||
          !ts.isPropertyAccessExpression(node.expression) ||
          node.expression.name.text !== "map"
        )
          return;
        const binding = arrays.get(node.expression.expression.getText());
        if (!binding || node.parent.parent !== tab) return;
        found = true;
        array(binding).forEach((rows, i) => {
          const tier = i + 1;
          for (const row of array(rows)) {
            const name = literal(field(row, "title"));
            const content = field(row, "content");
            if (!element(content)) fail(content, "expected relic body");
            const fragment = contentId(root, name);
            const blocks = children(content);
            const intro = blocks.find(
              (b) => attr(b, "className") === "item__description",
            );
            const cards = blocks.filter((b) => tag(b) === "AbilityCard");
            const data = rules(
              blocks.filter((b) => b !== intro),
              presets,
            );
            add(
              row,
              "magicItem",
              name,
              {
                tier,
                classification: heading,
                description: intro ? prose(intro) : "",
                ...data,
                actionType: cards[0] && attr(cards[0], "actType"),
                mechanics: data.mechanics + "\n" + price(tier),
              },
              "",
              { path, fragment },
            );
            for (const card of cards) {
              const ability = required(card, "name");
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
                  actionType: attr(card, "actType"),
                  description: attr(card, "descriptor") ?? "",
                  ...rules([card], presets),
                },
                "",
                { path, fragment: contentId(fragment, ability) },
              );
            }
          }
        });
      });
      if (!found) fail(tab, "missing tiered relic array");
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
