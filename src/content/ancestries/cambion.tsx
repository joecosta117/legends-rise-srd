import { Link } from "react-router-dom";
import type { CardFeature, TextFeature } from "../abilities";

export const fiendForm = {
  id: "ancestry.cambion.fiend-form",
  card: {
    name: "Fiend Form",
    actType: "Maneuver",
    descriptor:
      "You unleash the power of the lower realms to transform into a fiend.",
    frequency: "Encounter",
    keywords: "Magical",
    duration: "Scene ends",
    effect: (
      <span>
        You gain{" "}
        <Link className="internal-link" to="/rules/combat#temporary-hit-points">
          temporary hit points
        </Link>{" "}
        equal to your proficiency bonus. When you deal damage from an{" "}
        <Link className="internal-link" to="/rules/combat#attack-roll">
          attack roll
        </Link>
        , you deal additional damage equal to your tier.
      </span>
    ),
  },
} as const satisfies CardFeature;

export const infernalHeart = {
  id: "ancestry.cambion.infernal-heart",
  name: "Infernal Heart",
  body: (
    <>
      You gain{" "}
      <Link
        className="internal-link"
        to="/rules/combat#resistances-and-weaknesses"
      >
        resistance
      </Link>{" "}
      to unholy damage.
    </>
  ),
} as const satisfies TextFeature;
