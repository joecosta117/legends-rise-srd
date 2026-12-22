import { use } from "react";
import { loadClass } from "../../character/abilities";
import { statLabels, type HeroDraft } from "../../character/drafts";
import { displayName } from "../../content/classStats";
import type { useCombatSections } from "../CharacterSheet/powers";
type Collection = ReturnType<typeof useCombatSections>;

export function MinionRules() {
  const rules = use(loadClass("class.summoner")).features.find(
    (f) => f.id === "class.summoner.minion-rules",
  );
  return (
    rules &&
    "body" in rules && (
      <article className="print-power">
        <h3>{rules.name}</h3>
        {rules.body}
      </article>
    )
  );
}

export function Features({
  collection,
  draft,
  notes,
  acquisitionLabels,
}: {
  collection: Collection;
  draft: HeroDraft;
  notes: string[];
  acquisitionLabels: Set<string>;
}) {
  const { sources, powers } = collection;
  const choices = sources.flatMap((s) => {
    const labels =
      s.features?.filter(
        (label) =>
          !(s.kind === "Class" && acquisitionLabels.has(label)) &&
          !powers.some(
            (p) =>
              p.sourceId === s.id &&
              p.selection &&
              label === p.name + " · " + p.selection,
          ),
      ) ?? [];
    if (!labels.length && !(s.kind === "Custom" && s.name)) return [];
    return [
      <article key={s.id} className="print-power">
        <h3>{s.name || s.kind}</h3>
        {labels.map((label, i) => (
          <div key={i}>{label}</div>
        ))}
      </article>,
    ];
  });
  const adjustments = Object.entries(statLabels).flatMap(([key, label]) => {
    const value = draft.adjustments?.[key as keyof typeof statLabels];
    if (
      (key === "guard" || key === "spirit") &&
      draft.overrides[key] !== undefined
    )
      return [label + " fixed at " + draft.overrides[key]];
    return value ? [label + " " + (value > 0 ? "+" : "") + value] : [];
  });
  const benefits = [...adjustments, ...notes, draft.adjustments?.notes].filter(
    Boolean,
  );
  return choices.length || benefits.length ? (
    <section>
      <h2>Hero Details</h2>
      {choices}
      {benefits.map((line, i) => (
        <div className="custom-text" key={i}>
          {line}
        </div>
      ))}
    </section>
  ) : null;
}

export function HeroNotes({ draft }: { draft: HeroDraft }) {
  const entries = Object.entries({
    ...draft.notes,
    backstory: draft.state.backstory,
    "campaign-notes": draft.state.campaignNotes,
  }).filter(([, text]) => text?.trim());
  return entries.length ? (
    <section>
      <h2>Notes</h2>
      {entries.map(([key, text]) => (
        <article key={key} className="print-power">
          <h3>{displayName(key)}</h3>
          <div className="custom-text">{text}</div>
        </article>
      ))}
    </section>
  ) : null;
}
