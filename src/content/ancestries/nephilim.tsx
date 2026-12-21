import { Link } from "react-router-dom";
import type { Ancestry } from "./types";

export const nephilim = {
  id: "ancestry.nephilim",
  anchor: "nephilim",
  name: "Nephilim",
  description: (
    <p>
      When mortals mingle with angels or perform extraordinary good deeds, the
      heavenly realms bestow gifts upon the mortal realm, sometimes resulting in
      people born with angelic powers.
    </p>
  ),
  size: "Small or medium depending on the nephilim's parents. A nephilim born to gnomish parents would likely be small, while one born among drakkins is likely medium.",
  sizeOptions: ["Small", "Medium"],
  traits: [
    {
      id: "ancestry.nephilim.pure-of-heart",
      benefit: { resistance: "Holy" },
      slot: "secondary",
      name: "Pure of Heart",
      body: (
        <p>
          You gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to holy damage.
        </p>
      ),
    },
    {
      id: "ancestry.nephilim.celestial-form",
      slot: "primary",
      card: {
        name: "Celestial Form",
        actType: "Maneuver",
        descriptor:
          "You unleash the power of the heavens to transform into an angel.",
        frequency: "Encounter",
        keywords: "Magical",
        duration: "Scene ends",
        effect: (
          <span>
            You gain a fly speed equal to your land speed. When you deal damage
            from an{" "}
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
