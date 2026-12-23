import ts from "typescript";

export function fail(node: ts.Node, reason: string): never {
  const file = node.getSourceFile();
  const { line, character } = file.getLineAndCharacterOfPosition(
    node.getStart(),
  );
  throw new Error(
    `${file.fileName}:${line + 1}:${character + 1} Search: ${reason} near ${node.getText().slice(0, 60)}`,
  );
}

function unwrap(node: ts.Node): ts.Node {
  return ts.isParenthesizedExpression(node) ? unwrap(node.expression) : node;
}

export function array(node: ts.Node) {
  if (!ts.isArrayLiteralExpression(node)) fail(node, "expected array literal");
  return node.elements;
}

export function list(file: ts.SourceFile, name: string) {
  for (const statement of file.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const d of statement.declarationList.declarations) {
      if (d.name.getText() === name && d.initializer)
        return array(
          ts.isSatisfiesExpression(d.initializer) &&
            ts.isAsExpression(d.initializer.expression)
            ? d.initializer.expression.expression
            : d.initializer,
        );
    }
  }
  return fail(file, "missing collection " + name);
}

export function optionalField(node: ts.Node, key: string) {
  if (!ts.isObjectLiteralExpression(node)) fail(node, "expected entry object");
  for (const prop of node.properties) {
    if (!ts.isPropertyAssignment(prop))
      fail(prop, "expected explicit property");
    if (prop.name.getText() === key) return unwrap(prop.initializer);
  }
}
export function field(node: ts.Node, key: string) {
  return optionalField(node, key) ?? fail(node, "missing " + key);
}

export function literal(node: ts.Node) {
  if (!ts.isStringLiteralLike(node)) fail(node, "expected static string");
  return node.text;
}

export function description(node: ts.Node): string {
  if (ts.isJsxElement(node) || ts.isJsxFragment(node))
    return node.children.map(description).join("");
  if (ts.isJsxText(node)) return node.text;
  if (ts.isJsxExpression(node) && node.expression)
    return literal(shared.get(node) ?? node.expression);
  return literal(node);
}

// Only traverse fields rendered as rules. Do not index link URLs, CSS, tooltip
// definitions, or React implementation details alongside the visible words.
const ruleProps = new Set([
  "name",
  "target",
  "trigger",
  "duration",
  "requirement",
  "effect",
  "damage",
  "defense",
  "critical",
  "success",
  "partial",
  "partialOrLower",
  "failure",
  "frequency",
  "traits",
  "actions",
  "maneuvers",
  "reactions",
  "bossActions",
  "freeActions",
  "basicMelee",
  "basicRanged",
  "resistances",
  "weaknesses",
  "speeds",
  "vision",
  "text",
  "alt",
]);

export function rules(
  nodes: (ts.Node | string | undefined)[],
  presets: Map<string, string>,
) {
  const keywords = new Set<string>();
  const parts: string[] = [];
  function visit(node: ts.Node, cardField = false): void {
    // Native ordered markers carry rule information such as die results.
    if (ts.isJsxElement(node) && tag(node) === "ol") {
      let number = 1;
      for (const child of node.children) {
        if (ts.isJsxElement(child) && tag(child) === "li")
          parts.push(` ${number++}. `);
        visit(child);
      }
      return;
    }
    const target = shared.get(node);
    if (target) {
      if (ts.isNumericLiteral(target)) {
        parts.push(target.text);
        return;
      }
      if (!ts.isJsxSpreadAttribute(node)) return visit(target);
      if (!ts.isObjectLiteralExpression(target))
        fail(target, "expected card fields");
      for (const prop of target.properties) {
        if (!ts.isPropertyAssignment(prop))
          fail(prop, "expected explicit card field");
        visit(prop, true);
      }
      return;
    }
    if (
      ts.isJsxSelfClosingElement(node) &&
      node.tagName.getText() === "Modifier"
    ) {
      const type = node.attributes.properties.find(
        (p) => ts.isJsxAttribute(p) && p.name.getText() === "type",
      );
      if (!type || !ts.isJsxAttribute(type) || !type.initializer)
        fail(node, "missing modifier type");
      const count = node.attributes.properties.find(
        (p) => ts.isJsxAttribute(p) && p.name.getText() === "count",
      );
      if (count && ts.isJsxAttribute(count) && count.initializer) {
        const value = literal(
          shared.get(count.initializer) ?? count.initializer,
        );
        if (value !== "1") parts.push(value + " ");
      }
      parts.push(literal(type.initializer) === "f" ? "fortune" : "misfortune");
      return;
    }
    if (ts.isJsxAttribute(node) || ts.isPropertyAssignment(node)) {
      const key = node.name.getText();
      if (!node.initializer) return;
      if (key === "preset") {
        const preset = literal(node.initializer);
        parts.push(
          presets.get(preset) ?? fail(node, "unknown tooltip preset " + preset),
        );
        return;
      }
      if (key === "keywords") {
        for (const keyword of literal(node.initializer).split(","))
          keywords.add(keyword.trim());
        return;
      }
      if ((cardField || ts.isJsxAttribute(node)) && !ruleProps.has(key)) return;
      parts.push("\n");
      visit(node.initializer);
      parts.push("\n");
      return;
    }
    if (ts.isStringLiteralLike(node) || ts.isJsxText(node)) {
      parts.push(node.text.replace(/\s+/g, " "));
      return;
    }
    ts.forEachChild(node, visit);
  }
  for (const node of nodes) {
    if (typeof node === "string") parts.push("\n", node, "\n");
    else if (node) visit(node);
  }
  return {
    keywords: keywords.size ? [...keywords] : undefined,
    mechanics: parts
      .join("")
      .split("\n")
      .map((line) => line.replace(/  +/g, " ").trim())
      .filter(Boolean)
      .join("\n"),
  };
}

export type Element = ts.JsxElement | ts.JsxSelfClosingElement;
export function element(node: ts.Node): node is Element {
  return ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node);
}
export function opening(node: Element) {
  return ts.isJsxElement(node) ? node.openingElement : node;
}
export function tag(node: Element) {
  return opening(node).tagName.getText();
}
export function children(node: Element) {
  return ts.isJsxElement(node) ? node.children.filter(element) : [];
}
export function prop(node: Element, key: string) {
  for (const attribute of opening(node).attributes.properties) {
    const card = shared.get(attribute);
    if (card) return optionalField(card, key);
    if (ts.isJsxAttribute(attribute) && attribute.name.getText() === key)
      return attribute.initializer;
  }
}
export function attr(node: Element, key: string) {
  const value = prop(node, key);
  return value && literal(value);
}
export function text(node: Element) {
  return description(node).replace(/\s+/g, " ").trim();
}
export function walk(node: ts.Node, visit: (node: ts.Node) => void) {
  visit(node);
  ts.forEachChild(node, (child) => walk(child, visit));
}

// Resolve only explicitly imported feature records. Keep the page nodes for
// hierarchy and the definition nodes for text, links and source diagnostics.
const shared = new WeakMap<ts.Node, ts.Node>();
export function bindFeatures(
  page: ts.SourceFile,
  source: (path: string) => ts.SourceFile,
  ids: Map<string, ts.Node>,
) {
  const records = new Map<string, ts.Node>();
  for (const statement of page.statements) {
    if (
      !ts.isImportDeclaration(statement) ||
      statement.importClause?.isTypeOnly
    )
      continue;
    const path = literal(statement.moduleSpecifier);
    const local =
      page.fileName.startsWith("src/content/") && path.startsWith("./");
    if (
      !local &&
      !/^\.\.\/\.\.\/content\/(styles|ancestries|classes|combat)\//.test(path)
    )
      continue;
    const bindings = statement.importClause?.namedBindings;
    if (!bindings || !ts.isNamedImports(bindings))
      fail(statement, "expected named feature imports");
    const file = source(
      local
        ? page.fileName.replace(/[^/]+$/, path.slice(2) + ".tsx")
        : "src/" + path.slice(6) + ".tsx",
    );
    for (const binding of bindings.elements) {
      const name = (binding.propertyName ?? binding.name).text;
      const declaration = file.statements
        .filter(ts.isVariableStatement)
        .flatMap((s) => [...s.declarationList.declarations])
        .find((d) => d.name.getText() === name);
      const value = declaration?.initializer;
      // Bind shared constants only where JSX actually displays a value.
      if (
        local &&
        path === "./shared" &&
        value &&
        ts.isAsExpression(value) &&
        ts.isObjectLiteralExpression(value.expression)
      ) {
        records.set(binding.name.text, value.expression);
        continue;
      }
      // Identical rules can be embedded in more than one owner's talent.
      if (
        local &&
        value &&
        (element(unwrap(value)) || ts.isJsxFragment(unwrap(value)))
      ) {
        records.set(binding.name.text, unwrap(value));
        continue;
      }
      if (
        !value ||
        !ts.isSatisfiesExpression(value) ||
        !ts.isAsExpression(value.expression)
      )
        fail(binding, "expected a shared feature with as const satisfies");
      const record = value.expression.expression;
      const id = literal(field(record, "id"));
      if (
        !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(id) ||
        (ids.has(id) && ids.get(id) !== record)
      )
        fail(record, "invalid or duplicate feature ID " + id);
      ids.set(id, record);
      records.set(binding.name.text, record);
    }
  }
  if (!records.size) return;
  function resolve(node: ts.Expression): ts.Node | undefined {
    if (ts.isIdentifier(node)) return records.get(node.text);
    if (ts.isPropertyAccessExpression(node)) {
      const parent = resolve(node.expression);
      if (parent) return field(parent, node.name.text);
    }
  }
  walk(page, (node) => {
    // Keep card strings intact when the reference interpolates shared values.
    if (
      ts.isTemplateExpression(node) &&
      ts.isPropertyAssignment(node.parent) &&
      page.fileName.startsWith("src/content/classes/")
    ) {
      let text = node.head.text;
      for (const span of node.templateSpans) {
        const value = resolve(span.expression);
        if (
          !value ||
          !(ts.isNumericLiteral(value) || ts.isStringLiteral(value))
        )
          fail(span, "expected a shared class constant");
        text += value.text + span.literal.text;
      }
      shared.set(node, ts.factory.createStringLiteral(text));
    }
    if (ts.isIdentifier(node) && ts.isArrayLiteralExpression(node.parent)) {
      const record = records.get(node.text);
      if (record) shared.set(node, record);
    }
    if (
      !(ts.isJsxSpreadAttribute(node) || ts.isJsxExpression(node)) ||
      !node.expression
    )
      return;
    const target = resolve(node.expression);
    if (target) shared.set(node, target);
  });
}

export function sharedRecord(node: ts.Node) {
  return shared.get(node) ?? fail(node, "expected imported shared record");
}

export function cardFields(row: ts.Node, includeName = false) {
  const card = field(row, "card");
  if (!ts.isObjectLiteralExpression(card)) fail(card, "expected card fields");
  return card.properties.filter((prop) => {
    if (!ts.isPropertyAssignment(prop))
      fail(prop, "expected explicit card field");
    const key = prop.name.getText();
    return key === "name"
      ? includeName
      : !["descriptor", "actType"].includes(key);
  });
}
export function cardRules(
  row: ts.Node,
  presets: Map<string, string>,
  includeName = false,
) {
  const card = field(row, "card");
  const mechanics = cardFields(row, includeName);
  return {
    name: literal(field(card, "name")),
    data: {
      ...rules(mechanics, presets),
      description: literal(field(card, "descriptor")),
      actionType: literal(field(card, "actType")),
    },
  };
}

// Bind the price expressions used in both general rules and item excerpts.
export function bindPrices(page: ts.SourceFile, prices: ts.SourceFile) {
  const values = new Map<string, ts.Node>();
  walk(prices, (n) => {
    if (!ts.isVariableDeclaration(n) || !n.initializer) return;
    const key = n.name.getText(),
      value = n.initializer;
    if (
      ts.isAsExpression(value) &&
      ts.isObjectLiteralExpression(value.expression)
    ) {
      for (const entry of value.expression.properties) {
        if (!ts.isPropertyAssignment(entry)) fail(entry, "expected tier price");
        values.set(key + "[" + entry.name.getText() + "]", entry.initializer);
      }
    } else values.set(key, value);
  });
  walk(page, (n) => {
    if (!ts.isJsxExpression(n) || !n.expression) return;
    if (ts.isTemplateExpression(n.expression)) {
      let text = n.expression.head.text;
      for (const span of n.expression.templateSpans) {
        const price = values.get(span.expression.getText());
        if (!price || !ts.isNumericLiteral(price))
          fail(span, "expected numeric equipment price or tier");
        text += price.text + span.literal.text;
      }
      shared.set(n, ts.factory.createStringLiteral(text));
      return;
    }
    const price = values.get(n.expression.getText());
    if (price) shared.set(n, price);
  });
}

// Keep numerical JSX references in the published encounter excerpts.
export function bindEncounterValues(
  page: ts.SourceFile,
  values: Record<string, string | number>,
) {
  walk(page, (node) => {
    if (
      !ts.isJsxExpression(node) ||
      !node.expression ||
      !ts.isPropertyAccessExpression(node.expression)
    )
      return;
    const { expression, name } = node.expression;
    if (expression.getText() !== "encounterValues") return;
    const value = values[name.text] ?? fail(node, "Unknown encounter value");
    shared.set(node, ts.factory.createStringLiteral(String(value)));
  });
}
