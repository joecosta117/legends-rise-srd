import type { HeroicArchetype } from "./types";

export const commanderMulticlass = {
  id: "archetype.commander-multiclass",
  title: "Commander Multiclass",
  classification: "Heroic",
  level: 5,
  category: "Multiclass",
  secondClass: "class.commander",
  hitPoints: 12,
  description: <p>You have learned the art of leadership.</p>,
  features: [
    {
      id: "archetype.commander-multiclass.5th-level-features",
      benefit: { armor: ["All armor"], weapons: ["All weapons"] },
      level: 5,
      classGrants: [
        "class.commander.commanding-attack",
        "class.commander.inspiring-attack",
        "class.commander.tactical-assistance",
        "class.commander.quick-aid",
      ],
      name: "5th-Level Features",
      body: (
        <>
          <p>
            You gain the following features from the commander at 5th level:
          </p>
          <ul>
            <li>
              <span>Your hit points increase by +12</span>
            </li>
            <li>
              <span>Training in all armor and weapons.</span>
            </li>
            <li>
              <span>You gain the commanding attack feature.</span>
            </li>
            <li>
              <span>You gain the inspiring attack feature.</span>
            </li>
            <li>
              <span>You gain the tactical assistance feature.</span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.commander-multiclass.7th-level-features",
      level: 7,
      classGrants: ["class.commander.strategic-start"],
      name: "7th-Level Features",
      body: <p>You gain the commander’s strategic start feature.</p>,
    },
  ],
} as const satisfies HeroicArchetype;
