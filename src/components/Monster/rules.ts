export const bossActionRule =
  "Boss actions are unique abilities the boss uses in order at the start of round 1, 3, and 5 in combat.";

export function shakenThreshold(hp: number) {
  return Math.floor(hp / 2);
}
