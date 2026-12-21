import type { CardFeature, TextFeature } from "../abilities";
import type { BattleSpell } from "../spells/types";

export interface AncestryBenefit {
  creatureType?: string;
  large?: true;
  nightVision?: true;
  resistance?: string;
  speed?: "Swim" | "Climb" | "Fly";
  guard?: number;
  guardUnarmored?: number;
  hpPerProficiency?: number;
  recoveries?: number;
  extraHeroPoints?: number;
  tradition?: string;
}

export interface AncestryText extends TextFeature {
  choices?: readonly (TextFeature & { benefit?: AncestryBenefit })[];
  benefit?: AncestryBenefit;
  heritage?: readonly string[];
  requiresHeritage?: string;
  talentOptions?: readonly string[];
  affinity?: Readonly<Record<string, AncestryBenefit>>;
  choose?: number;
  spellGrants?: readonly { soul?: string; contentId: BattleSpell["id"] }[];
}

export type AncestryTrait = {
  slot: "features" | "secondary" | "primary";
} & (CardFeature | AncestryText);

export interface Ancestry {
  readonly id: `ancestry.${string}`;
  readonly anchor: string;
  name: string;
  description: React.ReactElement;
  size: string;
  sizeOptions?: readonly string[];
  traits: readonly AncestryTrait[];
}
