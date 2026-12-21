import Monster from "../../components/Monster";
import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const unholySpells = [
  {
    id: "spell.unholy.hellfire-scorch",
    anchor: "unholy-hellfire-scorch",
    name: "Hellfire Scorch",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You burn a foe’s soul with corrupting flames.",
      frequency: "Spell 0 (Unholy)",
      target: "1 creature within 3 zones",
      defense: "Spirit",
      damage: "2 unholy damage per your tier",
      keywords: "Magical, Range",
      critical: (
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
    id: "spell.unholy.underworld-grasp",
    anchor: "unholy-underworld-grasp",
    name: "Underworld Grasp",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor:
        "You summon forth grasping hands of sinners to capture your enemies.",
      frequency: "Spell 0 (Unholy)",
      target: "1d4+1 enemies in your zone",
      defense: "Spirit",
      success: (
        <span>
          <Link className="internal-link" to="/conditions#seized">
            seized
          </Link>{" "}
          (next turn ends)
        </span>
      ),
      critical: "Same as a success, and 1 unholy damage per your tier",
      keywords: "Magical",
    },
  },
  {
    id: "spell.unholy.bane",
    anchor: "unholy-bane",
    name: "Bane",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You place a sigil of the lower realms on a foe, marking them for damnation.",
      frequency: "Spell 1 (Unholy)",
      target: "1 creature per spell tier within 2 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      critical: (
        <span>
          Same as a success, and{" "}
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          while marked
        </span>
      ),
      success: "Marked (scene ends)",
      partial: "Marked (next turn ends)",
      effect:
        "When a marked target takes damage, they take additional damage equal to the spell tier once per turn.",
    },
  },
  {
    id: "spell.unholy.descrating-blast",
    anchor: "unholy-descrating-blast",
    name: "Descrating Blast",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You unleash hellfire that curses the souls of your enemies.",
      frequency: "Spell 1 (Unholy)",
      target: "All creatures in 1 zone within 3 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      damage: "2 unholy damage per spell tier",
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
    id: "spell.unholy.profane-weapon",
    anchor: "unholy-profane-weapon",
    name: "Profane Weapon",
    tier: 1,
    actionType: "Maneuver",
    card: {
      descriptor: "You touch a weapon to curse it with profane energy.",
      frequency: "Spell 1 (Unholy)",
      target: "1 weapon in your zone",
      keywords: "Magical",
      duration: "Scene ends",
      effect: (
        <span>
          When a creature uses the target weapon to{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>
          , they deal unholy damage instead of the weapon's normal damage type,
          and on a critical success, the target takes 1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          unholy damage per spell tier.
        </span>
      ),
    },
  },
  {
    id: "spell.unholy.visions-of-sin",
    anchor: "unholy-visions-of-sin",
    name: "Visions of Sin",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You overwhelm a foe with their past transgressions.",
      frequency: "Spell 1 (Unholy)",
      target: "1 creature within 2 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      damage: "4 unholy damage per spell tier",
      success: (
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
    id: "spell.unholy.summon-fiend",
    anchor: "unholy-summon-fiend",
    name: "Summon Fiend",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You conjure a demon from the lower realms.",
      frequency: "Spell 2 (Unholy)",
      duration: "Focus until scene ends",
      keywords: "Magical, Summon, Range",
      effect: "You summon a demon within 1 zone.",
    },
    supplement: (
      <Monster
        name="Demon"
        type="Large Fiend"
        hp="10 per spell tier (ST)"
        evn="10 + double ST"
        mgt="12 + double ST"
        res="8 + double ST"
        pb="double ST"
        vision="night"
        resistances="unholy"
        weaknesses="holy"
        summons
        accordion
        basicMelee="triple ST unholy"
        actions={[
          {
            // basic: true,
            name: "Corrupting Rend",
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
            damage: "triple ST unholy damage",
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
            name: "Death Throes",
            keywords: "magical",
            target: "1d4+1 enemies within the demon's zone",
            defense: "Spirit",
            damage: "double ST unholy damage",
            trigger: "Demon dies",
          },
        ]}
      />
    ),
  },
  {
    id: "spell.unholy.wall-of-sinners",
    anchor: "unholy-wall-of-sinners",
    name: "Wall of Sinners",
    tier: 2,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor:
        "You conjure a wall with spirits of the damned that tempt others to suffer the same fate.",
      frequency: "Spell 2 (Unholy)",
      target:
        "1 zone border per spell tier (borders must connect) within 2 zones",
      keywords: "Magical, Range",
      duration: "Scene ends",
      effect: (
        <span>
          <span>
            None can pass through the wall. Each zone border of the wall has
            defenses equal to 10 + double spell tier and 5 hit points per spell
            tier. When a creature enters or starts their turn in a zone touching
            the wall, make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against their Spirit. On a success, the target is pulled to the
            wall, and then takes 2 unholy damage per spell tier.
          </span>
        </span>
      ),
    },
  },
  {
    id: "spell.unholy.blasphemous-word",
    anchor: "unholy-blasphemous-word",
    name: "Blasphemous Word",
    tier: 3,
    actionType: "Action",
    card: {
      descriptor:
        "After you utter a profane word, you summon spirits of the damned to drag your foes to the underworld.",
      frequency: "Spell 3 (Unholy)",
      target: "All enemies within 1 zone",
      defense: "Spirit",
      damage:
        "2 unholy damage per spell tier, and if this spell kills the target, then their soul is dragged to the lower realms.",
      keywords: "Escalation, Magical, Range",
      critical: (
        <span>
          Same as a success, and also 1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          unholy damage per spell tier while seized
        </span>
      ),
      success: (
        <span>
          <Link className="internal-link" to="/conditions#seized">
            seized
          </Link>{" "}
          (scene ends)
        </span>
      ),
    },
  },
] as const satisfies readonly BattleSpell[];
