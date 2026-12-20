import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { heroicMagic, hp10, heroicMana } from "./shared";

export const graviturgist = {
  id: "archetype.graviturgist",
  title: "Graviturgist",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 10,
  description: (
    <p>Graviturgists call upon the magic of gravity to manipulate space.</p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.graviturgist.gravity-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "gravity",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Gravity Magic",
      body: (
        <p>
          You use space magic to control gravity. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#gravity">
            gravity
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.graviturgist.astral-manipulations",
      level: 5,
      name: "Astral Manipulations",
      body: (
        <p>
          You take half damage from{" "}
          <Link className="internal-link" to="/rules/adventuring#crashing">
            crashing
          </Link>
          , and when you make a creature take crash damage, the damage is
          doubled.
        </p>
      ),
    },
    {
      id: "archetype.graviturgist.force-magic",
      level: 7,
      name: "Force Magic",
      body: (
        <p>
          Your gravitational magic shoves enemies away from you. When you get a
          success or higher on an{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack roll
          </Link>{" "}
          that deals physical damage, you can push the target within their zone.
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
