import type { ReactElement } from "react";
import type { AttackEffect, CardFeature, SceneUse } from "../abilities";
type Entry = { id: `item.${string}.${string}`; name: string };
type Tier = 1 | 2 | 3;
export type Weapon = Entry & {
  damage: number;
  range: string;
  hands: number | "—";
  examples: string;
};
export type WeaponGroup = Entry & { examples: string } & (
    | { critical: string | ReactElement }
    | { damagePerTier: number }
  );
export type Armor = Entry & {
  guard?: number;
  spirit?: number;
  strikeDamage?: number;
  defense: string;
  other: string;
  description: ReactElement;
};
export type MountCost = Entry & {
  gold: number | "Special";
  tier: Tier;
  description?: ReactElement;
};
export type MountExample = {
  id: `item.mounts.${string}`;
  tier: Tier;
  creature: ReactElement;
};
export type Good = Entry & {
  gold: number | string;
  tier: Tier | string;
  description: string;
};
export type Consumable = Entry & { tier: Tier; body: ReactElement | string };
export type Relic = Entry & AttackEffect & SceneUse & {
  shield?: true;
  requires?: "ranged" | "blades";
  benefit?: {
    hpPerProficiency?: number;
    recoveries?: number;
    mana?: number;
    proficiency?: number;
    guard?: number;
    spirit?: number;
    speed?: number;
    movement?: "Climb" | "Fly" | "Swim";
    vision?: string;
    resistance?: string;
    damageType?: string;
    damagePerTier?: number;
    criticalPerTier?: number;
  };
  // Full public fragment when a rename would change an existing link.
  anchor?: string;
  tier: Tier;
  description?: ReactElement;
  body?: ReactElement;
  ability?: CardFeature;
  freeCastAtHeroTier?: "Once per scene";
  grants?: readonly `spell.${string}.${string}`[];
};
