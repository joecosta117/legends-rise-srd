import { changePaths, featureName } from "../../character/classes";
import { pathName, selections } from "../../character/archetypes";
import type { HeroDraft } from "../../character/drafts";
import { resolveHero } from "../../character/resolve";
import { replacements } from "../../character/rulesUpdate";
import { statChanges } from "../HeroEditor/reviewStats";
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
  const stats = statChanges(before, after);
  return {
    ...change,
    stats,
    draft,
    replacements: replacements(before.changes, change.updated),
    missing: after.missing,
  };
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
