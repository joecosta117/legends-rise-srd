import type { SheetAbility } from "./abilities";
import { tierForLevel } from "./drafts";
import type { LearnedAbility } from "./model";

const grants = new WeakMap<LearnedAbility[], Promise<SheetAbility[]>>();

// Keep known grants available if an unrelated imported reference is missing.
export function experienceGrants(entries: LearnedAbility[]) {
  let result = grants.get(entries);
  if (!result) {
    result = import("./abilities")
      .then(({ loadAbilities }) =>
        loadAbilities(entries).catch(async () =>
          (
            await Promise.all(
              entries.map((entry) => loadAbilities([entry]).catch(() => [])),
            )
          ).flat(),
        ),
      )
      .then((features) =>
        features.filter((feature) => feature.experienceChoices),
      );
    grants.set(entries, result);
  }
  return result;
}

export function experienceAllowance(level: number, features: SheetAbility[]) {
  return (
    1 +
    tierForLevel(level) +
    features.reduce((sum, f) => sum + (f.experienceChoices ?? 0), 0)
  );
}
