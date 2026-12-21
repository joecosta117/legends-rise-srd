import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import type { FightingStyle } from "./types";

export const archery = {
  id: "style.archery",
  name: "Archery",
  description: "You excel at shooting ranged weapons.",
  techniques: [
    {
      id: "technique.archery.assisting-shot",
      attackRoll: true,
      card: {
        name: "Assisting Shot",
        actType: "Action",
        descriptor:
          "You fire a shot aimed to distract your foe as well as hurt them.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            with a ranged weapon. On a success or higher, the next{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against the target gains <Modifier type="f" count="1" /> until the
            end of your next turn.
          </span>
        ),
      },
    },
    {
      id: "technique.archery.hail-of-arrows",
      attackRoll: true,
      card: {
        name: "Hail of Arrows",
        actType: "Action",
        descriptor: "You unleash a volley at a cluster of enemies.",
        target: "1d4 enemies within 1 zone",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            each target with a ranged weapon, but treat each{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            as one result lower.
          </span>
        ),
      },
    },
    {
      id: "technique.archery.interrupt-shot",
      attackRoll: true,
      card: {
        name: "Interrupt Shot",
        actType: "Reaction",
        descriptor: "You fire an arrow at a fleeing target.",
        frequency: "At-will",
        trigger: (
          <span>
            You see a creature within 1 zone{" "}
            <Link className="internal-link" to="/combat-abilities#move">
              move
            </Link>
          </span>
        ),
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            with a ranged weapon at <Modifier type="mf" count="1" />
          </span>
        ),
      },
    },
    {
      id: "technique.archery.pinning-shot",
      attackRoll: true,
      card: {
        name: "Pinning Shot",
        actType: "Action",
        descriptor: "You shoot for a foe’s leg in hopes of slowing them down.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            with a ranged weapon, on a success or higher, the target's speed is
            halved (next turn ends)
          </span>
        ),
      },
    },
    {
      id: "technique.archery.retreating-shot",
      attackRoll: true,
      card: {
        name: "Retreating Shot",
        actType: "Action",
        descriptor: "As you run away, you fire a quick shot.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#move">
              Move
            </Link>{" "}
            then{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            with a ranged weapon
          </span>
        ),
      },
    },
  ],
} as const satisfies FightingStyle;
