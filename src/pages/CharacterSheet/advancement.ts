import { changePaths, featureName } from "../../character/classes";
import { pathName, selections } from "../../character/archetypes";
import type { HeroDraft } from "../../character/drafts";
import { resolveHero } from "../../character/resolve";
import { reviewStats } from "../HeroEditor/reviewStats";
import {
  added,
  newChoices,
  outstanding,
  type useProgress,
} from "../HeroEditor/progress";

export async function preview(draft: HeroDraft, level = draft.level + 1) {
  const change = await changePaths(draft, selections(draft.sources), level);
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

export type LevelPreview = Awaited<ReturnType<typeof preview>>;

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

export function newBenefits(before: Progress, after: Progress) {
  const known = features(before);
  const automatic = [...features(after)]
    .filter(([id]) => !known.has(id))
    .map(([, name]) => name);
  const choices = newChoices(outstanding(before), after);
  const waiting = added(before.prerequisites, after.prerequisites);
  return { automatic, choices, waiting };
}
