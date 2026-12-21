import type { HeroicArchetype } from "./types";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import { styleTraining, hp14, trainingChoice } from "./shared";

export const wrecker = {
  id: "archetype.wrecker",
  title: "Wrecker",
  classification: "Heroic",
  level: 5,
  category: "Combat Style",
  hitPoints: 14,
  description: (
    <p>
      You have become a terror as you cleave through your foes with a giant
      weapon.
    </p>
  ),
  introduction: <>{hp14}</>,
  features: [
    {
      id: "archetype.wrecker.wrecker-tactics",
      level: 5,
      style: "style.great-weapon",
      ifStyleKnown: trainingChoice,
      insteadOfClassTalent: trainingChoice,
      name: "Wrecker Tactics",
      body: (
        <p>
          You learn the{" "}
          <Link className="internal-link" to="/fighting-styles#great-weapon">
            great weapon
          </Link>{" "}
          {styleTraining}
        </p>
      ),
    },
    {
      id: "archetype.wrecker.wrecker-training",
      benefit: {
        weapon: { id: "item.weapons.heavy-melee", extra: 1 },
        armor: ["All armor"],
        weapons: ["Heavy melee weapons"],
      },
      level: 5,
      name: "Wrecker Training",
      body: (
        <>
          <p>You gain the following:</p>
          <ul>
            <li>
              <span>Training in heavy melee weapons and all armor</span>
            </li>
            <li>
              <span>
                The base damage of your heavy melee weapons increase by +1
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.wrecker.avalanche-attack",
      level: 5,
      attackRoll: true,
      card: {
        name: "Avalanche Attack",
        actType: "Action",
        descriptor:
          "With a heavy swing, you knock your foe back and cause a large ripple to nearby foes.",
        frequency: "Encounter",
        keywords: "Escalation",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            with a heavy melee weapon. Compare your{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against the Guard of all enemies within your zone. On a success or
            higher, a creature falls{" "}
            <Link className="internal-link" to="/conditions#prone">
              prone
            </Link>
            . Only the original target takes damage from the Strike.
          </span>
        ),
      },
    },
    {
      id: "archetype.wrecker.wreckers-reach",
      level: 7,
      name: "Wrecker\u2019s Reach",
      body: (
        <p>
          When wielding a heavy melee weapon, you can{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>{" "}
          any creature within your zone. If the creature isn’t{" "}
          <Link className="internal-link" to="/rules/combat#engaged">
            engaged
          </Link>{" "}
          to you, then you take <Modifier type="mf" count="1" /> to your strike.
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
