import type { HeroicArchetype } from "./types";
import { heroicMagic, heroicMana } from "./shared";

export const bardMulticlass = {
  id: "archetype.bard-multiclass",
  title: "Bard Multiclass",
  classification: "Heroic",
  level: 5,
  category: "Multiclass",
  secondClass: "class.bard",
  hitPoints: 12,
  description: (
    <>
      <p>
        You have begun to learn how to weave together performance with magic.
      </p>
    </>
  ),
  features: [
    {
      id: "archetype.bard-multiclass.5th-level-features",
      benefit: { armor: ["Light armor"], weapons: ["All weapons"] },
      level: 5,
      learnPerformances: 0,
      classGrants: [
        "class.bard.bardic-performance",
        "class.bard.performance-of-courage",
      ],
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        traditionsFrom: "class.bard.bardic-magic",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "5th-Level Features",
      body: (
        <>
          <p>You gain the following features from the bard at 5th level:</p>
          <ul>
            <li>
              <span>Your hit points increase by +12</span>
            </li>
            <li>
              <span>
                You learn a magic tradition listed in the bardic magic feature
                and a battle spell from that tradition. {heroicMagic}
              </span>
            </li>
            <li>
              <span>Training in light armor and all weapons</span>
            </li>
            <li>
              <span>
                You gain the bard’s bardic performance feature, but only learn
                the performance of courage.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.bard-multiclass.7th-level-features",
      level: 7,
      classGrants: ["class.bard.expanded-performances"],
      name: "7th-Level Features",
      body: <p>You gain the bard’s expanded performances feature.</p>,
    },
  ],
} as const satisfies HeroicArchetype;
