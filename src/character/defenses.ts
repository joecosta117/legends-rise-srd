import { mythicalProficiency } from "./mythicalTalents";
import { paths, prepareArchetype, selections } from "./archetypes";
import { loadClassInput } from "./dualClass";
import { classIds } from "./abilities";
import { currentChoice } from "./ancestry";
import {
  type DefenseContribution,
  baseDefenses,
  classDetails,
  currentClass,
  defenseTotals,
  featureName,
} from "./classDetails";
import { tierForLevel, type HeroDraft } from "./drafts";
import { equipmentSources, isShield, itemLabel } from "./equipment";
import {
  activeRelics,
  distinctRelics,
  inventory,
  wornArmor,
} from "./inventory";
import { checkAncestry } from "./references";

export function defenseScores(
  draft: HeroDraft,
  automatic: { guard: number; spirit: number },
) {
  const { adjustments, overrides } = draft;
  const pb = adjustments?.proficiencyBonus ?? 0;
  const calculated = {
    guard: automatic.guard + pb,
    spirit: automatic.spirit + pb,
  };
  const scores = {
    guard: overrides.guard ?? calculated.guard + (adjustments?.guard ?? 0),
    spirit: overrides.spirit ?? calculated.spirit + (adjustments?.spirit ?? 0),
  };
  return { calculated, scores };
}

async function resolve(draft: HeroDraft) {
  await Promise.all(selections(draft.sources).map(prepareArchetype));
  const choice = currentClass(draft);
  const ancestry = currentChoice(draft);
  const gear = inventory(draft);
  const { sheet } = draft;
  const [owner, origin, armor, active] = await Promise.all([
    choice && classIds().includes(choice.id)
      ? loadClassInput(choice, draft.level, draft).catch(() => undefined)
      : undefined,
    ancestry && checkAncestry(ancestry),
    equipmentSources.armor(),
    activeRelics(gear),
  ]);
  const details =
    owner &&
    choice &&
    classDetails(
      owner,
      choice,
      draft.level,
      sheet?.abilities,
      draft.sources,
      draft.mythicalTalents,
    );
  const notes: string[] = [];
  // Stored scores on older characters can already include worn gear. Rebuild
  // from the class when known, never add armor to an opaque imported total.
  const rows: DefenseContribution[] = [];
  if (!details && sheet) {
    const { guard, spirit } = sheet.statistics;
    rows.push({ source: "Saved defenses", guard, spirit });
    notes.push(
      "Class unavailable. Saved defenses may include armor. Check the scores with your GM.",
    );
  } else {
    rows.push(
      ...baseDefenses(sheet?.proficiencyBonus ?? tierForLevel(draft.level) * 2),
    );
    if (details) rows.push(...details.defenseBonuses);
    else
      notes.push("Choose a class to include its bonuses and armor training.");
    const worn = wornArmor(gear, armor, sheet?.statistics.armorTraining ?? []);
    const equipped = gear.armor.filter((item) =>
      gear.equippedIds?.includes(item.id),
    );
    if (equipped.length > worn.length)
      notes.push(
        "Multiple items occupy one slot. Only the last equipped armor and shield count.",
      );
    const body = worn.find((w) => !isShield(w.item));
    for (const { item, base, trained, guard, spirit } of worn) {
      const name = await itemLabel(item);
      const source =
        base && name.toLowerCase() !== base.name.toLowerCase()
          ? name + " · " + base.name
          : name;
      if (trained) rows.push({ source, guard, spirit });
      else if (details)
        notes.push(
          source +
            (base
              ? " grants no bonus without training."
              : " has no known armor type."),
        );
    }
    for (const benefit of details?.elementBenefits ?? []) {
      if (
        benefit.guardUnarmored &&
        (!body || body.base?.id === "item.armor.mystic-robes")
      )
        rows.push({
          source: benefit.source,
          guard: benefit.guardUnarmored,
          spirit: 0,
        });
    }
    for (const p of paths(draft.sources, draft.level))
      for (const b of p.benefits) {
        if (
          b.guardUnarmored &&
          (!body || body.base?.id === "item.armor.mystic-robes")
        )
          rows.push({
            source: p.owner.title,
            guard: b.guardUnarmored,
            spirit: 0,
          });
      }
    for (const b of origin?.details?.benefits ?? []) {
      const guard = (b.guard ?? 0) + (!body ? (b.guardUnarmored ?? 0) : 0);
      if (guard)
        rows.push({ source: b.source ?? "Ancestry", guard, spirit: 0 });
      if (body && b.guardUnarmored)
        notes.push(b.source + " applies only while unarmored.");
    }
    for (const f of details?.features ?? []) {
      const guard = f.benefit?.guardInRobes;
      if (!guard) continue;
      if (body?.base?.id === "item.armor.mystic-robes")
        rows.push({ source: featureName(f), guard, spirit: 0 });
      else notes.push(featureName(f) + " requires mystic robes.");
    }
  }
  const relics = distinctRelics(active);
  for (const { item, relic } of relics) {
    const b = relic.benefit;
    if (!b) continue;
    const pb = b.proficiency ?? 0;
    const guard = (b.guard ?? 0) + pb;
    const spirit = (b.spirit ?? 0) + pb;
    if (!guard && !spirit) continue;
    if (active.filter((entry) => entry.relic.id === relic.id).length > 1)
      notes.push(
        "Multiple copies of " + relic.name + " grant this bonus only once.",
      );
    rows.push({
      source: (item.name || relic.name) + (pb ? " · Proficiency" : ""),
      guard,
      spirit,
    });
  }
  const mythicPB = mythicalProficiency(draft.mythicalTalents);
  if (mythicPB)
    rows.push({
      source: "Mythical Proficiency",
      guard: mythicPB,
      spirit: mythicPB,
    });
  const automatic = defenseTotals(rows);
  const pb = draft.adjustments?.proficiencyBonus;
  if (pb)
    rows.push({ source: "Proficiency adjustment", guard: pb, spirit: pb });
  return {
    rows,
    notes,
    automatic,
    ...defenseScores(draft, automatic),
    active,
    owner,
    classDetails: details,
    choiceBenefits: details?.choiceBenefits ?? [],
    hpPerProficiency: details?.hpPerProficiency ?? 0,
  };
}

const cache = new WeakMap<HeroDraft, ReturnType<typeof resolve>>();
export function defenses(draft: HeroDraft) {
  let pending = cache.get(draft);
  if (!pending) {
    pending = resolve(draft);
    cache.set(draft, pending);
  }
  return pending;
}
