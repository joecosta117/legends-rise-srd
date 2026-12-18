import { Link } from "react-router-dom";
import type { CardFeature } from "../abilities";

export const doubleCharge = {
  id: "technique.skirmish.double-charge",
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
} as const satisfies CardFeature;
