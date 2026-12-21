import { Link } from "react-router-dom";
import type { FightingStyle } from "./types";

export const throwing = {
  id: "style.throwing",
  name: "Throwing",
  description: "You prefer to throw light weapons at foes.",
  techniques: [
    {
      id: "technique.throwing.bounce-throw",
      attackRoll: true,
      card: {
        name: "Bounce Throw",
        actType: "Action",
        descriptor: "Your weapon bounces off a wall to hit a covered foe.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            with a thrown ranged weapon, and you ignore the penalty from{" "}
            <Link className="internal-link" to="/rules/combat#stealth">
              cover
            </Link>
          </span>
        ),
      },
    },
    {
      id: "technique.throwing.deflecting-throw",
      card: {
        name: "Deflecting Throw",
        actType: "Reaction",
        descriptor: "You throw a weapon to deflect a foe’s attack.",
        requirement: "You’re wielding a thrown ranged weapon",
        frequency: "At-will",
        trigger: (
          <span>
            You see a creature within 1 zone make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against a creature's Guard
          </span>
        ),
        effect:
          "Triggering attack roll against only the attacked creature takes +1 misfortune",
      },
    },
    {
      id: "technique.throwing.far-throw",
      attackRoll: true,
      card: {
        name: "Far Throw",
        actType: "Action",
        descriptor: "With steady aim, you throw your weapon at a far away foe.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            with a thrown ranged weapon, but your weapon's range increases by +1
            zone
          </span>
        ),
      },
    },
    {
      id: "technique.throwing.improvised-throw",
      attackRoll: true,
      card: {
        name: "Improvised Throw",
        actType: "Action",
        descriptor:
          "Pebble, quill, chunk of wood - anything is deadly in your hands when thrown.",
        frequency: "At-will",
        effect: (
          <span>
            Pick up a small object within reach, then{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            with it, treating the object as a thrown ranged weapon
          </span>
        ),
      },
    },
    {
      id: "technique.throwing.ricochet-throw",
      attackRoll: true,
      card: {
        name: "Ricochet Throw",
        actType: "Action",
        frequency: "At-will",
        descriptor:
          "You throw your weapon to return back to you after it slices your enemy.",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            with a thrown ranged weapon, and the weapon then returns to your
            hand
          </span>
        ),
      },
    },
  ],
} as const satisfies FightingStyle;
