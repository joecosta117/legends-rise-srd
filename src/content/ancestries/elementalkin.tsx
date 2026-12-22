import { Link } from "react-router-dom";
import type { Ancestry } from "./types";

export const elementalkin = {
  id: "ancestry.elementalkin",
  anchor: "elementalkin",
  name: "Elementalkin",
  description: (
    <p>
      In some places, the barrier between the mortal realm and elemental realms
      is thin, resulting in some being born with elemental power.
    </p>
  ),
  size: "Small or medium depending on the elementalkin’s parents. An elementalkin born to gnomish parents would likely be small, while one born among drakkins is likely medium.",
  sizeOptions: ["Small", "Medium"],
  traits: [
    {
      id: "ancestry.elementalkin.elemental-soul",
      slot: "features",
      name: "Elemental Soul",
      body: (
        <p>
          Choose air, earth, fire, ice, or water as your elemental soul. Your
          elemental soul determines the features you gain from this ancestry.
          For mixed ancestries, you still choose an elemental soul.
        </p>
      ),
    },
    {
      id: "ancestry.elementalkin.elemental-affinity",
      affinity: {
        air: { resistance: "Lightning" },
        earth: { hpPerProficiency: 1 },
        fire: { resistance: "Fire" },
        ice: { resistance: "Cold" },
        water: { speed: "Swim" },
      },
      slot: "secondary",
      name: "Elemental Affinity",
      body: (
        <p>
          You gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to a damage type depending on your elemental soul: lightning (air),
          fire (fire), or cold (ice). For water, you can breathe underwater and
          gain a swim speed of 1. For earth, your starting hit points increase
          by your proficiency bonus.
        </p>
      ),
    },
    {
      id: "ancestry.elementalkin.elemental-magic",
      frequency: "Once per scene",
      slot: "primary",
      name: "Elemental Magic",
      spellGrants: [
        { soul: "air", contentId: "spell.air.lightning-bolt" },
        { soul: "earth", contentId: "spell.earth.stone-armor" },
        { soul: "fire", contentId: "spell.fire.fireball" },
        { soul: "ice", contentId: "spell.ice.frozen-prison" },
        { soul: "water", contentId: "spell.water.crashing-wave" },
      ],
      body: (
        <p>
          You learn a battle spell depending on your elemental soul even if you
          don’t know the spell’s magic tradition:{" "}
          <Link
            className="internal-link"
            to="/battle-spells#air-lightning-bolt"
          >
            lightning bolt
          </Link>{" "}
          (air),{" "}
          <Link className="internal-link" to="/battle-spells#earth-stone-armor">
            stone armor
          </Link>{" "}
          (earth),{" "}
          <Link className="internal-link" to="/battle-spells#fire-fireball">
            fireball
          </Link>{" "}
          (fire),{" "}
          <Link className="internal-link" to="/battle-spells#ice-frozen-prison">
            frozen prison
          </Link>{" "}
          (ice), or{" "}
          <Link
            className="internal-link"
            to="/battle-spells#water-crashing-wave"
          >
            crashing wave
          </Link>{" "}
          (water). Once per{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          , you can cast this spell at a spell tier equal to your tier without
          spending mana.
        </p>
      ),
    },
  ],
} as const satisfies Ancestry;
