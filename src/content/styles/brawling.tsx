import { Link } from "react-router-dom";
import type { FightingStyle } from "./types";

export const brawling = {
  id: "style.brawling",
  name: "Brawling",
  description: "You are deadly without weapons.",
  techniques: [
    {
      id: "technique.brawling.dizzying-slam",
      attackRoll: true,
      card: {
        name: "Dizzying Slam",
        actType: "Action",
        descriptor: "You knock your foe so hard, they become dizzy.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            with a natural melee weapon, and on a success or higher, the target
            is{" "}
            <Link className="internal-link" to="/conditions#hindered">
              hindered
            </Link>{" "}
            (next turn ends)
          </span>
        ),
      },
    },
    {
      id: "technique.brawling.grappling-attack",
      attackRoll: true,
      card: {
        name: "Grappling Attack",
        actType: "Action",
        descriptor: "You punch your foe and grab them.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            with a natural melee weapon, and on a success or higher, the target
            is{" "}
            <Link className="internal-link" to="/conditions#seized">
              seized
            </Link>{" "}
            (overcome ends)
          </span>
        ),
      },
    },
    {
      id: "technique.brawling.interrupt-grab",
      card: {
        name: "Interrupt Grab",
        actType: "Reaction",
        descriptor: "You grab someone as they try to flee.",
        target: "triggering creature",
        keywords: "Melee",
        trigger: (
          <span>
            You see an{" "}
            <Link className="internal-link" to="/rules/combat#engaged">
              engaged
            </Link>{" "}
            creature{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>
            , or use a magical or range ability
          </span>
        ),
        frequency: "At-will",
        defense: "Guard",
        critical: "Same as success, and 1 physical damage per your tier",
        success: (
          <span>
            <Link className="internal-link" to="/conditions#seized">
              seized
            </Link>{" "}
            until you let go
          </span>
        ),
      },
    },
    {
      id: "technique.brawling.shoving-kick",
      attackRoll: true,
      card: {
        name: "Shoving Kick",
        actType: "Action",
        descriptor: "You kick a foe hard enough to send them flying.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            with a natural melee weapon, and on a success or higher, the target
            is shoved within their zone
          </span>
        ),
      },
    },
    {
      id: "technique.brawling.sweeping-knockdown",
      card: {
        name: "Sweeping Knockdown",
        actType: "Maneuver",
        descriptor: "As you grab your enemy, you shove them to the ground.",
        frequency: "At-will",
        keywords: "Melee",
        target: (
          <span>
            1{" "}
            <Link className="internal-link" to="/rules/combat#engaged">
              engaged
            </Link>{" "}
            creature
          </span>
        ),
        defense: "Guard",
        success: (
          <span>
            target is{" "}
            <Link className="internal-link" to="/conditions#seized">
              seized
            </Link>{" "}
            until you let go, and also falls{" "}
            <Link className="internal-link" to="/conditions#prone">
              prone
            </Link>
          </span>
        ),
      },
    },
  ],
} as const satisfies FightingStyle;
