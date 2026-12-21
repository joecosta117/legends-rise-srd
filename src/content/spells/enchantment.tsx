import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const enchantmentSpells = [
  {
    id: "spell.enchantment.confound-thoughts",
    anchor: "enchantment-confound-thoughts",
    name: "Confound Thoughts",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You disturb your foe’s mind.",
      frequency: "Spell 0 (Enchantment)",
      target: "1 creature within 3 zones",
      defense: "Spirit",
      keywords: "Magical, Range",
      damage: "2 psychic damage per your tier",
      critical: (
        <span>
          <Link className="internal-link" to="/conditions#vulnerable">
            vulnerable
          </Link>{" "}
          (next turn ends)
        </span>
      ),
    },
  },
  {
    id: "spell.enchantment.induced-aggression",
    anchor: "enchantment-induced-aggression",
    name: "Induced Aggression",
    tier: 0,
    actionType: "Maneuver",
    card: {
      descriptor:
        "You encourage an ally’s aggression with powerful mind magic.",
      frequency: "Spell 0 (Enchantment)",
      target: "1 creature within 1 zone",
      keywords: "Magical, Range",
      effect: (
        <span>
          <span>
            Target gains <Modifier type="f" count="1" /> to their next{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            (next turn ends)
          </span>
        </span>
      ),
    },
  },
  {
    id: "spell.enchantment.charm",
    anchor: "enchantment-charm",
    name: "Charm",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You attempt to make your foes your friends.",
      frequency: "Spell 1 (Enchantment)",
      target: "1 creature per spell tier within 2 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      critical: (
        <span>
          Same as a success, but the target also cannot use hostile abilities
          against your allies.
        </span>
      ),
      success: (
        <span>
          Target can't use hostile abilities against you (scene ends) or until
          you or your allies use a hostile ability against them
        </span>
      ),
      partial: (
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
    id: "spell.enchantment.command",
    anchor: "enchantment-command",
    name: "Command",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You magically force obedience with a simple one word command.",
      frequency: "Spell 1 (Enchantment)",
      target: "1 creature per spell tier within 2 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      critical:
        "Same as success, but the target uses both their action and maneuver to follow your command.",
      success:
        "Target uses their action or maneuver to follow your one word command, such as “run” or “drop”.",
      partial: (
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
    id: "spell.enchantment.sleep",
    anchor: "enchantment-sleep",
    name: "Sleep",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You magically make a foe drowsy.",
      frequency: "Spell 1 (Enchantment)",
      target: "1 creature per spell tier within 2 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      critical: (
        <span>
          Falls{" "}
          <Link className="internal-link" to="/conditions#prone">
            prone
          </Link>{" "}
          and asleep, but can be woken up with a maneuver from an{" "}
          <Link className="internal-link" to="/rules/combat#engaged">
            engaged
          </Link>{" "}
          creature
        </span>
      ),
      success: (
        <span>
          <Link className="internal-link" to="/conditions#dazed">
            dazed
          </Link>{" "}
          (scene ends)
        </span>
      ),
      partial: (
        <span>
          <Link className="internal-link" to="/conditions#dazed">
            dazed
          </Link>{" "}
          (next turn ends)
        </span>
      ),
    },
  },
  {
    id: "spell.enchantment.terrify",
    anchor: "enchantment-terrify",
    name: "Terrify",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You magically make the creatures afraid of you.",
      frequency: "Spell 1 (Enchantment)",
      target: "1 creature per spell tier within 2 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      critical: (
        <span>
          Same as a success, and the target must use their next maneuver to{" "}
          <Link className="internal-link" to="/combat-abilities#move">
            move
          </Link>{" "}
          away from you
        </span>
      ),
      success: (
        <span>
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          (scene ends)
        </span>
      ),
      partial: "hindered (next turn ends)",
    },
  },
  {
    id: "spell.enchantment.confusion",
    anchor: "enchantment-confusion",
    name: "Confusion",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor:
        "You confuse the minds of many, turning them against one another.",
      frequency: "Spell 2 (Enchantment)",
      target: "All creatures in 1 zone within 3 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      damage: "2 psychic damage per spell tier",
      success: (
        <span>
          Target is confused (scene ends). While confused, they must use an
          action to{" "}
          <Link className="internal-link" to="/combat-abilities#charge">
            charge
          </Link>{" "}
          or{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>{" "}
          their closest ally.
        </span>
      ),
    },
  },
  {
    id: "spell.enchantment.mind-control",
    anchor: "enchantment-mind-control",
    name: "Mind Control",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You dominate another’s mind to control them.",
      frequency: "Spell 2 (Enchantment)",
      target:
        "1 creature (+1 creatures for each higher spell tier) within 3 zones",
      defense: "Spirit",
      keywords: "Escalation, Magical, Range",
      critical: "You control the target's turns (scene ends).",
      success: "You control the target's turns (overcome ends).",
      partial: <span>You control the target's next turn</span>,
    },
  },
  {
    id: "spell.enchantment.majestic-presence",
    anchor: "enchantment-majestic-presence",
    name: "Majestic Presence",
    tier: 3,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor:
        "A creature briefly gains the authority of a deific entity that overwhelms your foes into obedience.",
      frequency: "Spell 3 (Enchantment)",
      keywords: "Escalation, Magical, Range",
      target: "1 creature within 2 zones",
      duration: "Scene ends",
      effect: (
        <span>
          When an enemy starts in or enters the target's zone, make an attack
          roll against the enemy's Spirit. On a success, the enemy falls{" "}
          <Link className="internal-link" to="/conditions#prone">
            prone
          </Link>{" "}
          in awe. As a maneuver, the target can make a one word command at a
          creature within 1 zone. Make an attack roll against the commanded
          creature's spirit. On a success, the commanded creature must spend a
          maneuver or action to follow the command on their next turn.
        </span>
      ),
    },
  },
] as const satisfies readonly BattleSpell[];
