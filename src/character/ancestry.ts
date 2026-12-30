import { hasMythical, minimumMythicalMana } from "./mythicalTalents";
import type {
  Ancestry,
  AncestryBenefit,
  AncestryTrait,
} from "../content/ancestries/types";
import {
  validCounter,
  type AncestryChoices,
  type CharacterConfig,
  type FeatureSource,
  type LearnedAbility,
} from "./model";
import type { HeroDraft, SheetData, Adjustments } from "./drafts";
import {
  type Active,
  proficiencyAdjustment,
  relicResources,
} from "./inventory";
import { displayName } from "../content/classStats";
import type { OfficialAbilityId } from "./abilities";

export function parents(owners: readonly Ancestry[], choice: AncestryChoices) {
  return [choice.primary, choice.secondary].flatMap((id) =>
    owners.filter((owner) => owner.id === id),
  );
}

export function receives(
  choice: AncestryChoices,
  owner: Ancestry,
  trait: AncestryTrait,
) {
  if (trait.slot === "features") return true;
  if ("requiresHeritage" in trait && trait.requiresHeritage !== choice.elven)
    return false;
  return (
    owner.id ===
    (trait.slot === "primary"
      ? choice.primary
      : (choice.secondary ?? choice.primary))
  );
}

export function options(owners: readonly Ancestry[], choice: AncestryChoices) {
  const selected = parents(owners, choice);
  const traits = selected.flatMap((owner) =>
    owner.traits.filter((t) => receives(choice, owner, t)),
  );
  const text = traits.filter((t) => "body" in t);
  const souls = selected.flatMap((owner) =>
    owner.traits.flatMap((t) =>
      "spellGrants" in t
        ? (t.spellGrants?.flatMap((g) => (g.soul ? [g.soul] : [])) ?? [])
        : [],
    ),
  );
  return {
    selected,
    sizes: [
      ...new Set(
        selected.flatMap((owner) => owner.sizeOptions ?? [owner.size]),
      ),
    ],
    souls,
    draconic: text.find((t) => t.id === "ancestry.drakkin.draconic-heritage")
      ?.heritage,
    elven: text.find((t) => t.id === "ancestry.elf.elven-heritage")?.heritage,
    talents: text.find((t) => t.talentOptions)?.talentOptions,
    animals: text.find((t) => t.choices),
  };
}

export function normalize(
  owners: readonly Ancestry[],
  choice: AncestryChoices,
): AncestryChoices {
  const { sizes, souls, draconic, elven, talents, animals } = options(
    owners,
    choice,
  );
  const next = { ...choice };
  if (!sizes.includes(choice.size ?? "")) delete next.size;
  if (sizes.length === 1 && !next.size) {
    next.size = sizes[0];
    next.automaticSize = true;
  }
  if (!next.size) delete next.automaticSize;
  if (!souls.includes(choice.soul ?? "")) delete next.soul;
  if (!draconic?.includes(choice.draconic ?? "")) delete next.draconic;
  if (!elven?.includes(choice.elven ?? "")) delete next.elven;
  if (!talents?.includes(choice.talent ?? "")) delete next.talent;
  if (!animals) delete next.characteristics;
  else if (choice.characteristics)
    next.characteristics = choice.characteristics
      .filter((id) => animals.choices?.some((c) => c.id === id))
      .slice(0, animals.choose);
  return next;
}

// Fixed grants share the published definition while retaining a separate
// instance and source from a spell learned through ordinary progression.
export function fixedGrant(
  id: string,
  sourceId: string,
  contentId: OfficialAbilityId,
): LearnedAbility {
  return { id, sourceId, contentId };
}

export function ancestryDetails(
  owners: readonly Ancestry[],
  choice: AncestryChoices,
) {
  const benefits: (AncestryBenefit & { source?: string })[] = [];
  const sources: FeatureSource[] = [];
  const abilities: LearnedAbility[] = [];
  const labels: string[] = [];
  for (const owner of parents(owners, choice)) {
    const features: string[] = [];
    const source: FeatureSource = {
      id: "origin:" + owner.id,
      kind: "Ancestry",
      name: owner.name,
      contentId: owner.id,
      features,
    };
    sources.push(source);
    if (choice.secondary)
      features.push(
        owner.id === choice.primary ? "Primary trait" : "Secondary trait",
      );
    function grant(id: string, label: string) {
      abilities.push(
        fixedGrant("origin:" + id, source.id, id as OfficialAbilityId),
      );
      labels.push(label);
    }
    for (const trait of owner.traits) {
      if (!receives(choice, owner, trait)) continue;
      if ("card" in trait) {
        grant(trait.id, trait.card.name);
        continue;
      }
      if (trait.choices) {
        for (const c of trait.choices)
          if (choice.characteristics?.includes(c.id)) {
            grant(c.id, c.name);
            if (c.benefit)
              benefits.push({
                ...c.benefit,
                source: owner.name + " · " + c.name,
              });
          }
        continue;
      }
      grant(trait.id, trait.name);
      if (trait.benefit)
        benefits.push({
          ...trait.benefit,
          source: owner.name + " · " + trait.name,
        });
      if (trait.benefit?.tradition) {
        const id = trait.benefit.tradition;
        sources.push({
          id: "origin:" + id,
          kind: "Magic Tradition",
          contentId: id,
          sourceId: source.id,
          name: id[0].toUpperCase() + id.slice(1),
        });
      }
      if (
        trait.affinity &&
        choice.soul &&
        Object.prototype.hasOwnProperty.call(trait.affinity, choice.soul)
      )
        benefits.push(trait.affinity[choice.soul]);
      if (
        trait.id === "ancestry.drakkin.draconic-resistance" &&
        choice.draconic
      )
        benefits.push({ resistance: choice.draconic });
      if (trait.heritage) {
        const value =
          trait.id === "ancestry.elf.elven-heritage"
            ? choice.elven
            : choice.draconic;
        if (value) features.push(value);
      }
      if (trait.id === "ancestry.elementalkin.elemental-soul" && choice.soul)
        features.push(choice.soul + " soul");
      if (trait.talentOptions && choice.talent) features.push(choice.talent);
      for (const spell of trait.spellGrants ?? [])
        if (!spell.soul || spell.soul === choice.soul)
          grant(spell.contentId, spell.contentId);
    }
  }
  if (choice.exception?.trim() && sources.length)
    abilities.push({
      id: "origin:exception",
      sourceId: sources[0].id,
      custom: { name: "GM-Approved Exception", body: choice.exception },
    });
  const size = benefits.some((b) => b.large) ? "Large" : choice.size;
  const creatureType = benefits.find((b) => b.creatureType)?.creatureType;
  const vision = benefits.some((b) => b.nightVision)
    ? "Night Vision"
    : undefined;
  const resistances = benefits.flatMap((b) =>
    b.resistance ? [b.resistance] : [],
  );
  const speeds = benefits.flatMap((b) => (b.speed ? [b.speed] : []));
  return {
    sources,
    abilities,
    labels,
    size,
    creatureType,
    vision,
    resistances,
    speeds,
    benefits,
  };
}

export type Details = ReturnType<typeof ancestryDetails>;

export function ancestrySummary(
  details: Details,
  overrides: HeroDraft["overrides"],
) {
  return [
    overrides.size || details.size || "Choose size",
    overrides.creatureType || details.creatureType,
    overrides.vision || details.vision,
    ...details.resistances.map((r) => r + " resistance"),
    ...details.speeds.map((s) => s + " 1"),
  ]
    .filter(Boolean)
    .join(" · ");
}

export function ancestryResources(
  base: CharacterConfig["resources"],
  proficiency: number,
  details?: Details,
) {
  const resources = { ...base };
  for (const b of details?.benefits ?? []) {
    resources.maxHP += (b.hpPerProficiency ?? 0) * proficiency;
    resources.recoveries += b.recoveries ?? 0;
    if (b.extraHeroPoints)
      resources.startingHeroPoints =
        (resources.startingHeroPoints ?? 1) + b.extraHeroPoints;
  }
  return resources;
}

function adjustedResources(
  base: CharacterConfig["resources"],
  changes?: Adjustments,
) {
  const resources = { ...base };
  resources.maxHP = Math.max(0, base.maxHP + (changes?.maxHP ?? 0));
  resources.recoveries = Math.max(
    0,
    base.recoveries + (changes?.recoveries ?? 0),
  );
  if (base.mana !== undefined || changes?.mana)
    resources.mana = Math.max(0, (base.mana ?? 0) + (changes?.mana ?? 0));
  return resources;
}

// Compare like-for-like totals, including gear and adjustments, before following a full counter.
export function resourceTotals(
  sheet: SheetData,
  changes: Adjustments | undefined,
  details: Details | undefined,
  active: Active[],
  hpPerProficiency = 0,
  picks?: HeroDraft["mythicalTalents"],
) {
  const extra = proficiencyAdjustment(active, picks, changes?.proficiencyBonus);
  const pb = sheet.proficiencyBonus + extra;
  const resources = relicResources(sheet.resources, active, pb);
  resources.maxHP += extra * hpPerProficiency;
  const calculated = ancestryResources(resources, pb, details);
  if (hasMythical(picks, "mythical.fortitude")) {
    calculated.maxHP += 12;
    calculated.recoveries += 1;
  }
  if (hasMythical(picks, "mythical.luck"))
    calculated.startingHeroPoints = (calculated.startingHeroPoints ?? 1) + 2;
  // Test the adjusted maximum without allowing the talent to qualify itself.
  const manaEligible =
    (calculated.mana ?? 0) + (changes?.mana ?? 0) >= minimumMythicalMana;
  if (manaEligible && hasMythical(picks, "mythical.mana"))
    calculated.mana = (calculated.mana ?? 0) + 1;
  return {
    calculated,
    resources: adjustedResources(calculated, changes),
    manaEligible,
  };
}

export function adjustCounters(
  current: HeroDraft["state"],
  previous: CharacterConfig["resources"] | undefined,
  next: CharacterConfig["resources"],
) {
  const state = { ...current };
  // A valid adjustment can take a calculated maximum outside the save range.
  if (state.hp === (previous?.maxHP ?? 0) && validCounter(next.maxHP))
    state.hp = next.maxHP;
  if (
    state.recoveries === (previous?.recoveries ?? 0) &&
    validCounter(next.recoveries)
  )
    state.recoveries = next.recoveries;
  const starting = next.startingHeroPoints ?? 1;
  if (
    state.heroPoints === (previous ? (previous.startingHeroPoints ?? 1) : 0) &&
    validCounter(starting)
  )
    state.heroPoints = starting;
  if (
    validCounter(next.mana) &&
    (state.mana === undefined || state.mana === previous?.mana)
  )
    state.mana = next.mana;
  return state;
}

export function applyBenefits(
  hero: CharacterConfig,
  details: Details,
  overrides: HeroDraft["overrides"],
  resolvedResources?: CharacterConfig["resources"],
): CharacterConfig {
  const statistics = { ...hero.statistics };
  const resources =
    resolvedResources ??
    ancestryResources(
      hero.resources,
      hero.progression.proficiencyBonus,
      details,
    );
  if (details.size) statistics.size = details.size;
  if (details.creatureType) statistics.creatureType = details.creatureType;
  if (details.vision && statistics.vision === "Normal")
    statistics.vision = details.vision;
  statistics.resistances = [
    ...new Set([...statistics.resistances, ...details.resistances]),
  ];
  statistics.movement = [
    ...statistics.movement,
    ...details.speeds
      .filter((type) => !statistics.movement.some((m) => m.type === type))
      .map((type) => ({ type, speed: 1 + (statistics.classSpeedBonus ?? 0) })),
  ];
  return {
    ...hero,
    statistics: { ...statistics, ...overrides },
    resources,
    abilities: [...hero.abilities, ...details.abilities],
  };
}

// Older full sheets keep their ancestry powers inline. Adopt only powers
// belonging to that owner, leaving independently learned copies untouched.
export function currentChoice(draft: HeroDraft): AncestryChoices | undefined {
  if (draft.ancestry) return draft.ancestry;
  const primary = draft.sources.find((s) => s.kind === "Ancestry")?.contentId;
  return primary ? { primary, size: draft.sheet?.statistics.size } : undefined;
}

export function changeAncestry(
  draft: HeroDraft,
  owners: readonly Ancestry[],
  requested: AncestryChoices,
  context?: { active: Active[]; hpPerProficiency: number },
) {
  const choice = normalize(owners, requested);
  const previous = currentChoice(draft);
  const old = previous && ancestryDetails(owners, previous);
  const next = ancestryDetails(owners, choice);
  const oldSources = !previous
    ? []
    : draft.ancestry
      ? (old?.sources.map((s) => s.id) ?? [])
      : draft.sources
          .filter(
            (s) => s.kind === "Ancestry" && s.contentId === previous?.primary,
          )
          .map((s) => s.id);
  const retained = new Set(next.abilities.map((a) => a.id));
  const replacements = new Map<string, string>();
  const removed = new Set(
    old?.abilities.filter((a) => !retained.has(a.id)).map((a) => a.id),
  );
  let sheet = draft.sheet;
  if (sheet && old && !draft.ancestry) {
    const abilities = sheet.abilities.filter((entry) => {
      if (!oldSources.includes(entry.sourceId) || !("contentId" in entry))
        return true;
      const match = old.abilities.find(
        (a) => "contentId" in a && a.contentId === entry.contentId,
      );
      if (!match || [...replacements.values()].includes(match.id)) return true;
      replacements.set(entry.id, match.id);
      return false;
    });
    const statistics = {
      ...sheet.statistics,
      resistances: sheet.statistics.resistances.filter(
        (r) => !old.resistances.includes(r),
      ),
    };
    sheet = { ...sheet, abilities, statistics };
  }
  const retainedSources = draft.sources.flatMap((s): FeatureSource[] => {
    // Restore a previously detached group if its ancestry returns.
    if (
      s.kind === "Custom" &&
      s.id.startsWith("origin:") &&
      next.sources.some((n) => n.id === s.id)
    )
      return [];
    if (!oldSources.includes(s.id)) return [s];
    if (next.sources.some((n) => n.id === s.id)) return [];
    if (
      sheet?.abilities.some((a) => a.sourceId === s.id && !a.magicSlot) ||
      draft.sources.some(
        (other) => other.sourceId === s.id && !oldSources.includes(other.id),
      ) ||
      (!draft.ancestry && s.features?.length)
    )
      return [
        {
          ...s,
          sourceId: undefined,
          kind: "Custom",
          name: (s.name ?? "Ancestry") + " (previous source)",
        },
      ];
    return [];
  });
  const detached = new Set(
    oldSources.filter((id) => !next.sources.some((n) => n.id === id)),
  );
  const affected = [
    ...draft.sources
      .filter(
        (s) =>
          s.sourceId && detached.has(s.sourceId) && !oldSources.includes(s.id),
      )
      .map((s) => s.name ?? s.id),
    ...(sheet?.abilities ?? [])
      .filter((a) => detached.has(a.sourceId) && !a.magicSlot)
      .map((a) => ("custom" in a ? a.custom.name : displayName(a.contentId))),
  ];
  const expended = draft.state.expended
    .map((id) => replacements.get(id) ?? id)
    .filter((id) => !removed.has(id));
  const grantIds = next.abilities.flatMap((a) =>
    "contentId" in a ? [a.contentId] : [],
  );
  const updated: HeroDraft = {
    ...draft,
    ancestry: { ...choice, grantIds },
    sources: [...next.sources, ...retainedSources],
    sheet,
    state: {
      ...(draft.classChoice && sheet
        ? adjustCounters(
            draft.state,
            resourceTotals(
              sheet,
              draft.adjustments,
              old,
              context?.active ?? [],
              context?.hpPerProficiency,
              draft.mythicalTalents,
            ).resources,
            resourceTotals(
              sheet,
              draft.adjustments,
              next,
              context?.active ?? [],
              context?.hpPerProficiency,
              draft.mythicalTalents,
            ).resources,
          )
        : draft.state),
      expended,
    },
  };
  const lost: string[] = [];
  // Direct edits replace the chosen value. Only warn about other data
  // that becomes invalid as a consequence of the change.
  if (previous) {
    const fields = {
      soul: "Elemental Soul",
      draconic: "Draconic Heritage",
      elven: "Elven Heritage",
      talent: "Ambitious",
      size: "Size",
    };
    for (const key of [
      "soul",
      "draconic",
      "elven",
      "talent",
      "size",
    ] as const) {
      const value = previous[key];
      if (!value || value !== requested[key] || value === choice[key]) continue;
      if (
        key === "size" &&
        (previous.automaticSize || options(owners, previous).sizes.length === 1)
      )
        continue;
      lost.push(fields[key] + " · " + displayName(value));
    }
    for (const id of previous.characteristics ?? []) {
      if (
        requested.characteristics?.includes(id) &&
        !choice.characteristics?.includes(id)
      ) {
        const index =
          old?.abilities.findIndex(
            (a) => "contentId" in a && a.contentId === id,
          ) ?? -1;
        lost.push(
          "Animal Characteristic · " + (old?.labels[index] ?? displayName(id)),
        );
      }
    }
    for (const id of draft.state.expended) {
      const instance = replacements.get(id) ?? id;
      if (removed.has(instance))
        lost.push("Expended use · " + displayName(instance));
    }
    for (const id of previous.grantIds ?? [])
      if (
        !grantIds.some((g) => g === id) &&
        !old?.abilities.some((a) => "contentId" in a && a.contentId === id)
      )
        lost.push(id);
  }
  return { updated, lost, affected };
}
