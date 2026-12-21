import type { HeroicArchetype } from "./types";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import { hp12, styleTraining, trainingChoice } from "./shared";

export const archer = {
  id: "archetype.archer",
  title: "Archer",
  classification: "Heroic",
  level: 5,
  category: "Combat Style",
  hitPoints: 12,
  description: (
    <p>
      You have mastered the art of archery, being a ranged threat to any enemy
      you face.
    </p>
  ),
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.archer.archer-tactics",
      level: 5,
      style: "style.archery",
      ifStyleKnown: trainingChoice,
      insteadOfClassTalent: trainingChoice,
      name: "Archer Tactics",
      body: (
        <p>
          You learn the{" "}
          <Link className="internal-link" to="/fighting-styles#archery">
            archery
          </Link>{" "}
          {styleTraining}
        </p>
      ),
    },
    {
      id: "archetype.archer.archer-training",
      benefit: { armor: ["Light armor"], weapons: ["All ranged weapons"] },
      level: 5,
      name: "Archer Training",
      body: (
        <>
          <p>You gain the following:</p>
          <ul>
            <li>
              <span>Training in all ranged weapons and light armor</span>
            </li>
            <li>
              <span>
                When you{" "}
                <Link className="internal-link" to="/combat-abilities#strike">
                  strike
                </Link>{" "}
                with a ranged weapon, you ignore penalties from{" "}
                <Link className="internal-link" to="/rules/combat#cover">
                  cover
                </Link>
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.archer.volley",
      level: 5,
      attackRoll: true,
      card: {
        name: "Volley",
        actType: "Action",
        descriptor: "You fire off multiple arrows at once.",
        frequency: "Encounter",
        keywords: "Escalation",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            with a ranged weapon at all creatures in 1 zone within your weapon’s
            range
          </span>
        ),
      },
    },
    {
      id: "archetype.archer.aimed-shot",
      level: 7,
      card: {
        name: "Aimed Shot",
        actType: "Maneuver",
        descriptor: "You steady yourself to better aim.",
        frequency: "At-will",
        effect: (
          <span>
            You gain <Modifier type="f" count="1" /> on your next{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            with a ranged weapon this turn.
          </span>
        ),
      },
    },
  ],
} as const satisfies HeroicArchetype;
