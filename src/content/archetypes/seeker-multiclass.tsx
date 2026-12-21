import type { HeroicArchetype } from "./types";

export const seekerMulticlass = {
  id: "archetype.seeker-multiclass",
  title: "Seeker Multiclass",
  classification: "Heroic",
  level: 5,
  category: "Multiclass",
  secondClass: "class.seeker",
  hitPoints: 14,
  description: <p>You have learned to harmonize your inner essence.</p>,
  features: [
    {
      id: "archetype.seeker-multiclass.5th-level-features",
      benefit: { armor: ["Light armor"], weapons: ["All weapons"] },
      level: 5,
      classGrants: [
        "class.seeker.spirit-strike",
        "class.seeker.shatter-essence",
        "class.seeker.mystic-deflection",
      ],
      name: "5th-Level Features",
      body: (
        <>
          <p>You gain the following features from the seeker at 5th level:</p>
          <ul>
            <li>
              <span>Your hit points increase by +14</span>
            </li>
            <li>
              <span>Training in light armor and all weapons.</span>
            </li>
            <li>
              <span>You gain the spirit strike feature.</span>
            </li>
            <li>
              <span>You gain the shatter essence feature.</span>
            </li>
            <li>
              <span>You gain the mystic deflection feature.</span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.seeker-multiclass.7th-level-features",
      level: 7,
      classGrants: ["class.seeker.seeker-speed"],
      name: "7th-Level Features",
      body: <p>You gain the seeker's seeker speed feature.</p>,
    },
  ],
} as const satisfies HeroicArchetype;
