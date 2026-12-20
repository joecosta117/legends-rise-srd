import type { CombatAbility } from "./types";

export const strike = {
  id: "combat.strike",
  anchor: "strike",
  card: {
    name: "Strike",
    actType: "Action",
    descriptor: "You attack with a weapon.",
    frequency: "At-will",
    keywords: "Weapon, Melee or Range",
    target: <span>1 creature within your weapon's range</span>,
    defense: "Guard",
    damage: "weapon damage per your tier",
  },
} as const satisfies CombatAbility;
