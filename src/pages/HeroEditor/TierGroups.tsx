import type { ReactNode } from "react";

export default function TierGroups<T>({
  items,
  tierOf,
  children,
  heading: Heading = "h4",
  showMana = false,
}: {
  items: readonly T[];
  tierOf: (item: T) => number;
  children: (item: T) => ReactNode;
  heading?: "h3" | "h4";
  showMana?: boolean;
}) {
  const tiers = new Map<number, T[]>();
  for (const item of items) {
    const tier = tierOf(item);
    const group = tiers.get(tier);
    if (group) group.push(item);
    else tiers.set(tier, [item]);
  }
  return [...tiers]
    .sort(([a], [b]) => a - b)
    .map(([tier, group]) => (
      <div className="selection-tier" key={tier}>
        <Heading className="selection-tier-heading">
          Tier {tier}
          {showMana && <span>Base {tier} mana</span>}
        </Heading>
        {group.map(children)}
      </div>
    ));
}
