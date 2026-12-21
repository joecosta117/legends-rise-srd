import { Link } from "react-router-dom";
import type { FightingStyle } from "./types";

export const lurking = {
  id: "style.lurking",
  name: "Lurking",
  description: "You prefer to strike from the shadows.",
  techniques: [
    {
      id: "technique.lurking.ambush-attack",
      attackRoll: true,
      card: {
        name: "Ambush Attack",
        actType: "Action",
        descriptor: "You slip into the shadows before attacking.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#hide">
              Hide
            </Link>{" "}
            then{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>
            , or{" "}
            <Link className="internal-link" to="/combat-abilities#strike">
              strike
            </Link>{" "}
            then{" "}
            <Link className="internal-link" to="/combat-abilities#hide">
              hide
            </Link>
          </span>
        ),
      },
    },
    {
      id: "technique.lurking.backstab",
      attackRoll: true,
      card: {
        name: "Backstab",
        actType: "Action",
        descriptor: "You land a devastating blow from the shadows.",
        frequency: "At-will",
        requirement: "You are hidden",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>
            , and you deal additional damage equal to your tier.
          </span>
        ),
      },
    },
    {
      id: "technique.lurking.blown-cover",
      card: {
        name: "Blown Cover",
        actType: "Reaction",
        descriptor: "When your hiding spot is discovered, you flee.",
        trigger: (
          <span>
            You become visible after being{" "}
            <Link className="internal-link" to="/rules/combat#hidden">
              hidden
            </Link>
          </span>
        ),
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#move">
              Move
            </Link>
          </span>
        ),
        frequency: "At-will",
      },
    },
    {
      id: "technique.lurking.into-the-shadows",
      card: {
        name: "Into the Shadows",
        actType: "Maneuver",
        descriptor: "You dart into the shadows to fade from sight.",
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#move">
              Move
            </Link>{" "}
            then{" "}
            <Link className="internal-link" to="/combat-abilities#hide">
              hide
            </Link>
          </span>
        ),
      },
    },
    {
      id: "technique.lurking.unseen-attack",
      attackRoll: true,
      card: {
        name: "Unseen Attack",
        actType: "Action",
        descriptor: "You attack from the shadows without a trace.",
        requirement: (
          <span>
            You are{" "}
            <Link className="internal-link" to="/rules/combat#hidden">
              hidden
            </Link>
          </span>
        ),
        frequency: "At-will",
        effect: (
          <span>
            <Link className="internal-link" to="/combat-abilities#strike">
              Strike
            </Link>
            , but you remain hidden
          </span>
        ),
      },
    },
  ],
} as const satisfies FightingStyle;
