import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { heroicMagic, hp10, heroicMana } from "./shared";

export const jumper = {
  id: "archetype.jumper",
  title: "Jumper",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 10,
  description: (
    <p>
      Why walk when you can jump through space? Jumpers master the magic of
      teleportation.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.jumper.dimensional-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "teleportation",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Dimensional Magic",
      body: (
        <p>
          You begin to learn dimensional hopping magic. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#teleportation">
            teleportation
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.jumper.long-jumper",
      level: 5,
      name: "Long Jumper",
      body: (
        <p>
          When you{" "}
          <Link className="internal-link" to="/rules/combat#special-movement">
            teleport
          </Link>
          , the range doubles (minimum of 1 zone), and you can bring along a
          number of willing creatures with you equal to your tier if you can’t
          normally.
        </p>
      ),
    },
    {
      id: "archetype.jumper.dimensional-jaunt",
      level: 7,
      name: "Dimensional Jaunt",
      body: (
        <p>
          You are constantly manipulating space around you. Once per turn, when
          you cast a tier 1+ battle spell, choose a willing creature within your
          zone to{" "}
          <Link className="internal-link" to="/rules/combat#special-movement">
            teleport
          </Link>{" "}
          up to 1 zone.
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
