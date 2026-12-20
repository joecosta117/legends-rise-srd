import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import type { FightingStyle } from "./types";

export const medic = {
  id: "style.medic",
  name: "Medic",
  description: "You focus on patching up allies in the heat of battle.",
  techniques: [
    {
      id: "technique.medic.bedside-manners",
      card: {
        name: "Bedside Manners",
        actType: "Maneuver",
        descriptor: "You soothe a hurt friend.",
        target: "1 damaged ally within your zone",
        frequency: "At-will",
        effect: (
          <span>
            Ally gains 2{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            per your tier (scene ends)
          </span>
        ),
      },
    },
    {
      id: "technique.medic.doctors-visit",
      card: {
        name: "Doctor's Visit",
        actType: "Action",
        keywords: "Melee",
        target: "1 creature you can touch",
        descriptor:
          "You stride to an ally and help quickly patch up their wounds.",
        frequency: "At-will",
        effect: (
          <span>
            Target can{" "}
            <Link className="internal-link" to="/combat-abilities#rally">
              rally
            </Link>
            . You can{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>{" "}
            to the target before they rally.
          </span>
        ),
      },
    },
    {
      id: "technique.medic.medical-assistance",
      card: {
        name: "Medical Assistance",
        actType: "Reaction",
        descriptor:
          "As an ally pulls themself together, your medical advice improves the process.",
        trigger: (
          <span>
            You see an ally within your zone <ToolTip preset="heal" /> or makes
            an{" "}
            <Link className="internal-link" to="/rules/combat#overcome">
              overcome roll
            </Link>
          </span>
        ),
        frequency: "At-will",
        effect:
          "If the triggering ally healed, then increase the amount by your proficiency bonus, or if they made an overcome roll, then they gain +1 fortune to that roll.",
      },
    },
    {
      id: "technique.medic.overcome-this",
      card: {
        name: "Overcome This",
        actType: "Maneuver",
        descriptor:
          "With medicinal herbs or encouraging words, you help an ally throw off an affliction.",
        frequency: "At-will",
        keywords: "Melee",
        target: "1 creature you can touch",
        effect: (
          <span>
            Target can make an{" "}
            <Link className="internal-link" to="/rules/combat#overcome">
              overcome roll
            </Link>{" "}
            against an effect or end an effect with a duration of (next turn
            ends)
          </span>
        ),
      },
    },
    {
      id: "technique.medic.stem-the-bleeding",
      card: {
        name: "Stem the Bleeding",
        actType: "Maneuver",
        descriptor: "You staunch an ally’s bleeding.",
        keywords: "Melee",
        frequency: "At-will",
        target: (
          <span>
            1{" "}
            <Link className="internal-link" to="/rules/combat#dying">
              unconscious
            </Link>{" "}
            creature you can touch
          </span>
        ),
        effect: (
          <span>
            Target <ToolTip preset="heals" /> equal to your proficiency bonus
          </span>
        ),
      },
    },
  ],
} as const satisfies FightingStyle;
