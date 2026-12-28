import { dualPackages, packageLines } from "../../src/content/dualClass.ts";
import { encounterValues } from "../../src/content/encounterRules.ts";
import ts from "typescript";
import { adjustmentRows, tierRows } from "../../src/content/monsterCreation.ts";
import type { AddEntry } from "./extract.ts";
import { contentId } from "../../src/utils/contentId.ts";
import {
  bindEncounterValues,
  type Element,
  array,
  cardRules,
  sharedRecord,
  attr,
  children,
  element,
  fail,
  field,
  list,
  literal,
  prop,
  rules,
  tag,
  text,
  walk,
} from "./syntax.ts";

// Only published routes. Collection pages contribute their introductory
// rules and marked sections, never the options handled by other adapters.
const pages = {
  RulesPage: "/rules",
  RollingRules: "/rules/rolling",
  Adventuring: "/rules/adventuring",
  CombatRules: "/rules/combat",
  SkillRules: "/rules/skills",
  MagicRules: "/rules/magic",
  WealthRules: "/rules/gold",
  Conditions: "/conditions",
  CombatActs: "/combat-abilities",
  ReadingAbilities: "/abilities-and-keywords",
  HeroCreationSteps: "/hero-creation-steps",
  Classes: "/classes",
  Ancestries: "/ancestries",
  HeroicArchetypes: "/heroic-archetypes",
  LegendaryArchetypes: "/legendary-archetypes",
  ThemeTalents: "/theme-talents",
  FightingStyles: "/fighting-styles",
  BattleSpells: "/battle-spells",
  Armor: "/armor",
  Weapons: "/weapons",
  Mounts: "/mounts",
  "Other Goods": "/other-goods",
  Consumables: "/consumables",
  Relics: "/relics",
  OptionalRules: "/optional-rules",
  GMGuidance: "/gm-advice",
  BuildingMonsters: "/building-threats",
  Companions: "/companions",
  EncounterDesign: "/encounters",
  Monsters: "/monsters",
  Hazards: "/hazards",
};
const gm = new Set([
  "GMGuidance",
  "EncounterDesign",
  "BuildingMonsters",
  "Companions",
  "OptionalRules",
  "Monsters",
  "Hazards",
]);
const heading = (node: Element) => /^h[1-6]$/.test(tag(node));
// A literal id on a heading, definition, panel, table or row opts it in.
// The route owns this stable identifier, so editing a title does not break links.
// Dynamic ids on mapped options belong to their structured adapters.
function anchor(node: Element) {
  const id = prop(node, "id");
  return id && ts.isStringLiteral(id) ? id.text : undefined;
}
function need(node: Element, key: string) {
  return attr(node, key) ?? fail(node, "missing " + key);
}

export function ruleEntries(
  source: (path: string) => ts.SourceFile,
  presets: Map<string, string>,
  add: AddEntry,
) {
  const prose = (node: ts.Node) =>
    rules([node], presets).mechanics.replace(/\s+/g, " ").trim();
  // Keep paragraphs and table rows separate for readable mechanical excerpts.
  function body(nodes: Element[]): string {
    return nodes
      .flatMap((n) => {
        if (anchor(n)) return [];
        if (
          ["ul", "ol", "tbody", "thead", "ScrollableTable", "div"].includes(
            tag(n),
          )
        )
          return body(children(n));
        if (tag(n) === "tr") return children(n).map(prose).join(" · ");
        if (["p", "li", "blockquote", "span"].includes(tag(n)) || heading(n))
          return prose(n);
        return [];
      })
      .filter(Boolean)
      .join("\n");
  }
  for (const [page, path] of Object.entries(pages)) {
    const file = source("src/pages/" + page + "/index.tsx");
    if (page === "EncounterDesign") bindEncounterValues(file, encounterValues);
    const bindings = new Map<string, ts.Expression>();
    const targets: Element[] = [];
    function bind(n: ts.Node) {
      if (ts.isVariableDeclaration(n) && n.initializer)
        bindings.set(
          n.name.getText(),
          ts.isParenthesizedExpression(n.initializer)
            ? n.initializer.expression
            : n.initializer,
        );
    }
    if (page === "HeroCreationSteps")
      walk(source("src/content/experiences.tsx"), bind);
    walk(file, (n) => {
      bind(n);
      if (element(n) && anchor(n)) targets.push(n);
      if (
        page === "ReadingAbilities" &&
        element(n) &&
        tag(n) === "ul" &&
        children(n).some(anchor)
      ) {
        for (const item of children(n)) {
          if (!anchor(item)) fail(item, "missing definition id");
        }
      }
    });
    const titleNode =
      targets.find((n) => tag(n) === "h1") ??
      fail(file, "missing anchored page title");
    const title = text(titleNode);
    const themes =
      page === "ThemeTalents"
        ? list(source("src/content/themes/index.ts"), "themes").map(
            sharedRecord,
          )
        : [];
    const category = gm.has(page) ? "gmRule" : "rule";
    function records(key: string) {
      return array(bindings.get(key) ?? fail(file, "missing " + key));
    }
    for (const node of targets) {
      const fragment = anchor(node)!;
      const destination = { path, fragment };
      const type = tag(node);
      const isPage = node === titleNode;
      let name: string;
      let mechanics = "";
      let description = "";
      let fullName: string | undefined;
      let reference: string | undefined;
      let kind: string | undefined;
      const siblings = element(node.parent) ? children(node.parent) : [];
      const index = siblings.indexOf(node);
      const level = heading(node) ? Number(type[1]) : 7;
      for (let i = index - 1; i >= 0; i--) {
        const prev = siblings[i];
        if (heading(prev) && Number(tag(prev)[1]) < level && anchor(prev)) {
          if (tag(prev) !== "h1") reference = text(prev);
          break;
        }
      }
      // Building Monsters maps these rows from the same rules as the generator.
      const adjustments =
        page === "BuildingMonsters" &&
        (fragment === "rules/monster-roles" ||
          fragment === "rules/threat-levels")
          ? adjustmentRows[fragment]
          : undefined;
      if (heading(node)) {
        name = text(node);
        const blocks: Element[] = [];
        for (const next of siblings.slice(index + 1)) {
          if (heading(next) && !(page === "GMGuidance" && tag(next) === "h4"))
            break;
          if (
            tag(next) === "InfoAccordion" ||
            tag(next) === "EquipmentTabs" ||
            tag(next) === "Bestiary"
          )
            break;
          blocks.push(next);
        }
        if (isPage) {
          const intro = blocks.find((b) => tag(b) === "p");
          description = intro ? prose(intro) : "";
          mechanics = body(
            blocks.filter((b) => b !== intro && tag(b) !== "ScrollableTable"),
          );
          if (themes.length)
            mechanics = [
              ...themes.map(
                (theme) =>
                  literal(field(theme, "name")) +
                  ": " +
                  literal(field(theme, "summary")),
              ),
              mechanics,
            ].join("\n");
          kind = gm.has(page) ? "GM Rules" : "Rules";
        } else mechanics = body(blocks);
        // The section defines the emphasized term, e.g. "safe rest" under Resting.
        if (
          ["resting", "organization", "rules/target-number"].includes(fragment)
        ) {
          const term =
            blocks[0] && children(blocks[0]).find((b) => tag(b) === "b");
          if (term) fullName = text(term);
        }
        for (let p: ts.Node | undefined = node.parent; p; p = p.parent) {
          if (element(p) && tag(p) === "InfoAccordion") {
            reference = need(p, "title");
            if (!fragment.startsWith(anchor(p) + "/"))
              fail(node, "heading outside parent destination");
            break;
          }
        }
      } else if (type === "InfoAccordion") {
        name = need(node, "title");
        const value = prop(node, "content");
        if (!value || !ts.isJsxExpression(value) || !value.expression)
          fail(node, "expected accordion content");
        const content =
          bindings.get(value.expression.getText()) ?? value.expression;
        if (!element(content)) fail(content, "expected rule panel");
        const blocks = children(content);
        const boundary = blocks.findIndex((b) => heading(b) && anchor(b));
        mechanics =
          tag(content) === "div"
            ? body(boundary < 0 ? blocks : blocks.slice(0, boundary))
            : prose(content);
        // Panels that only group child destinations do not need a second result.
        if (!mechanics && blocks.some(anchor)) continue;
      } else if (type === "li" || type === "p") {
        const first = children(node)[0] ?? fail(node, "empty definition");
        const label = tag(first) === "span" ? children(first)[0] : first;
        if (!label || tag(label) !== "b")
          fail(node, "expected bold definition");
        name = text(label).replace(/:$/, "");
        mechanics = prose(node)
          .slice(name.length)
          .replace(/^\s*:\s*/, "");
        if (/ \([A-Z]{3}\)$/.test(name)) {
          fullName = name;
          name = name.split(" (")[0];
        }
        if (fragment.includes("/damage-types-in-detail/")) {
          name += " Damage";
          reference = "Damage Types";
        } else if (fragment.startsWith("rules/death/")) {
          add(
            node,
            "generalAction",
            name,
            {
              parent: title,
              actionType: "Death Action",
              description: "",
              mechanics,
            },
            "",
            destination,
          );
          continue;
        } else if (fragment.startsWith("rules/keywords/")) {
          add(
            node,
            "keyword",
            name,
            { parent: title, description: "", mechanics },
            "",
            destination,
          );
          continue;
        } else if (
          type === "li" &&
          element(node.parent) &&
          element(node.parent.parent)
        ) {
          const list = node.parent;
          const blocks = children(node.parent.parent);
          const section = blocks
            .slice(0, blocks.indexOf(list))
            .reverse()
            .find(heading);
          if (section) reference = text(section);
        }
      } else if (
        type === "ScrollableTable" &&
        page === "BuildingMonsters" &&
        (adjustments || fragment === "rules/monster-tiers")
      ) {
        name = need(node, "label");
        mechanics = adjustments
          ? adjustments.map((row) => row[0]).join(", ")
          : [
              body(children(node)),
              ...tierRows.map((row) => row.join(" · ")),
            ].join("\n");
      } else if (type === "ScrollableTable") {
        name = need(node, "label");
        const rows = children(node)
          .filter((b) => tag(b) === "tbody")
          .flatMap(children);
        mechanics =
          rows.length && rows.every(anchor)
            ? rows.map((row) => text(children(row)[0])).join(", ")
            : body(children(node));
      } else if (type === "tr") {
        const table = node.parent.parent;
        if (!element(table) || tag(table) !== "ScrollableTable")
          fail(node, "expected reference table");
        reference = need(table, "label");
        const head =
          children(table).find((b) => tag(b) === "thead") ??
          fail(table, "missing reference table header");
        const header =
          children(head)[0] ?? fail(head, "empty reference table header");
        const columns = children(header).map(text);
        const [first, ...cells] = children(node);
        if (!first || columns.length !== cells.length + 1)
          fail(node, "reference table column mismatch");
        name = text(first);
        mechanics = cells
          .map((cell, i) => columns[i + 1] + ": " + prose(cell))
          .join("\n");
      } else fail(node, "unsupported rules anchor");
      add(
        node,
        category,
        name,
        {
          parent: isPage ? undefined : title,
          reference,
          kind,
          description,
          fullName,
          aliases:
            path === "/classes" && fragment === "rules/leveling-up"
              ? ["Character Advancement"]
              : undefined,
          mechanics: mechanics || undefined,
        },
        "",
        destination,
      );
      if (page === "Classes" && fragment === "rules/mythical-talents") {
        for (const talent of list(
          source("src/content/mythicalTalents.tsx"),
          "mythicalTalents",
        )) {
          const slug = literal(field(talent, "id")).replace(".", "-");
          add(
            talent,
            category,
            literal(field(talent, "name")),
            {
              parent: title,
              reference: name,
              description: "",
              mechanics: prose(field(talent, "body")),
            },
            "",
            { path, fragment: fragment + "/" + slug },
          );
        }
      }
      if (adjustments) {
        const header =
          children(node).find((b) => tag(b) === "thead") ??
          fail(node, "missing header");
        const columns = children(children(header)[0]).map(text);
        for (const [label, ...values] of adjustments) {
          add(
            node,
            category,
            label,
            {
              parent: title,
              reference: name,
              description: "",
              mechanics: values
                .map((v, i) => columns[i + 1] + ": " + v)
                .join("\n"),
            },
            "",
            { path, fragment: fragment + "/" + label.toLowerCase() },
          );
        }
      }
    }
    for (const theme of themes) {
      add(
        theme,
        "rule",
        literal(field(theme, "name")) + " Theme",
        {
          parent: title,
          description: "",
          mechanics: literal(field(theme, "description")),
        },
        "",
        { path, fragment: literal(field(theme, "anchor")) + "/overview" },
      );
    }
    if (page === "OptionalRules") {
      for (const row of dualPackages) {
        const name = row.title;
        add(
          file,
          category,
          name,
          {
            parent: title,
            reference: "Dual Classing",
            description: "",
            mechanics: [row.intro, ...packageLines(row)].join(" "),
          },
          "",
          { path, fragment: contentId("dual-class", name) },
        );
      }
    }
    if (page === "CombatActs") {
      for (const key of ["actionsContent", "maneuversContent"]) {
        for (const ref of records(key)) {
          const row = sharedRecord(ref);
          const fragment = literal(field(row, "anchor"));
          const {
            name,
            data: { actionType, description, ...mechanics },
          } = cardRules(row, presets);
          add(
            row,
            "generalAction",
            name,
            { parent: title, actionType, description, ...mechanics },
            "",
            {
              path,
              fragment,
            },
          );
        }
      }
    }
    if (page === "Conditions") {
      for (const row of records("conditionContent")) {
        const name = literal(field(row, "title"));
        const fragment = literal(field(row, "id"));
        const content = field(row, "content");
        if (!element(content)) fail(content, "expected rules content");
        add(
          row,
          "condition",
          name,
          { description: "", ...rules([content], presets) },
          "",
          { path, fragment },
        );
      }
    }
  }
}
