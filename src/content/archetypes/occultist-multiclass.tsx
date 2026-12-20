import type { HeroicArchetype } from "./types";
import { heroicMagic, heroicMana } from "./shared";

export const occultistMulticlass = {
  id: "archetype.occultist-multiclass",
  title: "Occultist Multiclass",
  classification: "Heroic",
  level: 5,
  category: "Multiclass",
  secondClass: "class.occultist",
  hitPoints: 10,
  description: <p>You have begun to tap into dangerous magic.</p>,
  features: [
    {
      id: "archetype.occultist-multiclass.5th-level-features",
      level: 5,
      classGrants: ["class.occultist.hex"],
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        traditionsFrom: "class.occultist.occultist-magic",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "5th-Level Features",
      body: (
        <>
          <p>
            You gain the following features from the occultist at 5th level:
          </p>
          <ul>
            <li>
              <span>Your hit points increase by +10</span>
            </li>
            <li>
              <span>
                You learn a magic tradition listed in the occultist magic
                feature, and a battle spell from that tradition. {heroicMagic}
              </span>
            </li>
            <li>
              <span>You gain the hex feature.</span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.occultist-multiclass.7th-level-features",
      level: 7,
      classGrants: ["class.occultist.weakening-curse"],
      name: "7th-Level Features",
      body: <p>You gain the occultist’s weakening curse feature.</p>,
    },
  ],
} as const satisfies HeroicArchetype;
