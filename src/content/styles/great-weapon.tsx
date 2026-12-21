import { Link } from "react-router-dom";
import type { FightingStyle } from "./types";

export const greatWeapon = {
  id: "style.great-weapon",
  name: "Great Weapon",
  description: "You wield heavier weapons to great devastation.",
  techniques: [
    {
      id: "technique.great-weapon.cleave",
      attackRoll: true,
      card: {
        name: "Cleave",
        actType: "Action",
        descriptor:
          "You attack multiple foes with a wide sweep of your weapon.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            two creatures with a heavy melee weapon
          </span>
        ),
      },
    },
    {
      id: "technique.great-weapon.ground-slam",
      card: {
        name: "Ground Slam",
        actType: "Action",
        descriptor:
          "You bring your giant weapon crashing into the ground, causing the earth to shake around you.",
        requirement: "You’re wielding a heavy melee weapon",
        target: "1d4+1 enemies within your zone",
        defense: "Guard",
        critical: "Same as success, and 1 physical damage per your tier",
        success: (
          <span>
            <Link className="internal-link" to="/conditions#prone">
              prone
            </Link>
          </span>
        ),
        frequency: "At-will",
      },
    },
    {
      id: "technique.great-weapon.interrupt-knockdown",
      card: {
        name: "Interrupt Knockdown",
        actType: "Reaction",
        descriptor:
          "You use the weight of your weapon to shove a distracted creature to the ground.",
        frequency: "At-will",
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
        requirement: "You're wielding a heavy melee weapon",
        keywords: "Melee",
        defense: "Guard",
        target: "triggering creature",
        critical: "Same as success, and 1 physical damage per your tier",
        success: (
          <span>
            <Link className="internal-link" to="/conditions#prone">
              prone
            </Link>
          </span>
        ),
      },
    },
    {
      id: "technique.great-weapon.knockdown-attack",
      attackRoll: true,
      card: {
        name: "Knockdown Attack",
        actType: "Action",
        descriptor:
          "You attack with such strength, you push your foe to the ground.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            with a heavy melee weapon, and on a success or higher, the target is
            knocked{" "}
            <Link className="internal-link" to="/conditions#prone">
              prone
            </Link>
          </span>
        ),
      },
    },
    {
      id: "technique.great-weapon.lunge-attack",
      attackRoll: true,
      card: {
        name: "Lunge Attack",
        actType: "Action",
        descriptor: "You take a step and swipe widely with your large weapon.",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            with a heavy melee weapon, but you can target any creature within
            your zone
          </span>
        ),
        frequency: "At-will",
      },
    },
  ],
} as const satisfies FightingStyle;
