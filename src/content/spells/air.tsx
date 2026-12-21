import { Link } from "react-router-dom";
import Monster from "../../components/Monster";
import type { BattleSpell } from "./types";

export const airSpells = [
  {
    id: "spell.air.gust",
    anchor: "air-gust",
    name: "Gust",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You conjure a small blast of air.",
      frequency: "Spell 0 (Air)",
      target: "1 creature within 3 zones",
      defense: "Guard",
      keywords: "Magical, Range",
      damage: "2 physical damage per your tier",
      critical: "Pushed within their zone",
    },
  },
  {
    id: "spell.air.zap",
    anchor: "air-zap",
    name: "Zap",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor:
        "Spark of electricity crackles from your fingertips to a foe.",
      frequency: "Spell 0 (Air)",
      target: "1 creature within 3 zones",
      keywords: "Magical, Range",
      defense: "Guard",
      damage: "2 lightning damage per your tier",
      critical:
        "Choose a second target within the same zone as the original target to take the same damage",
    },
  },
  {
    id: "spell.air.gentle-descent",
    anchor: "air-gentle-descent",
    name: "Gentle Descent",
    tier: 1,
    actionType: "Reaction",
    card: {
      descriptor:
        "As everyone falls to their deaths, you slow their descent to one of a slow leaf.",
      frequency: "Spell 1 (Air)",
      trigger: "When you see creatures falling within 1 zone",
      keywords: "Magical, Range",
      effect: (
        <span>
          Choose up to 2 triggering creatures per spell tier to not take{" "}
          <Link className="internal-link" to="/rules/adventuring#crashing">
            crash
          </Link>{" "}
          damage and they land on their feet.
        </span>
      ),
    },
  },
  {
    id: "spell.air.lightning-bolt",
    anchor: "air-lightning-bolt",
    name: "Lightning Bolt",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You call down a bolt of lightning on your enemy.",
      frequency: "Spell 1 (Air)",
      keywords: "Escalation, Magical, Range",
      target: "1 creature within 3 zones",
      defense: "Guard",
      damage: "5 lightning damage per spell tier",
    },
  },
  {
    id: "spell.air.thunderclap",
    anchor: "air-thunderclap",
    name: "Thunderclap",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You clap your hands to unleash a thunderous boom that deafens foes.",
      frequency: "Spell 1 (Air)",
      keywords: "Escalation, Magical",
      target: "All enemies within your zone",
      defense: "Guard",
      damage: "2 physical damage per spell tier",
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
    id: "spell.air.wind-wall",
    anchor: "air-wind-wall",
    name: "Wind Wall",
    tier: 1,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor: "You conjure a wall of bustling wind.",
      frequency: "Spell 1 (Air)",
      keywords: "Magical, Range",
      target:
        "1 zone border per spell tier (borders must connect) within 2 zones",
      duration: "Scene ends",
      effect: (
        <span>
          <span>
            Range abilities fail to pass through the wall, and when a creature
            passes through the wall, you can stop them on a successful attack
            roll against their Guard.
          </span>
        </span>
      ),
    },
  },
  {
    id: "spell.air.chain-lightning",
    anchor: "air-chain-lightning",
    name: "Chain Lightning",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You unleash lightning that arcs through multiple enemies.",
      frequency: "Spell 2 (Air)",
      target: "1 creature within 3 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Guard",
      damage: "3 lightning damage per spell tier",
      effect: (
        <span>
          <span>
            Repeat this spell's attack roll as lightning leaps to another enemy
            within 1 zone of the previous target, then leaps again, and so on.
            You can't target the same creature twice. On a failed attack roll,
            this spell ends.
          </span>
        </span>
      ),
    },
  },
  {
    id: "spell.air.summon-air-elemental",
    anchor: "air-summon-air-elemental",
    name: "Summon Air Elemental",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You conjure a breezy elemental spirit from the air realms.",
      frequency: "Spell 2 (Air)",
      duration: "Focus until scene ends",
      keywords: "Magical, Summon, Range",
      effect: "You summon an air elemental within 1 zone.",
    },
    supplement: (
      <Monster
        name="Air Elemental"
        type="Large Elemental"
        hp="10 per spell tier (ST)"
        evn="10 + double ST"
        mgt="10 + double ST"
        res="8 + double ST"
        pb="double ST"
        speeds="fly 1"
        resistances="lightning"
        summons
        accordion
        basicMelee="triple ST physical"
        basicRanged="double ST lightning (3 zones)"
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
    id: "spell.air.tempest",
    anchor: "air-tempest",
    name: "Tempest",
    tier: 3,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor:
        "You unleash a localized thunderstorm with a cyclone in the middle of it.",
      frequency: "Spell 3 (Air)",
      target: "1 zone within 5 zones",
      duration: "Scene ends",
      keywords: "Magical, Range",
      effect: (
        <span>
          <span>
            A cyclone turns the targeted zone into a{" "}
            <Link className="internal-link" to="/rules/combat#zone-types">
              difficult zone and dangerous zone
            </Link>{" "}
            (1 physical damage per spell tier). When a huge or smaller creature
            takes this damage, make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against their Guard, and on a success, they are{" "}
            <Link className="internal-link" to="/conditions#seized">
              seized
            </Link>{" "}
            (next turn ends). Zones adjacent to the targeted zone become
            dangerous zones (1 lightning damage per spell tier). Once per turn,
            as a maneuver you can move the cyclone up to 1 zone away.
          </span>
        </span>
      ),
    },
  },
] as const satisfies readonly BattleSpell[];
