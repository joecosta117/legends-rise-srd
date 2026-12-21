import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { heroicMagic, hp10, heroicMana } from "./shared";

export const poisoner = {
  id: "archetype.poisoner",
  title: "Poisoner",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 10,
  description: (
    <p>
      Poisoners magically manipulate toxins to burn and infect their enemies.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.poisoner.toxic-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "toxic",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Toxic Magic",
      body: (
        <p>
          You channel corrosive and poisonous magic. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#toxic">
            toxic
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.poisoner.potent-poison",
      benefit: { resistances: ["Toxic"] },
      level: 5,
      name: "Potent Poison",
      body: (
        <p>
          Your familiarity with poisons and acids is stronger than most. When
          you deal damage, you ignore a creature's{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to toxic damage. You also gain resistance to toxic damage.
        </p>
      ),
    },
    {
      id: "archetype.poisoner.venomous-magic",
      level: 7,
      name: "Venomous Magic",
      body: (
        <p>
          Your toxic magic spreads venoms through your enemies’ bodies. When you
          get a success or higher on an{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack roll
          </Link>{" "}
          that deals toxic damage, the target becomes{" "}
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          (next turn ends).
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
