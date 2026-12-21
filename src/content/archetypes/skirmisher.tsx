import type { HeroicArchetype } from "./types";
import { Link } from "react-router-dom";
import { hp12, styleTraining, trainingChoice } from "./shared";

export const skirmisher = {
  id: "archetype.skirmisher",
  title: "Skirmisher",
  classification: "Heroic",
  level: 5,
  category: "Combat Style",
  hitPoints: 12,
  description: (
    <p>
      You excel at darting across the battlefield and using lighter weapons to
      catch your foes off guard.
    </p>
  ),
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.skirmisher.skirmisher-tactics",
      level: 5,
      style: "style.skirmish",
      ifStyleKnown: trainingChoice,
      insteadOfClassTalent: trainingChoice,
      name: "Skirmisher Tactics",
      body: (
        <p>
          You learn the{" "}
          <Link className="internal-link" to="/fighting-styles#skirmish">
            skirmish
          </Link>{" "}
          {styleTraining}
        </p>
      ),
    },
    {
      id: "archetype.skirmisher.skirmisher-training",
      benefit: {
        armor: ["Light armor"],
        weapons: [
          "Standard melee weapons",
          "Thrown ranged weapons",
          "Short ranged weapons",
        ],
        speed: 1,
      },
      level: 5,
      name: "Skirmisher Training",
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
              <span>Your speeds increase by +1.</span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.skirmisher.dashing-flurry",
      level: 5,
      attackRoll: true,
      card: {
        name: "Dashing Flurry",
        actType: "Action",
        descriptor:
          "With near supernatural speed, you attack twice as you dart across the battlefield.",
        frequency: "Encounter",
        keywords: "Escalation",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            twice with a standard melee weapon, thrown ranged weapon, or short
            ranged weapon. You can{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>{" "}
            before each strike
          </span>
        ),
      },
    },
    {
      id: "archetype.skirmisher.opening-flurry",
      level: 7,
      name: "Opening Flurry",
      attackRoll: true,
      body: (
        <p>
          On your first turn of each combat encounter, you can{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>{" "}
          or move as a free action.
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
