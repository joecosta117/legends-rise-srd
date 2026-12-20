import Monster from "../../components/Monster";
import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const fireSpells = [
  {
    id: "spell.fire.fire-burst",
    anchor: "fire-fire-burst",
    name: "Fire Burst",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "Flames explode from your hands.",
      frequency: "Spell 0 (Fire)",
      target: "1d4+1 enemies in your zone",
      defense: "Guard",
      keywords: "Magical",
      damage: "1 fire damage per your tier",
    },
  },
  {
    id: "spell.fire.flame-bolt",
    anchor: "fire-flame-bolt",
    name: "Flame Bolt",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You send out a ray of fire",
      frequency: "Spell 0 (Fire)",
      target: "1 creature within 3 zones",
      defense: "Guard",
      keywords: "Magical, Range",
      damage: "2 fire damage per your tier",
      critical: (
        <span>
          1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          fire damage per your tier
        </span>
      ),
    },
  },
  {
    id: "spell.fire.blazing-arrow",
    anchor: "fire-blazing-arrow",
    name: "Blazing Arrow",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You fire a fiery arrow that ignites a foe.",
      frequency: "Spell 1 (Fire)",
      target: "1 creature within 3 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Guard",
      damage: "4 fire damage per spell tier",
      success: (
        <span>
          1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          fire damage per spell tier
        </span>
      ),
    },
  },
  {
    id: "spell.fire.fireball",
    anchor: "fire-fireball",
    name: "Fireball",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You send out a tiny ball of flame that explodes.",
      frequency: "Spell 1 (Fire)",
      target: "All creatures in 1 zone within 3 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Guard",
      damage: "3 fire damage per spell tier",
    },
  },
  {
    id: "spell.fire.lava-field",
    anchor: "fire-lava-field",
    name: "Lava Field",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You momentarily open a portal to the realm of fire as hot lava spills over the ground.",
      frequency: "Spell 1 (Fire)",
      target: "1 zone per spell tier within 2 zones",
      keywords: "Magical, Range",
      duration: "Scene ends",
      effect:
        "Targeted zones become difficult zones and dangerous zones (1 fire damage per spell tier)",
    },
  },
  {
    id: "spell.fire.set-ablaze",
    anchor: "fire-set-ablaze",
    name: "Set Ablaze",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "With a snap of your fingers, you set a foe on fire.",
      frequency: "Spell 1 (Fire)",
      target: "1 creature per spell tier within 2 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Guard",
      critical: (
        <span>
          Same as a success, and the target is{" "}
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          while taking this ongoing damage
        </span>
      ),
      success: (
        <span>
          2{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          fire damage per spell tier
        </span>
      ),
      partial: "1 ongoing fire damage per spell tier",
    },
  },
  {
    id: "spell.fire.fire-wall",
    anchor: "fire-fire-wall",
    name: "Fire Wall",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You conjure a wall of burning flames.",
      frequency: "Spell 2 (Fire)",
      target:
        "1 zone border per spell tier (borders must connect) within 2 zones",
      keywords: "Magical, Range",
      effect: (
        <span>
          Range abilities can’t pass through the wall, and when a creature
          passes through the wall, they take 2 fire damage per spell tier. Zones
          adjacent to the wall become dangerous zones (1 fire damage per spell
          tier).
        </span>
      ),
      duration: "Scene ends",
    },
  },
  {
    id: "spell.fire.summon-fire-elemental",
    anchor: "fire-summon-fire-elemental",
    name: "Summon Fire Elemental",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You conjure a fiery elemental spirit from the fire realm.",
      frequency: "Spell 2 (Fire)",
      duration: "Focus until scene ends",
      keywords: "Magical, Summon, Range",
      effect: "You summon a fire elemental within 1 zone.",
    },
    supplement: (
      <Monster
        name="Fire Elemental"
        type="Large Elemental"
        hp="10 per spell tier (ST)"
        evn="10 + double ST"
        mgt="12 + double ST"
        res="8 + double ST"
        pb="double ST"
        resistances="fire"
        weaknesses="cold"
        summons
        accordion
        basicMelee="triple ST fire"
        basicRanged="double ST fire (3 zones)"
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
            damage: "triple ST fire damage",
            success: (
              <span>
                1{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#ongoing-damage"
                >
                  ongoing
                </Link>{" "}
                fire damage per spell tier
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    id: "spell.fire.meteor-fall",
    anchor: "fire-meteor-fall",
    name: "Meteor Fall",
    tier: 3,
    actionType: "Action",
    card: {
      descriptor:
        "You bring down flaming meteors from the sky that explode upon your enemies.",
      frequency: "Spell 3 (Fire)",
      target: "All creatures in 1 zone per spell tier within 5 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Guard",
      damage: "3 fire damage per spell tier",
      success: (
        <span>
          <Link className="internal-link" to="/conditions#prone">
            prone
          </Link>
        </span>
      ),
    },
  },
] as const satisfies readonly BattleSpell[];
