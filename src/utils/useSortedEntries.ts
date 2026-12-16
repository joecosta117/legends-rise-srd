import { useMemo } from "react";

type Order = "asc" | "desc";

export default function useSortedEntries<
  T extends { name: string; tier: string },
>(entries: readonly T[], nameOrder: Order, tierOrder: Order | "") {
  return useMemo(() => {
    // Tier takes precedence when selected. Name orders entries within each tier.
    return [...entries].sort((a, b) => {
      if (tierOrder) {
        const tier = a.tier.localeCompare(b.tier);
        if (tier) return tierOrder === "asc" ? tier : -tier;
      }
      const name = a.name.localeCompare(b.name);
      return nameOrder === "asc" ? name : -name;
    });
  }, [entries, nameOrder, tierOrder]);
}
