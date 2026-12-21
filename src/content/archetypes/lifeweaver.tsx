import type { HeroicArchetype } from "./types";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import { heroicMagic, hp10, heroicMana } from "./shared";

export const lifeweaver = {
  id: "archetype.lifeweaver",
  title: "Lifeweaver",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 10,
  description: <p>You conjure healing magic to soothe the wounds of others.</p>,
  introduction: <>{hp10}</>,
  features: [
    {
      id: "archetype.lifeweaver.vitality-magic",
      level: 5,
      magic: {
        startingTraditions: 1,
        startingSpellsFromTradition: 1,
        fixedTradition: "life",
        withoutMana: heroicMana,
      },
      insteadOfClassTalent: { spellOrTradition: true },
      name: "Vitality Magic",
      body: (
        <p>
          You channel healing magic to restore others. You learn the{" "}
          <Link className="internal-link" to="/battle-spells#life">
            life
          </Link>{" "}
          tradition and a battle spell from that tradition. {heroicMagic}
        </p>
      ),
    },
    {
      id: "archetype.lifeweaver.restorative-power",
      level: 5,
      name: "Restorative Power",
      body: (
        <p>
          When you use an ability that <ToolTip preset="heals" /> a creature,
          the healing amount increases by double the spell’s tier or your
          proficiency bonus if the ability isn’t a spell. The creature can also
          make an{" "}
          <Link className="internal-link" to="/rules/combat#overcome">
            overcome roll
          </Link>{" "}
          against an effect or end an effect with a duration of (next turn
          ends).
        </p>
      ),
    },
    {
      id: "archetype.lifeweaver.abundant-life",
      level: 7,
      name: "Abundant Life",
      body: (
        <p>
          When you use an ability to <ToolTip preset="heal" /> a single target,
          you can choose a second target within 1 zone of the original target to
          gain the same effects.
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
