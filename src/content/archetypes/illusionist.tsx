import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { heroicMagic, hp10, heroicMana } from "./shared";

export const illusionist = {
  id: "archetype.illusionist",
  title: "Illusionist",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 10,
  description: (
    <p>
      You focus on the art of illusion magic, and distract your foes with
      magical trickery.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.illusionist.illusion-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "illusion",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Illusion Magic",
      body: (
        <p>
          You begin to master illusion magic. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#illusion">
            illusion
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.illusionist.illusory-mastery",
      benefit: { resistances: ["Psychic"] },
      level: 5,
      name: "Illusory Mastery",
      body: (
        <p>
          Your mind is trained against mental trickery while your own spells are
          extra slippery. When you deal damage, you ignore a creature's{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to psychic damage. You also gain resistance to psychic damage.
        </p>
      ),
    },
    {
      id: "archetype.illusionist.tricksters-cloak",
      level: 7,
      name: "Trickster's Cloak",
      body: (
        <p>
          Your illusions constantly hide you and your allies. Once per turn,
          when you cast a tier 1+ battle spell, choose a willing creature within
          1 zone. The target becomes{" "}
          <Link className="internal-link" to="/rules/combat#stealth">
            invisible
          </Link>{" "}
          (next turn ends).
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
