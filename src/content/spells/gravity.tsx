import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const gravitySpells = [
  {
    id: "spell.gravity.astral-pressure",
    anchor: "gravity-astral-pressure",
    name: "Astral Pressure",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You double the gravity to slow your foes.",
      frequency: "Spell 0 (Gravity)",
      target: "1d4+1 enemies in your zone",
      defense: "Guard",
      keywords: "Magical",
      critical: "Same as success, and 1 physical damage per your spell tier",
      success: <span>Target's speed is halved (next turn ends)</span>,
    },
  },
  {
    id: "spell.gravity.crush",
    anchor: "gravity-crush",
    name: "Crush",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You draw gravity close to immobilize a foe.",
      frequency: "Spell 0 (Gravity)",
      target: "1 creature within 3 zones",
      defense: "Guard",
      keywords: "Magical, Range",
      damage: "2 physical damage per your tier",
      critical: (
        <span>
          <Link className="internal-link" to="/conditions#seized">
            seized
          </Link>{" "}
          (next turn ends)
        </span>
      ),
    },
  },
  {
    id: "spell.gravity.astral-breach",
    anchor: "gravity-astral-breach",
    name: "Astral Breach",
    tier: 1,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor:
        "You create a line of intense gravitational force that draws everything towards it.",
      frequency: "Spell 1 (Gravity)",
      target:
        "1 zone border per spell tier (borders must connect) within 2 zones",
      duration: "Scene ends",
      keywords: "Magical, Range",
      effect: (
        <span>
          <span>
            Make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against any creature’s Guard that enters or starts their turn in a
            zone adjacent to the targeted zone borders. On a success, the target
            is pulled to the zone border. You can only make this attack roll
            against a creature once per turn.
          </span>
        </span>
      ),
    },
  },
  {
    id: "spell.gravity.graviton-shift",
    anchor: "gravity-graviton-shift",
    name: "Graviton Shift",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You invert the gravity around a creature.",
      frequency: "Spell 1 (Gravity)",
      target: "1 creature per spell tier within 2 zones",
      defense: "Guard",
      keywords: "Escalation, Magical, Range",
      success: "The gravity effect lasts for the scene.",
      partial:
        "Gravity on the target flips (next turn ends) as they fly up or fall down a number of zones equal to the spell tier.",
      critical: (
        <span>
          Target is{" "}
          <Link className="internal-link" to="/conditions#seized">
            seized
          </Link>{" "}
          while the gravity effect lasts
        </span>
      ),
    },
  },
  {
    id: "spell.gravity.pressure-wave",
    anchor: "gravity-pressure-wave",
    name: "Pressure Wave",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You manipulate gravity around you to either draw your enemies closer or push them away.",
      frequency: "Spell 1 (Gravity)",
      target: "All enemies in your zone",
      defense: "Guard",
      damage: "2 physical damage per spell tier",
      keywords: "Escalation, Magical",
      success: (
        <span>
          Pull the target to become{" "}
          <Link className="internal-link" to="/rules/combat#engaged">
            engaged
          </Link>{" "}
          with you or push them away within your zone (your choice)
        </span>
      ),
    },
  },
  {
    id: "spell.gravity.weight-field",
    anchor: "gravity-weight-field",
    name: "Weight Field",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You adjust the gravity in an area to speed or slow down creatures.",
      frequency: "Spell 1 (Gravity)",
      target: "1 zone per spell tier within 2 zones",
      duration: "Scene ends",
      effect: (
        <span>
          <span>
            Choose to decrease or increase gravity in the targeted zones:
          </span>
          <ul>
            <li>
              <span>
                <i>Decrease:</i> Creatures that start their turn within the zone
                have their speeds increased by +1 until the end of their turn.
              </span>
            </li>
            <li>
              <span>
                <i>Increase:</i> Targeted zones become difficult zones.
              </span>
            </li>
          </ul>
        </span>
      ),
      keywords: "Magical, Range",
    },
  },
  {
    id: "spell.gravity.reverse-gravity",
    anchor: "gravity-reverse-gravity",
    name: "Reverse Gravity",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You turn gravity upside down in an area.",
      frequency: "Spell 2 (Gravity)",
      target: "1 zone per spell tier within 2 zones",
      keywords: "Magical, Range",
      effect: (
        <span>
          The targeted zones' gravity flips as everything flies up a number of
          zones equal to the spell tier, and take{" "}
          <Link className="internal-link" to="/rules/adventuring#crashing">
            crash
          </Link>{" "}
          damage. If a creature walks out of the targeted zone, then regular
          gravity resumes on them, and they fall to the ground.
        </span>
      ),
      duration: "Scene ends",
    },
  },
  {
    id: "spell.gravity.singular-collapse",
    anchor: "gravity-singular-collapse",
    name: "Singular Collapse",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor:
        "You concentrate the density of a foe to crush them with gravitational force.",
      frequency: "Spell 2 (Gravity)",
      target: "1 creature within 2 zones",
      defense: "Guard",
      damage: "4 physical damage per spell tier",
      keywords: "Escalation, Magical, Range",
      success: (
        <span>
          <Link className="internal-link" to="/conditions#seized">
            seized
          </Link>{" "}
          (scene ends), and 1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          physical damage per spell tier while seized
        </span>
      ),
    },
  },
  {
    id: "spell.gravity.black-hole",
    anchor: "gravity-black-hole",
    name: "Black Hole",
    tier: 3,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor:
        "You conjure a miniature star to only then collapse it into a black hole that annihilates all nearby life.",
      frequency: "Spell 3 (Gravity)",
      target: "1 zone within 5 zones",
      keywords: "Magical, Range",
      duration: "Scene ends",
      effect: (
        <span>
          <span>
            Targeted zone becomes a{" "}
            <Link className="internal-link" to="/rules/combat#zone-types">
              difficult zone and dangerous zone
            </Link>{" "}
            (1 physical damage per spell tier) filled with darkness that blocks
            out sound. When a creature takes this damage, make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against their Guard, and on a success, they become{" "}
            <Link className="internal-link" to="/conditions#seized">
              seized
            </Link>{" "}
            (next turn ends). If a creature is killed while within the targeted
            zone, then their body is disintegrated.
          </span>
          <span>
            When a creature starts their turn in a zone adjacent to the targeted
            zone, make an attack roll against their Guard. On a success or
            higher, pull them into the targeted zone.
          </span>
        </span>
      ),
    },
  },
] as const satisfies readonly BattleSpell[];
