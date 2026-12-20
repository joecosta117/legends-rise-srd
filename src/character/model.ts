import type { AbilityAction, AbilityContent } from "../content/abilities";
import type { OfficialAbilityId } from "./abilities";

// Keep character records plain. Rich SRD content is resolved at display time.
export type CardData = {
  [K in keyof AbilityContent]: Exclude<AbilityContent[K], object>;
};
export type ActionType = AbilityAction;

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
} & ({ contentId: OfficialAbilityId } | { custom: AbilityDefinition });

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
// Configured Strikes supply weapon details and outcomes instead of generic damage.
export interface Attack {
  id: string;
  weaponId?: string;
  properties?: string;
  card: Omit<CardData, "descriptor" | "frequency" | "defense" | "damage">;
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
