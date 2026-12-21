import type { HeroicArchetype } from "./types";
import ToolTip from "../../components/ToolTip";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import { heroicMagic, hp10, heroicMana } from "./shared";

export const shadowmancer = {
  id: "archetype.shadowmancer",
  title: "Shadowmancer",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 10,
  description: (
    <p>
      Shadowmancers call upon the eerie magic of the shadow realm to control
      darkness.
    </p>
  ),
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.shadowmancer.umbral-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "shadow",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Umbral Magic",
      body: (
        <p>
          You channel darkness magic to confuse and drain your enemies. You
          learn the{" "}
          <Link className="internal-link" to="/battle-spells#shadow">
            shadow
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.shadowmancer.child-of-darkness",
      benefit: { nightVision: true },
      level: 5,
      name: "Child of Darkness",
      body: (
        <p>
          You are sheltered by shadows. You gain <ToolTip preset="night" /> and
          can also see through magical darkness. While in{" "}
          <Link className="internal-link" to="/rules/combat#cover">
            cover
          </Link>{" "}
          or in darkness, you gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/combat#overcome">
            overcome rolls
          </Link>
          .
        </p>
      ),
    },
    {
      id: "archetype.shadowmancer.umbral-escape",
      level: 7,
      card: {
        name: "Umbral Escape",
        actType: "Reaction",
        descriptor: "You escape into darkness to evade your foe.",
        frequency: "At-will",
        keywords: "Magical",
        trigger: "You take damage",
        effect: (
          <span>
            <Link className="internal-link" to="/rules/combat#special-movement">
              teleport
            </Link>{" "}
            up to 1 zone. If you teleport into darkness, you can also{" "}
            <Link className="internal-link" to="/combat-abilities#hide">
              hide
            </Link>
          </span>
        ),
      },
    },
  ],
} as const satisfies HeroicArchetype;
