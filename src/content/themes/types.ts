import type { AbilityAction, TextFeature } from "../abilities";

export interface ThemeTalent extends TextFeature {
  readonly id: `theme.${string}.${string}`;
  actType?: AbilityAction;
  repeatable?: true;
  distinctChoice?: "knownTradition" | readonly string[];
  otherThemeBelowTier?: true;
  extraHeroPoints?: number;
  downtimeTraining?: "Tradition" | "Fighting style";
  sharedTalent?: string;
  tier: 1 | 2 | 3;
}

export interface Theme {
  readonly id: `theme.${string}`;
  readonly anchor: string;
  name: string;
  summary: string;
  description: string;
  talents: readonly ThemeTalent[];
}
