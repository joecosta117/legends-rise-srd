import { displayName } from "../content/classStats";
import type { MythicalSelection } from "./mythicalTalents";
import type {
  NamedItemId,
  OfficialItemId,
  WeaponId,
  GroupId,
} from "./equipment";
import type { AbilityAction, AbilityContent } from "../content/abilities";
import type { OfficialAbilityId } from "./abilities";

// Keep character records plain. Rich SRD content is resolved at display time.
export type CardData = {
  [K in keyof AbilityContent]: Exclude<AbilityContent[K], object>;
};
export type ActionType = AbilityAction;

export interface AbilityDefinition {
  experienceChoices?: number;
  name: string;
  type?: ActionType;
  detail?: string;
  encounter?: boolean;
  body: string | CardData;
}

// Older custom records may carry only the encounter flag. The card's
// published frequency takes precedence when available.
export function powerLimit(ability: {
  body: unknown;
  encounter?: boolean;
  frequency?: string;
}) {
  const { body } = ability;
  const frequency =
    ability.frequency ??
    (body && typeof body === "object" && "frequency" in body
      ? body.frequency
      : undefined);
  if (frequency === "Once per scene" || frequency === "Scene")
    return "Once per scene";
  if (frequency === "Encounter" || (!frequency && ability.encounter))
    return "Encounter";
}

export const gmTalent = "gm";

// Instance IDs stay fixed even when a title changes or a hero learns two
// configurations of the same power. SRD references identify content only.
export type LearnedAbility = {
  // Optional for older saves and fixed grants. Each ordinary slot funds one instance.
  upgradeSlot?: string;
  // A GM-granted talent has no progression slot to recover its grant tier from.
  upgradeGrantTier?: number;
  magicSlot?: string;
  trainingSlot?: string;
  talentSlot?: string;
  talentChoice?: string;
  id: string;
  sourceId: string;
} & ({ contentId: OfficialAbilityId } | { custom: AbilityDefinition });

export const sourceKinds = [
  "Ancestry",
  "Mythical Talents",
  "Class",
  "Subclass",
  "Class Talents",
  "Heroic Archetype",
  "Legendary Archetype",
  "Theme",
  "Theme Talents",
  "Fighting Style",
  "Magic Tradition",
  "Rituals",
  "Equipment",
  "Custom",
] as const;

export type FeatureSource = {
  archetype?: { gm?: boolean; picks: Record<string, string> };
  magicSlot?: string;
  trainingSlot?: string;
  id: string;
  // Published owner and local granting instance are independent of display names.
  contentId?: string;
  sourceId?: string;
  kind: (typeof sourceKinds)[number];
  name?: string;
  features?: string[];
};

// Class sources are resolved in canonical order. Only identity follows selection order.
export function classIdentity({
  classChoice,
  sources,
}: Pick<CharacterConfig, "classChoice" | "sources">) {
  if (!classChoice?.dual) return identityNames(sources, ["Class"]);
  return [classChoice.id, classChoice.dual.classId]
    .map(
      (id) =>
        sources.find((s) => s.kind === "Class" && s.contentId === id)?.name ||
        displayName(id),
    )
    .filter(Boolean)
    .join(" / ");
}

export function identityNames(
  sources: readonly FeatureSource[],
  kinds: readonly FeatureSource["kind"][],
) {
  return kinds
    .flatMap((kind) =>
      sources
        .filter((source) => source.kind === kind)
        .map((source) => source.name),
    )
    .filter(Boolean)
    .join(" · ");
}

// An instance may have a personal label, a base weapon and a relic enchantment.
export type CustomFeature = { id: string; custom: AbilityDefinition };
export const relicCategories = [
  "Armor",
  "Implements",
  "Weapons",
  "Other",
] as const;
export interface StrikeOverrides {
  damageAdjustment?: number;
  damageType?: string;
  target?: string;
  keywords?: string;
  defense?: "Guard" | "Spirit";
  criticalEffect?: string;
  additionalEffect?: string;
}

export const strikeTextFields = [
  "damageType",
  "target",
  "keywords",
  "criticalEffect",
  "additionalEffect",
] as const;

export function normalizeStrikeOverrides(values?: StrikeOverrides) {
  if (!values) return;
  const result = { ...values };
  if (!result.damageAdjustment) delete result.damageAdjustment;
  if (!result.defense?.trim()) delete result.defense;
  for (const key of strikeTextFields) {
    const text = result[key]?.trim();
    if (text) result[key] = text;
    else delete result[key];
  }
  const count = Object.keys(result).length;
  if (!count) return;
  // Returning to Default may leave an explicit undefined field in form state.
  if (
    count === Object.keys(values).length &&
    strikeTextFields.every((key) => values[key] === result[key])
  )
    return values;
  return result;
}

export type Item = {
  strikeOverrides?: StrikeOverrides;
  customRelic?: {
    category: (typeof relicCategories)[number];
    tier: number;
    properties: string;
    grants: CustomFeature[];
  };
  active?: boolean;
  implement?: boolean;
  armorType?: Extract<OfficialItemId, `item.armor.${string}`>;
  attunement?: string;
  weaponType?: WeaponId;
  weaponGroup?: GroupId;
  id: string;
  description?: string;
  flavorText?: string;
} & (
  | { name: string; contentId?: OfficialItemId }
  | { contentId: NamedItemId; name?: never }
);
// Configured Strikes supply weapon details and outcomes instead of generic damage.
export interface Attack {
  id: string;
  weaponId?: string;
  properties?: string;
  card: Omit<CardData, "descriptor" | "frequency" | "defense" | "damage">;
}
export function shakenThreshold(maxHP: number) {
  return Math.floor(maxHP / 2);
}

export interface Resource {
  id: string;
  label: string;
  max?: number;
}
export interface AncestryChoices {
  primary: string;
  secondary?: string;
  size?: string;
  automaticSize?: true;
  soul?: string;
  elven?: string;
  draconic?: string;
  talent?: string;
  characteristics?: string[];
  grantIds?: string[];
  exception?: string;
}

export interface DualChoice {
  classId: string;
  // Empty until the player chooses a member for each package.
  defenseClassId: string;
  equipmentClassId: string;
  thirdLevelFeatureId?: string;
  summonerSubclassId?: string;
}

export interface ClassChoice {
  dual?: DualChoice;
  id: string;
  subclassId?: string;
  // Key each selection by the published feature that offered it.
  picks: Record<string, string[]>;
}
export interface CharacterConfig {
  strikeDamageAdjustment?: number;
  mythicalTalents?: MythicalSelection[];
  classChoice?: ClassChoice;
  ancestry?: AncestryChoices;
  id: string;
  name: string;
  portrait?: string;
  progression: { level: number; tier: number; proficiencyBonus: number };
  statistics: {
    guard: number;
    spirit: number;
    creatureType?: string;
    size: string;
    vision: string;
    classSpeedBonus?: number;
    movementNotes?: string[];
    movement: { type: string; speed: number }[];
    resistances: string[];
    weaknesses: string[];
    weaponTraining: string[];
    armorTraining: string[];
  };
  resources: {
    maxHP: number;
    startingHeroPoints?: number;
    recoveries: number;
    mana?: number;
    extras?: Resource[];
  };
  experiences: string[];
  // Identity and its feature groups share one ordered list. Each style,
  // tradition, theme or archetype can grant multiple learned abilities.
  sources: FeatureSource[];
  abilities: LearnedAbility[];
  attacks: Attack[];
  equipment: {
    removedRelics?: Item[];
    equippedIds?: string[];
    weapons: (Item & { name: string })[];
    armor: Item[];
    items: Item[];
    alignmentCapacity: number;
  };
}
export type CompanionSlot = "major" | "secondMajor" | "beast" | "empowered";
export type CompanionPlay = Partial<
  Record<CompanionSlot, { hp: number; temporaryHP?: number }>
> & { doubleConjuringUsed?: boolean };

export function validCounter(value: unknown) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export interface GameplayState {
  companions?: CompanionPlay;
  hp: number;
  temporaryHP: number;
  recoveries: number;
  mana?: number;
  heroPoints: number;
  extras: Record<string, number>;
  quantities?: Record<string, number>;
  gold: number;
  aligned: number[];
  backstory: string;
  campaignNotes: string;
  miscellaneousGear?: string;
  expended: string[];
}
export interface Character {
  config: CharacterConfig;
  state: GameplayState;
}
