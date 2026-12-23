import type {
  BestiaryEntry,
  HazardDefinition,
  MonsterDefinition,
} from "./types";

// Resolve children with their public owner without listing them as encounters.
export function findDefinition(
  entries: readonly BestiaryEntry<MonsterDefinition | HazardDefinition>[],
  id: string,
) {
  for (const entry of entries) {
    if (entry.primary.id === id) return { entry, definition: entry.primary };
    const child = entry.additional?.find((item) => item.id === id);
    if (child) return { entry, definition: child };
  }
}
