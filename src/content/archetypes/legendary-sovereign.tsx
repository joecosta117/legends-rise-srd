import type { LegendaryArchetype } from "./types";
import ToolTip from "../../components/ToolTip";
import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import { hp12 } from "./shared";

export const legendarySovereign = {
  id: "archetype.legendary-sovereign",
  title: "Legendary Sovereign",
  classification: "Legendary",
  level: 8,
  hitPoints: 12,
  description: (
    <p>
      You are the long awaited leader to lead your people into a golden age of
      prosperity. You have stepped into your new role and your deeds will make
      your legacy immortal.
    </p>
  ),
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.legendary-sovereign.rally-to-me",
      level: 8,
      freeActions: ["combat.rally"],
      name: "Rally to Me!",
      body: (
        <p>
          When you{" "}
          <Link className="internal-link" to="/combat-abilities#rally">
            rally
          </Link>
          , each ally within 1 zone can also rally as a free action. Then you or
          any affected allies can also{" "}
          <Link className="internal-link" to="/combat-abilities#move">
            move
          </Link>{" "}
          as part of their rally.
        </p>
      ),
    },
    {
      id: "archetype.legendary-sovereign.domain",
      level: 8,
      name: "Domain",
      body: (
        <p>
          Work with your GM to establish a land as your domain, typically your
          homeland. You become the ruler of that land along with owning an
          estate that has enough servants and guards to keep it operational.
          During{" "}
          <Link
            className="internal-link"
            to="/rules/skills#downtime-activities"
          >
            downtime
          </Link>
          , you gain an extra downtime activity that represents the assistance
          of your household. You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/skills">
            skill rolls
          </Link>{" "}
          when you can leverage your newfound status and resources.
        </p>
      ),
    },
    {
      id: "archetype.legendary-sovereign.voice-of-authority",
      level: 10,
      card: {
        name: "Voice of Authority",
        actType: "Maneuver",
        descriptor:
          "You command with near supernatural authority to inspire your allies and frighten your foes.",
        frequency: "At-will",
        keywords: "Magical",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#help">
              Help
            </Link>{" "}
            all allies and{" "}
            <Link className="internal-link" to="/combat-abilities#disrupt">
              disrupt
            </Link>{" "}
            all enemies within your zone.
          </span>
        ),
      },
    },
    {
      id: "archetype.legendary-sovereign.golden-age",
      level: 10,
      name: "Golden Age",
      body: (
        <p>
          Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#resting">
            safe rest
          </Link>
          , when you die, you can instead <ToolTip preset="heal" /> equal to
          your <ToolTip preset="shakenVal" />. At the end of your adventures,
          you fully ascend to your throne and begin a long and prosperous rule
          over your domain. Your renown guarantees prosperity for your people
          for decades to come. Your descendants will one day earn your throne
          and cement your legacy as one of the greatest sovereigns in history.
        </p>
      ),
    },
  ],
} as const satisfies LegendaryArchetype;
