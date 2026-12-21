import type { HeroicArchetype } from "./types";

export const paladinMulticlass = {
  id: "archetype.paladin-multiclass",
  title: "Paladin Multiclass",
  classification: "Heroic",
  level: 5,
  category: "Multiclass",
  secondClass: "class.paladin",
  hitPoints: 14,
  description: <p>You have become empowered by the gods for a divine cause.</p>,
  features: [
    {
      id: "archetype.paladin-multiclass.5th-level-features",
      benefit: { armor: ["All armor"], weapons: ["All weapons"] },
      level: 5,
      classGrants: [
        "class.paladin.protective-smite",
        "class.paladin.divine-smite",
        "class.paladin.restorative-touch",
      ],
      name: "5th-Level Features",
      body: (
        <>
          <p>You gain the following features from the paladin at 5th level:</p>
          <ul>
            <li>
              <span>Your hit points increase by +14</span>
            </li>
            <li>
              <span>Training in all armor and weapons.</span>
            </li>
            <li>
              <span>You gain the protective smite feature.</span>
            </li>
            <li>
              <span>You gain the divine smite feature.</span>
            </li>
            <li>
              <span>You gain the restorative touch feature.</span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.paladin-multiclass.7th-level-features",
      level: 7,
      classGrants: ["class.paladin.blessed-aura"],
      name: "7th-Level Features",
      body: <p>You gain the paladin's blessed aura feature.</p>,
    },
  ],
} as const satisfies HeroicArchetype;
