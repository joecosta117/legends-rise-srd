import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { heroicMagic, hp10, heroicMana } from "./shared";

export const pyromancer = {
  id: "archetype.pyromancer",
  title: "Pyromancer",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 10,
  description: (
    <p>
      You channel fire magic in all its danger, and use it to burn your foes to
      ash.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.pyromancer.flame-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "fire",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Flame Magic",
      body: (
        <p>
          You channel fire magic to burn others. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#fire">
            fire
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.pyromancer.fiery-soul",
      benefit: { resistances: ["Fire"] },
      level: 5,
      name: "Fiery Soul",
      body: (
        <p>
          You welcome the touch of fire while knowing how to best burn even
          those familiar with flames. When you deal damage, you ignore a
          creature's{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to fire damage. You also gain resistance to fire damage.
        </p>
      ),
    },
    {
      id: "archetype.pyromancer.hungry-flames",
      level: 7,
      name: "Hungry Flames",
      body: (
        <p>
          When you get a success or higher on an{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack roll
          </Link>{" "}
          that deals fire damage, the target takes 1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          fire damage per your tier.
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
