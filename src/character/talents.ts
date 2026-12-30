import { requiredFeatureName } from "../content/talentPrerequisite";
import type { ClassInput } from "./dualClass";
import { heroSlots } from "./mythicalTalents";
import { normalProgressionLevel } from "./progression";
import { displayName } from "../content/classStats";
import { paths } from "./archetypes";
import {
  talentLevels,
  type ClassFeature,
  type ClassTalent,
  type PublishedClass,
} from "../content/classes/types";
import { tierForLevel, type HeroDraft } from "./drafts";
import type { OfficialAbilityId } from "./abilities";
import { gmTalent, type FeatureSource, type LearnedAbility } from "./model";

export const ambitious = "ancestry.human.ambitious";

export const gmLabel = "GM-approved exception";
export function talentName(t: ClassTalent) {
  return "card" in t ? t.card.name : t.name;
}

type Alternative = "Magic" | "Training";
export type TalentSlot = {
  alternatives?: Alternative[];
  spentOn?: Alternative;
  id: string;
  label: string;
  tier: number;
  kind: "Class" | "Theme" | "Shared";
  themes?: readonly string[];
};
export function talentSlots(
  draft: Pick<HeroDraft, "level" | "ancestry" | "mythicalTalents"> &
    Partial<Pick<HeroDraft, "sources" | "techniques" | "spells">> & {
      sheet?: { abilities: LearnedAbility[] };
    },
  features: readonly ClassFeature[],
) {
  const slots: TalentSlot[] = [];
  for (const f of features) {
    if (f.themeTalentChoice)
      slots.push({
        id: f.id,
        label: "card" in f ? f.card.name : f.name,
        tier: tierForLevel(f.level),
        kind: "Theme",
        themes: [f.themeTalentChoice],
      });
    if (f.extraTalentTier)
      slots.push({
        id: f.id,
        label: "card" in f ? f.card.name : f.name,
        tier: f.extraTalentTier,
        kind: "Class",
      });
  }
  for (const level of talentLevels) {
    if (level > normalProgressionLevel(draft.level)) continue;
    for (const kind of ["Class", "Theme"] as const)
      slots.push({
        id: kind + ":" + level,
        label: "Level " + level,
        tier: tierForLevel(level),
        kind,
      });
  }
  if (
    draft.ancestry?.primary === "ancestry.human" &&
    draft.ancestry.grantIds?.includes(ambitious)
  )
    slots.push({
      id: ambitious,
      label: "Human · Ambitious",
      tier: 1,
      kind:
        draft.ancestry.talent === "Theme Talent"
          ? "Theme"
          : draft.ancestry.talent === "Class Talent"
            ? "Class"
            : "Shared",
    });
  for (const { key, level } of heroSlots(draft.mythicalTalents, draft.level))
    slots.push({
      id: key,
      label: "Mythical Hero · Level " + level,
      tier: 3,
      kind: "Shared",
    });
  const active = paths(draft.sources ?? [], draft.level, draft.mythicalTalents);
  for (const p of active) {
    for (const f of p.features)
      if (f.talents)
        for (const kind of ["Class", "Theme"] as const) {
          const count = kind === "Class" ? f.talents.class : f.talents.theme;
          for (let i = 0; i < count; i++)
            slots.push({
              id: f.id + ":" + kind + ":" + i,
              label: p.owner.title + " · " + displayName(f.id),
              tier: tierForLevel(f.level),
              kind,
            });
        }
  }
  // The class talent funds the purchase. The archetype only authorizes it.
  // A second permission must never add another selection.
  for (const p of active) {
    for (const e of p.exchanges) {
      const slot = slots.find((s) => s.id === e.key);
      if (!slot) continue;
      if (
        p.picks[e.key] === e.kind ||
        (e.upgrades && p.picks[e.key] === "Upgrades")
      ) {
        // Existing explicit reservations keep their original source and ID.
        slots.splice(slots.indexOf(slot), 1);
        continue;
      }
      const alternatives = (slot.alternatives ??= []);
      if (!alternatives.includes(e.kind)) alternatives.push(e.kind);
    }
  }
  const entries = [
    ...(draft.sources ?? []),
    ...(draft.sheet?.abilities ?? [
      ...(draft.spells ?? []),
      ...(draft.techniques ?? []),
    ]),
  ];
  for (const slot of slots) {
    if (!slot.alternatives) continue;
    if (entries.some((a) => a.magicSlot === slot.id)) slot.spentOn = "Magic";
    else if (entries.some((a) => a.trainingSlot === slot.id))
      slot.spentOn = "Training";
  }
  return slots;
}

// Include purchases in their original plan so reconciliation can verify them.
// A different discipline or a class talent already using the slot excludes it.
export function learningTalents(
  slots: TalentSlot[],
  kind: Alternative,
  learned: readonly LearnedAbility[],
) {
  return slots
    .filter(
      (s) =>
        s.alternatives?.includes(kind) &&
        (!s.spentOn || s.spentOn === kind) &&
        !learned.some((a) => a.talentSlot === s.id),
    )
    .map((s) => ({
      id: s.id,
      sourceId: s.id,
      label: s.label + " class talent",
      tier: s.tier,
      count: 1,
    }));
}

export function talentAlternatives(s: TalentSlot) {
  return s.alternatives
    ?.map((kind) =>
      kind === "Training" ? "Fighting Styles and Techniques" : "Magic",
    )
    .join(" or ");
}

export function remainingSlots(
  slots: TalentSlot[],
  learned: readonly LearnedAbility[],
) {
  // Prefer single-category picks, then the lowest sufficient tier. The stable
  // order keeps earlier progression picks ahead of equivalent later ones.
  return slots
    .filter((s) => !s.spentOn && !learned.some((a) => a.talentSlot === s.id))
    .sort(
      (a, b) =>
        Number(a.kind === "Shared") - Number(b.kind === "Shared") ||
        a.tier - b.tier ||
        (a.themes?.length ?? Infinity) - (b.themes?.length ?? Infinity),
    );
}

export function acquiredTalents(
  owner: Pick<PublishedClass, "talents">,
  learned: readonly LearnedAbility[],
) {
  return learned.flatMap((entry) => {
    if (!("contentId" in entry)) return [];
    const talent = owner.talents.find((t) => t.id === entry.contentId);
    return talent ? [{ entry, key: "talent:" + entry.id, talent }] : [];
  });
}

// Purchases retain their official owner even when the character's other
// class supplies the defense bonus or appears first on the sheet.
export function talentOwner(talent: ClassTalent) {
  return talent.id.slice(0, talent.id.lastIndexOf("."));
}

// Class grants are about to be rebuilt. Use the projected features plus
// independent official grants that survived path reconciliation.
export function ownedFeatureIds(
  features: readonly ClassFeature[],
  learned: readonly LearnedAbility[],
  sources: readonly FeatureSource[],
) {
  const ids = new Set(features.map((f) => f.id));
  for (const entry of learned) {
    if (
      !("contentId" in entry) ||
      entry.talentSlot ||
      !entry.contentId.startsWith("class.")
    )
      continue;
    const source = sources.find((s) => s.id === entry.sourceId);
    if (source && (source.archetype || source.kind === "Custom"))
      ids.add(entry.contentId);
  }
  return ids;
}

export function pathfinderOptions(
  choices: NonNullable<ClassTalent["additionalChoices"]>,
  owned: ReadonlySet<string>,
) {
  return {
    ...(owned.has(choices.environments.feature) && {
      environments: choices.environments.count,
    }),
    ...(owned.has(choices.creatureTypes.feature) && {
      creatureTypes: choices.creatureTypes.count,
    }),
  };
}

export function talentOffer(
  t: ClassTalent,
  subclassId: string | undefined,
  slots: TalentSlot[],
  learned: readonly LearnedAbility[],
  theme?: { id: string; owned: boolean; duplicate?: boolean },
  projectedFeatures?: ReadonlySet<string>,
  owner?: ClassInput,
) {
  if (
    !t.repeatable &&
    (theme?.duplicate ||
      learned.some((a) => "contentId" in a && a.contentId === t.id))
  )
    return { reason: "Acquired" };
  if (t.requiresSubclass && t.requiresSubclass !== subclassId)
    return {
      reason: subclassId ? "Different subclass" : "Choose a subclass first",
    };
  if (
    (t.originMagic || t.originThemeTalent) &&
    !subclassId?.startsWith("subclass.furyspawn.")
  )
    return { reason: "Requires a Furyspawn origin" };
  if (t.requiresFeature || t.additionalChoices) {
    const owned =
      projectedFeatures ??
      new Set(learned.flatMap((a) => ("contentId" in a ? [a.contentId] : [])));
    if (t.requiresFeature && !owned.has(t.requiresFeature))
      return {
        reason:
          "Requires " +
          ((owner && requiredFeatureName(owner, t)) ??
            displayName(t.requiresFeature)),
      };
    if (
      t.additionalChoices &&
      !Object.keys(pathfinderOptions(t.additionalChoices, owned)).length
    )
      return { reason: "Requires Favored Environment or Monster Bestiary" };
  }
  const available = remainingSlots(slots, learned).filter((s) =>
    theme
      ? s.kind !== "Class" &&
        (s.themes ? s.themes.includes(theme.id) : theme.owned)
      : s.kind !== "Theme",
  );
  if (theme && !available.length)
    return {
      reason: theme.owned
        ? "No selection for this theme"
        : "Requires access to this theme",
    };
  const slot = available.find((s) => s.tier >= t.tier);
  return slot
    ? { slot }
    : { reason: "Needs a tier " + t.tier + " or higher selection" };
}

export type TalentEdit =
  | { learn: string; exception?: boolean; slotId?: string; choice?: string }
  | { remove: string };

// Recheck the original allocation on upstream edits. Never silently substitute
// another source, even when a different opportunity could cover the loss.
export function reconcileTalents(
  draft: HeroDraft,
  owner: Pick<PublishedClass, "talents">,
  features: readonly ClassFeature[],
  subclassId: string | undefined,
  edit?: TalentEdit,
) {
  const slots = talentSlots(draft, features);
  const learned = draft.sheet?.abilities ?? [];
  const owned = ownedFeatureIds(features, learned, draft.sources);
  const kept = learned.filter((a) => !a.talentSlot);
  const removed: LearnedAbility[] = [];
  const fixed = features.flatMap((f) => (f.talentGrant ? [f.talentGrant] : []));
  for (const entry of learned) {
    if (!entry.talentSlot) continue;
    if ("contentId" in entry && entry.contentId.startsWith("theme.")) {
      kept.push(entry);
      continue;
    }
    const t = owner.talents.find(
      (t) => "contentId" in entry && t.id === entry.contentId,
    );
    const valid =
      t &&
      !fixed.some((id) => id === t.id) &&
      (entry.talentSlot === gmTalent ||
        talentOffer(
          t,
          subclassId,
          slots.filter((s) => s.id === entry.talentSlot),
          kept,
          undefined,
          owned,
        ).slot);
    if (!valid || (edit && "remove" in edit && edit.remove === entry.id))
      removed.push(entry);
    else kept.push(entry);
  }
  let learnedId: string | undefined;
  if (edit && "learn" in edit && !edit.learn.startsWith("theme.")) {
    const t = owner.talents.find((t) => t.id === edit.learn);
    if (!t || fixed.some((id) => id === t.id))
      throw new Error("Unavailable talent");
    const offer = talentOffer(
      t,
      subclassId,
      slots.filter((s) => !edit.slotId || edit.slotId === s.id),
      kept,
      undefined,
      owned,
    );
    if (
      t.adaptations &&
      kept.filter((a) => "contentId" in a && a.contentId === t.id).length >=
        Object.keys(t.adaptations).length
    )
      throw new Error("All adaptations acquired");
    const talentSlot = edit.exception ? gmTalent : offer.slot?.id;
    if (!talentSlot || offer.reason === "Acquired")
      throw new Error("Unavailable talent");
    learnedId = crypto.randomUUID();
    kept.push({
      id: learnedId,
      sourceId: "grant:" + talentOwner(t) + ":talents:" + talentSlot,
      contentId: t.id as OfficialAbilityId,
      talentSlot,
      ...(edit.exception && t.learnUpgrades
        ? { upgradeGrantTier: tierForLevel(draft.level) }
        : {}),
    });
  }
  return { kept, removed, slots, learnedId };
}
