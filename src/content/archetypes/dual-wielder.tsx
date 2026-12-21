import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { hp12, styleTraining, trainingChoice } from "./shared";

export const dualWielder = {
  id: "archetype.dual-wielder",
  title: "Dual Wielder",
  classification: "Heroic",
  level: 5,
  category: "Combat Style",
  hitPoints: 12,
  description: (
    <p>
      Unlike other warriors, you favor the deadliness and complicated way of
      fighting with two melee weapons.
    </p>
  ),
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.dual-wielder.dual-wielder-tactics",
      level: 5,
      style: "style.two-weapons",
      ifStyleKnown: trainingChoice,
      insteadOfClassTalent: trainingChoice,
      name: "Dual Wielder Tactics",
      body: (
        <p>
          You learn the{" "}
          <Link className="internal-link" to="/fighting-styles#two-weapons">
            two weapons
          </Link>{" "}
          {styleTraining}
        </p>
      ),
    },
    {
      id: "archetype.dual-wielder.dual-wielder-training",
      benefit: {
        armor: ["Light armor"],
        weapons: [
          "Standard melee weapons",
          "Thrown ranged weapons",
          "Short ranged weapons",
        ],
      },
      level: 5,
      name: "Dual Wielder Training",
      body: (
        <>
          <p>You gain the following:</p>
          <ul>
            <li>
              <span>
                Training in standard melee weapons, thrown ranged weapons, short
                ranged weapons, and light armor
              </span>
            </li>
            <li>
              <span>
                When wielding a weapon in each hand, you gain a +1 bonus to
                Guard
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.dual-wielder.dance-of-steel",
      level: 5,
      attackRoll: true,
      card: {
        name: "Dance of Steel",
        actType: "Action",
        descriptor:
          "In a flurry of steel and movement, you strike at each nearby foe as you dodge any reprisal.",
        frequency: "Encounter",
        keywords: "Escalation",
        target: "All enemies in your zone",
        requirement: "You’re wielding a weapon in each hand",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            at each target, and you can{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>{" "}
            before each strike
          </span>
        ),
      },
    },
    {
      id: "archetype.dual-wielder.dual-laceration",
      level: 7,
      name: "Dual Laceration",
      body: (
        <p>
          Your flurry of attacks leave a foe bleeding. When you damage a
          creature with a{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>{" "}
          from each of your wielded weapons on the same turn, the creature takes
          1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          physical damage per your tier.
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
