import { Link } from "react-router-dom";
import type { FightingStyle } from "./types";

export const dueling = {
  id: "style.dueling",
  name: "Dueling",
  description: "You focus on a single weapon, and wielding it with bravado.",
  techniques: [
    {
      id: "technique.dueling.biting-challenge",
      attackRoll: true,
      card: {
        name: "Biting Challenge",
        actType: "Maneuver",
        descriptor:
          "With a mocking taunt, you enrage a foe enough to lose their composure.",
        requirement:
          "You’re wielding a standard melee weapon and your other hand is empty",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#disrupt">
              Disrupt
            </Link>{" "}
            and on a success or higher, the target is also{" "}
            <Link className="internal-link" to="/conditions#taunted">
              taunted
            </Link>{" "}
            by you while hindered from disrupt.
          </span>
        ),
      },
    },
    {
      id: "technique.dueling.bravado-charge",
      attackRoll: true,
      card: {
        name: "Bravado Charge",
        actType: "Action",
        descriptor:
          "You courageously dash across the battlefield to catch a foe off guard.",
        requirement:
          "You’re wielding a standard melee weapon and your other hand is empty",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#charge">
              Charge
            </Link>{" "}
            and on a success or higher, the target is{" "}
            <Link className="internal-link" to="/conditions#vulnerable">
              vulnerable
            </Link>{" "}
            (next turn ends)
          </span>
        ),
      },
    },
    {
      id: "technique.dueling.disarming-attack",
      attackRoll: true,
      card: {
        name: "Disarming Attack",
        actType: "Action",
        descriptor:
          "You attack with the aim to disarm your foe of their weapon.",
        requirement:
          "You’re wielding a standard melee weapon and your other hand is empty",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            and on a success or higher, choose an item for the target to drop
          </span>
        ),
      },
    },
    {
      id: "technique.dueling.disarming-interrupt",
      card: {
        name: "Disarming Interrupt",
        actType: "Reaction",
        descriptor:
          "After you see an enemy prepare a devastating attack, you disarm them to prevent future harm.",
        requirement:
          "You’re wielding a standard melee weapon and your other hand is empty",
        frequency: "At-will",
        trigger: (
          <span>
            You see an{" "}
            <Link className="internal-link" to="/rules/combat#engaged">
              engaged
            </Link>{" "}
            creature use a magical or range ability
          </span>
        ),
        keywords: "Melee",
        defense: "Guard",
        target: "triggering creature",
        critical: "Same as success, and 1 physical damage per your tier",
        success: <span>target drops an item of your choice</span>,
      },
    },
    {
      id: "technique.dueling.dueling-parry",
      card: {
        name: "Dueling Parry",
        actType: "Reaction",
        descriptor:
          "As your foe attacks you, you bring up your sole weapon to expertly block.",
        requirement:
          "You’re wielding a standard melee weapon and your other hand is empty",
        frequency: "At-will",
        trigger: (
          <span>
            You see an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            made against your Guard
          </span>
        ),
        effect: "Triggering attack roll against only you takes +1 misfortune",
      },
    },
  ],
} as const satisfies FightingStyle;
