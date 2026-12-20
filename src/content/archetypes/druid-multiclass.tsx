import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { heroicMagic, heroicMana } from "./shared";

export const druidMulticlass = {
  id: "archetype.druid-multiclass",
  title: "Druid Multiclass",
  classification: "Heroic",
  level: 5,
  category: "Multiclass",
  secondClass: "class.druid",
  hitPoints: 10,
  description: <p>You have begun to learn primordial magic.</p>,
  features: [
    {
      id: "archetype.druid-multiclass.5th-level-features",
      level: 5,
      classGrants: ["class.druid.shape-terrain"],
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "nature",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "5th-Level Features",
      body: (
        <>
          <p>You gain the following features from the druid at 5th level:</p>
          <ul>
            <li>
              <span>Your hit points increase by +10</span>
            </li>
            <li>
              <span>
                You learn the{" "}
                <Link className="internal-link" to="/battle-spells#nature">
                  nature
                </Link>{" "}
                tradition and a battle spell from that tradition. {heroicMagic}
              </span>
            </li>
            <li>
              <span>You gain the druid's shape terrain feature.</span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.druid-multiclass.7th-level-features",
      level: 7,
      classGrants: ["class.druid.natures-ally"],
      name: "7th-Level Features",
      body: <p>You gain the druid’s nature’s ally feature.</p>,
    },
  ],
} as const satisfies HeroicArchetype;
