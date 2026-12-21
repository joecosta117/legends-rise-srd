import type { HeroicArchetype } from "./types";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import { styleTraining, hp14, trainingChoice } from "./shared";

export const protector = {
  id: "archetype.protector",
  title: "Protector",
  classification: "Heroic",
  level: 5,
  category: "Combat Style",
  hitPoints: 14,
  description: (
    <p>
      You focus on defending others from harm by turning your foes' attention on
      yourself.
    </p>
  ),
  introduction: <>{hp14}</>,
  features: [
    {
      id: "archetype.protector.protector-tactics",
      level: 5,
      style: "style.protective",
      ifStyleKnown: trainingChoice,
      insteadOfClassTalent: trainingChoice,
      name: "Protector Tactics",
      body: (
        <p>
          You learn the{" "}
          <Link className="internal-link" to="/fighting-styles#protective">
            protective
          </Link>{" "}
          {styleTraining}
        </p>
      ),
    },
    {
      id: "archetype.protector.protector-training",
      benefit: { armor: ["All armor"], weapons: ["All melee weapons"] },
      level: 5,
      name: "Protector Training",
      body: (
        <>
          <p>You gain the following:</p>
          <ul>
            <li>
              <span>Training in melee weapons and all armor</span>
            </li>
            <li>
              <span>
                When you start your turn with a creature{" "}
                <Link className="internal-link" to="/conditions#taunted">
                  taunted
                </Link>{" "}
                by you, you gain{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#temporary-hit-points"
                >
                  temporary hit points
                </Link>{" "}
                equal to your tier (scene ends)
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.protector.defenders-challenge",
      level: 5,
      card: {
        name: "Defender’s Challenge",
        actType: "Maneuver",
        descriptor:
          "With a defiant roar, you goad all your foes to focus their ire on you.",
        frequency: "Encounter",
        keywords: "Range",
        target: "Each enemy of your choice within 1 zone",
        defense: "Spirit",
        success: (
          <span>
            <Link className="internal-link" to="/conditions#taunted">
              taunted
            </Link>{" "}
            by you (scene ends)
          </span>
        ),
        critical: (
          <span>
            Same as a success, and on their next turn, the target must spend a
            maneuver to{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>{" "}
            towards you
          </span>
        ),
        partial: "Taunted by you (next turn ends)",
      },
    },
    {
      id: "archetype.protector.inescapable-challenge",
      level: 7,
      name: "Inescapable Challenge",
      body: (
        <p>
          You best draw the ire of your foes. When a creature is{" "}
          <Link className="internal-link" to="/conditions#taunted">
            taunted
          </Link>{" "}
          by you, the penalty on{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack rolls
          </Link>{" "}
          against other creatures increases to <Modifier type="mf" count="2" />{" "}
          and the taunted creature can’t willingly move further away from you.
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
