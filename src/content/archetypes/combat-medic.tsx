import type { HeroicArchetype } from "./types";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import { hp12, styleTraining, trainingChoice } from "./shared";

export const combatMedic = {
  id: "archetype.combat-medic",
  title: "Combat Medic",
  classification: "Heroic",
  level: 5,
  category: "Combat Style",
  hitPoints: 12,
  description: (
    <p>
      You excel at treating injuries and keeping your allies alive through
      medical expertise, even in the midst of battle.
    </p>
  ),
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.combat-medic.medic-tactics",
      level: 5,
      style: "style.medic",
      ifStyleKnown: trainingChoice,
      insteadOfClassTalent: trainingChoice,
      name: "Medic Tactics",
      body: (
        <p>
          You learn the{" "}
          <Link className="internal-link" to="/fighting-styles#medic">
            medic
          </Link>{" "}
          {styleTraining}
        </p>
      ),
    },
    {
      id: "archetype.combat-medic.medic-training",
      benefit: {
        armor: ["Light armor"],
        weapons: [
          "Standard melee weapons",
          "Thrown ranged weapons",
          "Short ranged weapons",
        ],
      },
      level: 5,
      name: "Medic Training",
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
                Your medical expertise helps your allies better recover. When
                you or an ally within your zone spends a recovery, they{" "}
                <ToolTip preset="heal" /> additional hit points equal to your
                proficiency bonus.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.combat-medic.emergency-visit",
      upgradesAbilityIds: ["technique.medic.doctors-visit"],
      frequency: "Once per scene",
      level: 5,
      techniqueGrant: "technique.medic.doctors-visit",
      ifTechniqueKnown: {
        contentId: "technique.medic.doctors-visit",
        style: "style.medic",
      },
      name: "Emergency Visit",
      body: (
        <p>
          You learn the doctor's visit technique or another technique from the{" "}
          <Link className="internal-link" to="/fighting-styles#medic">
            medic
          </Link>{" "}
          fighting style if you already know it. Once per scene, you can use
          doctor's visit as a free action on your turn.
        </p>
      ),
    },
    {
      id: "archetype.combat-medic.resuscitation-training",
      level: 7,
      name: "Resuscitation Training",
      body: (
        <p>
          Your abilities <ToolTip preset="heal" /> can heal a creature
          unconscious from the{" "}
          <Link className="internal-link" to="/rules/combat#dying">
            gamble death action
          </Link>
          . A creature can only be healed this way once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          .
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
