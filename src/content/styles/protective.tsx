import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import type { FightingStyle } from "./types";

export const protective = {
  id: "style.protective",
  name: "Protective",
  description: "You know how to protect others and yourself.",
  techniques: [
    {
      id: "technique.protective.challenging-attack",
      attackRoll: true,
      card: {
        name: "Challenging Attack",
        actType: "Action",
        descriptor:
          "You strike with such ferocity that you demand your foe’s attention.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            with a melee weapon, and on a success or higher, the target is{" "}
            <Link className="internal-link" to="/conditions#taunted">
              taunted
            </Link>{" "}
            by you (next turn ends)
          </span>
        ),
      },
    },
    {
      id: "technique.protective.come-and-get-it",
      attackRoll: true,
      card: {
        name: "Come and Get It",
        actType: "Action",
        keywords: "Range",
        target: (
          <span>
            1 creature{" "}
            <Link className="internal-link" to="/conditions#taunted">
              taunted
            </Link>{" "}
            by you within 1 zone
          </span>
        ),
        descriptor:
          "You taunt a foe forward, then surprise them with a swift attack.",
        frequency: "At-will",
        effect: (
          <span>
            Target must{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>{" "}
            to you, then you{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            them with a melee weapon
          </span>
        ),
      },
    },
    {
      id: "technique.protective.defenders-sacrifice",
      card: {
        name: "Defender's Sacrifice",
        actType: "Reaction",
        descriptor:
          "You rush forward to throw yourself between a foe’s attack and your ally.",
        trigger: "You see an ally within your zone take damage",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#move">
              Move
            </Link>{" "}
            next to the ally, and you take the triggering damage instead
          </span>
        ),
      },
    },
    {
      id: "technique.protective.defensive-taunt",
      card: {
        name: "Defensive Taunt",
        actType: "Maneuver",
        descriptor:
          "As you challenge a foe to battle, you take a defensive stance.",
        frequency: "At-will",
        target: "1 creature within 1 zone",
        effect: (
          <span>
            Target becomes{" "}
            <Link className="internal-link" to="/conditions#taunted">
              taunted
            </Link>{" "}
            by you, and{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack rolls
            </Link>{" "}
            against you take <Modifier type="mf" count="1" /> (both next turn
            ends).
          </span>
        ),
      },
    },
    {
      id: "technique.protective.punishing-interrupt",
      attackRoll: true,
      card: {
        name: "Punishing Interrupt",
        actType: "Reaction",
        frequency: "At-will",
        descriptor: "As your foe attacks your friend, you retaliate.",
        trigger: (
          <span>
            You see an{" "}
            <Link className="internal-link" to="/rules/combat#engaged">
              engaged
            </Link>{" "}
            creature make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against your ally
          </span>
        ),
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            the triggering creature with a melee weapon
          </span>
        ),
      },
    },
  ],
} as const satisfies FightingStyle;
