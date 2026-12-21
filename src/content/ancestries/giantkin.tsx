import { Link } from "react-router-dom";
import type { Ancestry } from "./types";

export const giantkin = {
  id: "ancestry.giantkin",
  anchor: "giantkin",
  name: "Giantkin",
  description: (
    <p>
      Giantkins claim the latent powers of giants either from through their
      bloodline, or being blessed by giant magic. Many giantkins have their own
      communities while others live closely with true giants.
    </p>
  ),
  size: "Medium unless you have tall stature.",
  sizeOptions: ["Medium"],
  traits: [
    {
      id: "ancestry.giantkin.tall-stature",
      benefit: { large: true },
      slot: "secondary",
      name: "Tall Stature",
      body: (
        <p>
          Your size becomes large. You can still fit into most spaces a medium
          sized creature can, but it's not always comfortable.
        </p>
      ),
    },
    {
      id: "ancestry.giantkin.power-of-giants",
      slot: "primary",
      card: {
        name: "Power of Giants",
        actType: "Maneuver",
        descriptor: "You call upon the power of giants to grow in stature.",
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
            equal to your proficiency bonus and your size becomes huge
          </span>
        ),
      },
    },
  ],
} as const satisfies Ancestry;
