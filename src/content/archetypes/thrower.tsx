import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { hp12, styleTraining, trainingChoice } from "./shared";

export const thrower = {
  id: "archetype.thrower",
  title: "Thrower",
  classification: "Heroic",
  level: 5,
  category: "Combat Style",
  hitPoints: 12,
  description: (
    <p>
      You throw projectiles with unerring precision, having mastered a fighting
      style most would consider unusual.
    </p>
  ),
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.thrower.thrower-tactics",
      level: 5,
      style: "style.throwing",
      ifStyleKnown: trainingChoice,
      insteadOfClassTalent: trainingChoice,
      name: "Thrower Tactics",
      body: (
        <p>
          You learn the{" "}
          <Link className="internal-link" to="/fighting-styles#throwing">
            throwing
          </Link>{" "}
          {styleTraining}
        </p>
      ),
    },
    {
      id: "archetype.thrower.thrower-training",
      benefit: { armor: ["Light armor"], weapons: ["Thrown ranged weapons"] },
      level: 5,
      ifTechniqueKnown: {
        contentId: "technique.throwing.ricochet-throw",
        style: "style.throwing",
      },
      name: "Thrower Training",
      body: (
        <>
          <p>You gain the following:</p>
          <ul>
            <li>
              <span>Training in thrown ranged weapons and light armor</span>
            </li>
            <li>
              <span>
                When you{" "}
                <Link className="internal-link" to="/combat-abilities#strike">
                  strike
                </Link>
                with a thrown ranged weapon, the weapon returns to your hand. If
                you know the ricochet throw technique, you can learn another
                technique from the throwing fighting style.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.thrower.boomerang-throw",
      level: 5,
      attackRoll: true,
      card: {
        name: "Boomerang Throw",
        actType: "Action",
        descriptor:
          "You throw a projectile that slashes through multiple targets before returning back to you.",
        frequency: "Encounter",
        keywords: "Escalation",
        target: "1d4+1 enemies within 1 zone",
        effect: "Strike each target with a thrown ranged weapon",
      },
    },
    {
      id: "archetype.thrower.master-thrower",
      level: 7,
      name: "Master Thrower",
      benefit: {
        weapon: {
          id: "item.weapons.thrown-ranged",
          extra: 1,
          range: "engaged or 2 zones",
        },
      },
      body: (
        <p>
          You excel at throwing your weapons. The range and base damage of your
          thrown ranged weapons both increase by +1.
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
