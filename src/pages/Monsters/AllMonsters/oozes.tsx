import Monster from "../../../components/Monster";
import { Link } from "react-router-dom";
import ToolTip from "../../../components/ToolTip";
// import Modifier from "../../../components/Modifier";

const OozeMonsters = [
  {
    name: "Black Ooze",
    tier: "1",
    type: "Ooze",
    role: "Bruiser",
    threat: "Standard",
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
    statBlock: (
      <Monster
        name="Black Ooze"
        hp="12"
        evn="10"
        mgt="15"
        res="10"
        pb="2"
        type="Large Ooze"
        tier="1"
        threat="Standard"
        role="Bruiser"
        resistances="toxic"
        basicMelee="4 toxic"
        traits={[
          {
            name: "Ooze Resilience",
            description: (
              <span>
                The ooze doesn't take additional damage from critically
                successful attack rolls.
              </span>
            ),
          },
          {
            name: "Ooze Split",
            description: (
              <span>
                When the black ooze takes physical damage and has more than 2
                hit points remaining, it splits into two black oozes. Each new
                ooze has the same statistics and abilities, but its current and
                maximum hit points equal half the original ooze's remaining hit
                points, rounded down for one ooze and up for the other.
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    name: "Ooze Cube",
    tier: "1",
    type: "Ooze",
    role: "Disabler",
    threat: "Standard",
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
    statBlock: (
      <Monster
        name="Ooze Cube"
        hp="10"
        evn="10"
        mgt="15"
        res="10"
        pb="2"
        type="Large Ooze"
        tier="1"
        threat="Standard"
        role="Disabler"
        resistances="toxic"
        basicMelee="3 toxic"
        traits={[
          {
            name: "Ooze Resilience",
            description: (
              <span>
                The ooze doesn't take additional damage from critically
                successful attack rolls.
              </span>
            ),
          },
        ]}
        actions={[
          {
            // basic: true,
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
            // basic: false,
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
                <Link
                  className="internal-link"
                  to="/rules/combat#ongoing-damage"
                >
                  ongoing
                </Link>{" "}
                toxic damage. To escape, an engulfed creature must spend an
                action (rather than a maneuver) and succeed on an{" "}
                <Link className="internal-link" to="/rules/combat#overcome">
                  overcome roll
                </Link>
                . Another creature engaged to the ooze cube can spend an action
                and succeed on an overcome roll to pull an engulfed creature
                free, taking 3 toxic damage regardless of the result. All
                engulfed creatures are freed when the ooze cube is reduced to 0
                hit points. When a creature escapes or is freed, all effects of
                Engulf end for that creature.
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    name: "Necro Ooze",
    tier: "1",
    type: "Ooze",
    role: "Disabler",
    threat: "Boss",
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
    statBlock: (
      <Monster
        name="Necro Ooze"
        hp="60"
        evn="10"
        mgt="15"
        res="10"
        pb="2"
        type="Large Ooze"
        tier="1"
        threat="Boss"
        role="Disabler"
        basicMelee="5 necrotic"
        resistances="necrotic"
        traits={[
          {
            name: "Boss Monster",
            description: (
              <span>
                Boss monsters get two turns per round, but can't take these
                turns in a row. At the end of a boss monster's turn, they can
                take direct damage equal to double their proficiency bonus to
                end one effect affecting them. Boss monsters also deal half
                damage on a failed attack roll.
              </span>
            ),
          },
          {
            name: "Ooze Resilience",
            description: (
              <span>
                The ooze doesn't take additional damage from critically
                successful attack rolls.
              </span>
            ),
          },
          {
            name: "Ooze Spawn",
            description: (
              <span>
                When the necro ooze takes damage and has more than 2 hit points
                remaining, a part of it splits off to become a necro slime
                within the necro ooze's zone (see below stat block). This only
                occurs if fewer than 4 necro slimes created by this necro ooze
                are currently alive.
              </span>
            ),
          },
        ]}
        actions={[
          {
            // basic: true,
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
        ]}
        reactions={[
          {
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
        ]}
        bossActions={[
          {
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
            name: "Create Spawn",
            round: "3",
            effect:
              "The necro ooze creates up to 4 additional necro slimes within its zone, to a maximum of 8 active necro slimes created by this necro ooze.",
          },
          {
            name: "Eat Spawn",
            round: "5",
            effect: (
              <span>
                The necro ooze kills any number of necro slimes it created
                within 1 zone, and <ToolTip preset="heals" /> 3 per slime
                killed. If there are no such necro slimes within 1 zone, the
                necro ooze instead heals 3.
              </span>
            ),
          },
        ]}
      />
    ),
    secondaryMonster: (
      <Monster
        name="Necro Slime"
        hp="2"
        evn="10"
        mgt="15"
        res="10"
        pb="2"
        type="Small Ooze"
        tier="1"
        threat="Minion"
        role=""
        resistances="necrotic"
        basicMelee="1 necrotic"
      />
    ),
  },
];

export default OozeMonsters;
