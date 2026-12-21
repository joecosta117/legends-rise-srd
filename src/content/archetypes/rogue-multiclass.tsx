import type { HeroicArchetype } from "./types";

export const rogueMulticlass = {
  id: "archetype.rogue-multiclass",
  title: "Rogue Multiclass",
  classification: "Heroic",
  level: 5,
  category: "Multiclass",
  secondClass: "class.rogue",
  hitPoints: 12,
  description: <p>You have to use cunning on the battlefield.</p>,
  features: [
    {
      id: "archetype.rogue-multiclass.5th-level-features",
      benefit: {
        armor: ["Light armor"],
        weapons: ["Standard melee weapons", "All ranged weapons"],
      },
      level: 5,
      classGrants: [
        "class.rogue.cloak-and-dagger",
        "class.rogue.cunning-strike",
        "class.rogue.cheap-shot",
      ],
      name: "5th-Level Features",
      body: (
        <>
          <p>You gain the following features from the rogue at 5th level:</p>
          <ul>
            <li>
              <span>Your hit points increase by +12</span>
            </li>
            <li>
              <span>
                Training in light armor, standard melee weapons, and all ranged
                weapons.
              </span>
            </li>
            <li>
              <span>You gain the cloak and dagger feature.</span>
            </li>
            <li>
              <span>You gain the cunning strike feature.</span>
            </li>
            <li>
              <span>You gain the cheap shot feature.</span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.rogue-multiclass.7th-level-features",
      level: 7,
      classGrants: ["class.rogue.slippery"],
      name: "7th-Level Features",
      body: <p>You gain the rogue’s slippery feature.</p>,
    },
  ],
} as const satisfies HeroicArchetype;
