import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const toxicSpells = [
  {
    id: "spell.toxic.acid-spray",
    anchor: "toxic-acid-spray",
    name: "Acid Spray",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You launch a spray of acid at multiple foes.",
      frequency: "Spell 0 (Toxic)",
      target: "1d4+1 enemies in your zone",
      defense: "Guard",
      damage: "1 toxic damage per your tier",
      keywords: "Magical",
    },
  },
  {
    id: "spell.toxic.venomous-spit",
    anchor: "toxic-venomous-spit",
    name: "Venomous Spit",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You throw toxic venom at a foe.",
      frequency: "Spell 0 (Toxic)",
      target: "1 creature within 3 zones",
      defense: "Guard",
      damage: "2 toxic damage per your tier",
      critical: (
        <span>
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          (next turn ends)
        </span>
      ),
      keywords: "Magical, Range",
    },
  },
  {
    id: "spell.toxic.acid-rain",
    anchor: "toxic-acid-rain",
    name: "Acid Rain",
    tier: 1,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor: "You unleash acid rain from the sky.",
      frequency: "Spell 1 (Toxic)",
      target: "1 zone per spell tier within 2 zones",
      keywords: "Magical, Range",
      duration: "Scene ends",
      effect: (
        <span>
          Targeted zones become{" "}
          <Link className="internal-link" to="/rules/combat#zone-types">
            dangerous zones
          </Link>{" "}
          (1 toxic damage per spell tier). When a creature takes this damage,
          make an{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack roll
          </Link>{" "}
          against their Guard, and on a success, the creature becomes{" "}
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          (next turn ends).
        </span>
      ),
    },
  },
  {
    id: "spell.toxic.corrosive-arrow",
    anchor: "toxic-corrosive-arrow",
    name: "Corrosive Arrow",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You shoot a bolt of burning acid.",
      frequency: "Spell 1 (Toxic)",
      target: "1 creature within 3 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Guard",
      damage: "4 toxic damage per spell tier",
      success: (
        <span>
          1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          toxic damage per spell tier
        </span>
      ),
    },
  },
  {
    id: "spell.toxic.paralyzing-sting",
    anchor: "toxic-paralyzing-sting",
    name: "Paralyzing Sting",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "With a touch, you magically inject your foe with paralyzing venom.",
      frequency: "Spell 1 (Toxic)",
      target: (
        <span>
          1{" "}
          <Link className="internal-link" to="/rules/combat#engaged">
            engaged
          </Link>{" "}
          creature
        </span>
      ),
      keywords: "Escalation, Magical, Melee",
      defense: "Guard",
      damage: "5 toxic damage per spell tier",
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
    id: "spell.toxic.toxic-burst",
    anchor: "toxic-toxic-burst",
    name: "Toxic Burst",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You unleash a blast of poisonous fumes that infect your enemies.",
      frequency: "Spell 1 (Toxic)",
      target: "All creatures in 1 zone within 3 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Guard",
      damage: "2 toxic damage per spell tier",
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
    id: "spell.toxic.corrosive-spray",
    anchor: "toxic-corrosive-spray",
    name: "Corrosive Spray",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You spray burning acid from your fingertips.",
      frequency: "Spell 2 (Toxic)",
      target: "All enemies in your zone",
      defense: "Guard",
      damage: "2 toxic damage per spell tier",
      keywords: "Escalation, Magical",
      success: (
        <span>
          1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          toxic damage per spell tier and{" "}
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          while taking this ongoing damage
        </span>
      ),
    },
  },
  {
    id: "spell.toxic.poison-cloud",
    anchor: "toxic-poison-cloud",
    name: "Poison Cloud",
    tier: 2,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor: "You conjure a deadly cloud of venomous vapor.",
      frequency: "Spell 2 (Toxic)",
      target: "1 zone per spell tier within 2 zones",
      keywords: "Magical, Range",
      duration: "Scene ends",
      effect: (
        <span>
          Targeted zones become{" "}
          <Link className="internal-link" to="/rules/combat#zone-types">
            dangerous zones
          </Link>{" "}
          (1 toxic damage per spell tier). When a creature takes this damage,
          make an{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack roll
          </Link>{" "}
          against their Guard, and on a success, they are{" "}
          <Link className="internal-link" to="/conditions#dazed">
            dazed
          </Link>{" "}
          (next turn ends). On your turn, you can spend a maneuver to move each
          cloud up to 1 zone.
        </span>
      ),
    },
  },
  {
    id: "spell.toxic.ravenous-plague",
    anchor: "toxic-ravenous-plague",
    name: "Ravenous Plague",
    tier: 3,
    actionType: "Action",
    card: {
      descriptor:
        "You infect an enemy with a sickness that quickly eats them away from the inside and can possibly infect others.",
      frequency: "Spell 3 (Toxic)",
      target: "1 creature within 5 zones",
      defense: "Guard",
      damage: "4 toxic damage per spell tier",
      effect: (
        <span>
          When a creature dies while taking ongoing damage from this spell or is
          killed by this spell's initial damage, you can repeat this spell's
          attack against another creature within the deceased creature's zone.
        </span>
      ),
      keywords: "Escalation, Magical, Range",
      success: (
        <span>
          1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          toxic damage per spell tier
        </span>
      ),
    },
  },
] as const satisfies readonly BattleSpell[];
