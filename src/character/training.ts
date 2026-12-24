import { normalLevelLimit } from "./progression";
import { paths, pathName, pathGrants, selections } from "./archetypes";
import type { classDetails, Opportunity } from "./classes";
import type { HeroDraft } from "./drafts";
import type { FeatureSource, LearnedAbility } from "./model";
import type { OfficialAbilityId } from "./abilities";
import { displayName } from "../content/classStats";
import { gmLabel, talentName, learningTalents, talentSlots } from "./talents";

type Details = ReturnType<typeof classDetails>;
type Slot = Opportunity & {
  id: string;
  label: string;
  kind: "Fighting style" | "Technique" | "Fighting style or technique";
  parentId?: string;
  downtime?: boolean;
};
export function trainingPlan(
  draft: Pick<HeroDraft, "sources" | "techniques" | "spells"> & {
    level?: number;
    mythicalTalents?: HeroDraft["mythicalTalents"];
    sheet?: { abilities: LearnedAbility[] };
  },
  details?: Details,
  preferredSlot?: string,
) {
  const styles = draft.sources.filter(
    (s): s is FeatureSource & { contentId: string } =>
      s.kind === "Fighting Style" && !!s.contentId?.startsWith("style."),
  );
  const techniques = (draft.sheet?.abilities ?? draft.techniques ?? []).filter(
    (a): a is LearnedAbility & { contentId: OfficialAbilityId } =>
      "contentId" in a && a.contentId.startsWith("technique."),
  );
  const slots: Slot[] = [];
  const used = new Set([...styles, ...techniques].map((s) => s.trainingSlot));
  const parent = (id?: string) => draft.sources.find((s) => s.id === id);
  for (const { sourceId, item, name, grant } of [
    ...(details?.features ?? []).map((item) => ({
      sourceId: item.id,
      item,
      name: "card" in item ? item.card.name : item.name,
      grant: draft.sources.find((s) =>
        details?.sub?.features.includes(item)
          ? s.kind === "Subclass"
          : s.kind === "Class" &&
            (!s.contentId || s.contentId === details?.featureOwner(item).id),
      ),
    })),
    ...(details?.acquired ?? []).map(({ key, talent, entry }) => ({
      sourceId: key,
      item: talent,
      name: talentName(talent),
      grant: parent(entry.sourceId),
    })),
  ]) {
    if (!item.training) continue;
    const label = [grant?.name, name].filter(Boolean).join(" · ");
    const { choose, from } = item.training;
    const kind =
      from.length > 1
        ? "Fighting style or technique"
        : from.includes("style")
          ? "Fighting style"
          : "Technique";
    for (let i = 0; i < choose; i++) {
      const id = sourceId + ":" + i;
      slots.push({ id, sourceId, parentId: grant?.id, label, kind, count: 1 });
      // Existing sheets such as Vesper identify the class through the parent.
      if (
        kind === "Fighting style" &&
        i === 0 &&
        styles.some(
          (s) =>
            !s.trainingSlot &&
            grant?.kind === "Class" &&
            s.sourceId === grant.id,
        )
      )
        used.add(id);
    }
  }
  for (const p of paths(
    draft.sources,
    draft.level ?? normalLevelLimit,
    draft.mythicalTalents,
  )) {
    for (const f of p.features) {
      const label = p.owner.title + " · " + pathName(f);
      const training =
        f.training ??
        (f.style &&
        styles.some(
          (s) => s.contentId === f.style && s.sourceId !== p.source.id,
        )
          ? f.ifStyleKnown
          : undefined);
      if (training)
        for (let i = 0; i < training.choose; i++)
          slots.push({
            id: f.id + ":" + i,
            sourceId: f.id,
            parentId: p.source.id,
            label,
            kind: "Fighting style or technique",
            count: 1,
          });
      const replacement = f.ifTechniqueKnown;
      if (
        replacement &&
        techniques.some(
          (a) =>
            a.contentId === replacement.contentId &&
            a.sourceId !== p.source.id &&
            a.trainingSlot !== f.id,
        )
      )
        slots.push({
          id: f.id,
          sourceId: f.id,
          parentId: p.source.id,
          label,
          kind: "Technique",
          count: 1,
          eligible: [replacement.style],
        });
    }
    for (const e of p.exchanges)
      if (e.kind === "Training" && p.picks[e.key] === e.kind)
        slots.push({
          id: p.owner.id + ":" + e.key,
          sourceId: p.owner.id,
          parentId: p.source.id,
          label: p.owner.title + " · Level " + e.level + " class talent",
          kind: "Fighting style or technique",
          count: 1,
        });
  }
  for (const { key, talent, entry } of details?.themeAcquired ?? []) {
    if (talent.downtimeTraining === "Fighting style")
      slots.push({
        id: "train:" + key,
        sourceId: key,
        label: talent.name + " · Train",
        parentId: entry.sourceId,
        kind: "Fighting style",
        count: 1,
        downtime: true,
        requirement: "Only when training during downtime",
      });
  }
  function labelFor(entry: FeatureSource | LearnedAbility) {
    if (entry.trainingSlot?.startsWith("style:"))
      return (
        "Included with " + slots.find((s) => s.id === entry.trainingSlot)?.label
      );
    if (entry.trainingSlot === "gm") return gmLabel;
    if (entry.trainingSlot === "train") return "Downtime · Train";
    return (
      slots.find((s) => s.id === entry.trainingSlot)?.label ??
      parent(entry.sourceId)?.name ??
      "Saved selection"
    );
  }
  for (const style of styles) {
    const id = "style:" + style.id;
    const label = style.name ?? displayName(style.contentId);
    slots.push({
      id,
      sourceId: style.id,
      kind: "Technique",
      label,
      count: 1,
      eligible: [style.contentId],
    });
    if (
      techniques.some(
        (t) =>
          !t.trainingSlot &&
          t.sourceId === style.id &&
          t.contentId.startsWith("technique." + style.contentId.slice(6) + "."),
      )
    )
      used.add(id);
  }
  const remaining = slots
    .filter((s) => s.downtime || !used.has(s.id))
    .sort((a, b) => priority(a) - priority(b));
  const outstanding = remaining.filter((s) => !s.downtime);
  const shared: Slot[] = learningTalents(
    talentSlots(
      { ...draft, level: draft.level ?? normalLevelLimit },
      details?.features ?? [],
    ),
    "Training",
    draft.sheet?.abilities ?? [],
  ).map((s) => ({ ...s, kind: "Fighting style or technique" }));
  slots.push(...shared);
  const alternatives = shared.filter((s) => !used.has(s.id));
  function offer(styleId: string, technique: boolean) {
    if (technique && !styles.some((s) => s.contentId === styleId)) return;
    return (
      alternatives.find((s) => s.id === preferredSlot) ??
      outstanding.find(
        (s) =>
          (technique ? s.kind !== "Fighting style" : s.kind !== "Technique") &&
          (!s.eligible || s.eligible.includes(styleId)),
      ) ??
      alternatives[0]
    );
  }
  return {
    styles,
    techniques,
    slots,
    remaining,
    outstanding,
    alternatives,
    labelFor,
    offer,
  };
}
function priority(slot: Slot) {
  return slot.eligible
    ? 0
    : slot.kind === "Fighting style or technique"
      ? 2
      : 1;
}
type TrainingPlan = ReturnType<typeof trainingPlan>;
const gmSource = "gm:techniques";

function saveTraining(
  draft: HeroDraft,
  sources: FeatureSource[],
  abilities: LearnedAbility[],
): HeroDraft {
  return draft.sheet
    ? { ...draft, sources, sheet: { ...draft.sheet, abilities } }
    : { ...draft, sources, techniques: abilities };
}

export function learnTraining(
  draft: HeroDraft,
  plan: TrainingPlan,
  style: { id: string; name: string },
  technique?: OfficialAbilityId,
  mode: "selection" | "gm" | "train" = "selection",
) {
  const known = plan.styles.find((s) => s.contentId === style.id);
  const slot =
    mode === "gm"
      ? "gm"
      : mode === "train"
        ? technique
          ? "train"
          : plan.slots.find((s) => s.downtime)?.id
        : plan.offer(style.id, !!technique)?.id;
  if (
    !slot ||
    (technique
      ? !technique.startsWith("technique." + style.id.slice(6) + ".") ||
        plan.techniques.some((t) => t.contentId === technique)
      : known)
  )
    throw new Error("Unavailable training");
  const sources = [...draft.sources];
  const abilities = [...(draft.sheet?.abilities ?? draft.techniques ?? [])];
  const id = crypto.randomUUID();
  if (!technique)
    sources.push({
      kind: "Fighting Style",
      id,
      contentId: style.id,
      name: style.name,
      sourceId: plan.slots.find((s) => s.id === slot)?.parentId,
      trainingSlot: slot,
    });
  else {
    if (mode === "gm" && !sources.some((s) => s.id === gmSource))
      sources.push({ id: gmSource, kind: "Custom", name: gmLabel });
    const sourceId = mode === "gm" ? gmSource : known?.id;
    if (!sourceId) throw new Error("Unknown fighting style");
    abilities.push({
      id,
      sourceId,
      contentId: technique,
      trainingSlot: slot,
    });
  }
  return saveTraining(draft, sources, abilities);
}

// Recheck the original source only. A spare flexible pick never silently
// replaces a lost class, talent, or style grant.
export function reconcileTraining(
  draft: HeroDraft,
  details?: Details,
  remove?: string,
): { updated: HeroDraft; lost: string[] } {
  const plan = trainingPlan(draft, details);
  const invalid = (entry: FeatureSource | LearnedAbility) =>
    entry.id === remove ||
    (entry.trainingSlot &&
      !["gm", "train"].includes(entry.trainingSlot) &&
      !plan.slots.some((s) => s.id === entry.trainingSlot));
  const styles = plan.styles.filter(invalid);
  // An archetype that offered an alternative while the style was known
  // now grants that same style directly. Keep the technique instances and
  // their spent uses, then recheck the alternative slot below.
  const roots = selections(draft.sources);
  const replacements = new Map<string, string>();
  if (styles.length && roots.length) {
    const projected = {
      ...draft,
      sources: draft.sources.filter(
        (s) => !styles.some((old) => old.id === s.id),
      ),
    };
    const fixed = pathGrants(projected, roots, draft.level);
    for (const style of styles) {
      const grant = fixed.sources.find(
        (s) =>
          s.kind === "Fighting Style" &&
          s.contentId === style.contentId &&
          s.id !== style.id,
      );
      if (grant) replacements.set(style.id, grant.id);
    }
  }
  const techniques = plan.techniques.filter(
    (t) =>
      invalid(t) ||
      (!replacements.has(t.sourceId) &&
        styles.some((s) => s.id === t.sourceId)) ||
      (!!t.trainingSlot &&
        t.trainingSlot !== "gm" &&
        !plan.styles.some((s) => s.id === t.sourceId)),
  );
  const lost = [
    ...styles.map((s) => s.name ?? displayName(s.contentId)),
    ...techniques.map(
      (t) =>
        displayName(t.contentId) +
        (draft.state.expended.includes(t.id) ? " · Expended" : ""),
    ),
  ];
  if (!lost.length) return { updated: draft, lost };
  const abilities = (draft.sheet?.abilities ?? draft.techniques ?? [])
    .filter((a) => !techniques.some((t) => t.id === a.id))
    .map((a) => {
      const sourceId =
        "contentId" in a &&
        a.contentId.startsWith("technique.") &&
        replacements.get(a.sourceId);
      return sourceId
        ? {
            ...a,
            sourceId,
            trainingSlot:
              a.trainingSlot === "style:" + a.sourceId
                ? "style:" + sourceId
                : a.trainingSlot,
          }
        : a;
    });
  const sources = draft.sources.flatMap((s): FeatureSource[] => {
    if (!styles.some((style) => style.id === s.id) && s.id !== gmSource)
      return [s];
    if (
      abilities.some((a) => a.sourceId === s.id) ||
      draft.sources.some((child) => child.sourceId === s.id)
    )
      return s.id === gmSource
        ? [s]
        : [{ id: s.id, kind: "Custom", name: s.name + " (previous source)" }];
    return [];
  });
  const updated = saveTraining(draft, sources, abilities);
  updated.state = {
    ...draft.state,
    expended: draft.state.expended.filter(
      (id) => !techniques.some((t) => t.id === id),
    ),
  };
  // Losing a previously known style or technique can turn its alternative
  // pick back into a fixed grant. Recheck picks funded by that alternative.
  if (roots.length) {
    const fixed = pathGrants(updated, roots, updated.level);
    const missingStyles = fixed.sources.filter(
      (s) =>
        s.kind === "Fighting Style" && !sources.some((old) => old.id === s.id),
    );
    const missingTechniques = fixed.abilities.filter(
      (a) =>
        "contentId" in a &&
        a.contentId.startsWith("technique.") &&
        !abilities.some((old) => old.id === a.id),
    );
    const next = reconcileTraining(
      saveTraining(
        updated,
        [...sources, ...missingStyles],
        [...abilities, ...missingTechniques],
      ),
      details,
    );
    return { updated: next.updated, lost: [...lost, ...next.lost] };
  }
  return { updated, lost };
}
