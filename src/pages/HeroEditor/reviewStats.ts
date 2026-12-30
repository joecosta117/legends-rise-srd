import type { resolveHero } from "../../character/resolve";

export function reviewStats({
  hero,
  progression,
  defense,
}: Awaited<ReturnType<typeof resolveHero>>) {
  const { level, tier, proficiencyBonus } = progression;
  const resources = hero?.resources;
  const { guard, spirit } = defense.scores;
  return [
    ["Level", level],
    ["Tier", tier],
    [
      "Proficiency Bonus",
      (proficiencyBonus >= 0 ? "+" : "") + proficiencyBonus,
    ],
    ["Guard", guard],
    ["Spirit", spirit],
    ["Max HP", resources?.maxHP],
    ["Recoveries", resources?.recoveries],
    ["Mana", resources?.mana],
    [
      "Starting Hero Points",
      resources ? (resources.startingHeroPoints ?? 1) : undefined,
    ],
    ...(resources?.extras ?? []).map((r) => [r.label, r.max ?? "—"] as const),
  ] as const;
}

export function statChanges(
  before: Awaited<ReturnType<typeof resolveHero>>,
  after: Awaited<ReturnType<typeof resolveHero>>,
) {
  const old = new Map<string, string | number | undefined>(reviewStats(before));
  const stats = reviewStats(after).flatMap(([label, value]) => {
    const previous = old.get(label);
    old.delete(label);
    return previous === value || label === "Level"
      ? []
      : [label + " · " + (previous ?? "—") + " → " + (value ?? "—")];
  });
  for (const [label, value] of old)
    if (value !== undefined) stats.push(label + " · " + value + " → —");
  return stats;
}
