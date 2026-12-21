import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { heroicMagic, heroicMana } from "./shared";

export const arcanistMulticlass = {
  id: "archetype.arcanist-multiclass",
  title: "Arcanist Multiclass",
  classification: "Heroic",
  level: 5,
  category: "Multiclass",
  secondClass: "class.arcanist",
  hitPoints: 10,
  description: <p>You have begun to learn arcane magic.</p>,
  features: [
    {
      id: "archetype.arcanist-multiclass.5th-level-features",
      level: 5,
      classGrants: ["class.arcanist.high-magic"],
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "arcane",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "5th-Level Features",
      body: (
        <>
          <p>You gain the following features from the arcanist at 5th level:</p>
          <ul>
            <li>
              <span>Your hit points increase by +10</span>
            </li>
            <li>
              <span>
                You learn the{" "}
                <Link className="internal-link" to="/battle-spells#arcane">
                  arcane
                </Link>{" "}
                tradition and a battle spell from that tradition. {heroicMagic}
              </span>
            </li>
            <li>
              <span>You gain the arcanist’s high magic feature.</span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.arcanist-multiclass.7th-level-features",
      level: 7,
      classGrants: ["class.arcanist.countermagic"],
      name: "7th-Level Features",
      body: <p>You gain the arcanist’s countermagic feature.</p>,
    },
  ],
} as const satisfies HeroicArchetype;
