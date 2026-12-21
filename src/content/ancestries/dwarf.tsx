import ToolTip from "../../components/ToolTip";
import type { Ancestry } from "./types";

export const dwarf = {
  id: "ancestry.dwarf",
  anchor: "dwarf",
  name: "Dwarf",
  description: (
    <p>
      Dwarves are an ancient ancestry of Xorik, living in the great mountains.
    </p>
  ),
  size: "Medium",
  traits: [
    {
      id: "ancestry.dwarf.dwarven-constitution",
      benefit: { hpPerProficiency: 1 },
      slot: "secondary",
      name: "Dwarven Constitution",
      body: <p>Your starting hit points increase by your proficiency bonus.</p>,
    },
    {
      id: "ancestry.dwarf.dwarven-resilience",
      slot: "primary",
      card: {
        name: "Dwarven Resilience",
        actType: "Free",
        descriptor:
          "You dig deep and rely on the stubborn toughness of your ancestors.",
        frequency: "Encounter",
        trigger: (
          <span>
            You become <ToolTip preset="shaken" />
          </span>
        ),
        effect: "Spend a recovery",
      },
    },
  ],
} as const satisfies Ancestry;
