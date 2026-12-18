import type { ComponentProps } from "react";
import type AbilityCard from "../components/AbilityCard";
import type { AirSpellId, sheetAbilities } from "./abilities";

// Keep character records plain. Rich SRD content is resolved at display time.
type CardFields = Omit<
  ComponentProps<typeof AbilityCard>,
  "accordion" | "featureHeading" | "name" | "actType"
>;
export type CardData = {
  [K in keyof CardFields]: Exclude<CardFields[K], object>;
};
export type ActionType =
  | "Action"
  | "Maneuver"
  | "Reaction"
  | "Free Action"
  | "Ritual";

export interface AbilityDefinition {
  name: string;
  type?: ActionType;
  detail?: string;
  encounter?: boolean;
  body: string | CardData;
}

// Instance IDs stay fixed even when a title changes or a hero learns two
// configurations of the same power. SRD references identify content only.
export type LearnedAbility = {
  id: string;
  sourceId: string;
} & (
  | { contentId: AirSpellId }
  | { href: keyof typeof sheetAbilities }
  | { custom: AbilityDefinition }
);

export type FeatureSource = {
  id: string;
  kind:
    | "Ancestry"
    | "Class"
    | "Subclass"
    | "Class Talents"
    | "Heroic Archetype"
    | "Legendary Archetype"
    | "Theme"
    | "Theme Talents"
    | "Fighting Style"
    | "Magic Tradition"
    | "Rituals"
    | "Custom";
  name?: string;
  features?: string[];
};

export interface Item {
  id: string;
  name: string;
  description?: string;
}
export interface Attack {
  id: string;
  name: string;
  weaponId?: string;
  properties?: string;
  card: CardData;
}
export interface Resource {
  id: string;
  label: string;
  max?: number;
}
export interface CharacterConfig {
  id: string;
  name: string;
  portrait?: string;
  progression: { level: number; tier: number; proficiencyBonus: number };
  statistics: {
    guard: number;
    spirit: number;
    size: string;
    vision: string;
    movement: { type: string; speed: number }[];
    resistances: string[];
    weaknesses: string[];
    weaponTraining: string[];
    armorTraining: string[];
  };
  resources: {
    maxHP: number;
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
    weapons: Item[];
    armor: Item[];
    items: Item[];
    alignmentCapacity: number;
  };
}
export interface GameplayState {
  hp: number;
  temporaryHP: number;
  recoveries: number;
  mana?: number;
  heroPoints: number;
  extras: Record<string, number>;
  gold: number;
  aligned: number[];
  backstory: string;
  campaignNotes: string;
  expended: string[];
}
export interface Character {
  config: CharacterConfig;
  state: GameplayState;
}
