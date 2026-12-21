import Monster from "../../components/Monster";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const arcaneSpells = [
  {
    id: "spell.arcane.arcane-dart",
    anchor: "arcane-arcane-dart",
    name: "Arcane Dart",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You fire a small dart of raw magical energy.",
      frequency: "Spell 0 (Arcane)",
      target: "1 creature within 3 zones",
      defense: "Spirit",
      keywords: "Magical, Range",
      damage: "2 arcane damage per your tier",
      critical: "1 additional damage per your tier",
    },
  },
  {
    id: "spell.arcane.chaos-spray",
    anchor: "arcane-chaos-spray",
    name: "Chaos Spray",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "Random energy explodes from your hands.",
      frequency: "Spell 0 (Arcane)",
      target: "1d4+1 enemies within your zone",
      keywords: "Magical",
      defense: "Guard",
      damage:
        "1 damage per your tier. Roll 1d6 to determine the damage type: 1) toxic, 2) fire, 3) cold, 4) lightning, 5) physical, and 6) arcane",
    },
  },
  {
    id: "spell.arcane.arcane-barrage",
    anchor: "arcane-arcane-barrage",
    name: "Arcane Barrage",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You unleash numerous magical missiles.",
      frequency: "Spell 1 (Arcane)",
      target: "1 creature per dart within 3 zones",
      keywords: "Magical, Range",
      defense: "Spirit",
      damage: "2 arcane damage",
      effect: "You create 2 darts per spell tier",
    },
  },
  {
    id: "spell.arcane.chaos-burst",
    anchor: "arcane-chaos-burst",
    name: "Chaos Burst",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You explode elemental magic to chaotic effect.",
      frequency: "Spell 1 (Arcane)",
      keywords: "Escalation, Magical, Range",
      target: "All creatures in 1 zone within 3 zones",
      defense: "Guard",
      damage:
        "3 damage per spell tier. Roll 1d6 to determine the damage type: 1) toxic, 2) fire, 3) cold, 4) lightning, 5) physical, and 6) arcane",
    },
  },
  {
    id: "spell.arcane.nullify-magic",
    anchor: "arcane-nullify-magic",
    name: "Nullify Magic",
    tier: 1,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor: "You attempt to destroy a magical effect.",
      frequency: "Spell 1 (Arcane)",
      keywords: "Magical, Range",
      target: "1 magical effect within 1 zone",
      effect: (
        <span>
          <span>
            If this spell’s tier is equal to or higher than the targeted
            effect’s tier, the effect ends. Otherwise, you must succeed on an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against the Spirit of the effect’s origin or a TN of 10 + double the
            effect’s tier.
          </span>
        </span>
      ),
    },
  },
  {
    id: "spell.arcane.summon-dragon-spirit",
    anchor: "arcane-summon-dragon-spirit",
    name: "Summon Dragon Spirit",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You conjure the spirit of a dragon to aid you.",
      frequency: "Spell 1 (Arcane)",
      keywords: "Magical, Range, Summon",
      duration: "Focus until scene ends",
      effect:
        "You summon a dragon spirit within 1 zone. Choose one of the following elements to represent your dragon spirit: cold, fire, lightning, or toxic.",
    },
    supplement: (
      <Monster
        name="Dragon Spirit"
        type="Large Dragon"
        hp="10 per spell tier (ST)"
        evn="12 + double ST"
        mgt="12 + double ST"
        res="8 + double ST"
        pb="double ST"
        speeds="fly 1"
        resistances="chosen element"
        summons
        accordion
        basicMelee="double ST physical"
        actions={[
          {
            // basic: false,
            name: "Breath Weapon",
            frequency: "Once per spell",
            keywords: "magical",
            target: "1d4+1 enemies within the dragon spirit’s zone",
            defense: "Guard",
            damage: "2 damage of the chosen damage type per spell tier",
          },
        ]}
      />
    ),
  },
  {
    id: "spell.arcane.arcane-hand",
    anchor: "arcane-arcane-hand",
    name: "Arcane Hand",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You conjure a floating hand of magical energy.",
      frequency: "Spell 2 (Arcane)",
      duration: "Focus until scene ends",
      keywords: "Magical, Summon, Range",
      effect: "You summon a magical hand within 1 zone.",
    },
    supplement: (
      <Monster
        name="Arcane Hand"
        type="Large Construct"
        hp="8 per spell tier (ST)"
        evn="10 + double ST"
        mgt="12 + double ST"
        res="8 + double ST"
        pb="double ST"
        speeds="fly 1"
        resistances="arcane"
        summons
        accordion
        basicMelee="double ST physical"
        actions={[
          {
            // basic: true,
            name: "Punch",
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
            damage: "double ST physical damage",
            success: (
              <span>
                <Link className="internal-link" to="/conditions#seized">
                  seized
                </Link>{" "}
                (scene ends), but the hand can only have one creature seized at
                a time
              </span>
            ),
          },
        ]}
        reactions={[
          {
            name: "Hand Block",
            trigger:
              "You see a creature within your arcane hand’s zone take damage",
            effect: " Arcane hand instead takes the damage",
          },
        ]}
      />
    ),
  },
  {
    id: "spell.arcane.dragon-transformation",
    anchor: "arcane-dragon-transformation",
    name: "Dragon Transformation",
    tier: 2,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor: "You transform into a dragon.",
      frequency: "Spell 2 (Arcane)",
      duration: "Scene ends",
      keywords: "Magical, Shapeshift",
      effect: (
        <span>
          <span>
            You transform into a large dragon (huge at spell tier 3) and choose
            cold, fire, lightning, or toxic as your dragon’s damage type. While
            transformed, you gain:
          </span>

          <ul>
            <li>
              <span>
                4{" "}
                <Link
                  className="internal-link"
                  to="/rules/combat#temporary-hit-points"
                >
                  temporary hit points
                </Link>{" "}
                per the spell tier
              </span>
            </li>
            <li>
              <span>Guard = 12 + double the spell tier</span>
            </li>
            <li>
              <span>Your natural melee weapons deal 3 physical damage</span>
            </li>
            <li>
              <span>Fly speed of 1</span>
            </li>
            <li>
              <span>
                <Link
                  className="internal-link"
                  to="/rules/combat#resistances-and-weaknesses"
                >
                  Resistance
                </Link>{" "}
                to the chosen damage type
              </span>
            </li>
            <li>
              <span>
                Once per spell, you can unleash energy as an action. Make an{" "}
                <Link className="internal-link" to="/rules/combat#attack-roll">
                  attack roll
                </Link>{" "}
                against the Guard of each creature in 1 zone within 3 zones,
                dealing 3 damage per spell tier of the chosen damage type
              </span>
            </li>
          </ul>
        </span>
      ),
    },
  },
  {
    id: "spell.arcane.erase",
    anchor: "arcane-erase",
    name: "Erase",
    tier: 3,
    actionType: "Action",
    card: {
      descriptor: "You remove a foe's essence from existence.",
      frequency: "Spell 3 (Arcane)",
      target: "1 creature within 3 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      damage: (
        <span>
          5 arcane damage per spell tier. If this damage makes the target{" "}
          <ToolTip preset="shaken" /> or they are already shaken, then they must
          succeed on an overcome roll or die. Major and boss enemies make this
          roll twice, and take the highest result. If this spell kills the
          target, then they can’t be resurrected outside of mythical tier magic.
        </span>
      ),
    },
  },
] as const satisfies readonly BattleSpell[];
