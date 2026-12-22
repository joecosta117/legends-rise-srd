import { resolveCompanions, type CompanionProfiles } from "./companions";
import { sheetConfig, type HeroDraft } from "./drafts";
import { effectiveProficiency, type Active } from "./inventory";
import { validCompanionHP, type GameplayState } from "./model";

type Details = Parameters<typeof resolveCompanions>[1];

// Project only when edited health needs to follow a build or equipment change.
function profiles(draft: HeroDraft, details: Details, active: Active[]) {
  const hero = sheetConfig(draft);
  if (hero)
    hero.progression.proficiencyBonus = effectiveProficiency(draft, active);
  return resolveCompanions(hero, details, active);
}

export function reconcileCompanions(
  before: HeroDraft,
  after: HeroDraft,
  old: Details,
  next: Details,
  active: Active[],
  lost: string[],
  nextActive = active,
): HeroDraft {
  if (!after.state.companions || !old || !next) return after;
  const state = adjustCompanions(
    after.state,
    profiles(before, old, active),
    profiles(after, next, nextActive),
    lost,
  );
  return { ...after, state };
}

function adjustCompanions(
  state: GameplayState,
  before: CompanionProfiles,
  after: CompanionProfiles,
  lost: string[],
) {
  if (!state.companions) return state;
  const play = { ...state.companions };
  for (const key of ["major", "secondMajor", "beast", "empowered"] as const) {
    const health = play[key];
    if (!health) continue;
    const slot = key === "secondMajor" ? "major" : key;
    const previous = before[slot];
    const profile = after[slot];
    if (!profile || (key === "secondMajor" && !after.major?.doubleConjuring)) {
      lost.push(
        (key === "secondMajor"
          ? "Second Major Summon"
          : (previous?.name ?? key)) + " · HP and temporary HP",
      );
      delete play[key];
    } else if (validCompanionHP(profile.maxHP)) {
      // Signed adjustments can produce a maximum outside the save format.
      // Preserve the last recorded health until the maximum is usable again.
      const hp =
        health.hp > 0 && health.hp === previous?.maxHP
          ? profile.maxHP
          : Math.min(profile.maxHP, health.hp);
      play[key] = { ...health, hp };
    }
  }
  if (!after.major?.doubleConjuring) {
    if (play.doubleConjuringUsed)
      lost.push("Double Conjuring · Expended safe-rest use");
    delete play.doubleConjuringUsed;
  }
  const updated: GameplayState = { ...state, companions: play };
  if (!Object.keys(play).length) {
    delete updated.companions;
  }
  return updated;
}
