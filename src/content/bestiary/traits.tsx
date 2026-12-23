import type { Trait } from "./types";
export const majorMonster = {
  id: "trait.major-monster",
  name: "Major Monster",
  description: (
    <span>
      Major monsters get two turns per round, but can't take these turns in a
      row. Major monsters also deal half damage on a failed attack roll.
    </span>
  ),
} as const satisfies Trait;
export const bossMonster = {
  id: "trait.boss-monster",
  name: "Boss Monster",
  description: (
    <span>
      Boss monsters get two turns per round, but can't take these turns in a
      row. At the end of a boss monster's turn, they can take direct damage
      equal to double their proficiency bonus to end one effect affecting them.
      Boss monsters also deal half damage on a failed attack roll.
    </span>
  ),
} as const satisfies Trait;
export const majorHazard = {
  id: "trait.major-hazard",
  name: "Major Hazard",
  description: (
    <span>
      Major hazards get two turns per round, but can't take these turns in a
      row. Major hazards also deal half damage on a failed attack roll.
    </span>
  ),
} as const satisfies Trait;
