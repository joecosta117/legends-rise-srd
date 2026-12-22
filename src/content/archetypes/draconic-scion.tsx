import type { HeroicArchetype } from "./types";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import { hp12 } from "./shared";

export const draconicScion = {
  id: "archetype.draconic-scion",
  title: "Draconic Scion",
  classification: "Heroic",
  level: 5,
  category: "Mystical",
  hitPoints: 12,
  description: (
    <p>
      You admire the power of dragons and seek to emulate their terrifying
      strength.
    </p>
  ),
  introduction: <>{hp12}</>,
  features: [
    {
      id: "archetype.draconic-scion.draconic-power",
      benefit: {
        weapon: { id: "item.weapons.natural-melee", base: 3 },
        guardUnarmored: 1,
      },
      level: 5,
      energyTypes: ["cold", "fire", "lightning", "toxic"],
      name: "Draconic Power",
      body: (
        <>
          <p>
            As you tap into the might of dragons, your body begins to transform
            and gain the following benefits:
          </p>
          <ul>
            <li>
              <span>
                You gain dragon-like claws. Your natural melee weapons deal 3
                physical damage.
              </span>
            </li>
            <li>
              <span>
                Scales begin covering your body. When wearing mystic robes or
                unarmored, your Guard increases by +1.
              </span>
            </li>
            <li>
              <span>
                Choose cold, fire, lightning, or toxic as your draconic energy.
                You gain{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#resistances-and-weaknesses"
                >
                  resistance
                </Link>{" "}
                to the chosen damage.
              </span>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "archetype.draconic-scion.dragon-breath-weapon",
      level: 5,
      card: {
        name: "Dragon Breath Weapon",
        actType: "Action",
        descriptor: "You exhale elemental energy like a dragon.",
        frequency: "Encounter",
        keywords: "Escalation, Magical, Range",
        target: "1d4+1 enemies within your zone and an adjacent zone",
        defense: "Guard",
        damage: "3 damage per tier of the damage type chosen by draconic power",
        critical: (
          <span>
            1{" "}
            <Link className="internal-link" to="/rules/combat#ongoing-damage">
              ongoing
            </Link>{" "}
            damage per your tier of the damage type chosen by draconic power
          </span>
        ),
      },
    },
    {
      id: "archetype.draconic-scion.greater-dragon-power",
      frequency: "Once per scene",
      benefit: { fly: 1 },
      level: 7,
      name: "Greater Dragon Power",
      body: (
        <p>
          You grow dragon wings that give you a fly speed of 1. Also, after you
          use dragon breath weapon, you regain a use of the ability when you
          become <ToolTip preset="shaken" />. You can only gain a second use of
          this ability once per{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          .
        </p>
      ),
    },
  ],
} as const satisfies HeroicArchetype;
