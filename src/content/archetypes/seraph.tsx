import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { heroicMagic, hp10, heroicMana } from "./shared";

export const seraph = {
  id: "archetype.seraph",
  title: "Seraph",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 10,
  description: (
    <p>
      You have tapped into the angelic energy of the upper realms, channeling
      the powers of good.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.seraph.celestial-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "holy",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Celestial Magic",
      body: (
        <p>
          You begin to learn angelic magic. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#holy">
            holy
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.seraph.seraphs-grace",
      level: 5,
      name: "Seraph\u2019s Grace",
      body: (
        <p>
          You provide the warm protection of the heavens. At the start of an
          encounter, choose a number of creatures equal to your proficiency
          bonus. Chosen creatures gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#temporary-hit-points"
          >
            temporary hit points
          </Link>{" "}
          equal to your proficiency bonus (scene ends).
        </p>
      ),
    },
    {
      id: "archetype.seraph.heavenly-aspect",
      benefit: { fly: 1, resistances: ["Holy"] },
      level: 7,
      name: "Heavenly Aspect",
      body: (
        <p>
          You are granted the powers of angels. You gain a fly speed of 1 and{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to holy damage.
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
