import type { HeroicArchetype } from "./types";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import { hp12, styleTraining, trainingChoice } from "./shared";

export const duelist = {
  id: "archetype.duelist",
  title: "Duelist",
  classification: "Heroic",
  level: 5,
  category: "Combat Style",
  hitPoints: 12,
  description: (
    <p>
      You prefer to fight with a single melee weapon, and usually in one on one
      combat.
    </p>
  ),
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.duelist.duelist-tactics",
      level: 5,
      style: "style.dueling",
      ifStyleKnown: trainingChoice,
      insteadOfClassTalent: trainingChoice,
      name: "Duelist Tactics",
      body: (
        <p>
          You learn the{" "}
          <Link className="internal-link" to="/fighting-styles#dueling">
            dueling
          </Link>{" "}
          {styleTraining}
        </p>
      ),
    },
    {
      id: "archetype.duelist.duelist-training",
      benefit: { armor: ["Light armor"], weapons: ["Standard melee weapons"] },
      level: 5,
      name: "Duelist Training",
      body: (
        <>
          <p>You gain the following:</p>
          <ul>
            <li>
              <span>Training in standard melee weapons and light armor</span>
            </li>
            <li>
              <span>
                When wielding a standard melee weapon and have a free hand, you
                gain a +1 bonus to Guard
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.duelist.duelists-challenge",
      level: 5,
      card: {
        name: "Duelist’s Challenge",
        actType: "Maneuver",
        descriptor: "With a flourish of your weapon, you dare a foe to a duel.",
        frequency: "Encounter",
        keywords: "Range",
        target: "1 enemy within 1 zone",
        requirement:
          "You’re wielding a standard melee weapon and have a free hand",
        effect: (
          <span>
            <Link className="internal-link" to="/conditions#taunted">
              taunted
            </Link>{" "}
            by you (scene ends), and you gain <Modifier type="f" count="1" /> to{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            the target while they're taunted by you
          </span>
        ),
      },
    },
    {
      id: "archetype.duelist.duelist-movement",
      level: 7,
      name: "Duelist Movement",
      body: (
        <p>
          When a creature is{" "}
          <Link className="internal-link" to="/conditions#taunted">
            taunted
          </Link>{" "}
          by you, you gain an extra maneuver each turn to{" "}
          <Link className="internal-link" to="/combat-abilities#move">
            move
          </Link>
          .
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
