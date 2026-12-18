import Modifier from "../../components/Modifier";
import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const protectionSpells = [
  {
    id: "spell.protection.floating-shield",
    anchor: "protection-floating-shield",
    name: "Floating Shield",
    tier: 0,
    actionType: "Maneuver",
    card: {
      descriptor: "You conjure a magical shield that follows an ally.",
      frequency: "Spell 0 (Protection)",
      target: "1 creature within 1 zone",
      keywords: "Magical, Range",
      duration: "Start of your next turn",
      effect:
        "Target gains resistance to all damage, but the spell ends after the target takes damage.",
    },
  },
  {
    id: "spell.protection.quick-ward",
    anchor: "protection-quick-ward",
    name: "Quick Ward",
    tier: 0,
    actionType: "Reaction",
    card: {
      descriptor: "You create a magical barrier around yourself.",
      frequency: "Spell 0 (Protection)",
      trigger: (
        <span>
          <span>
            You see a creature make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against your Guard
          </span>
        </span>
      ),
      effect: "Triggering attack roll against only you takes +1 misfortune",
      keywords: "Magical",
    },
  },
  {
    id: "spell.protection.deflecting-mirror",
    anchor: "protection-deflecting-mirror",
    name: "Deflecting Mirror",
    tier: 1,
    actionType: "Reaction",
    card: {
      descriptor:
        "You create an arcane mirror to make the aggressor feel their own power.",
      frequency: "Spell 1 (Protection)",
      trigger:
        "You see a creature deal damage to another creature within 1 zone",
      keywords: "Magical, Range",
      effect:
        "The attacked creature takes half of the triggering damage, and the attacker takes arcane damage equal to half of the triggering damage.",
    },
  },
  {
    id: "spell.protection.greater-ward",
    anchor: "protection-greater-ward",
    name: "Greater Ward",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You guard a creature with sigils of protection.",
      frequency: "Spell 1 (Protection)",
      duration: "Scene ends",
      keywords: "Magical",
      target: "1 creature per spell tier within your zone",
      effect: (
        <span>
          Creatures take <Modifier type="mf" count="1" /> on{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack rolls
          </Link>{" "}
          against the target
        </span>
      ),
    },
  },
  {
    id: "spell.protection.resist",
    anchor: "protection-resist",
    name: "Resist",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You protect a creature from harmful elements.",
      frequency: "Spell 1 (Protection)",
      keywords: "Magical",
      target: "1 creature per spell tier within your zone",
      duration: "Scene ends",
      effect: (
        <span>
          Choose a damage type and the target gains{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to it
        </span>
      ),
    },
  },
  {
    id: "spell.protection.sigil-of-peace",
    anchor: "protection-sigil-of-peace",
    name: "Sigil of Peace",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You place an ally under your protection.",
      frequency: "Spell 1 (Protection)",
      keywords: "Magical",
      target: "1 creature per spell tier within your zone",
      duration: "Scene ends",
      effect: (
        <span>
          When a creature uses a singlet-target hostile ability against the
          target, they must succeed on an{" "}
          <Link className="internal-link" to="/rules/combat#overcome">
            overcome roll
          </Link>{" "}
          or waste their ability. If the target uses a hostile ability, then
          this spell ends.
        </span>
      ),
    },
  },
  {
    id: "spell.protection.antimagic-zone",
    anchor: "protection-antimagic-zone",
    name: "Antimagic Zone",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You create an area where magic can’t function.",
      frequency: "Spell 2 (Protection)",
      keywords: "Magical, Range",
      duration: "Scene ends",
      target: "1 zone (+1 zones for each higher spell tier) within 2 zones",
      effect:
        "Within the targeted zone, both existing magical effects and further magical abilities of this spell’s tier or lower have no effect.",
    },
  },
  {
    id: "spell.protection.spell-ward",
    anchor: "protection-spell-ward",
    name: "Spell Ward",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You protect a creature from harmful magic.",
      frequency: "Spell 2 (Protection)",
      duration: "Scene ends",
      keywords: "Magical",
      target:
        "1 creature (+1 creatures for each higher spell tier) in your zone",
      effect: (
        <span>
          Target gains{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to all damage from magical abilities
        </span>
      ),
    },
  },
  {
    id: "spell.protection.invulnerable",
    anchor: "protection-invulnerable",
    name: "Invulnerable",
    tier: 3,
    actionType: "Action",
    card: {
      descriptor:
        "You shroud an ally in powerful protection that also hurts their attackers.",
      frequency: "Spell 3 (Protection)",
      duration: "Scene ends",
      keywords: "Magical, Range",
      target:
        "1 creature (+1 creatures for each higher spell tier) within 1 zone",
      effect: (
        <span>
          Target gains{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to all damage. Whenever a creature deals damage to the target, they
          take arcane damage equal to double the spell tier.
        </span>
      ),
    },
  },
] as const satisfies readonly BattleSpell[];
