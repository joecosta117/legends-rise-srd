import type { HeroicArchetype } from "./types";
import { heroicMagic, heroicMana } from "./shared";

export const summonerMulticlass = {
  id: "archetype.summoner-multiclass",
  title: "Summoner Multiclass",
  classification: "Heroic",
  level: 5,
  category: "Multiclass",
  secondClass: "class.summoner",
  hitPoints: 10,
  description: (
    <>
      <p>You have learned to conjure entities from other realms to aid you.</p>
    </>
  ),
  features: [
    {
      id: "archetype.summoner-multiclass.5th-level-features",
      level: 5,
      subclassFeatureLevel: 1,
      classGrants: [
        "class.summoner.conjure-minions",
        "class.summoner.conjure-summons",
      ],
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        traditionsFrom: "class.summoner.summoner-magic",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "5th-Level Features",
      body: (
        <>
          <p>You gain the following features from the summoner at 5th level:</p>
          <ul>
            <li>
              <span>
                Choose a summoner subclass, but only you gain the subclass’s
                1st-level features.
              </span>
            </li>
            <li>
              <span>Your hit points increase by +10</span>
            </li>
            <li>
              <span>
                You learn a magic tradition listed in the summoner magic
                feature, and a battle spell from that tradition. {heroicMagic}
              </span>
            </li>
            <li>
              <span>You gain the conjure minions feature.</span>
            </li>
            <li>
              <span>You gain the conjure summons feature.</span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.summoner-multiclass.7th-level-features",
      level: 7,
      classGrants: ["class.summoner.summons-enhancement"],
      name: "7th-Level Features",
      body: <p>You gain the summoner’s summons enhancement feature.</p>,
    },
  ],
} as const satisfies HeroicArchetype;
