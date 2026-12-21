import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import type { FightingStyle } from "./types";

export const bastion = {
  id: "style.bastion",
  name: "Bastion",
  description: "You have mastered using armor to best defend yourself.",
  techniques: [
    {
      id: "technique.bastion.fortify",
      card: {
        name: "Fortify",
        actType: "Maneuver",
        descriptor: "You steel yourself against danger.",
        requirement: "You’re wearing heavy armor",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/rules/combat#attack-roll">
              Attack rolls
            </Link>{" "}
            against you take <Modifier type="mf" count="1" /> (next turn ends).
          </span>
        ),
      },
    },
    {
      id: "technique.bastion.guard-attack",
      attackRoll: true,
      card: {
        name: "Guard Attack",
        actType: "Action",
        descriptor:
          "You attack while brandishing your weapon or shield to also guard yourself.",
        requirement: "You’re wearing heavy armor",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>{" "}
            with a melee weapon, and on a success or higher,{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack rolls
            </Link>{" "}
            against you take <Modifier type="mf" count="1" /> (next turn ends).
          </span>
        ),
      },
    },
    {
      id: "technique.bastion.juggernauts-charge",
      attackRoll: true,
      card: {
        name: "Juggernaut's Charge",
        actType: "Action",
        descriptor:
          "You rush forward with such force that you knock your foe off their feet.",
        requirement: "You’re wearing heavy armor",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#charge">
              charge
            </Link>{" "}
            to{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>
            , and on a success or higher, the target is knocked{" "}
            <Link className="internal-link" to="/conditions#prone">
              prone
            </Link>
          </span>
        ),
      },
    },
    {
      id: "technique.bastion.resilient-attack",
      attackRoll: true,
      card: {
        name: "Resilient Attack",
        actType: "Action",
        descriptor: "You fight through debilitations as you attack.",
        requirement: "You’re wearing heavy armor",
        frequency: "At-will",
        effect: (
          <span>
            Make an{" "}
            <Link className="internal-link" to="/rules/combat#overcome">
              overcome roll
            </Link>{" "}
            against an effect or end an effect with a duration of (next turn
            ends), then{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>
            .
          </span>
        ),
      },
    },
    {
      id: "technique.bastion.withstand",
      card: {
        name: "Withstand",
        actType: "Reaction",
        descriptor: "You bolster your body’s might to overcome incoming harm.",
        requirement: "You’re wearing heavy armor",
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
