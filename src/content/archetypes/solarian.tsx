import type { HeroicArchetype } from "./types";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import { heroicMagic, hp10, heroicMana } from "./shared";

export const solarian = {
  id: "archetype.solarian",
  title: "Solarian",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 10,
  description: (
    <p>Solarians magically manipulate light from the sun, moon, and stars.</p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.solarian.solar-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "light",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Solar Magic",
      body: (
        <p>
          You channel blinding magical light. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#light">
            light
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.solarian.radiant-soul",
      benefit: { resistances: ["Fire"] },
      level: 5,
      name: "Radiant Soul",
      body: (
        <p>
          You are stronger in the light. When you spend a recovery in light from
          the sun, moon, or stars, you <ToolTip preset="heal" /> additional hit
          points equal to your proficiency bonus. You gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to fire damage.
        </p>
      ),
    },
    {
      id: "archetype.solarian.blinding-magic",
      level: 7,
      name: "Blinding Magic",
      body: (
        <p>
          Your light magic is hard to witness. When you get a success or higher
          on an{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack roll
          </Link>{" "}
          that deals fire damage, the target becomes{" "}
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          (next turn ends).
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
