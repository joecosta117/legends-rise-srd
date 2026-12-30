import { availablePools, compareRules } from "./rulesUpdate";
import { mythicalTalents } from "../content/mythicalTalents";
import { hasMythical, reconcileMythicalMana } from "./mythicalTalents";
import { reconcileCompanions } from "./companionState";
import { resolveCompanions } from "./companions";
import { defenses, defenseScores } from "./defenses";
import { sheetConfig, tierForLevel, type HeroDraft } from "./drafts";
import {
  fixedGrant,
  applyBenefits,
  resourceTotals,
  adjustCounters,
} from "./ancestry";
import { reconcileTalents } from "./talents";
import { reconcileThemes } from "./themeTalents";
import { reconcileTraining } from "./training";
import { reconcileMagic } from "./magic";
import { pathStatistics, paths, selections } from "./archetypes";
import {
  grantSpeed,
  applyRelics,
  inventory,
  effectiveProficiency,
} from "./inventory";
import { checkAncestry, checkReferences } from "./references";

async function resolve(draft: HeroDraft) {
  // Restrict the projection only. The stored selections and their slots stay intact.
  const retired =
    draft.mythicalTalents?.filter(
      (p) => !mythicalTalents.some((t) => t.id === p.contentId),
    ) ?? [];
  if (retired.length)
    draft = {
      ...draft,
      mythicalTalents: draft.mythicalTalents?.filter(
        (p) => !retired.includes(p),
      ),
    };
  const gear = inventory(draft);
  const mythicalSpells = draft.mythicalTalents?.flatMap((pick) =>
    pick.contentId === "mythical.magic" && pick.spellId
      ? [fixedGrant(pick.slot + ":spell", pick.slot, pick.spellId)]
      : [],
  );
  const [ancestry, unresolved, defense, techniques, spells, mythical] =
    await Promise.all([
      draft.ancestry && checkAncestry(draft.ancestry),
      checkReferences(draft.sheet ?? gear),
      defenses(draft),
      draft.techniques ? checkReferences(draft.techniques) : [],
      draft.spells ? checkReferences(draft.spells) : [],
      mythicalSpells?.length ? checkReferences(mythicalSpells) : [],
    ]);
  const d = ancestry?.details;
  const missing = [
    ...unresolved,
    ...retired.map((p) => p.contentId),
    ...mythical,
    ...techniques,
    ...spells,
    ...(ancestry?.missing ?? []),
  ];
  const roots = selections(draft.sources);
  if (roots.length) {
    const activePaths = paths(
      draft.sources,
      draft.level,
      draft.mythicalTalents,
    );
    for (const root of roots)
      if (!activePaths.some((p) => p.owner.id === root.contentId))
        missing.push(root.contentId!);
  }
  const choice = draft.classChoice;
  const { owner, classDetails: details } = defense;
  if (choice) {
    const sub = choice.dual?.summonerSubclassId ?? choice.subclassId;
    if (!owner || !details) {
      missing.push(
        [choice.id, choice.dual?.classId, sub, choice.dual?.thirdLevelFeatureId]
          .filter(Boolean)
          .join(" / "),
      );
    } else {
      if (sub && !details.sub) missing.push(sub);
      // Read the existing loss previews without applying any proposed update.
      const learned = draft.sheet?.abilities ?? [];
      const talents = reconcileTalents(
        draft,
        owner,
        details.features,
        details.sub?.id,
      );
      const themes = reconcileThemes(draft, details, draft.sources, learned);
      for (const entry of [...talents.removed, ...themes.removed]) {
        const id = "contentId" in entry ? entry.contentId : entry.id;
        if (!missing.includes(id)) missing.push(id + " (no longer eligible)");
      }
      if (!missing.length) {
        const purchases = [...draft.sources, ...learned];
        if (purchases.some((p) => p.trainingSlot))
          missing.push(
            ...reconcileTraining(draft, details).lost.map(
              (name) => name + " (training grant unavailable)",
            ),
          );
        if (purchases.some((p) => p.magicSlot))
          missing.push(
            ...reconcileMagic(draft, details).lost.map(
              (name) => name + " (magic grant unavailable)",
            ),
          );
      }
    }
  }
  const { active, hpPerProficiency } = defense;
  const pools = availablePools(draft, details);
  const changes = compareRules(
    draft,
    details,
    !!missing.length || !!pools.withheld.length,
    (sheet) =>
      resourceTotals(
        sheet,
        draft.adjustments,
        d,
        active,
        hpPerProficiency,
        draft.mythicalTalents,
      ).resources,
    // Today's providers cannot reconstruct an older dynamic maximum.
    (pool) =>
      !!active.length ||
      (pool !== "mana" && !!d) ||
      (pool === "maxHP" && !!draft.adjustments?.proficiencyBonus),
  );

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
      pools.sheet &&
      resourceTotals(
        pools.sheet,
        adjustments,
        d,
        active,
        hpPerProficiency,
        draft.mythicalTalents,
      );
    const raw = maximum?.calculated;
    return {
      adjustCompanions: (current: HeroDraft, updated: HeroDraft) =>
        reconcileCompanions(
          current,
          updated,
          defense.classDetails,
          defense.classDetails,
          active,
          [],
        ),
      calculated: {
        ...calculated,
        maxHP: raw?.maxHP ?? 0,
        mana: raw?.mana ?? 0,
        recoveries: raw?.recoveries ?? 0,
        proficiencyBonus: automaticPB,
        strikeDamage: 0, // The shared modifier has no weapon-specific base.
      },
      scores,
      proficiencyBonus: effectiveProficiency(next, active),
      strikeDamage: adjustments?.strikeDamage ?? 0,
      resources: maximum?.resources,
      manaEligible: maximum?.manaEligible ?? false,
    };
  }
  const totals = project(draft.adjustments);
  if (
    pools.withheld.length &&
    !totals.manaEligible &&
    hasMythical(draft.mythicalTalents, "mythical.mana")
  )
    missing.push("Mythical Mana (underlying mana unavailable)");
  const base = sheetConfig(draft, totals.scores);
  // Missing references restrict play, but available bonuses and adjustments
  // still contribute to the totals shown in Review.
  const equipped =
    base && applyRelics(base, active, draft.overrides, totals.resources);
  const withAncestry =
    equipped && d
      ? applyBenefits(equipped, d, draft.overrides, totals.resources)
      : equipped;
  const progression = {
    level: draft.level,
    tier: base?.progression.tier ?? tierForLevel(draft.level),
    proficiencyBonus: totals.proficiencyBonus,
  };
  // Resolve land-based grants after equipment, before paths that enhance
  // an existing speed. Only the projected sheet receives these benefits.
  if (withAncestry) {
    // Keep independent counters derived. Removing their source must not
    // leave a generated class resource in the saved base sheet.
    for (const f of defense.classDetails?.independent ?? []) {
      const label = f.benefit?.counter;
      if (!label) continue;
      const id = "grant:" + f.id;
      const extras = withAncestry.resources.extras ?? [];
      if (!extras.some((e) => e.id === id))
        withAncestry.resources = {
          ...withAncestry.resources,
          extras: [...extras, { id, label }],
        };
    }
    const stats = withAncestry.statistics;
    const picks = draft.mythicalTalents;
    if (hasMythical(picks, "mythical.flight")) grantSpeed(stats, "Fly", "land");
    if (hasMythical(picks, "mythical.sight") && stats.vision === "Normal")
      stats.vision = "Night Vision";
    for (const pick of picks ?? []) {
      if (
        pick.contentId === "mythical.resistance" &&
        pick.damageTypes?.length === 2
      )
        stats.resistances = [
          ...new Set([...stats.resistances, ...pick.damageTypes]),
        ];
    }
    for (const a of withAncestry.abilities) {
      if (!("contentId" in a) || a.contentId !== "theme.nature.primal-talents")
        continue;
      const type = a.talentChoice;
      if (type === "Night Vision" && stats.vision === "Normal")
        stats.vision = type;
      if (type === "Climb" || type === "Swim") grantSpeed(stats, type, "land");
    }
    for (const b of defense.choiceBenefits) {
      if (b.resistance && !stats.resistances.includes(b.resistance))
        stats.resistances = [...stats.resistances, b.resistance];
      if (b.movement)
        grantSpeed(
          stats,
          b.movement.type,
          b.movement.speed === "land"
            ? "land"
            : b.movement.speed + (stats.classSpeedBonus ?? 0),
        );
      if (b.movementNote && !stats.movementNotes?.includes(b.movementNote))
        stats.movementNotes = [...(stats.movementNotes ?? []), b.movementNote];
      if (b.nightOrBlindVision) {
        const vision = stats.vision;
        stats.vision =
          vision === "Normal"
            ? "Night Vision"
            : vision === "Night Vision" || vision === "True Sight"
              ? vision + " · Blind Vision (1 zone)"
              : vision;
      }
    }
  }
  const hero =
    withAncestry &&
    pathStatistics({ ...withAncestry, progression }, draft.overrides);
  // Like Elemental Magic, the passive owns the expended use. The spell
  // itself stays a normal fixed grant, even when another source knows it.
  if (hero && draft.mythicalTalents?.length) {
    hero.abilities = [...hero.abilities];
    hero.sources = [...hero.sources];
    for (const { contentId, slot } of draft.mythicalTalents) {
      if (contentId !== "mythical.magic" && contentId !== "mythical.sight")
        continue;
      const spell = mythicalSpells?.find((s) => s.sourceId === slot);
      if (contentId === "mythical.magic" && (!spell || mythical.length))
        continue;
      hero.sources.push({
        id: slot,
        kind: "Mythical Talents",
        contentId,
        name: mythicalTalents.find((t) => t.id === contentId)?.name,
      });
      hero.abilities.push(fixedGrant(slot + ":power", slot, contentId));
      if (spell) hero.abilities.push(spell);
    }
  }
  // Apply once after land-based copies and archetype enhancements.
  if (hero && hasMythical(draft.mythicalTalents, "mythical.speed"))
    hero.statistics.movement = hero.statistics.movement.map((m) => ({
      ...m,
      speed: m.speed + 1,
    }));
  return {
    hero,
    changes,
    withheld: pools.withheld,
    companions: resolveCompanions(hero, defense.classDetails, active),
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
  const previous = project(draft.adjustments);
  const next = project(adjustments);
  const state = next.resources
    ? adjustCounters(draft.state, previous.resources, next.resources)
    : draft.state;
  return next.adjustCompanions(
    draft,
    reconcileMythicalMana({ ...draft, adjustments, state }, next.manaEligible),
  );
}

export { replacements } from "./rulesUpdate";
