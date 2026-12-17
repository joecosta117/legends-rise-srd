import ts from "typescript";
import { contentId } from "../../src/utils/contentId.ts";
import type { SearchCategory, SearchEntry } from "../../src/search/model.ts";
import { description, fail, literal, rules } from "./syntax.ts";

type Element = ts.JsxElement | ts.JsxSelfClosingElement;
function element(node: ts.Node): node is Element {
  return ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node);
}
function opening(node: Element) {
  return ts.isJsxElement(node) ? node.openingElement : node;
}
function tag(node: Element) {
  return opening(node).tagName.getText();
}
function children(node: Element) {
  return ts.isJsxElement(node) ? node.children.filter(element) : [];
}
function prop(node: Element, key: string) {
  for (const attribute of opening(node).attributes.properties) {
    if (ts.isJsxAttribute(attribute) && attribute.name.getText() === key)
      return attribute.initializer;
  }
}
function attr(node: Element, key: string) {
  const value = prop(node, key);
  return value && literal(value);
}
function text(node: Element) {
  return description(node).replace(/\s+/g, " ").trim();
}
function walk(node: ts.Node, visit: (node: ts.Node) => void) {
  visit(node);
  ts.forEachChild(node, (child) => walk(child, visit));
}

type RecordSource = {
  node: Element;
  category: SearchCategory;
  name: string;
  path: string;
  fragment: string;
  metadata: Omit<
    SearchEntry,
    "name" | "normalizedName" | "href" | "category" | "id"
  >;
};
const options = new Set([
  "SubclassAccordion",
  "AbilityCard",
  "AbilityTalent",
  "TalentAccordion",
  "FeatureHeading",
  "InfoAccordion",
]);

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
    const sections = new Map<string, Element>();
    const variables = new Map<string, ts.Expression>();
    let theme: string | undefined;
    walk(page, (node) => {
      if (ts.isVariableDeclaration(node) && node.initializer)
        variables.set(node.name.getText(), node.initializer);
      if (
        ts.isBinaryExpression(node) &&
        node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken &&
        ts.isBinaryExpression(node.left) &&
        node.left.left.getText() === "section"
      ) {
        const section = literal(node.left.right);
        const body = ts.isParenthesizedExpression(node.right)
          ? node.right.expression
          : node.right;
        if (!element(body)) fail(body, "expected class section");
        sections.set(section, body);
      }
      if (
        !theme &&
        ts.isJsxElement(node) &&
        tag(node) === "b" &&
        text(node) === "Theme:" &&
        ts.isJsxElement(node.parent)
      )
        theme = text(node.parent).slice(6).trim();
    });
    const details = sections.get("details");
    if (!details || !sections.has("talents") || !theme)
      fail(page, "missing class sections or theme");
    const blocks = children(details);
    const heading = blocks[0];
    if (!heading || tag(heading) !== "h1" || attr(heading, "id") !== "details")
      fail(details, "missing class heading anchor");
    const className = text(heading);
    const intro = blocks.slice(
      1,
      blocks.findIndex((n) => tag(n) === "h2" && text(n).startsWith("1st")),
    );
    function body(nodes: ts.Node[]) {
      const data = rules(nodes, presets);
      // Whitespace from line breaks around JSX links precedes punctuation.
      return {
        ...data,
        mechanics: data.mechanics.replace(/ +([.,;:!?])/g, "$1"),
      };
    }
    records.push({
      node: heading,
      category: "class",
      name: className,
      path,
      fragment: "details",
      metadata: {
        theme,
        description: body([blocks[1]]).mechanics,
        ...body(intro.slice(1)),
      },
    });
    for (const [section, root] of sections) {
      const reference =
        section === "reference" ? text(children(root)[0]) : undefined;
      let tier: number | undefined;
      function scan(
        container: Element,
        prefix: string,
        subclass?: string,
        parent?: string,
      ) {
        const siblings = children(container);
        let featureAlias: string | undefined;
        siblings.forEach((node, i) => {
          const kind = tag(node);
          if (kind === "h2") {
            const match = text(node).match(/^Tier (\d+) Class Talents$/);
            tier = match ? Number(match[1]) : undefined;
            return;
          }
          if (
            (kind === "h3" || kind === "h5") &&
            text(node) !== "Subclass" &&
            !/^\d+(st|nd|rd|th)-Level Feature$/.test(text(node)) &&
            !(
              siblings[i + 1] &&
              tag(siblings[i + 1]) === "AbilityCard" &&
              attr(siblings[i + 1], "name") === text(node)
            )
          ) {
            fail(node, "use FeatureHeading for a named class feature");
          }
          if (!options.has(kind)) {
            scan(node, prefix, subclass, parent);
            return;
          }
          const name =
            kind === "FeatureHeading"
              ? text(node)
              : (attr(node, "title") ?? attr(node, "name"));
          if (!name) fail(node, "missing class option name");
          // A heading immediately introducing a card has no separate body.
          if (
            kind === "FeatureHeading" &&
            siblings[i + 1] &&
            tag(siblings[i + 1]) === "AbilityCard"
          ) {
            featureAlias = name;
            return;
          }
          const fragment = contentId(prefix, name);
          const isSubclass = kind === "SubclassAccordion";
          const talent = kind === "TalentAccordion" || kind === "AbilityTalent";
          const category = isSubclass
            ? "subclass"
            : talent && section === "talents"
              ? "classTalent"
              : "classFeature";
          if (category === "classTalent" && !tier)
            fail(node, "missing talent tier");
          let content: ts.Node[] = children(node);
          if (kind === "FeatureHeading" || kind === "AbilityCard") {
            // Include associated prose/stat blocks up to the next feature boundary.
            content = [];
            for (const next of siblings.slice(i + 1)) {
              if (options.has(tag(next)) || /^h[1-5]$/.test(tag(next))) break;
              content.push(next);
            }
          }
          if (kind === "InfoAccordion") {
            const value = prop(node, "content");
            const binding =
              value &&
              ts.isJsxExpression(value) &&
              value.expression &&
              variables.get(value.expression.getText());
            if (!binding) fail(node, "unresolved class information panel");
            content = [binding];
          }
          if (isSubclass)
            content = content.filter(
              (n) => !element(n) || !options.has(tag(n)),
            );
          const descriptor = attr(node, "descriptor");
          const subtitle = attr(node, "subtitle");
          const prerequisite = attr(node, "prerequisite");
          const data = body([...(descriptor ? [node] : []), ...content]);
          const summary =
            descriptor ?? subtitle ?? data.mechanics.split("\n")[0];
          const alias = featureAlias ?? subtitle;
          featureAlias = undefined;
          records.push({
            node,
            category,
            name,
            path,
            fragment,
            metadata: {
              className,
              subclass,
              parent,
              reference,
              tier,
              actionType: attr(node, "actType"),
              description: summary,
              aliases: alias ? [alias] : undefined,
              keywords: data.keywords,
              mechanics: [prerequisite, data.mechanics]
                .filter(Boolean)
                .join("\n"),
            },
          });
          if (isSubclass || talent)
            scan(
              node,
              fragment,
              isSubclass ? name : subclass,
              talent ? name : undefined,
            );
        });
      }
      scan(root, section);
    }
  }
  return records;
}
