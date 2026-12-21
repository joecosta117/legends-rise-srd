import type { HeroicArchetype } from "./types";
import { heroicMagic, heroicMana } from "./shared";

export const magesmithMulticlass = {
  id: "archetype.magesmith-multiclass",
  title: "Magesmith Multiclass",
  classification: "Heroic",
  level: 5,
  category: "Multiclass",
  secondClass: "class.magesmith",
  hitPoints: 12,
  description: <p>You tinker with magic to engineer magical items.</p>,
  features: [
    {
      id: "archetype.magesmith-multiclass.5th-level-features",
      benefit: { armor: ["Light armor"], weapons: ["All weapons"] },
      level: 5,
      upgrades: { initial: 2, perClassTalent: 2 },
      classGrants: ["class.magesmith.arcane-upgrades"],
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        traditionsFrom: "class.magesmith.magesmith-magic",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "5th-Level Features",
      body: (
        <>
          <p>
            You gain the following features from the magesmith at 5th level:
          </p>
          <ul>
            <li>
              <span>Your hit points increase by +12</span>
            </li>
            <li>
              <span>
                You learn a magic tradition listed in the magesmith magic
                feature, and a battle spell from that tradition. {heroicMagic}
              </span>
            </li>
            <li>
              <span>Training in light armor and all weapons</span>
            </li>
            <li>
              <span>
                You gain the arcane upgrades feature, but you only learn 2
                upgrades and don’t learn anymore, unless you spend a class
                talent to learn two additional upgrades.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.magesmith-multiclass.7th-level-features",
      level: 7,
      classGrants: ["class.magesmith.expert-relic-user"],
      name: "7th-Level Features",
      body: <p>You gain the magesmith’s expert relic user feature.</p>,
    },
  ],
} as const satisfies HeroicArchetype;
