export const normalLevelLimit = 10;

export function normalProgressionLevel(level: number) {
  return Math.min(level, normalLevelLimit);
}

// Imported levels can be very large. Only materialize purchased slots.
export function mythicalTalentCount(level: number) {
  return Math.max(0, level - normalLevelLimit);
}
