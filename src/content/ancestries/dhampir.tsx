import { Link } from "react-router-dom";
import type { Ancestry } from "./types";

export const dhampir = {
  id: "ancestry.dhampir",
  anchor: "dhampir",
  name: "Dhampir",
  description: (
    <p>
      Dhampirs are rare creatures born out of the union between a vampire and
      mortal. Other dhampirs are created when a mortal is cursed with vampiric
      magic. Dhampirs only possess minor powers of true vampires.
    </p>
  ),
  size: "Small or medium",
  sizeOptions: ["Small", "Medium"],
  traits: [
    {
      id: "ancestry.dhampir.child-of-darkness",
      benefit: { resistance: "Necrotic" },
      slot: "secondary",
      name: "Child of Darkness",
      body: (
        <p>
          You gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to necrotic damage.
        </p>
      ),
    },
    {
      id: "ancestry.dhampir.vampiric-bite",
      slot: "primary",
      card: {
        name: "Vampiric Bite",
        actType: "Action",
        descriptor:
          "You bite down on a living foe, draining their blood, and gaining a surge of vitality.",
        frequency: "Encounter",
        keywords: "Escalation, Melee",
        target: (
          <span>
            1 living{" "}
            <Link className="internal-link" to="/rules/combat#engaged">
              engaged
            </Link>{" "}
            creature
          </span>
        ),
        defense: "Guard",
        damage: "5 physical damage per your tier",
        effect: (
          <span>
            You gain{" "}
            <Link
              className="internal-link"
              to="/rules/combat#temporary-hit-points"
            >
              temporary hit points
            </Link>{" "}
            equal to half the damage dealt (scene ends)
          </span>
        ),
      },
    },
  ],
} as const satisfies Ancestry;
