import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { heroicMagic, hp10, heroicMana } from "./shared";

export const psychic = {
  id: "archetype.psychic",
  title: "Psychic",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 10,
  description: (
    <p>
      Psychics have tapped into the strange and possibly madness inducing magic
      of the void realm.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.psychic.psychic-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "eldritch",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Psychic Magic",
      body: (
        <p>
          You channel void magic to affect others with your mind. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#eldritch">
            eldritch
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.psychic.touched-by-the-void",
      benefit: { resistances: ["Psychic"] },
      level: 5,
      name: "Touched by the Void",
      body: (
        <>
          <p>You gain the following benefits:</p>
          <ul>
            <li>
              <span>You can cast spells without speaking</span>
            </li>
            <li>
              <span>You can telepathically speak with any nearby creature</span>
            </li>
            <li>
              <span>
                <Link
                  className="internal-link"
                  to="/rules/combat#resistances-and-weaknesses"
                >
                  Resistance
                </Link>{" "}
                to psychic damage.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.psychic.psychic-push",
      level: 7,
      name: "Psychic Push",
      body: (
        <p>
          When you get a success or higher on an{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack roll
          </Link>{" "}
          that deals psychic damage, the target is pushed within their zone.
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
