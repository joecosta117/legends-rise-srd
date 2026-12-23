import { Link } from "react-router-dom";
import ToolTip from "../../../components/ToolTip";
import type { MonsterEntry } from "../types";
import { bossMonster } from "../traits";

const oozes = [
  {
    anchor: "black-ooze",
    description:
      "Black oozes are hard to kill oozes that constantly multiply and overwhelm their enemies.",
    tactics: (
      <span>
        Black oozes prefer to fight near heroes to{" "}
        <Link className="internal-link" to="/combat-abilities#strike">
          strike
        </Link>{" "}
        and use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.black-ooze",
      kind: "monster",
      name: "Black Ooze",
      hp: 12,
      guard: 10,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Ooze"],
      tier: 1,
      threat: "Standard",
      role: "Bruiser",
      resistances: "toxic",
      melee: { id: "strike.melee", amount: 4, damageType: "toxic" },
      traits: [
        {
          id: "trait.ooze-resilience",
          name: "Ooze Resilience",
          description: (
            <span>
              The ooze doesn't take additional damage from critically successful
              attack rolls.
            </span>
          ),
        },
        {
          id: "trait.ooze-split",
          name: "Ooze Split",
          description: (
            <span>
              When the black ooze takes physical damage and has more than 2 hit
              points remaining, it splits into two black oozes. Each new ooze
              has the same statistics and abilities, but its current and maximum
              hit points equal half the original ooze's remaining hit points,
              rounded down for one ooze and up for the other.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "ooze-cube",
    description:
      "Ooze cubes are giant gelatinous creatures that frequently haunt dungeons. They are hard to notice and hunt down the living to swallow and slowly melt them down.",
    tactics: (
      <span>
        Ooze cubes prefer to fight near heroes to use pseudopod or engulf, and
        use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.ooze-cube",
      kind: "monster",
      name: "Ooze Cube",
      hp: 10,
      guard: 10,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Ooze"],
      tier: 1,
      threat: "Standard",
      role: "Disabler",
      resistances: "toxic",
      melee: { id: "strike.melee", amount: 3, damageType: "toxic" },
      traits: [
        {
          id: "trait.ooze-resilience",
          name: "Ooze Resilience",
          description: (
            <span>
              The ooze doesn't take additional damage from critically successful
              attack rolls.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.pseudopod",
          name: "Pseudopod",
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
          damage: "3 toxic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "action.engulf",
          name: "Engulf",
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
          damage: "3 toxic damage",
          success: (
            <span>
              If Medium or smaller, the target gets engulfed by the ooze cube.
              While engulfed, the target is{" "}
              <Link className="internal-link" to="/conditions#seized">
                seized
              </Link>
              , begins drowning, and takes 1{" "}
              <Link className="internal-link" to="/rules/combat#ongoing-damage">
                ongoing
              </Link>{" "}
              toxic damage. To escape, an engulfed creature must spend an action
              (rather than a maneuver) and succeed on an{" "}
              <Link className="internal-link" to="/rules/combat#overcome">
                overcome roll
              </Link>
              . Another creature engaged to the ooze cube can spend an action
              and succeed on an overcome roll to pull an engulfed creature free,
              taking 3 toxic damage regardless of the result. All engulfed
              creatures are freed when the ooze cube is reduced to 0 hit points.
              When a creature escapes or is freed, all effects of Engulf end for
              that creature.
            </span>
          ),
        },
      ],
    },
  },
  {
    anchor: "necro-ooze",
    description:
      "Necro oozes are terrible, magical oozes that look like living blood congealed with bone. Necro oozes form in areas of intense necromantic energy, and have a thirst for the living much like undead.",
    tactics: (
      <span>
        Necro oozes prefer to fight near heroes to use draining pseudopod, and
        use{" "}
        <Link className="internal-link" to="/combat-abilities#overpower">
          overpower
        </Link>{" "}
        as a maneuver.
      </span>
    ),
    primary: {
      id: "monster.necro-ooze",
      kind: "monster",
      name: "Necro Ooze",
      hp: 60,
      guard: 10,
      spirit: 10,
      pb: 2,
      size: "Large",
      types: ["Ooze"],
      tier: 1,
      threat: "Boss",
      role: "Disabler",
      melee: { id: "strike.melee", amount: 5, damageType: "necrotic" },
      resistances: "necrotic",
      traits: [
        bossMonster,
        {
          id: "trait.ooze-resilience",
          name: "Ooze Resilience",
          description: (
            <span>
              The ooze doesn't take additional damage from critically successful
              attack rolls.
            </span>
          ),
        },
        {
          id: "trait.ooze-spawn",
          name: "Ooze Spawn",
          description: (
            <span>
              When the necro ooze takes damage and has more than 2 hit points
              remaining, a part of it splits off to become a necro slime within
              the necro ooze's zone (see below stat block). This only occurs if
              fewer than 4 necro slimes created by this necro ooze are currently
              alive.
            </span>
          ),
        },
      ],
      actions: [
        {
          id: "action.draining-pseudopod",
          name: "Draining Pseudopod",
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
          defense: "Spirit",
          damage: "5 necrotic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
      ],
      reactions: [
        {
          id: "reaction.siphon-life",
          name: "Siphon Life",
          keywords: "magical, range",
          trigger: "Necro ooze sees another creature within 1 zone heal",
          effect: (
            <span>
              The triggering healing amount is halved, and the necro ooze{" "}
              <ToolTip preset="heals" /> 3
            </span>
          ),
        },
      ],
      bossActions: [
        {
          id: "boss-action.drain-life",
          name: "Drain Life",
          round: "1",
          keywords: "magical, range",
          target: "All creatures in 1 zone within 3 zones",
          defense: "Spirit",
          damage: "5 necrotic damage",
          success: (
            <span>
              <Link className="internal-link" to="/conditions#hindered">
                hindered
              </Link>{" "}
              (next turn ends)
            </span>
          ),
        },
        {
          id: "boss-action.create-spawn",
          name: "Create Spawn",
          round: "3",
          effect:
            "The necro ooze creates up to 4 additional necro slimes within its zone, to a maximum of 8 active necro slimes created by this necro ooze.",
        },
        {
          id: "boss-action.eat-spawn",
          name: "Eat Spawn",
          round: "5",
          effect: (
            <span>
              The necro ooze kills any number of necro slimes it created within
              1 zone, and <ToolTip preset="heals" /> 3 per slime killed. If
              there are no such necro slimes within 1 zone, the necro ooze
              instead heals 3.
            </span>
          ),
        },
      ],
    },
    additional: [
      {
        id: "monster.necro-ooze.necro-slime",
        kind: "monster",
        name: "Necro Slime",
        hp: 2,
        guard: 10,
        spirit: 10,
        pb: 2,
        size: "Small",
        types: ["Ooze"],
        tier: 1,
        threat: "Minion",
        resistances: "necrotic",
        melee: { id: "strike.melee", amount: 1, damageType: "necrotic" },
      },
    ],
  },
] as const satisfies readonly MonsterEntry[];
export default oozes;
