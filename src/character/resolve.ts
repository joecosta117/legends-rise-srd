import { defenses, defenseScores } from "./defenses";
import { sheetConfig, tierForLevel, type HeroDraft } from "./drafts";
import { applyBenefits, resourceTotals, adjustCounters } from "./ancestry";
import { pathStatistics } from "./archetypes";
import { applyRelics, inventory, effectiveProficiency } from "./inventory";
import { checkAncestry, checkReferences } from "./references";

async function resolve(draft: HeroDraft) {
  const gear = inventory(draft);
  const [ancestry, unresolved, defense, techniques, spells] = await Promise.all(
    [
      draft.ancestry && checkAncestry(draft.ancestry),
      checkReferences(draft.sheet ?? gear),
      defenses(draft),
      draft.techniques ? checkReferences(draft.techniques) : [],
      draft.spells ? checkReferences(draft.spells) : [],
    ],
  );
  const d = ancestry?.details;
  const missing = [
    ...unresolved,
    ...techniques,
    ...spells,
    ...(ancestry?.missing ?? []),
  ];
  const { active, hpPerProficiency } = defense;
  const automaticPB = effectiveProficiency(
    { ...draft, adjustments: undefined },
    active,
  );
  // The preview and the saved hero use the same resolved sources. Editing
  // an adjustment never writes a derived total back to the base sheet.
  function project(adjustments: HeroDraft["adjustments"]) {
    const next = { ...draft, adjustments };
    const { calculated, scores } = defenseScores(next, defense.automatic);
    const maximum =
      draft.sheet &&
      resourceTotals(draft.sheet, adjustments, d, active, hpPerProficiency);
    const raw = maximum?.calculated;
    return {
      calculated: {
        ...calculated,
        maxHP: raw?.maxHP ?? 0,
        mana: raw?.mana ?? 0,
        recoveries: raw?.recoveries ?? 0,
        proficiencyBonus: automaticPB,
      },
      scores,
      proficiencyBonus: effectiveProficiency(next, active),
      resources: maximum?.resources,
    };
  }
  const totals = project(draft.adjustments);
  const base = sheetConfig(draft, totals.scores);
  const equipped =
    base && !missing.length
      ? applyRelics(base, active, draft.overrides, totals.resources)
      : base;
  const withAncestry =
    equipped && d && !missing.length
      ? applyBenefits(equipped, d, draft.overrides, totals.resources)
      : equipped;
  const progression = {
    level: draft.level,
    tier: base?.progression.tier ?? tierForLevel(draft.level),
    proficiencyBonus: totals.proficiencyBonus,
  };
  const hero =
    withAncestry &&
    pathStatistics({ ...withAncestry, progression }, draft.overrides);
  return {
    hero,
    missing,
    gear,
    active,
    d,
    progression,
    base,
    defense,
    project,
  };
}

const cache = new WeakMap<HeroDraft, ReturnType<typeof resolve>>();
export function resolveHero(draft: HeroDraft) {
  let pending = cache.get(draft);
  if (!pending) {
    pending = resolve(draft);
    cache.set(draft, pending);
  }
  return pending;
}

export type ProjectStats = Awaited<ReturnType<typeof resolveHero>>["project"];

export function changeAdjustments(
  draft: HeroDraft,
  adjustments: HeroDraft["adjustments"],
  project: ProjectStats,
): HeroDraft {
  const previous = project(draft.adjustments).resources;
  const next = project(adjustments).resources;
  return {
    ...draft,
    adjustments,
    state: next ? adjustCounters(draft.state, previous, next) : draft.state,
  };
}
