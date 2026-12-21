import type { Ancestry } from "./types";

export const forgeborn = {
  id: "ancestry.forgeborn",
  anchor: "forgeborn",
  name: "Forgeborn",
  description: (
    <p>
      Forgeborn are sentient constructs that were created to help fight in past
      wars.
    </p>
  ),
  size: "Small or medium, depending on their construction with smaller models made for scouting.",
  sizeOptions: ["Small", "Medium"],
  traits: [
    {
      id: "ancestry.forgeborn.armored-core",
      benefit: { guard: 1 },
      slot: "secondary",
      name: "Armored Core",
      body: <p>Your Guard increases by +1.</p>,
    },
    {
      id: "ancestry.forgeborn.overdrive",
      slot: "primary",
      card: {
        name: "Overdrive",
        actType: "Free",
        descriptor: "You push your constructed body to the limits.",
        frequency: "Encounter",
        effect: <span>You gain an extra action or maneuver this turn</span>,
      },
    },
  ],
} as const satisfies Ancestry;
