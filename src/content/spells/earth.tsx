import Modifier from "../../components/Modifier";
import Monster from "../../components/Monster";
import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const earthSpells = [
  {
    id: "spell.earth.hurl-stone",
    anchor: "earth-hurl-stone",
    name: "Hurl Stone",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You launch a small stone at a foe.",
      frequency: "Spell 0 (Earth)",
      target: "1 creature within 3 zones",
      defense: "Guard",
      keywords: "Magical, Range",
      damage: "2 physical damage per your tier",
      critical: (
        <span>
          <Link className="internal-link" to="/conditions#prone">
            prone
          </Link>
        </span>
      ),
    },
  },
  {
    id: "spell.earth.rumble",
    anchor: "earth-rumble",
    name: "Rumble",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You shake the ground underneath your foes.",
      frequency: "Spell 0 (Earth)",
      target: "1d4+1 enemies within your zone",
      keywords: "Magical",
      defense: "Guard",
      critical: "Same as success, and 1 physical damage per your tier",
      success: (
        <span>
          <Link className="internal-link" to="/conditions#prone">
            prone
          </Link>
        </span>
      ),
    },
  },
  {
    id: "spell.earth.earthen-grasp",
    anchor: "earth-earthen-grasp",
    name: "Earthen Grasp",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You entrap your enemy in dirt and stone until they can’t move.",
      frequency: "Spell 1 (Earth)",
      target: "1 creature per spell tier within 2 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Guard",
      critical: (
        <span>
          Same as a success, and 1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          physical damage per spell tier while seized
        </span>
      ),
      success: (
        <span>
          <Link className="internal-link" to="/conditions#seized">
            seized
          </Link>{" "}
          (scene ends)
        </span>
      ),
      partial: "Seized (next turn ends)",
    },
  },
  {
    id: "spell.earth.seismic-shift",
    anchor: "earth-seismic-shift",
    name: "Seismic Shift",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You unleash the ground below your foes to shower them with the upturned earth.",
      frequency: "Spell 1 (Earth)",
      keywords: "Magical, Range",
      target: "All creatures in 1 zone within 3 zones",
      defense: "Guard",
      damage: "2 physical damage per spell tier",
      effect: (
        <span>
          Targeted zone becomes a{" "}
          <Link className="internal-link" to="/rules/combat#zone-types">
            difficult zone
          </Link>{" "}
          (scene ends)
        </span>
      ),
    },
  },
  {
    id: "spell.earth.shape-earth",
    anchor: "earth-shape-earth",
    name: "Shape Earth",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You manipulate the ground to serve your whims.",
      frequency: "Spell 1 (Earth)",
      target: "1 zone per spell tier within 2 zones",
      keywords: "Magical, Range",
      duration: "Scene ends",
      effect:
        "Targeted zones become same choice of difficult zones, dangerous zones (1 physical damage per spell tier), defensive zones, or elevated zones.",
    },
  },
  {
    id: "spell.earth.stone-armor",
    anchor: "earth-stone-armor",
    name: "Stone Armor",
    tier: 1,
    actionType: "Maneuver",
    card: {
      descriptor:
        "You cover an ally in stone to protect their weak spots and enhance their strength.",
      frequency: "Spell 1 (Earth)",
      keywords: "Magical",
      target: "1 creature per spell tier in your zone",
      effect: (
        <span>
          Target gains 2{" "}
          <Link
            className="internal-link"
            to="/rules/combat#temporary-hit-points"
          >
            temporary hit points
          </Link>{" "}
          per spell tier (scene ends). While the target has these temporary hit
          points, they gain <Modifier count="1" type="f" /> to melee attack
          rolls.
        </span>
      ),
    },
  },
  {
    id: "spell.earth.stone-wall",
    anchor: "earth-stone-wall",
    name: "Stone Wall",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You create a wall of solid stone.",
      frequency: "Spell 2 (Earth)",
      target:
        "1 zone border per spell tier (borders must connect) within 2 zones",
      keywords: "Magical, Range",
      effect: (
        <span>
          Nothing can pass through the wall. Each targeted zone border has
          defenses equal to 10 + double spell tier and 6 hit points per spell
          tier.
        </span>
      ),
      duration: "Scene ends",
    },
  },
  {
    id: "spell.earth.summon-earth-elemental",
    anchor: "earth-summon-earth-elemental",
    name: "Summon Earth Elemental",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You conjure a stone elemental spirit from the earth realm.",
      frequency: "Spell 2 (Earth)",
      duration: "Focus until scene ends",
      keywords: "Magical, Summon, Range",
      effect: "You summon an earth elemental within 1 zone.",
    },
    supplement: (
      <Monster
        name="Earth Elemental"
        type="Large Elemental"
        hp="10 per spell tier (ST)"
        evn="12 + double ST"
        mgt="12 + double ST"
        res="8 + double ST"
        pb="double ST"
        // resistances="physical ST"
        basicMelee="double ST physical"
        basicRanged="double ST physical (3 zones)"
        summons
        accordion
        actions={[
          {
            // basic: true,
            name: "Slam",
            keywords: "melee, weapon",
            target: (
              <span>
                1{" "}
                <Link className="internal-link" to="/rules/combat#engaged">
                  engaged
                </Link>{" "}
                creature
              </span>
            ),
            defense: "Guard",
            damage: "double ST physical damage",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#prone">
                  prone
                </Link>
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    id: "spell.earth.earthquake",
    anchor: "earth-earthquake",
    name: "Earthquake",
    tier: 3,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor: "You send shocks to shake the earth at its very foundation.",
      frequency: "Spell 3 (Earth)",
      target: "1 zone per spell tier within 5 zones",
      keywords: "Magical, Range",
      duration: "Scene ends",
      effect: (
        <span>
          <span>
            Targeted zones become difficult zones and dangerous zones (1
            physical damage per spell tier). When a creature takes this damage,
            make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against their Guard, and on a success, they fall{" "}
            <Link className="internal-link" to="/conditions#prone">
              prone
            </Link>
            . Any huge or smaller structure within the targeted zones are
            reduced to rubble.
          </span>
        </span>
      ),
    },
  },
] as const satisfies readonly BattleSpell[];
