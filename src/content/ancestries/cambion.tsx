import { Link } from "react-router-dom";
import type { Ancestry } from "./types";

export const cambion = {
  id: "ancestry.cambion",
  anchor: "cambion",
  name: "Cambion",
  description: (
    <p>
      When mortals consort with fiends and dabble in dark magic, the lower
      realms influence on the mortal realm deepens, sometimes resulting in
      people born with dark powers.
    </p>
  ),
  size: "Small or medium depending on the cambion’s parents. An cambion born to gnomish parents would likely be small, while one born among humans is likely medium.",
  sizeOptions: ["Small", "Medium"],
  traits: [
    {
      id: "ancestry.cambion.infernal-heart",
      benefit: { resistance: "Unholy" },
      slot: "secondary",
      name: "Infernal Heart",
      body: (
        <p>
          You gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to unholy damage.
        </p>
      ),
    },
    {
      id: "ancestry.cambion.fiend-form",
      slot: "primary",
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
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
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
    },
  ],
} as const satisfies Ancestry;
