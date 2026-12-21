import { Link } from "react-router-dom";
import type { Ancestry } from "./types";

export const drakkin = {
  id: "ancestry.drakkin",
  anchor: "drakkin",
  name: "Drakkin",
  description: (
    <p>
      Proud dragon-like humanoids, drakkins can be a terrifying foe or great
      ally.
    </p>
  ),
  size: "Medium",
  traits: [
    {
      id: "ancestry.drakkin.draconic-heritage",
      heritage: ["Cold", "Fire", "Lightning", "Toxic"],
      slot: "features",
      name: "Draconic Heritage",
      body: (
        <p>
          Choose cold, fire, lightning, or toxic as your draconic heritage. Your
          draconic heritage determines the features you gain from this ancestry.
          For mixed ancestries, you still choose a draconic heritage.
        </p>
      ),
    },
    {
      id: "ancestry.drakkin.draconic-resistance",
      slot: "secondary",
      name: "Draconic Resistance",
      body: (
        <p>
          You gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to the damage type chosen for draconic heritage.
        </p>
      ),
    },
    {
      id: "ancestry.drakkin.drakkin-breath-weapon",
      slot: "primary",
      card: {
        name: "Drakkin Breath Weapon",
        actType: "Action",
        descriptor: "Like a dragon, you exhale elemental energy at your foes.",
        frequency: "Encounter",
        keywords: "Escalation",
        target: "1d4+1 enemies in your zone",
        defense: "Guard",
        damage:
          "3 damage per your tier of the damage type chosen for draconic heritage",
      },
    },
  ],
} as const satisfies Ancestry;
