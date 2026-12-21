import { Link } from "react-router-dom";
import Monster from "../../components/Monster";
import type { BattleSpell } from "./types";

export const waterSpells = [
  {
    id: "spell.water.shoving-wave",
    anchor: "water-shoving-wave",
    name: "Shoving Wave",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "A wave of water bursts from you to push nearby foes away.",
      frequency: "Spell 0 (Water)",
      target: "1d4+1 enemies in your zone",
      defense: "Guard",
      critical: "Pushed up to 1 zone away",
      success: "Pushed within your zone",
      keywords: "Magical",
    },
  },
  {
    id: "spell.water.splash",
    anchor: "water-splash",
    name: "Splash",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You launch a small wave at your enemy.",
      frequency: "Spell 0 (Water)",
      defense: "Guard",
      target: "1 creature within 3 zones",
      damage: "2 physical damage per your tier",
      critical: "Pushed within their zone",
      keywords: "Magical, Range",
    },
  },
  {
    id: "spell.water.caught-in-the-current",
    anchor: "water-caught-in-the-current",
    name: "Caught in the Current",
    tier: 1,
    actionType: "Reaction",
    card: {
      descriptor: "You blast back someone with a small wave of water.",
      frequency: "Spell 1 (Water)",
      trigger: (
        <span>
          You see a creature{" "}
          <Link className="internal-link" to="/combat-abilities#move">
            move
          </Link>{" "}
          or teleport within 1 zone
        </span>
      ),
      keywords: "Escalation, Magical, Range",
      target: "Triggering creature",
      defense: "Guard",
      critical: "Pushed up to 1 zone away",
      success:
        "Pushed within their zone and the creature's triggering ability fails",
    },
  },
  {
    id: "spell.water.crashing-wave",
    anchor: "water-crashing-wave",
    name: "Crashing Wave",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You send forth a giant wave of water to knock your foes off their feet.",
      target: "All creatures in 1 zone within 3 zones",
      defense: "Guard",
      damage: "2 physical damage per spell tier",
      frequency: "Spell 1 (Water)",
      keywords: "Escalation, Magical, Range",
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
    id: "spell.water.rainfall",
    anchor: "water-rainfall",
    name: "Rainfall",
    tier: 1,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor: "You conjure heavy rainfall that makes the ground slippery.",
      frequency: "Spell 1 (Water)",
      target: "1 zone per spell tier within 2 zones",
      keywords: "Magical, Range",
      duration: "Scene ends",
      effect: (
        <span>
          Targeted zones become{" "}
          <Link className="internal-link" to="/rules/combat#zone-types">
            difficult zones
          </Link>
          . When a creature enters or starts their turn in the zone, make an{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack roll
          </Link>{" "}
          against their Guard, and on a success, the creature falls{" "}
          <Link className="internal-link" to="/conditions#prone">
            prone
          </Link>
          .
        </span>
      ),
    },
  },
  {
    id: "spell.water.wall-of-water",
    anchor: "water-wall-of-water",
    name: "Wall of Water",
    tier: 1,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor: "You create a wall of rushing water. ",
      frequency: "Spell 1 (Water)",
      target:
        "1 zone border per spell tier (borders must connect) within 2 zones",
      keywords: "Magical, Range",
      duration: "Scene ends",
      effect: (
        <span>
          <span>
            Range abilities fail to pass through the wall. When a creature
            attempts to pass through the wall, make an attack roll against their
            Guard. On a success, they fall{" "}
            <Link className="internal-link" to="/conditions#prone">
              prone
            </Link>{" "}
            after passing through the wall.
          </span>
        </span>
      ),
    },
  },
  {
    id: "spell.water.summon-water-elemental",
    anchor: "water-summon-water-elemental",
    name: "Summon Water Elemental",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You conjure an aquatic spirit from the water realm.",
      frequency: "Spell 2 (Water)",
      duration: "Focus until scene ends",
      keywords: "Magical, Summon, Range",
      effect: "You summon a water elemental within 1 zone. ",
    },
    supplement: (
      <Monster
        name="Water Elemental"
        type="Large Elemental"
        hp="10 per spell tier (ST)"
        evn="10 + double ST"
        mgt="12 + double ST"
        res="8 + double ST"
        pb="double ST"
        resistances="fire"
        basicMelee="triple ST physical"
        basicRanged="double ST physical (3 zones)"
        weaknesses="cold"
        speeds="swim 1"
        summons
        accordion
        traits={[
          {
            name: "Aquatic",
            description: "elemental can breathe underwater",
          },
        ]}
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
            damage: "triple ST physical damage",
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
    id: "spell.water.watery-cage",
    anchor: "water-watery-cage",
    name: "Watery Cage",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor:
        "You encircle a foe in an aquatic orb, drowning them as moving water restrains them.",
      frequency: "Spell 2 (Water)",
      target: "1 creature (+1 creatures per higher spell tier) within 1 zone",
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
          Same as a failure, but{" "}
          <Link className="internal-link" to="/conditions#seized">
            seized
          </Link>{" "}
          (scene ends)
        </span>
      ),
      partial: (
        <span>
          Seized (next turn ends), and the target must hold their breath or
          begin{" "}
          <Link className="internal-link" to="/rules/combat#underwater">
            drowning
          </Link>{" "}
          while seized
        </span>
      ),
    },
  },
  {
    id: "spell.water.tsunami",
    anchor: "water-tsunami",
    name: "Tsunami",
    tier: 3,
    actionType: "Action",
    card: {
      descriptor: "You summon a gigantic wave that traps and drowns your foes.",
      frequency: "Spell 3 (Water)",
      target: "All creatures in 1 zone within 5 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Guard",
      damage: "2 physical damage per spell tier",
      success: (
        <span>
          <Link className="internal-link" to="/conditions#seized">
            seized
          </Link>{" "}
          (scene ends) if huge or smaller, or{" "}
          <Link className="internal-link" to="/conditions#prone">
            prone
          </Link>{" "}
          if colossal
        </span>
      ),
      effect: (
        <span>
          Anyone within the affected zone must hold their breath or begin{" "}
          <Link className="internal-link" to="/rules/combat#underwater">
            drowning
          </Link>
          . On your subsequent turns, the wave moves forward, targeting all
          creatures in an adjacent zone, and bringing any seized creatures with
          the wave. The wave collapses at the end of the scene.
        </span>
      ),
    },
  },
] as const satisfies readonly BattleSpell[];
