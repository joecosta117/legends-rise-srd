import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { heroicMagic, hp10, heroicMana } from "./shared";

export const stormancer = {
  id: "archetype.stormancer",
  title: "Stormancer",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 10,
  description: (
    <p>
      You channel the frightening powers of the sky to bring down lightning and
      wind upon your enemies.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.stormancer.storm-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "air",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Storm Magic",
      body: (
        <p>
          You begin to learn storm magic. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#air">
            air
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.stormancer.heart-of-the-storm",
      benefit: { resistances: ["Lightning"] },
      level: 5,
      name: "Heart of the Storm",
      body: (
        <p>
          You are fully attuned to the powers of air. When you deal damage, you
          ignore a creature's{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to lightning damage. You also gain resistance to lightning damage.
        </p>
      ),
    },
    {
      id: "archetype.stormancer.bouncing-lightning",
      level: 7,
      name: "Bouncing Lightning",
      body: (
        <p>
          Electricity crackles around you, easily redirected to your foes. When
          you get a success or higher on an{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack roll
          </Link>{" "}
          that deals lightning damage, choose another creature within the zone
          of a target you successfully attacked to take 1 lightning damage per
          your tier. You can only choose one additional creature per attack
          roll.
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
