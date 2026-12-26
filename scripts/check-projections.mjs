import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

export async function checkProjections(server) {
  const load = (path) => server.ssrLoadModule(path);
  const path = "scripts/projection-fixture.tsx";
  const { body } = await load("/" + path);
  const { rules } = await load("/scripts/search/syntax.ts");
  const source = ts.createSourceFile(
    path,
    readFileSync(path, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const declaration = source.statements.find(ts.isVariableStatement)
    .declarationList.declarations[0];
  const search = rules([declaration.initializer], new Map()).mechanics;
  const { MemoryRouter } = await load("react-router-dom");
  const render = (node) =>
    renderToStaticMarkup(createElement(MemoryRouter, null, node));
  const { clipboardContent } = await load("/src/utils/clipboardContent.ts");
  const { abilityFields } = await load(
    "/src/pages/CharacterSheet/abilityMessage.ts",
  );
  const { requiresAttack, loadAbilities } = await load(
    "/src/character/abilities.tsx",
  );
  const { DualClassGrant, SummonElement } = await load(
    "/src/components/ClassHeader/grantContext.ts",
  );
  const effect = (power, full = true) =>
    Object.fromEntries(abilityFields(power, full)).Effect;
  const copy = clipboardContent(body, "https://example.invalid");
  const power = { body, attackRoll: true };
  const markup = render(body);
  for (const output of [markup, search, copy.html, copy.text, effect(power)]) {
    for (const term of [
      "Before the roll",
      "two options",
      "Spirit",
      "hindered",
      "Move one zone",
      "End the effect",
    ])
      assert(output.includes(term), term + " missing from " + output);
  }
  assert.match(
    copy.html,
    /<strong>two options<\/strong>.*<em>Spirit<\/em>.*<ul><li>Apply <a href="https:\/\/example.invalid\/conditions#hindered">hindered<\/a>/,
  );
  assert.match(
    copy.text,
    /• Apply hindered\.\n• Move one zone\.\n+1\. Resolve movement\.\n2\. End the effect\./,
  );
  assert.match(
    search,
    /2 fortune.*1\. Resolve movement\. 2\. End the effect\./,
  );
  assert.match(copy.text, /\+2 Fortune/);
  assert.equal(
    clipboardContent('<a> & "notes"', "https://example.invalid").html,
    "&lt;a&gt; &amp; &quot;notes&quot;",
  );
  assert(requiresAttack(power));
  assert(!requiresAttack({ body }));
  assert.equal(
    effect(power, false),
    "Test Spirit with +2 Fortune.\n• Apply hindered.\n• Move one zone.",
  );
  const dual = createElement(DualClassGrant.Provider, { value: true }, body);
  for (const text of [render(dual), effect({ body: dual })]) {
    assert.match(text, /choose 1\./);
    assert.doesNotMatch(text, /two options/);
  }
  const [grant, , link] = await loadAbilities(
    [
      "class.commander.tactical-assistance",
      "class.commander.quick-aid",
      "class.summoner.elemental-link",
    ].map((contentId) => ({ id: contentId, contentId, sourceId: "fixture" })),
  );
  for (const value of [render(grant.body), effect(grant)]) {
    assert.match(value, /Quick Aid/);
    assert.doesNotMatch(value, /following ability/);
  }
  for (const value of [render(link.body), effect(link)])
    assert.match(value, /Air:.*Earth:.*Fire:.*Ice:.*Water:/s);
  for (const value of [
    render(createElement(SummonElement.Provider, { value: "fire" }, link.body)),
    effect({ ...link, element: "fire" }),
  ]) {
    assert.match(value, /Fire:.*resistance.*fire damage/s);
    assert.doesNotMatch(value, /Air:|Earth:|Ice:|Water:/);
  }
}
