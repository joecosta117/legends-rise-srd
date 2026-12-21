import { Link } from "react-router-dom";
import fortune from "../../assets/fortune-icon-v2.png";
import type { Ancestry } from "./types";

export const kobold = {
  id: "ancestry.kobold",
  anchor: "kobold",
  name: "Kobold",
  description: (
    <p>
      Small reptilian humanoids, kobolds make up for their frail bodies with
      cunning tactics and group mentality.
    </p>
  ),
  size: "Small",
  traits: [
    {
      id: "ancestry.kobold.strength-in-numbers",
      slot: "secondary",
      name: "Strength in Numbers",
      body: (
        <p>
          You gain{" "}
          <b>
            +1 <img className="icon" src={fortune} alt="fortune icon" />
          </b>{" "}
          to{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack rolls
          </Link>{" "}
          against targets{" "}
          <Link className="internal-link" to="/rules/combat#engaged">
            engaged
          </Link>{" "}
          to an ally.
        </p>
      ),
    },
    {
      id: "ancestry.kobold.distracting-cry",
      slot: "primary",
      card: {
        name: "Distracting Cry",
        actType: "Maneuver",
        descriptor:
          "With a loud yip from such a small frame, you momentarily catch your foes’ bewildered attention.",
        frequency: "Encounter",
        keywords: "Escalation",
        target: "1d4+1 enemies within your zone",
        defense: "Spirit",
        critical: (
          <span>
            <Link className="internal-link" to="/conditions#vulnerable">
              vulnerable
            </Link>{" "}
            (scene ends)
          </span>
        ),
        success: (
          <span>
            <Link className="internal-link" to="/conditions#vulnerable">
              vulnerable
            </Link>{" "}
            (next turn ends)
          </span>
        ),
      },
    },
  ],
} as const satisfies Ancestry;
