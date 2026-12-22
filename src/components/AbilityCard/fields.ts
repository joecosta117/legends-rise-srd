import type { AbilityContent } from "../../content/abilities";

// Legacy cards and custom skill rolls store different outcomes in these fields.
export function outcomeFields(card: Partial<AbilityContent>, custom = false) {
  const { cast, critical, success, partial, partialOrLower, failure } = card;
  return [
    ["Critical", critical],
    ["Success", success],
    [cast ? "Partial Success" : "Failure", partial],
    [
      custom ? "Partial Success" : "Partial or Lower",
      cast ? undefined : partialOrLower,
    ],
    ["Failure", failure],
  ] as const;
}

export const escalationRule =
  "Treat the attack roll result as one result higher.";
export const isEscalation = (term: string) =>
  term.trim().toLowerCase() === "escalation";
