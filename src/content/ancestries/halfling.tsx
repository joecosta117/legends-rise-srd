import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import type { Ancestry } from "./types";

export const halfling = {
  id: "ancestry.halfling",
  anchor: "halfling",
  name: "Halfling",
  description: (
    <p>
      Short humanoids resembling smaller humans, halflings make up for their
      size with luck and bravery to overcome danger.
    </p>
  ),
  size: "Small",
  traits: [
    {
      id: "ancestry.halfling.resolve",
      slot: "secondary",
      name: "Resolve",
      body: (
        <p>
          You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/combat#overcome">
            overcome rolls
          </Link>
          .
        </p>
      ),
    },
    {
      id: "ancestry.halfling.lucky",
      benefit: { extraHeroPoints: 1 },
      slot: "primary",
      name: "Lucky",
      body: (
        <p>
          You start off each game session with an additional{" "}
          <Link className="internal-link" to="/rules/rolling#hero-point">
            hero point
          </Link>
          .
        </p>
      ),
    },
  ],
} as const satisfies Ancestry;
