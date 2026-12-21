import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { heroicMagic, hp10, heroicMana } from "./shared";

export const cryomancer = {
  id: "archetype.cryomancer",
  title: "Cryomancer",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 10,
  description: (
    <p>You harness the frigid might of winter to freeze your foes.</p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.cryomancer.winter-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "ice",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Winter Magic",
      body: (
        <p>
          You command icy magic to hinder your enemies. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#ice">
            ice
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.cryomancer.frozen-soul",
      benefit: { resistances: ["Cold"] },
      level: 5,
      name: "Frozen Soul",
      body: (
        <p>
          Your cold magic protects you from the harshness of winter. When you
          deal damage, you ignore a creature's{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to cold damage. You also gain resistance to cold damage.
        </p>
      ),
    },
    {
      id: "archetype.cryomancer.winters-grasp",
      level: 7,
      name: "Winter\u2019s Grasp",
      body: (
        <p>
          Your magic covers a foe in frost. When you get a success or higher on
          an{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack roll
          </Link>{" "}
          that deals cold damage, the target's speed is halved (next turn ends).
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
