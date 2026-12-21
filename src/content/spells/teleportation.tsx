import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const teleportationSpells = [
  {
    id: "spell.teleportation.dimensional-shutter",
    anchor: "teleportation-dimensional-shutter",
    name: "Dimensional Shutter",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You undo space within a foe.",
      frequency: "Spell 0 (Teleportation)",
      target: "1 creature within 3 zones",
      defense: "Spirit",
      keywords: "Magical, Range",
      damage: "2 arcane damage per your tier",
      critical: (
        <span>
          <Link className="internal-link" to="/rules/combat#special-movement">
            Teleported
          </Link>{" "}
          up to 1 zone away on a standing surface
        </span>
      ),
    },
  },
  {
    id: "spell.teleportation.shift-object",
    anchor: "teleportation-shift-object",
    name: "Shift Object",
    tier: 0,
    actionType: "Maneuver",
    card: {
      descriptor: "You teleport a small item to an ally.",
      frequency: "Spell 0 (Teleportation)",
      target: "1 willing creature within 1 zone",
      effect: (
        <span>
          One medium or smaller object that you hold{" "}
          <Link className="internal-link" to="/rules/combat#special-movement">
            teleports
          </Link>{" "}
          to the target’s hand. If they can’t hold the object, then it falls to
          the ground.
        </span>
      ),
      keywords: "Magical, Range",
    },
  },
  {
    id: "spell.teleportation.away",
    anchor: "teleportation-away",
    name: "Away",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You forcibly teleport enemies away.",
      frequency: "Spell 1 (Teleportation)",
      target: "1 creature within 2 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      damage: "4 arcane damage per spell tier",
      success: (
        <span>
          <Link className="internal-link" to="/rules/combat#special-movement">
            Teleported
          </Link>{" "}
          to a standing surface up to a number of zones away equal to the spell
          tier
        </span>
      ),
    },
  },
  {
    id: "spell.teleportation.dimensional-step",
    anchor: "teleportation-dimensional-step",
    name: "Dimensional Step",
    tier: 1,
    actionType: "Maneuver",
    card: {
      descriptor: "You take a step through space as you teleport.",
      frequency: "Spell 1 (Teleportation)",
      target: "Up to 1 zone per spell tier",
      keywords: "Magical, Range",
      effect: (
        <span>
          You{" "}
          <Link className="internal-link" to="/rules/combat#special-movement">
            teleport
          </Link>{" "}
          anywhere within the targeted zone
        </span>
      ),
    },
  },
  {
    id: "spell.teleportation.recall-point",
    anchor: "teleportation-recall-point",
    name: "Recall Point",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You mark an area as a safe spot to teleport back to in case of danger.",
      frequency: "Spell 1 (Teleportation)",
      target: "Your zone",
      keywords: "Magical, Range",
      duration: "Scene ends",
      effect: (
        <span>
          Choose willing creatures within your zone equal to the spell tier.
          During the duration, you can end the spell by using a maneuver to{" "}
          <Link className="internal-link" to="/rules/combat#special-movement">
            teleport
          </Link>{" "}
          chosen creatures to the targeted zone, even without line of sight.
        </span>
      ),
    },
  },
  {
    id: "spell.teleportation.translocative-swap",
    anchor: "teleportation-translocative-swap",
    name: "Translocative Swap",
    tier: 1,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor: "You switch places with a creature through teleportation.",
      frequency: "Spell 1 (Teleportation)",
      target: "1 creature within 1 zone per spell tier",
      keywords: "Magical, Range",
      effect: (
        <span>
          You and the target{" "}
          <Link className="internal-link" to="/rules/combat#special-movement">
            teleport
          </Link>{" "}
          to switch places. If the target is unwilling, you must succeed on an{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack roll
          </Link>{" "}
          against the target’s Spirit.
        </span>
      ),
    },
  },
  {
    id: "spell.teleportation.create-portal",
    anchor: "teleportation-create-portal",
    name: "Create Portal",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor:
        "You create temporary teleportation portals that others can travel through.",
      frequency: "Spell 2 (Teleportation)",
      target:
        "Your zone and another zone within a number of zones equal to the spell tier",
      keywords: "Magical, Range",
      effect: (
        <span>
          Create a portal in each of the targeted zones. Creatures of your
          choice can{" "}
          <Link className="internal-link" to="/combat-abilities#move">
            move
          </Link>{" "}
          to enter a portal to teleport to the other side.
        </span>
      ),
      duration: "Scene ends",
    },
  },
  {
    id: "spell.teleportation.far-step",
    anchor: "teleportation-far-step",
    name: "Far Step",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You teleport far away.",
      frequency: "Spell 2 (Teleportation)",
      target: "Up to 3 zones per spell tier",
      keywords: "Magical, Range",
      effect: (
        <span>
          You{" "}
          <Link className="internal-link" to="/rules/combat#special-movement">
            teleport
          </Link>{" "}
          anywhere within the targeted zones and can bring a number of willing
          creatures equal to the spell tier with you.
        </span>
      ),
    },
  },
  {
    id: "spell.teleportation.hurl-through-reality",
    anchor: "teleportation-hurl-through-reality",
    name: "Hurl Through Reality",
    tier: 3,
    actionType: "Action",
    card: {
      descriptor:
        "You teleport a foe through multiple realms at a pace beyond comprehension.",
      frequency: "Spell 3 (Teleportation)",
      target: "1 creature within 3 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      damage:
        "4 arcane damage per spell tier. If this damage kills the target, then their body is lost within a random realm",
      critical: (
        <span>
          Same as a success, but target becomes{" "}
          <Link className="internal-link" to="/conditions#dazed">
            dazed
          </Link>{" "}
          (scene ends) when they reappear
        </span>
      ),
      success:
        "Target disappears and then reappears at the end of their next turn",
    },
  },
] as const satisfies readonly BattleSpell[];
