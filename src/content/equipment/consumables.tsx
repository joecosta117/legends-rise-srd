import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import type { Consumable } from "./types";
export const consumables = [
  {
    id: "item.consumables.holy-water",
    name: "Holy Water",
    tier: 1,
    body: "This vial of sacred water is deadly to profane enemies. You can use holy water as a thrown ranged weapon that deals 2 holy damage. The holy water is consumed when you Strike with it.",
  },
  {
    id: "item.consumables.ointment-of-energy",
    name: "Ointment of Energy",
    tier: 1,
    body: "This vial of magical oil’s color depends on the type of energy. Each ointment is tied to a specific damage type. As a maneuver, you can coat a weapon with the ointment, which lasts for the scene. While coated, the weapon deals the ointment's damage type instead of your weapon's normal damage type. A weapon can only have one of these ointments on it at a time.",
  },
  {
    id: "item.consumables.potion-of-climbing",
    name: "Potion of Climbing",
    tier: 1,
    body: "When this brown potion is drunk, you gain a climb speed of 1 (scene ends).",
  },
  {
    id: "item.consumables.potion-of-healing",
    name: "Potion of Healing",
    tier: 1,
    body: (
      <span>
        This vial of warm red liquid soothes aches and closes wounds beyond your
        normal limits. When you drink this potion, you <ToolTip preset="heal" />{" "}
        6.
      </span>
    ),
  },
  {
    id: "item.consumables.potion-of-mana",
    name: "Potion of Mana",
    tier: 1,
    body: (
      <span>
        This vial of cool blue liquid restores magical essence beyond your
        normal limits. When you drink this potion, you regain 1 mana.
      </span>
    ),
  },
  {
    id: "item.consumables.potion-of-speed",
    name: "Potion of Speed",
    tier: 1,
    body: "This vial of yellow liquid quickens your stride. When you drink this potion, your speed doubles (scene ends).",
  },
  {
    id: "item.consumables.potion-of-water-breathing",
    name: "Potion of Water Breathing",
    tier: 1,
    body: "This vial of watery-green liquid makes you amphibious. When you drink this potion, you can breathe underwater for 1 hour.",
  },
  {
    id: "item.consumables.tier-1-spell-scroll",
    name: "Tier 1 Spell Scroll",
    tier: 1,
    body: (
      <div>
        <p>
          A scroll with careful arcane instructions for one specific tier 1
          battle spell. A creature that knows the spell’s{" "}
          <Link className="internal-link" to="/battle-spells">
            magic tradition
          </Link>{" "}
          can use this scroll to cast the item’s spell once and then the
          scroll’s magic fades.
        </p>
      </div>
    ),
  },
  {
    id: "item.consumables.greater-holy-water",
    name: "Greater Holy Water",
    tier: 2,
    body: "This vial of sacred water is deadly to profane enemies. You can use holy water as a thrown ranged weapon that deals 4 holy damage. The holy water is consumed when you Strike with it.",
  },
  {
    id: "item.consumables.greater-ointment-of-energy",
    name: "Greater Ointment of Energy",
    tier: 2,
    body: "This vial of magical oil’s color depends on the type of energy. Each ointment is tied to a specific damage type. As a maneuver, you can coat a weapon with the ointment, which lasts for the scene. While coated, the weapon deals the ointment's damage type instead of your weapon's normal damage type, and deals 2 additional damage. A weapon can only have one of these ointments on it at a time.",
  },
  {
    id: "item.consumables.greater-potion-of-healing",
    name: "Greater Potion of Healing",
    tier: 2,
    body: (
      <span>
        This vial of warm red liquid soothes aches and closes wounds beyond your
        normal limits. When you drink this potion, you <ToolTip preset="heal" />{" "}
        12.
      </span>
    ),
  },
  {
    id: "item.consumables.greater-potion-of-mana",
    name: "Greater Potion of Mana",
    tier: 2,
    body: (
      <span>
        This vial of cool blue liquid restores magical essence beyond your
        normal limits. When you drink this potion, you regain 2 mana.
      </span>
    ),
  },
  {
    id: "item.consumables.greater-potion-of-speed",
    name: "Greater Potion of Speed",
    tier: 2,
    body: (
      <span>
        This vial of yellow liquid quickens your stride. When you drink this
        potion, you gain an extra maneuver each turn (scene ends).
      </span>
    ),
  },
  {
    id: "item.consumables.potion-of-flight",
    name: "Potion of Flight",
    tier: 2,
    body: "When this sky blue potion is drunk, you gain a fly speed of 1 (scene ends).",
  },
  {
    id: "item.consumables.potion-of-resistance",
    name: "Potion of Resistance",
    tier: 2,
    body: (
      <div>
        <p>
          Each of these potions is attuned to a certain element: arcane, cold,
          fire, holy, lightning, psychic, necrotic, toxic, or unholy. When this
          potion is drunk, you gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to the potion’s attuned damage type (scene ends).
        </p>
      </div>
    ),
  },
  {
    id: "item.consumables.potion-of-water",
    name: "Potion of Water",
    tier: 2,
    body: "When this deep blue potion is drunk, you gain a swim speed of 1 and can breathe underwater (scene ends).",
  },
  {
    id: "item.consumables.tier-2-spell-scroll",
    name: "Tier 2 Spell Scroll",
    tier: 2,
    body: (
      <div>
        <p>
          A scroll with careful arcane instructions for one specific tier 2
          battle spell. A creature that knows the spell’s{" "}
          <Link className="internal-link" to="/battle-spells">
            magic tradition
          </Link>{" "}
          can use this scroll to cast the item’s spell once and then the
          scroll’s magic fades.
        </p>
      </div>
    ),
  },
  {
    id: "item.consumables.ritual-scroll",
    name: "Ritual Scroll",
    tier: 3,
    body: (
      <div>
        <p>
          A scroll with careful arcane instructions to perform a specific{" "}
          <Link className="internal-link" to="/rules/magic#ritual">
            ritual
          </Link>{" "}
          . A creature with a magically relevant experience can study the scroll
          to permanently learn the ritual.
        </p>
      </div>
    ),
  },
  {
    id: "item.consumables.superior-holy-water",
    name: "Superior Holy Water",
    tier: 3,
    body: "This vial of sacred water is deadly to profane enemies. You can use holy water as a thrown ranged weapon that deals 6 holy damage. The holy water is consumed when you Strike with it.",
  },
  {
    id: "item.consumables.superior-ointment-of-energy",
    name: "Superior Ointment of Energy",
    tier: 3,
    body: "This vial of magical oil’s color depends on the type of energy. Each ointment is tied to a specific damage type. As a maneuver, you can coat a weapon with the ointment, which lasts for the scene. While coated, the weapon deals the ointment's damage type instead of your weapon's normal damage type, and deals 3 additional damage. A weapon can only have one of these ointments on it at a time.",
  },
  {
    id: "item.consumables.superior-potion-of-healing",
    name: "Superior Potion of Healing",
    tier: 3,
    body: (
      <span>
        This vial of warm red liquid soothes aches and closes wounds beyond your
        normal limits. When you drink this potion, you <ToolTip preset="heal" />{" "}
        18.
      </span>
    ),
  },
  {
    id: "item.consumables.superior-potion-of-mana",
    name: "Superior Potion of Mana",
    tier: 3,
    body: (
      <span>
        This vial of cool blue liquid restores magical essence beyond your
        normal limits. When you drink this potion, you regain 3 mana.
      </span>
    ),
  },
  {
    id: "item.consumables.tier-3-spell-scroll",
    name: "Tier 3 Spell Scroll",
    tier: 3,
    body: (
      <div>
        <p>
          A scroll with careful arcane instructions for one specific tier 3
          battle spell. A creature that knows the battle spell’s{" "}
          <Link className="internal-link" to="/battle-spells">
            magic tradition
          </Link>{" "}
          can use this scroll to cast the item’s spell once and then the
          scroll’s magic fades.
        </p>
      </div>
    ),
  },
] as const satisfies readonly Consumable[];
