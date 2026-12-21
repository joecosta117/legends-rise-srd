import type { ReactElement } from "react";
import type { AbilityContent, AttackEffect } from "../abilities";

export interface BattleSpell extends AttackEffect {
  readonly id: `spell.${string}.${string}`;
  readonly anchor: string;
  name: string;
  tier: number;
  actionType: "Action" | "Maneuver" | "Reaction" | "Free Action";
  card: AbilityContent & { frequency: string };
  supplement?: ReactElement;
}
