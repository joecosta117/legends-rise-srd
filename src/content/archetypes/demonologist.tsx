import type { HeroicArchetype } from "./types";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import { heroicMagic, hp10, heroicMana } from "./shared";

export const demonologist = {
  id: "archetype.demonologist",
  title: "Demonologist",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 10,
  description: (
    <p>
      Demonologists channel profane magic from the lower realms, usually having
      made deals with demons for power.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.demonologist.demonic-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "unholy",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Demonic Magic",
      body: (
        <p>
          You channel infernal magic to curse others. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#unholy">
            unholy
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.demonologist.infernal-soul",
      benefit: { resistances: ["Unholy"] },
      level: 5,
      name: "Infernal Soul",
      body: (
        <p>
          Your heart is as dark as the fiends whose power you channel. When you
          deal damage, you ignore a creature's{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to unholy damage. You also gain resistance to unholy damage.
        </p>
      ),
    },
    {
      id: "archetype.demonologist.profane-transformation",
      benefit: { fly: 1, nightVision: true },
      level: 7,
      name: "Profane Transformation",
      body: (
        <p>
          Your physical appearance begins to match that of the demons you
          channel. You gain a fly speed of 1 and <ToolTip preset="night" />.
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
