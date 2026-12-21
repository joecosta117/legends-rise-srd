import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { heroicMagic, heroicMana } from "./shared";

export const clericMulticlass = {
  id: "archetype.cleric-multiclass",
  title: "Cleric Multiclass",
  classification: "Heroic",
  level: 5,
  category: "Multiclass",
  secondClass: "class.cleric",
  hitPoints: 10,
  description: <p>You have begun to receive divine magic.</p>,
  features: [
    {
      id: "archetype.cleric-multiclass.5th-level-features",
      level: 5,
      classGrants: ["class.cleric.prayer-of-healing"],
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        traditions: ["holy", "unholy"],
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "5th-Level Features",
      body: (
        <>
          <p>You gain the following features from the cleric at 5th level:</p>
          <ul>
            <li>
              <span>Your hit points increase by +10</span>
            </li>
            <li>
              <span>
                You learn the{" "}
                <Link className="internal-link" to="/battle-spells#holy">
                  holy
                </Link>{" "}
                or{" "}
                <Link className="internal-link" to="/battle-spells#unholy">
                  unholy
                </Link>{" "}
                tradition, and a battle spell from the chosen tradition.{" "}
                {heroicMagic}
              </span>
            </li>
            <li>
              <span>You gain the cleric’s prayer of healing feature.</span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.cleric-multiclass.7th-level-features",
      level: 7,
      classGrants: ["class.cleric.opening-prayer"],
      name: "7th-Level Features",
      body: <p>You gain the cleric’s opening prayer feature.</p>,
    },
  ],
} as const satisfies HeroicArchetype;
