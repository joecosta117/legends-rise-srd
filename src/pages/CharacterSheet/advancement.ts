import { changePaths, featureName } from "../../character/classes";
import { pathName, selections } from "../../character/archetypes";
import type { HeroDraft } from "../../character/drafts";
import { resolveHero } from "../../character/resolve";
import type { useProgress } from "../HeroEditor/progress";
import { reviewStats } from "../HeroEditor/reviewStats";
import { sections } from "../HeroEditor/sections";

export async function preview(draft: HeroDraft) {
  const change = await changePaths(
    draft,
    selections(draft.sources),
    draft.level + 1,
  );
  const [before, after] = await Promise.all([
    resolveHero(draft),
    resolveHero(change.updated),
  ]);
  const old = new Map<string, string | number | undefined>(reviewStats(before));
  const stats = reviewStats(after).flatMap(([label, value]) => {
    const previous = old.get(label);
    old.delete(label);
    return previous === value || label === "Level"
      ? []
      : [label + " · " + (previous ?? "—") + " → " + (value ?? "—")];
  });
  for (const [label, value] of old)
    if (value !== undefined) stats.push(label + " · " + value + " → —");
  return { ...change, stats, draft, missing: after.missing };
}

type Progress = ReturnType<typeof useProgress>;
function features(progress: Progress) {
  return new Map([
    ...(progress.details?.features ?? []).map(
      (f) => [f.id, featureName(f)] as const,
    ),
    ...progress.active.flatMap((p) => [
      ...p.features
        .filter((f) => !f.choices)
        .map((f) => [f.id, pathName(f)] as const),
      ...p.inherited.map((f) => [f.id, featureName(f)] as const),
    ]),
  ]);
}

// Repeated labels represent separate slots. Match each old choice only once.
function added(before: string[], after: string[]) {
  const unmatched = [...before];
  return after.filter((label) => {
    const i = unmatched.indexOf(label);
    if (i < 0) return true;
    unmatched.splice(i, 1);
    return false;
  });
}

export function newBenefits(before: Progress, after: Progress) {
  const known = features(before);
  const automatic = [...features(after)]
    .filter(([id]) => !known.has(id))
    .map(([, name]) => name);
  const choices = sections.flatMap(({ id, title }) => {
    if (id === "review") return [];
    const items = (p: Progress) => [
      ...(p.pending[id] ?? []),
      ...(id === "talents"
        ? p.shared.map((s) => s.label + " · Class or theme talent")
        : []),
    ];
    const labels = added(items(before), items(after));
    return labels.length ? [{ id, title, labels }] : [];
  });
  const waiting = added(before.prerequisites, after.prerequisites);
  return { automatic, choices, waiting };
}
