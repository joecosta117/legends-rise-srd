import type { HeroicArchetype } from "./types";

export const rangerMulticlass = {
  id: "archetype.ranger-multiclass",
  title: "Ranger Multiclass",
  classification: "Heroic",
  level: 5,
  category: "Multiclass",
  secondClass: "class.ranger",
  hitPoints: 12,
  description: <p>You have learned to hunt monsters and embrace nature.</p>,
  features: [
    {
      id: "archetype.ranger-multiclass.5th-level-features",
      benefit: { armor: ["Light armor"], weapons: ["All weapons"] },
      level: 5,
      classGrants: [
        "class.ranger.studied-attack",
        "class.ranger.mark-prey",
        "class.ranger.monster-bestiary",
      ],
      excludedBestiaryLevels: [5, 8],
      name: "5th-Level Features",
      body: (
        <>
          <p>You gain the following features from the ranger at 5th level:</p>
          <ul>
            <li>
              <span>Your hit points increase by +12</span>
            </li>
            <li>
              <span>Training in light armor and all weapons.</span>
            </li>
            <li>
              <span>You gain the studied attack feature.</span>
            </li>
            <li>
              <span>You gain the mark prey feature.</span>
            </li>
            <li>
              <span>
                You gain the monster bestiary feature, but you don't gain a new
                creature type at 5th and 8th level.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.ranger-multiclass.7th-level-features",
      level: 7,
      classGrants: ["class.ranger.favored-environment"],
      name: "7th-Level Features",
      body: <p>You gain the ranger’s favored environment feature.</p>,
    },
  ],
} as const satisfies HeroicArchetype;
