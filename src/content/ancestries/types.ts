import type { CardFeature, TextFeature } from "../abilities";
import type { BattleSpell } from "../spells/types";

export interface AncestryText extends TextFeature {
  choices?: readonly TextFeature[];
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
  traits: readonly AncestryTrait[];
}
