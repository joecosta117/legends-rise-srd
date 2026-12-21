import { Link } from "react-router-dom";
import type { FightingStyle } from "./types";

export const skirmish = {
  id: "style.skirmish",
  name: "Skirmish",
  description: "You value speed and light weapons.",
  techniques: [
    {
      id: "technique.skirmish.careful-stride",
      card: {
        name: "Careful Stride",
        actType: "Maneuver",
        descriptor: "You dart around the battlefield while avoiding reprisal.",
        requirement:
          "You’re wielding a standard melee weapon, thrown ranged weapon, or short ranged weapon",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#move">
              Move
            </Link>{" "}
            without triggering reactions.
          </span>
        ),
      },
    },
    {
      id: "technique.skirmish.double-charge",
      attackRoll: true,
      card: {
        name: "Double Charge",
        actType: "Action",
        descriptor: "You dash across the battlefield before foes can react.",
        requirement:
          "You’re wielding a standard melee weapon, thrown ranged weapon, or short ranged weapon",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#charge">
              Charge
            </Link>
            , but you{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>{" "}
            twice as part of your charge
          </span>
        ),
      },
    },
    {
      id: "technique.skirmish.knifes-edge",
      attackRoll: true,
      card: {
        name: "Knife's Edge",
        actType: "Action",
        descriptor:
          "Your light weapon nicks a foe hard enough to make them bleed.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            and on a success or higher, the target takes 1{" "}
            <Link className="internal-link" to="/rules/combat#ongoing-damage">
              ongoing
            </Link>{" "}
            physical damage per your tier
          </span>
        ),
        requirement:
          "You’re wielding a standard melee weapon, thrown ranged weapon, or short ranged weapon",
      },
    },
    {
      id: "technique.skirmish.nimble-escape",
      card: {
        name: "Nimble Escape",
        actType: "Reaction",
        descriptor:
          "As an enemy catches you, you swiftly flee to avoid further harm.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#move">
              Move
            </Link>
          </span>
        ),
        trigger: "You take damage",
        requirement:
          "You’re wielding a standard melee weapon, thrown ranged weapon, or short ranged weapon",
      },
    },
    {
      id: "technique.skirmish.quick-traversal",
      card: {
        name: "Quick Traversal",
        actType: "Maneuver",
        frequency: "At-will",
        descriptor: "You stride impossibly fast.",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#move">
              Move
            </Link>{" "}
            twice
          </span>
        ),
        requirement:
          "You’re wielding a standard melee weapon, thrown ranged weapon, or short ranged weapon",
      },
    },
  ],
} as const satisfies FightingStyle;
