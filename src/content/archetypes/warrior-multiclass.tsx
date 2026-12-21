import type { HeroicArchetype } from "./types";

export const warriorMulticlass = {
  id: "archetype.warrior-multiclass",
  title: "Warrior Multiclass",
  classification: "Heroic",
  level: 5,
  category: "Multiclass",
  secondClass: "class.warrior",
  hitPoints: 14,
  description: <p>You have mastered wielding weapons to deadly effect.</p>,
  features: [
    {
      id: "archetype.warrior-multiclass.5th-level-features",
      benefit: { armor: ["All armor"], weapons: ["All weapons"] },
      level: 5,
      classGrants: [
        "class.warrior.precision-attack",
        "class.warrior.comeback-attack",
        "class.warrior.interrupt-attack",
      ],
      name: "5th-Level Features",
      body: (
        <>
          <p>You gain the following features from the warrior at 5th level:</p>
          <ul>
            <li>
              <span>Your hit points increase by +14</span>
            </li>
            <li>
              <span>Training in all armor and weapons.</span>
            </li>
            <li>
              <span>You gain the precision attack feature.</span>
            </li>
            <li>
              <span>You gain the comeback attack feature.</span>
            </li>
            <li>
              <span>You gain the interrupt attack feature.</span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.warrior-multiclass.7th-level-features",
      level: 7,
      classGrants: ["class.warrior.indomitable"],
      name: "7th-Level Features",
      body: <p>You gain the warrior’s indomitable feature.</p>,
    },
  ],
} as const satisfies HeroicArchetype;
