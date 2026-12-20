import type { CardFeature } from "../abilities";

export interface FightingStyle {
  readonly id: `style.${string}`;
  name: string;
  description: string;
  techniques: readonly CardFeature[];
}
