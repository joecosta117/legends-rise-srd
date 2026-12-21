import type { LegendaryArchetype } from "./types";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import { hp14, trainingChoice } from "./shared";

export const avatarOfWar = {
  id: "archetype.avatar-of-war",
  title: "Avatar of War",
  classification: "Legendary",
  level: 8,
  hitPoints: 14,
  description: (
    <p>
      Through countless hard fought battles and blood soaked victories, you have
      emerged uncontested. Whispers of your skills have spread across the land
      as some believe you are a manifestation of war itself. Whatever the cause,
      you continue forward to the next fight.
    </p>
  ),
  introduction: <>{hp14}</>,
  features: [
    {
      id: "archetype.avatar-of-war.training-in-violence",
      benefit: { armor: ["All armor"], weapons: ["All weapons"] },
      level: 8,
      training: trainingChoice,
      insteadOfClassTalent: trainingChoice,
      name: "Training in Violence",
      body: (
        <p>
          You learn a{" "}
          <Link className="internal-link" to="/fighting-styles">
            fighting style
          </Link>{" "}
          or technique. When you pick a class talent, you can instead learn a
          fighting style or technique. You also gain training in all armor and
          weapons.
        </p>
      ),
    },
    {
      id: "archetype.avatar-of-war.war-never-ends",
      benefit: {
        hpPerProficiency: 1,
        extraRecoveries: 1,
        defenses: ["Guard", "Spirit"],
      },
      level: 8,
      name: "War Never Ends",
      body: (
        <>
          <p>You cannot be stopped and gain the following benefits:</p>
          <ul>
            <li>
              <span>Your defenses all increase by +1</span>
            </li>
            <li>
              <span>Your hit points increase by your proficiency bonus</span>
            </li>
            <li>
              <span>Your recoveries increase by +1</span>
            </li>
            <li>
              <span>
                You gain <Modifier type="f" count="1" /> to overcome rolls.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.avatar-of-war.unerring-accuracy",
      level: 10,
      name: "Unerring Accuracy",
      body: (
        <p>
          You gain <Modifier type="f" count="1" /> to attack rolls.
        </p>
      ),
    },
    {
      id: "archetype.avatar-of-war.finish-the-fight",
      level: 10,
      name: "Finish the Fight",
      body: (
        <>
          <p>
            Whether you realize it or not, the aspect of war has chosen you as
            its undying soldier. If you are killed, you return to life after
            1d10 days in a location of a past battle, standing over where
            hundreds spilled blood.
          </p>
          <p>
            At the end of your adventures, you realize no one in your reality
            can defeat you and you must wait for a new challenger to arise. Your
            physical form fades away from existence as your spirit merges with
            your armor or weapon. One day a worthy fighter will pick you up and
            finish the fight against a new challenge.
          </p>
        </>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;
