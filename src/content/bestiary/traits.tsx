import type { Trait } from "./types";
export const majorMonster = {
  id: "trait.major-monster",
  name: "Major Monster",
  description: (
    <span>
      Major monsters get two nonconsecutive turns and one reaction per round.
      They also deal half damage on a failed attack roll.
    </span>
  ),
} as const satisfies Trait;
export const bossMonster = {
  id: "trait.boss-monster",
  name: "Boss Monster",
  description: (
    <span>
      Boss monsters get two nonconsecutive turns and one reaction per round. At
      the end of either turn, they can take direct damage equal to double their
      proficiency bonus to end one effect affecting them. They also deal half
      damage on a failed attack roll.
    </span>
  ),
} as const satisfies Trait;
export const majorHazard = {
  id: "trait.major-hazard",
  name: "Major Hazard",
  description: (
    <span>
      Major hazards get two nonconsecutive turns and one reaction per round.
      They also deal half damage on a failed attack roll.
    </span>
  ),
} as const satisfies Trait;
