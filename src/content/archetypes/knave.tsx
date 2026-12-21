import type { HeroicArchetype } from "./types";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import { hp12, styleTraining, trainingChoice } from "./shared";

export const knave = {
  id: "archetype.knave",
  title: "Knave",
  classification: "Heroic",
  level: 5,
  category: "Combat Style",
  hitPoints: 12,
  description: (
    <p>
      You employ underhand tactics and tricks to get the upper hand on your
      enemies.
    </p>
  ),
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.knave.knave-tactics",
      level: 5,
      style: "style.dirty",
      ifStyleKnown: trainingChoice,
      insteadOfClassTalent: trainingChoice,
      name: "Knave Tactics",
      body: (
        <p>
          You learn the{" "}
          <Link className="internal-link" to="/fighting-styles#dirty">
            dirty
          </Link>{" "}
          {styleTraining}
        </p>
      ),
    },
    {
      id: "archetype.knave.knave-training",
      benefit: { armor: ["Light armor"], weapons: ["All weapons"] },
      level: 5,
      name: "Knave Training",
      body: (
        <>
          <p>You gain the following:</p>
          <ul>
            <li>
              <span>Training in all weapons and light armor</span>
            </li>
            <li>
              <span>
                When you make an{" "}
                <Link className="internal-link" to="/rules/combat#attack-roll">
                  attack roll
                </Link>{" "}
                against an{" "}
                <Link className="internal-link" to="/conditions#vulnerable">
                  vulnerable
                </Link>{" "}
                creature, the bonus increases to <Modifier type="f" count="2" />
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.knave.blinding-attack",
      level: 5,
      attackRoll: true,
      card: {
        name: "Blinding Attack",
        actType: "Action",
        descriptor: "With a vicious cut, you aim for a foe’s eyes.",
        frequency: "Encounter",
        keywords: "Escalation",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>
          </span>
        ),
        effectTiers: true,
        success: (
          <span>
            <Link className="internal-link" to="/rules/combat#stealth">
              blinded
            </Link>{" "}
            (scene ends)
          </span>
        ),
        critical: (
          <span>
            Same as a success, and takes 1{" "}
            <Link className="internal-link" to="/rules/combat#ongoing-damage">
              ongoing
            </Link>{" "}
            physical damage per your tier while blinded
          </span>
        ),
      },
    },
    {
      id: "archetype.knave.vicious-hindrances",
      level: 7,
      name: "Vicious Hindrances",
      body: (
        <p>
          You cripple a foe better than most. When a creature takes{" "}
          <Modifier type="mf" /> from one of your abilities, increase the number
          of <Modifier type="mf" /> by +1.
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
