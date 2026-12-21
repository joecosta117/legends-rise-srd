import type { HeroicArchetype } from "./types";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import { styleTraining, hp14, trainingChoice } from "./shared";

export const dreadnought = {
  id: "archetype.dreadnought",
  title: "Dreadnought",
  classification: "Heroic",
  level: 5,
  category: "Combat Style",
  hitPoints: 14,
  description: (
    <p>
      You favor heavier armor and shields, and use them to great effect to
      become an unstoppable juggernaut.
    </p>
  ),
  introduction: <>{hp14}</>,
  features: [
    {
      id: "archetype.dreadnought.dreadnought-tactics",
      level: 5,
      style: "style.bastion",
      ifStyleKnown: trainingChoice,
      insteadOfClassTalent: trainingChoice,
      name: "Dreadnought Tactics",
      body: (
        <p>
          You learn the{" "}
          <Link className="internal-link" to="/fighting-styles#bastion">
            bastion
          </Link>{" "}
          {styleTraining}
        </p>
      ),
    },
    {
      id: "archetype.dreadnought.dreadnought-training",
      benefit: { armor: ["All armor"], weapons: ["All melee weapons"] },
      level: 5,
      name: "Dreadnought Training",
      body: (
        <>
          <p>You gain the following:</p>
          <ul>
            <li>
              <span>Training in all melee weapons and all armor</span>
            </li>
            <li>
              <span>
                Creatures take <Modifier type="mf" count="1" /> to{" "}
                <Link
                  className="internal-link"
                  to="/combat-abilities#overpower"
                >
                  overpower
                </Link>{" "}
                you
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.dreadnought.quick-bulwark",
      level: 5,
      card: {
        name: "Quick Bulwark",
        actType: "Reaction",
        descriptor:
          "You brace yourself for danger by using your armor to deflect incoming harm.",
        frequency: "Encounter",
        trigger: (
          <span>
            You see an enemy make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against you
          </span>
        ),
        requirement: "You’re wearing heavy armor",
        effect:
          "Triggering enemy rerolls their attack roll, and uses the lowest result",
      },
    },
    {
      id: "archetype.dreadnought.fortified-titan",
      level: 7,
      name: "Fortified Titan",
      body: (
        <p>
          Your armor fortifies your body and mind. While wearing heavy armor,
          you reduce all damage you take by your tier.
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
