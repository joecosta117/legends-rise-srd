import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import type { FightingStyle } from "./types";

export const dirty = {
  id: "style.dirty",
  name: "Dirty",
  description: "You use cheap tricks to catch enemies off guard.",
  techniques: [
    {
      id: "technique.dirty.crippling-attack",
      attackRoll: true,
      card: {
        name: "Crippling Attack",
        actType: "Action",
        descriptor:
          "Your attack aims to debilitate your foe as much as hurt them.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            and on a success or higher, the target is{" "}
            <Link className="internal-link" to="/conditions#hindered">
              hindered
            </Link>{" "}
            (next turn ends)
          </span>
        ),
      },
    },
    {
      id: "technique.dirty.dirty-escape",
      attackRoll: true,
      card: {
        name: "Dirty Escape",
        actType: "Maneuver",
        descriptor:
          "With a disarming word or quick distraction, you throw your enemy off before darting away.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#disrupt">
              Disrupt
            </Link>{" "}
            then{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>
          </span>
        ),
      },
    },
    {
      id: "technique.dirty.distracting-attack",
      attackRoll: true,
      card: {
        name: "Distracting Attack",
        actType: "Action",
        descriptor:
          "Your attack flusters a foe, leaving them open to brutal follow ups.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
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
      id: "technique.dirty.interrupt-preservation",
      card: {
        name: "Interrupt Preservation",
        actType: "Reaction",
        descriptor:
          "As you spot a foe attempting to recover, you distract them.",
        frequency: "At-will",
        trigger: (
          <span>
            You see a creature within 1 zone make an{" "}
            <Link className="internal-link" to="/rules/combat#overcome">
              overcome roll
            </Link>
          </span>
        ),
        effect: (
          <span>
            Triggering{" "}
            <Link className="internal-link" to="/rules/combat#overcome">
              overcome roll
            </Link>{" "}
            takes <Modifier type="mf" count="1" />
          </span>
        ),
      },
    },
    {
      id: "technique.dirty.mass-disrupt",
      attackRoll: true,
      card: {
        name: "Mass Disrupt",
        actType: "Action",
        descriptor: "With a cunning move you debilitate multiple foes at once.",
        target: "1d4+1 enemies within your zone",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#disrupt">
              Disrupt
            </Link>{" "}
            each target
          </span>
        ),
      },
    },
  ],
} as const satisfies FightingStyle;
