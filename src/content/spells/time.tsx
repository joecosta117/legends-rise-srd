import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const timeSpells = [
  {
    id: "spell.time.chronal-adjustment",
    anchor: "time-chronal-adjustment",
    name: "Chronal Adjustment",
    tier: 0,
    actionType: "Maneuver",
    attackRoll: true,
    card: {
      descriptor: "You temporarily manipulate time around someone.",
      frequency: "Spell 0 (Time)",
      target: "1 creature within 1 zone",
      duration: "Next turn ends",
      keywords: "Magical, Range",
      effect: (
        <span>
          <span>
            Choose to speed up or slow down the target. If the target is
            unwilling, you must succeed on an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against their Spirit
          </span>
          <ul>
            <li>
              <span>
                <i>Speed Up:</i> Target’s speed is doubled
              </span>
            </li>
            <li>
              <span>
                <i>Slow Down:</i> Target's speed is halved
              </span>
            </li>
          </ul>
        </span>
      ),
    },
  },
  {
    id: "spell.time.temporal-harm",
    anchor: "time-temporal-harm",
    name: "Temporal Harm",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor:
        "You rapidly age and deage a foe as their body suffers from erratic time fluctuations.",
      frequency: "Spell 0 (Time)",
      target: "1 creature within 3 zones",
      defense: "Spirit",
      damage: "2 arcane damage per your tier",
      critical: (
        <span>
          <Link className="internal-link" to="/conditions#dazed">
            dazed
          </Link>{" "}
          (next turn ends)
        </span>
      ),
      keywords: "Magical, Range",
    },
  },
  {
    id: "spell.time.delay-consequences",
    anchor: "time-delay-consequences",
    name: "Delay Consequences",
    tier: 1,
    actionType: "Reaction",
    card: {
      descriptor: "You warp time so an ally’s incoming pain is delayed.",
      frequency: "Spell 1 (Time)",
      trigger: (
        <span>
          You see a creature within 1 zone affected by an{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack roll
          </Link>
        </span>
      ),
      keywords: "Magical, Range",
      effect:
        "Target isn’t affected by the triggering attack roll until the end of their next turn",
    },
  },
  {
    id: "spell.time.haste",
    anchor: "time-haste",
    name: "Haste",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You speed up time around an ally to make them impossibly fast.",
      frequency: "Spell 1 (Time)",
      target: "1 creature per spell tier in your zone",
      keywords: "Magical",
      duration: "Scene ends",
      effect: <span>Target gains an extra maneuver each turn.</span>,
    },
  },
  {
    id: "spell.time.slow",
    anchor: "time-slow",
    name: "Slow",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You slow down time around a foe.",
      frequency: "Spell 1 (Time)",
      target: "1 creature per spell tier within 2 zones",
      keywords: "Magical, Range",
      defense: "Spirit",
      partial: (
        <span>
          <Link className="internal-link" to="/conditions#dazed">
            dazed
          </Link>{" "}
          (next turn ends)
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
      critical: (
        <span>
          Same as a success, and{" "}
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          while dazed
        </span>
      ),
    },
  },
  {
    id: "spell.time.temporal-duplicate",
    anchor: "time-temporal-duplicate",
    name: "Temporal Duplicate",
    tier: 1,
    actionType: "Maneuver",
    card: {
      descriptor:
        "You manifest another version of yourself from another timeline to aid you.",
      frequency: "Spell 1 (Time)",
      duration: "Scene ends",
      keywords: "Magical, Range",
      effect: (
        <span>
          You create a translucent duplicate of yourself within 1 zone. The
          duplicate’s defenses equal 10 + double the spell tier and hit points
          equal 4 per spell tier. You can see and hear through your duplicate
          and use your abilities from your duplicate’s position.
        </span>
      ),
    },
  },
  {
    id: "spell.time.greater-haste",
    anchor: "time-greater-haste",
    name: "Greater Haste",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You speed up time around a creature to an impossible speed.",
      frequency: "Spell 2 (Time)",
      target: "1 creature within your zone",
      duration: "Scene ends",
      keywords: "Magical",
      effect: (
        <span>
          The target gains an extra maneuver or action each turn. If they use
          the extra action, they must succeed on an{" "}
          <Link className="internal-link" to="/rules/combat#overcome">
            overcome roll
          </Link>{" "}
          at the end of their turn or this spell ends.
        </span>
      ),
    },
  },
  {
    id: "spell.time.temporal-stasis",
    anchor: "time-temporal-stasis",
    name: "Temporal Stasis",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You freeze a creature within time, holding them in place.",
      frequency: "Spell 2 (Time)",
      target: "1 creature (+1 creatures per higher tier) within 2 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      critical: "Same as a success, but the duration is (scene ends).",
      success:
        "Time pauses around the target (next turn ends), but ends early if they take damage. Any current effects already on the target are paused until the spell ends.",
      partial: (
        <span>
          <Link className="internal-link" to="/conditions#dazed">
            dazed
          </Link>{" "}
          (next turn ends) and{" "}
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          while dazed
        </span>
      ),
    },
  },
  {
    id: "spell.time.time-stop",
    anchor: "time-time-stop",
    name: "Time Stop",
    tier: 3,
    actionType: "Action",
    card: {
      descriptor: "You briefly stop time for everyone except yourself.",
      frequency: "Spell 3 (Time)",
      keywords: "Magical",
      effect:
        "Time stops for everyone except you for two more turns. Current conditions on you persist, and you can use abilities that only affect yourself, but you can't cast this spell again while time is stopped. Abilities affecting others take effect only after time resumes, such as a fireball exploding only after this spell ends.",
    },
  },
] as const satisfies readonly BattleSpell[];
