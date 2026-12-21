import type ts from "typescript";
import { routes } from "../../src/search/model.ts";
import { contentId } from "../../src/utils/contentId.ts";
import type { AddEntry } from "./extract.ts";
import {
  array,
  cardRules,
  description,
  fail,
  field,
  list,
  literal,
  optionalField,
  rules,
  sharedRecord,
} from "./syntax.ts";

// Ancestry summaries precede the option categories in the serialized index.
// Read the definitions once and emit the nested results at their original position.
export function ancestryEntries(
  file: ts.SourceFile,
  presets: Map<string, string>,
  add: AddEntry,
) {
  const children: Parameters<AddEntry>[] = [];
  const ids = new Set<string>();
  for (const ref of list(file, "ancestries")) {
    const row = sharedRecord(ref);
    const parent = literal(field(row, "name"));
    const anchor = literal(field(row, "anchor"));
    const prefix = literal(field(row, "id")) + ".";
    const traits: string[] = [];
    const prose: string[] = [];
    const cards: string[] = [];
    const keywords = new Set<string>();
    const entries = array(field(row, "traits"));
    function register(
      node: ts.Node,
      name: string,
      classification: string | undefined,
      data: ReturnType<typeof rules> & {
        description: string;
        actionType?: string;
      },
    ) {
      const id = literal(field(node, "id"));
      if (
        !id.startsWith(prefix) ||
        !/^[a-z0-9-]+$/.test(id.slice(prefix.length)) ||
        ids.has(id)
      )
        fail(node, "invalid or duplicate feature ID " + id);
      ids.add(id);
      children.push([
        node,
        "ancestryTrait",
        name,
        {
          parent,
          classification,
          kind: classification ? undefined : "Ancestry Feature",
          ...data,
        },
        "",
        {
          path: routes.ancestry,
          fragment: contentId(anchor, name),
        },
      ]);
    }
    for (const slot of ["primary", "secondary", "features"]) {
      const classification =
        slot === "features"
          ? undefined
          : slot === "primary"
            ? "Primary Trait"
            : "Secondary Trait";
      for (const item of entries.filter(
        (t) => literal(field(t, "slot")) === slot,
      )) {
        if (optionalField(item, "card")) {
          const { name, data } = cardRules(item, presets, true);
          register(item, name, classification, data);
          traits.push(name);
          const summary = cardRules(item, presets).data;
          cards.push(summary.mechanics);
          for (const word of summary.keywords ?? []) keywords.add(word);
          continue;
        }
        const name = literal(field(item, "name"));
        if (classification) traits.push(name);
        else prose.push(name);
        const choices = optionalField(item, "choices");
        const parts = (choices ? [...array(choices)] : []).map((choice) => {
          const label = literal(field(choice, "name"));
          const mechanics =
            label + ": " + rules([field(choice, "body")], presets).mechanics;
          return { choice, label, mechanics };
        });
        const mechanics = [
          rules([field(item, "body")], presets).mechanics,
          ...parts.map((p) => p.mechanics),
        ].join(" ");
        prose.push(mechanics);
        register(item, name, classification, {
          keywords: undefined,
          mechanics,
          description: "",
        });
        for (const { choice, label, mechanics } of parts)
          register(choice, label, "Trait Choice", {
            keywords: undefined,
            mechanics,
            description: "",
          });
      }
    }
    add(
      row,
      "ancestry",
      parent,
      {
        description: description(field(row, "description")),
        traits,
        keywords: keywords.size ? [...keywords] : undefined,
        mechanics: [...cards, prose.join(" ")].filter(Boolean).join("\n"),
      },
      "",
      { fragment: anchor },
    );
  }
  return () => {
    for (const args of children) add(...args);
  };
}
