import type { CardFeature } from "../abilities";

export interface CombatAbility extends CardFeature {
  readonly id: `combat.${string}`;
  readonly anchor: string;
}
