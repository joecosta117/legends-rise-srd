import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import type { Ancestry } from "./types";

export const orc = {
  id: "ancestry.orc",
  anchor: "orc",
  name: "Orc",
  description: (
    <p>
      Orcs are a martial focused people that favor athleticism and
      accomplishments.
    </p>
  ),
  size: "Medium",
  traits: [
    {
      id: "ancestry.orc.orcish-fury",
      slot: "secondary",
      name: "Orcish Fury",
      body: (
        <p>
          When you are <ToolTip preset="shaken" />, you gain{" "}
          <Modifier type="f" count="1" />{" "}
          to{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack rolls
          </Link>
          .
        </p>
      ),
    },
    {
      id: "ancestry.orc.glorious-vigor",
      slot: "primary",
      card: {
        name: "Glorious Vigor",
        actType: "Maneuver",
        descriptor: "You can push your body’s resilience beyond mortal limits.",
        frequency: "Encounter",
        duration: "Scene ends",
        effect: (
          <span>
            You gain{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            equal to your <ToolTip preset="shakenVal" />
          </span>
        ),
      },
    },
  ],
} as const satisfies Ancestry;
