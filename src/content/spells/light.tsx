import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const lightSpells = [
  {
    id: "spell.light.blinding-flash",
    anchor: "light-blinding-flash",
    name: "Blinding Flash",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "With a flash of light, you attempt to blind your foes.",
      frequency: "Spell 0 (Light)",
      target: "1d4+1 enemies in your zone",
      keywords: "Magical",
      defense: "Guard",
      critical: (
        <span>
          <Link className="internal-link" to="/rules/combat#stealth">
            blinded
          </Link>{" "}
          (next turn ends)
        </span>
      ),
      success: (
        <span>
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          (next turn ends)
        </span>
      ),
    },
  },
  {
    id: "spell.light.solar-ray",
    anchor: "light-solar-ray",
    name: "Solar Ray",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You unleash a ray of blinding light at a foe.",
      frequency: "Spell 0 (Light)",
      target: "1 creature within 3 zones",
      defense: "Guard",
      damage: "2 fire damage per your tier",
      keywords: "Magical, Range",
      critical: (
        <span>
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          (next turn ends)
        </span>
      ),
    },
  },
  {
    id: "spell.light.revealing-light",
    anchor: "light-revealing-light",
    name: "Revealing Light",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You conjure starlight that reveals hidden foes.",
      frequency: "Spell 1 (Light)",
      target: "1 zone per spell tier within 2 zones",
      keywords: "Magical, Range",
      duration: "Scene ends",
      effect: (
        <span>
          Any{" "}
          <Link className="internal-link" to="/rules/combat#hidden">
            hidden
          </Link>{" "}
          creatures become visible while within the targeted zones
        </span>
      ),
    },
  },
  {
    id: "spell.light.starfire",
    anchor: "light-starfire",
    name: "Starfire",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You unleash blinding starlight at your foes",
      frequency: "Spell 1 (Light)",
      target: "All creatures in 1 zone within 3 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Guard",
      damage: "2 fire damage per spell tier",
      success: (
        <span>
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          (next turn ends)
        </span>
      ),
    },
  },
  {
    id: "spell.light.sunlight",
    anchor: "light-sunlight",
    name: "Sunlight",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You brighten an area.",
      frequency: "Spell 1 (Light)",
      keywords: "Magical, Range",
      duration: "Scene ends",
      target: "1 zone per spell tier within 2 zones",
      effect:
        "Targeted zones' lighting becomes normal and acts as natural sunlight for creatures sensitive to sunlight.",
    },
  },
  {
    id: "spell.light.warding-flare",
    anchor: "light-warding-flare",
    name: "Warding Flare",
    tier: 1,
    actionType: "Reaction",
    card: {
      descriptor: "You use a burning flash to deter a foe’s attack.",
      frequency: "Spell 1 (Light)",
      keywords: "Magical, Range",
      trigger: (
        <span>
          <span>
            You see a creature within 1 zone make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
          </span>
        </span>
      ),
      effect:
        "Triggering attack roll takes +1 misfortune and the creature takes 2 fire damage per spell tier",
    },
  },
  {
    id: "spell.light.starbeam",
    anchor: "light-starbeam",
    name: "Starbeam",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor:
        "You channel blinding sunlight in your hand and fire it off at your foes.",
      frequency: "Spell 2 (Light)",
      target: "1 creature within 2 zones",
      duration: "Focus until scene ends",
      keywords: "Escalation, Magical, Range",
      defense: "Guard",
      damage: "2 fire damage per spell tier",
      success: (
        <span>
          <Link className="internal-link" to="/rules/combat#stealth">
            blinded
          </Link>{" "}
          (next turn ends)
        </span>
      ),
      effect: (
        <span>
          <span>
            When you focus on this spell, you can repeat this spell’s{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against a creature within 2 zones
          </span>
        </span>
      ),
    },
  },
  {
    id: "spell.light.wall-of-light",
    anchor: "light-wall-of-light",
    name: "Wall of Light",
    tier: 2,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor: "You conjure a wall of blinding radiance.",
      frequency: "Spell 2 (Light)",
      target:
        "1 zone border per spell tier (borders must connect) within 2 zones",
      keywords: "Magical, Range",
      duration: "Scene ends",
      effect: (
        <span>
          <span>The wall has the following properties:</span>
          <ul>
            <li>
              <span>Creatures can’t see through the wall</span>
            </li>
            <li>
              <span>
                As a maneuver, make an{" "}
                <Link className="internal-link" to="/rules/combat#attack-roll">
                  attack roll
                </Link>{" "}
                against a creature's Guard within 2 zones of the wall, dealing 2
                fire damage per spell tier from a beam of light.
              </span>
            </li>
            <li>
              Make an attack roll against the Guard of any creature that enters
              or starts their turn within a zone touching the wall. On a
              success, the target is{" "}
              <Link className="internal-link" to="/rules/combat#stealth">
                blinded
              </Link>{" "}
              (next turn ends).
            </li>
          </ul>
        </span>
      ),
    },
  },
  {
    id: "spell.light.supernova",
    anchor: "light-supernova",
    name: "Supernova",
    tier: 3,
    actionType: "Action",
    card: {
      descriptor:
        "You conjure a miniature sun to only explode it in a blinding display of light.",
      frequency: "Spell 3 (Light)",
      target: "All creatures in 1 zone within 5 zones",
      defense: "Guard",
      damage: "3 fire damage per spell tier",
      keywords: "Escalation, Magical, Range",
      critical: (
        <span>
          Same as a success, but also{" "}
          <Link className="internal-link" to="/conditions#dazed">
            dazed
          </Link>{" "}
          while blinded
        </span>
      ),
      success: (
        <span>
          <Link className="internal-link" to="/rules/combat#stealth">
            blinded
          </Link>{" "}
          (scene ends)
        </span>
      ),
    },
  },
] as const satisfies readonly BattleSpell[];
