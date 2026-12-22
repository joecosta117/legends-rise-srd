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
