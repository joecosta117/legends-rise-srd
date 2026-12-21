import Monster from "../../components/Monster";
import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const iceSpells = [
  {
    id: "spell.ice.rime-field",
    anchor: "ice-rime-field",
    name: "Rime Field",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You coat the ground in slick frost.",
      frequency: "Spell 0 (Ice)",
      target: "1 zone within 2 zones",
      keywords: "Magical, Range",
      duration: "End of your next turn",
      effect: (
        <span>
          Targeted zone becomes a{" "}
          <Link className="internal-link" to="/rules/combat#zone-types">
            difficult zone
          </Link>
        </span>
      ),
    },
  },
  {
    id: "spell.ice.snowball",
    anchor: "ice-snowball",
    name: "Snowball",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You shoot a foe with a freezing snowball.",
      frequency: "Spell 0 (Ice)",
      target: "1 creature within 3 zones",
      defense: "Guard",
      keywords: "Magical, Range",
      damage: "2 cold damage per your tier",
      critical: <span>Target's speed is halved (next turn ends)</span>,
    },
  },
  {
    id: "spell.ice.frost-armor",
    anchor: "ice-frost-armor",
    name: "Frost Armor",
    tier: 1,
    actionType: "Maneuver",
    card: {
      descriptor:
        "You cover a creature in hardened ice that protects them while harming their foes.",
      frequency: "Spell 1 (Ice)",
      target: "1 creature per spell tier in your zone",
      keywords: "Magical",
      effect: (
        <span>
          Target gains 2{" "}
          <Link
            className="internal-link"
            to="/rules/combat#temporary-hit-points"
          >
            temporary hit points
          </Link>{" "}
          per spell tier (scene ends), and the spell ends when the temporary hit
          points become 0. When a creature damages the target with a melee
          ability, the creature takes 2 cold damage per spell tier.
        </span>
      ),
    },
  },
  {
    id: "spell.ice.frozen-prison",
    anchor: "ice-frozen-prison",
    name: "Frozen Prison",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You encase your foes arms and legs in ice.",
      frequency: "Spell 1 (Ice)",
      target: "1 creature per spell tier within 2 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Guard",
      critical: "seized (scene ends)",
      success: (
        <span>
          <Link className="internal-link" to="/conditions#seized">
            seized
          </Link>{" "}
          (next turn ends)
        </span>
      ),
      partial: <span>Target's speed is halved (next turn ends)</span>,
    },
  },
  {
    id: "spell.ice.ice-wall",
    anchor: "ice-ice-wall",
    name: "Ice Wall",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You conjure a wall of chilling ice.",
      frequency: "Spell 1 (Ice)",
      keywords: "Magical, Range",
      target:
        "1 zone border per spell tier (borders must connect) within 2 zones",
      duration: "Scene ends",
      effect: (
        <span>
          Nothing can pass through the wall. Each zone border of the wall has
          defenses equal to 8 + double the spell tier and 4 hit points per spell
          tier. The wall has{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to cold damage, but{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            weakness
          </Link>{" "}
          to fire damage.
        </span>
      ),
    },
  },
  {
    id: "spell.ice.wintry-blast",
    anchor: "ice-wintry-blast",
    name: "Wintry Blast",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You explode a shard of ice that covers everything in frost.",
      frequency: "Spell 1 (Ice)",
      target: "All creatures in 1 zone within 3 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Guard",
      damage: "2 cold damage per spell tier",
      effect: (
        <span>
          Targeted zone becomes a{" "}
          <Link className="internal-link" to="/rules/combat#zone-types">
            difficult zone
          </Link>{" "}
          (scene ends)
        </span>
      ),
    },
  },
  {
    id: "spell.ice.ice-storm",
    anchor: "ice-ice-storm",
    name: "Ice Storm",
    tier: 2,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor: "You unleash a storm of freezing air and hail.",
      frequency: "Spell 2 (Ice)",
      target: "1 zone per spell tier within 2 zones",
      keywords: "Magical, Range",
      duration: "Scene ends",
      effect: (
        <span>
          <span>
            Targeted zones become{" "}
            <Link className="internal-link" to="/rules/combat#zone-types">
              difficult zones and dangerous zones
            </Link>{" "}
            (1 cold damage per spell tier). When a creature takes this damage,
            make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against their Guard. On a success, the creature's speed is halved
            (next turn ends).
          </span>
        </span>
      ),
    },
  },
  {
    id: "spell.ice.summon-ice-elemental",
    anchor: "ice-summon-ice-elemental",
    name: "Summon Ice Elemental",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You conjure a frozen spirit from the ice realm.",
      frequency: "Spell 2 (Ice)",
      duration: "Focus until scene ends",
      keywords: "Magical, Summon, Range",
      effect: "You summon an ice elemental within 1 zone.",
    },
    supplement: (
      <Monster
        name="Ice Elemental"
        type="Large Elemental"
        hp="10 per spell tier (ST)"
        evn="10 + double ST"
        mgt="12 + double ST"
        res="8 + double ST"
        pb="double ST"
        resistances="cold"
        weaknesses="fire"
        summons
        accordion
        basicMelee="triple ST cold"
        basicRanged="double ST cold (3 zones)"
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
            damage: "triple ST cold damage",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#seized">
                  seized
                </Link>{" "}
                (next turn ends)
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    id: "spell.ice.avalanche",
    anchor: "ice-avalanche",
    name: "Avalanche",
    tier: 3,
    actionType: "Action",
    card: {
      descriptor:
        "You summon a massive wave of bone chilling snow upon your foes.",
      frequency: "Spell 3 (Ice)",
      target: "All creatures in 1 zone per spell tier within 5 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Guard",
      damage: "2 cold damage per spell tier",
      critical: "Same as a success, but seized (scene ends)",
      success: (
        <span>
          <Link className="internal-link" to="/conditions#seized">
            seized
          </Link>{" "}
          (next turn ends), and 1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          cold damage per spell tier while seized
        </span>
      ),
      effect: (
        <span>
          Targeted zone becomes a{" "}
          <Link className="internal-link" to="/rules/combat#zone-types">
            difficult zone
          </Link>
        </span>
      ),
    },
  },
] as const satisfies readonly BattleSpell[];
