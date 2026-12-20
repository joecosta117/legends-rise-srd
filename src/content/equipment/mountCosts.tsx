import type { MountCost } from "./types";
export const mountCosts = [
  {
    id: "item.mountcosts.barding",
    name: "Barding",
    description: (
      <p>
        Armor can help save a mount’s life. Worn barding increases the mount’s
        Guard by +1. Barding costs more depending on the size of the mount: 1
        for medium or smaller, 2 for large, 4 for huge, and 8 for colossal.
      </p>
    ),
    gold: "Special",
    tier: 1,
  },
  {
    id: "item.mountcosts.tier-1-mount",
    name: "Tier 1 Mount",
    gold: 2,
    tier: 1,
  },
  {
    id: "item.mountcosts.tier-2-mount",
    name: "Tier 2 Mount",
    gold: 6,
    tier: 2,
  },
  {
    id: "item.mountcosts.tier-3-mount",
    name: "Tier 3 Mount",
    gold: 12,
    tier: 3,
  },
] as const satisfies readonly MountCost[];
