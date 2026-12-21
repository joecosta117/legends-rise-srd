import type { HeroicArchetype } from "./types";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import { hp12, styleTraining, trainingChoice } from "./shared";

export const ambusher = {
  id: "archetype.ambusher",
  title: "Ambusher",
  classification: "Heroic",
  level: 5,
  category: "Combat Style",
  hitPoints: 12,
  description: <p>You favor catching your foe off guard from the shadows.</p>,
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.ambusher.ambusher-tactics",
      level: 5,
      style: "style.lurking",
      ifStyleKnown: trainingChoice,
      insteadOfClassTalent: trainingChoice,
      name: "Ambusher Tactics",
      body: (
        <p>
          You learn the{" "}
          <Link className="internal-link" to="/fighting-styles#lurking">
            lurking
          </Link>{" "}
          {styleTraining}
        </p>
      ),
    },
    {
      id: "archetype.ambusher.ambusher-training",
      benefit: {
        armor: ["Light armor"],
        weapons: ["Standard melee weapons", "All ranged weapons"],
      },
      level: 5,
      name: "Ambusher Training",
      body: (
        <>
          <p>You gain the following:</p>
          <ul>
            <li>
              <span>
                Training in standard melee weapons, all ranged weapons, and
                light armor
              </span>
            </li>
            <li>
              <span>
                When you start an encounter, you are{" "}
                <Link className="internal-link" to="/rules/combat#hidden">
                  hidden
                </Link>{" "}
                if narratively appropriate
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.ambusher.assassinate",
      level: 5,
      attackRoll: true,
      card: {
        name: "Assassinate",
        actType: "Action",
        descriptor:
          "Your surprise attack leaves your foe bleeding if not dead.",
        frequency: "Encounter",
        keywords: "Escalation",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>
            , and you deal additional damage equal to your proficiency bonus, or
            double your proficiency bonus if you are{" "}
            <Link className="internal-link" to="/rules/combat#hidden">
              hidden
            </Link>
            . On a success or higher, the target also takes 1{" "}
            <Link className="internal-link" to="/rules/combat#ongoing-damage">
              ongoing
            </Link>{" "}
            physical damage per your tier.
          </span>
        ),
      },
    },
    {
      id: "archetype.ambusher.dread-lurker",
      level: 7,
      name: "Dread Lurker",
      body: (
        <p>
          You have mastered fighting when unseen. The bonus to your attack rolls
          from being{" "}
          <Link className="internal-link" to="/rules/combat#hidden">
            hidden
          </Link>{" "}
          increases to <Modifier type="f" count="2" />.
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
