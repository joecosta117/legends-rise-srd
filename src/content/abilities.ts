import type { ComponentProps } from "react";
import type AbilityCard from "../components/AbilityCard";

export type AbilityContent = Omit<
  ComponentProps<typeof AbilityCard>,
  "name" | "actType" | "accordion" | "custom" | "featureHeading"
>;

export type AbilityAction =
  | "Action"
  | "Maneuver"
  | "Reaction"
  | "Free Action"
  | "Ritual";

export interface CardFeature {
  experienceChoices?: number;
  readonly id: string;
  card: AbilityContent & { name: string; actType: AbilityAction | "Free" };
}

export interface TextFeature {
  experienceChoices?: number;
  readonly id: string;
  name: string;
  body: React.ReactElement;
  // A usable benefit can follow the parent feature's introductory rules.
  grant?: { actType: AbilityAction; body: React.ReactElement };
}
