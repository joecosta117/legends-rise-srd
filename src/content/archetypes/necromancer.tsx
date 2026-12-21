import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { heroicMagic, hp10, heroicMana } from "./shared";

export const necromancer = {
  id: "archetype.necromancer",
  title: "Necromancer",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 10,
  description: (
    <p>
      You have begun mastering the feared magic of necromancy to unravel the
      secrets of life and death.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.necromancer.necrotic-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "death",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Necrotic Magic",
      body: (
        <p>
          You command necrotic magic to drain your enemies. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#death">
            death
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.necromancer.deaths-presence",
      benefit: { resistances: ["Necrotic"] },
      level: 5,
      name: "Death\u2019s Presence",
      body: (
        <p>
          You have grown accustomed to the negative energy of necromancy. When
          you deal damage, you ignore a creature's{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to necrotic damage. You also gain resistance to necrotic damage.
        </p>
      ),
    },
    {
      id: "archetype.necromancer.drain-life",
      level: 7,
      name: "Drain Life",
      body: (
        <p>
          When you get a success or higher on an{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack roll
          </Link>{" "}
          that deals necrotic damage, you gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#temporary-hit-points"
          >
            temporary hit points
          </Link>{" "}
          equal to half the damage dealt to one target (scene ends).
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
