import type { ComponentProps } from "react";
import type AbilityCard from "../components/AbilityCard";

export type AbilityContent = Omit<
  ComponentProps<typeof AbilityCard>,
  "name" | "actType" | "accordion" | "custom" | "featureHeading" | "supplement"
>;

export type AbilityAction =
  | "Action"
  | "Maneuver"
  | "Reaction"
  | "Free Action"
  | "Ritual";

// Set only for effects that call for an attack without a card defense
// (for example, a Strike, Charge, or a triggered attack in rules text).
export interface AttackEffect {
  attackRoll?: true;
}

export interface CardFeature extends AttackEffect {
  experienceChoices?: number;
  readonly id: string;
  card: AbilityContent & { name: string; actType: AbilityAction | "Free" };
}

// Limited uses in prose belong to the granting feature, not the spell or
// technique it may also teach.
export interface SceneUse {
  frequency?: "Once per scene";
}

export interface TextFeature extends AttackEffect, SceneUse {
  experienceChoices?: number;
  readonly id: string;
  // Direct presentation links to owned official abilities, independent of prerequisites.
  readonly upgradesAbilityIds?: readonly string[];
  // Reuse a fragment of body when only part of this feature upgrades the target.
  readonly upgradeBody?: React.ReactElement;
  name: string;
  body: React.ReactElement;
  // A usable benefit can follow the parent feature's introductory rules.
  grant?: { actType: AbilityAction; body: React.ReactElement };
}
