import type { Good } from "./types";
export const goods = [
  {
    id: "item.goods.magic-implement",
    name: "Magic Implement",
    description:
      "An item to channel magic such as a tome, staff, wand, or holy symbol",
    gold: 1,
    tier: 1,
  },
  {
    id: "item.goods.fancy-lodgings",
    name: "Fancy Lodgings",
    description: "Room and board at an extravagant inn",
    gold: 1,
    tier: 1,
  },
  {
    id: "item.goods.magical-services",
    name: "Magical Services",
    description:
      "Hiring someone to perform magic. The GM determines the tier of the magical service based on the scope of the magic being performed.",
    gold: "1 for tier 1 spell, 3 for tier 2 spell, 6 for tier 3 spell",
    tier: "Equals the spell tier",
  },
  {
    id: "item.goods.transportation-mundane",
    name: "Transportation (Mundane)",
    description:
      "Booking passage on a caravan, boat, or other form of transportation. Price is per day.",
    gold: 1,
    tier: 1,
  },
  {
    id: "item.goods.transportation-magical",
    name: "Transportation (Magical)",
    description:
      "Booking passage on an airship or magically enhanced mode of transportation. Price is per day.",
    gold: 3,
    tier: 2,
  },
] as const satisfies readonly Good[];
