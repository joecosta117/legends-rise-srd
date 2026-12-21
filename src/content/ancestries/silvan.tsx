import type { Ancestry } from "./types";

export const silvan = {
  id: "ancestry.silvan",
  anchor: "silvan",
  name: "Silvan",
  description: (
    <p>
      Deep within forests where the borders between the green realm and mortal
      world are thin, primal magic awakens the plants and trees creating
      silvans. Each silvan is different with some resembling humanoid plants
      while others are more tree-like. Silvans typically guard their natural
      homes or carry a great purpose assigned to them upon their creation.
    </p>
  ),
  size: "Small or medium",
  sizeOptions: ["Small", "Medium"],
  traits: [
    {
      id: "ancestry.silvan.regenerative-flora",
      benefit: { recoveries: 1 },
      slot: "secondary",
      name: "Regenerative Flora",
      body: <p>You gain an extra recovery.</p>,
    },
    {
      id: "ancestry.silvan.verdant-reach",
      slot: "primary",
      card: {
        name: "Verdant Reach",
        actType: "Free",
        descriptor:
          "You stretch your plant-like limb or vine to reach farther than possible.",
        frequency: "Encounter",
        duration: "End of your turn",
        effect:
          "Whenever you use a range ability with a target, you can increase the range by 1 zone. For a melee ability, you can target anyone within 1 zone.",
      },
    },
  ],
} as const satisfies Ancestry;
