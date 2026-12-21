import { Link } from "react-router-dom";
import type { Ancestry } from "./types";

export const wight = {
  id: "ancestry.wight",
  anchor: "wight",
  name: "Wight",
  description: (
    <p>
      Undead humanoids that mostly resemble their former living forms. A wight’s
      undeath is fueled by vengeance or a desire to satisfy a purpose left
      unfulfilled during their mortal life.
    </p>
  ),
  size: "Small or medium, as wights are the same size as when they lived.",
  sizeOptions: ["Small", "Medium"],
  traits: [
    {
      id: "ancestry.wight.undead",
      slot: "features",
      name: "Undead",
      benefit: { creatureType: "Undead" },
      body: (
        <p>
          Your creature type becomes undead. For mixed ancestries, you still
          gain this feature whether you choose the wight’s primary or secondary
          trait.
        </p>
      ),
    },
    {
      id: "ancestry.wight.undead-resilience",
      benefit: { resistance: "Necrotic" },
      slot: "secondary",
      name: "Undead Resilience",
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
      id: "ancestry.wight.death-mark",
      slot: "primary",
      card: {
        name: "Death Mark",
        actType: "Maneuver",
        descriptor:
          "You focus your undying rage on a foe, and your purpose becomes to end their life.",
        frequency: "Encounter",
        keywords: "Magical",
        target: "1 creature within 1 zone",
        duration: "Scene ends or the target dies",
        effect: (
          <span>
            When you deal damage from an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against the target, you deal additional damage equal to your tier.
            When the target dies, you gain temporary hit points equal to double
            your proficiency bonus until your next rest.
          </span>
        ),
      },
    },
  ],
} as const satisfies Ancestry;
