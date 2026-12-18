import type { ReactElement } from "react";
import type { AbilityContent } from "../abilities";

export interface BattleSpell {
  readonly id: `spell.${string}.${string}`;
  readonly anchor: string;
  name: string;
  tier: number;
  actionType: "Action" | "Maneuver" | "Reaction" | "Free Action";
  card: AbilityContent & { frequency: string };
  supplement?: ReactElement;
}
