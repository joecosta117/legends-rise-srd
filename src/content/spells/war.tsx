import Modifier from "../../components/Modifier";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const warSpells = [
  {
    id: "spell.war.bladed-armor",
    anchor: "war-bladed-armor",
    name: "Bladed Armor",
    tier: 0,
    actionType: "Maneuver",
    card: {
      descriptor: "You conjure spectral spikes on your armor.",
      frequency: "Spell 0 (War)",
      duration: "Next turn ends",
      effect:
        "When you take damage from a melee ability, the attacker takes 1 physical damage per your tier.",
      keywords: "Magical",
    },
  },
  {
    id: "spell.war.spectral-weapon",
    anchor: "war-spectral-weapon",
    name: "Spectral Weapon",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor:
        "You summon a floating weapon of pure energy that flies towards your foe.",
      frequency: "Spell 0 (War)",
      target: "1 creature within 3 zones",
      defense: "Guard",
      damage: "2 arcane damage per your tier",
      critical: <span>Choose an item for the target to drop</span>,
      keywords: "Magical, Range",
    },
  },
  {
    id: "spell.war.battle-banner",
    anchor: "war-battle-banner",
    name: "Battle Banner",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You conjure a magical banner that empowers your allies.",
      frequency: "Spell 1 (War)",
      keywords: "Magical, Range",
      target: "1 zone per spell tier within 2 zones",
      duration: "Focus until scene ends",
      effect: (
        <span>
          You and allies within the targeted zones gain{" "}
          <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack rolls
          </Link>
          .
        </span>
      ),
    },
  },
  {
    id: "spell.war.elemental-weapon",
    anchor: "war-elemental-weapon",
    name: "Elemental Weapon",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You conjure a floating weapon of elemental energy that attacks your foes.",
      keywords: "Magical, Range",
      frequency: "Spell 1 (War)",
      target: "1 creature within 1 zone",
      duration: "Focus until scene ends",
      defense: "Guard",
      damage: "2 damage per spell tier of the chosen damage type",
      effect: (
        <span>
          <span>
            Choose cold, fire, lightning, or toxic for this spell's damage type.
            When you focus on this ability, you can move your elemental weapon
            up to 1 zone to become{" "}
            <Link className="internal-link" to="/rules/combat#engaged">
              engaged
            </Link>{" "}
            to a creature and then make this ability's{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against that creature.
          </span>
        </span>
      ),
    },
  },
  {
    id: "spell.war.magical-vigor",
    anchor: "war-magical-vigor",
    name: "Magical Vigor",
    tier: 1,
    actionType: "Maneuver",
    card: {
      descriptor:
        "You empower a creature’s body to withstand the hardships of battle.",
      frequency: "Spell 1 (War)",
      target: "1 creature per spell tier in your zone",
      keywords: "Magical",
      duration: "Scene ends",
      effect: (
        <span>
          Target gains 4{" "}
          <Link
            className="internal-link"
            to="/rules/combat#temporary-hit-points"
          >
            temporary hit points
          </Link>{" "}
          per spell tier
        </span>
      ),
    },
  },
  {
    id: "spell.war.steel-arc",
    anchor: "war-steel-arc",
    name: "Steel Arc",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You conjure an arc of spectral weapons that strike all foes around you.",
      frequency: "Spell 1 (War)",
      target: "All enemies in your zone",
      keywords: "Escalation, Magical",
      defense: "Guard",
      damage: "3 physical damage per spell tier",
    },
  },
  {
    id: "spell.war.blade-storm",
    anchor: "war-blade-storm",
    name: "Blade Storm",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor:
        "You conjure a cloud of floating weapons that strike any nearby creature.",
      frequency: "Spell 2 (War)",
      target: "1 zone per spell tier within 2 zones",
      duration: "Scene ends",
      keywords: "Magical, Range",
      effect: (
        <span>
          Targeted zones become{" "}
          <Link className="internal-link" to="/rules/combat#zone-types">
            dangerous zones
          </Link>{" "}
          (1 physical damage per spell tier), and when creatures take this
          damage, they also take 1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          physical damage per spell tier. As a maneuver, you can move each
          targeted blade storm up to 1 zone away.
        </span>
      ),
    },
  },
  {
    id: "spell.war.elemental-armor",
    anchor: "war-elemental-armor",
    name: "Elemental Armor",
    tier: 2,
    actionType: "Maneuver",
    card: {
      descriptor:
        "You charge your armor with elemental power to guard you, but also hurt your attackers.",
      frequency: "Spell 2 (War)",
      target: "1 creature within your zone",
      keywords: "Magical",
      duration: "Scene ends",
      effect: (
        <span>
          Choose cold, fire, lightning, or toxic. Target gains{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to the chosen damage type, and when a creature damages the target with
          a melee ability, they take 2 damage per spell tier of the chosen
          damage type.
        </span>
      ),
    },
  },
  {
    id: "spell.war.blade-of-annihilation",
    anchor: "war-blade-of-annihilation",
    name: "Blade of Annihilation",
    tier: 3,
    actionType: "Action",
    card: {
      descriptor:
        "You conjure a spectral blade of destructive energy capable of cleaving through the mightiest foes.",
      keywords: "Magical, Range",
      frequency: "Spell 3 (War)",
      target: "1 creature within 3 zones",
      duration: "Focus until scene ends",
      defense: "Guard",
      damage: "3 arcane damage per spell tier",
      critical: (
        <span>
          The target must succeed on an{" "}
          <Link className="internal-link" to="/rules/combat#overcome">
            overcome roll
          </Link>{" "}
          or instead take direct damage equal to their{" "}
          <ToolTip preset="shaken" /> value if it exceeds this attack's normal
          critical damage. Major and boss enemies make this roll twice, and take
          the highest result.
        </span>
      ),
      effect: (
        <span>
          <span>
            When you focus on this ability, you can move the blade of
            annihilation up to 1 zone to become{" "}
            <Link className="internal-link" to="/rules/combat#engaged">
              engaged
            </Link>{" "}
            to a creature and then make this ability's{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against that creature.
          </span>
        </span>
      ),
    },
  },
] as const satisfies readonly BattleSpell[];
