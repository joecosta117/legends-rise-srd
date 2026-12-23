import type { Strike } from "./strike";
import type { JSX } from "react";
import type { AbilityContent, AttackEffect } from "../abilities";

type RichText = string | JSX.Element;
type Tier = 1 | 2 | 3;
type Role =
  | "Artillery"
  | "Bruiser"
  | "Disabler"
  | "Skirmisher"
  | "Support"
  | "Tank";
type CreatureType =
  | "Aberration"
  | "Angel"
  | "Beast"
  | "Construct"
  | "Dragon"
  | "Elemental"
  | "Faerie"
  | "Fiend"
  | "Giant"
  | "Humanoid"
  | "Monstrosity"
  | "Ooze"
  | "Plant"
  | "Undead";

// Local IDs are permanent within a definition, independent of display order.
export type Trait = Readonly<
  AttackEffect & {
    id: string;
    name: string;
    description: RichText;
  }
>;

export type Ability = Readonly<
  AttackEffect &
    Pick<
      AbilityContent,
      | "keywords"
      | "trigger"
      | "target"
      | "critical"
      | "success"
      | "partial"
      | "partialOrLower"
      | "failure"
      | "effect"
      | "frequency"
    > & {
      id: string;
      name: string;
      defense?: "Guard" | "Spirit";
      damage?: string;
      duration?: string;
      requirement?: string;
    }
>;

interface Base {
  readonly id: string;
  readonly name: string;
  readonly tier: Tier;
  readonly traits?: readonly Trait[];
}

export type MonsterDefinition = Base &
  Readonly<
    {
      kind: "monster";
      size: string;
      types: readonly [CreatureType, ...CreatureType[]];
      hp: number;
      guard: number;
      spirit: number;
      pb: number;
      speeds?: RichText;
      vision?: string;
      resistances?: string;
      weaknesses?: string;
      melee?: Strike;
      ranged?: Strike;
      actions?: readonly Ability[];
      maneuvers?: readonly Ability[];
      freeActions?: readonly Ability[];
      reactions?: readonly Ability[];
      bossActions?: readonly (Ability & { readonly round: "1" | "3" | "5" })[];
    } & (
      | { threat: "Minion"; role?: never }
      | { threat: "Minor" | "Standard" | "Major" | "Boss"; role: Role }
    )
  >;

export type HazardDefinition = Base &
  Readonly<{
    kind: "hazard";
    threat: "Standard" | "Major";
    countdown: "d4" | "d8";
    consequence: string;
    actions: readonly [Ability];
  }>;

export interface BestiaryEntry<T extends MonsterDefinition | HazardDefinition> {
  readonly anchor: string;
  readonly description: string;
  readonly primary: T;
  readonly additional?: readonly MonsterDefinition[];
}

export type MonsterEntry = BestiaryEntry<MonsterDefinition> & {
  readonly tactics: RichText;
};
export type HazardEntry = BestiaryEntry<HazardDefinition>;
