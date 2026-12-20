import Modifier from "../../components/Modifier";
import Monster from "../../components/Monster";
import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const holySpells = [
  {
    id: "spell.holy.blessed-aegis",
    anchor: "holy-blessed-aegis",
    name: "Blessed Aegis",
    tier: 0,
    actionType: "Maneuver",
    card: {
      descriptor: "You shield an ally with celestial protection.",
      frequency: "Spell 0 (Holy)",
      target: "1 creature within 1 zone",
      keywords: "Magical, Range",
      effect: (
        <span>
          <span>
            <Link className="internal-link" to="/rules/combat#attack-roll">
              Attack rolls
            </Link>{" "}
            against the target take <Modifier type="mf" count="1" /> (next turn
            ends)
          </span>
        </span>
      ),
    },
  },
  {
    id: "spell.holy.sacred-fire",
    anchor: "holy-sacred-fire",
    name: "Sacred Fire",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You burn a foe with celestial flames while blessing an ally",
      frequency: "Spell 0 (Holy)",
      target: "1 creature within 3 zones",
      defense: "Spirit",
      keywords: "Magical, Range",
      damage: "2 holy damage per your tier",
      critical: (
        <span>
          Choose one creature within 3 zones to gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#temporary-hit-points"
          >
            temporary hit points
          </Link>{" "}
          equal to your proficiency bonus (scene ends)
        </span>
      ),
    },
  },
  {
    id: "spell.holy.bless-weapon",
    anchor: "holy-bless-weapon",
    name: "Bless Weapon",
    tier: 1,
    actionType: "Maneuver",
    card: {
      descriptor: "You touch a weapon to bless it with sacred energy.",
      frequency: "Spell 1 (Holy)",
      target: "1 weapon in your zone",
      keywords: "Magical",
      duration: "Scene ends",
      effect: (
        <span>
          When a creature uses the target weapon to{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>
          , they deal holy damage instead of the weapon's normal damage type,
          and on a critical success, the target takes 1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          holy damage per spell tier.
        </span>
      ),
    },
  },
  {
    id: "spell.holy.boon",
    anchor: "holy-boon",
    name: "Boon",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You bless an ally with divine power.",
      frequency: "Spell 1 (Holy)",
      target: "1 creature per spell tier within your zone",
      keywords: "Magical",
      duration: "Scene ends",
      effect: "Target gains +1 fortune to attack rolls and overcome rolls.",
    },
  },
  {
    id: "spell.holy.condemning-decree",
    anchor: "holy-condemning-decree",
    name: "Condemning Decree",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You unleash divine wrath upon a foe and mark them for swift death.",
      frequency: "Spell 1 (Holy)",
      target: "1 creature within 3 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      damage: "4 holy damage per spell tier",
      success: (
        <span>
          <Link className="internal-link" to="/conditions#vulnerable">
            vulnerable
          </Link>{" "}
          (next turn ends)
        </span>
      ),
    },
  },
  {
    id: "spell.holy.holy-weapon",
    anchor: "holy-holy-weapon",
    name: "Holy Weapon",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You summon a heavenly weapon.",
      frequency: "Spell 1 (Holy)",
      target: "1 creature within 1 zone",
      keywords: "Magical, Range",
      duration: "Focus until scene ends",
      defense: "Guard",
      damage: "2 holy damage per spell tier",
      effect: (
        <span>
          <span>
            When you focus on this spell, you can move the weapon up to 1 zone
            to become{" "}
            <Link className="internal-link" to="/rules/combat#engaged">
              engaged
            </Link>{" "}
            to a creature and then make this spell's{" "}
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
    id: "spell.holy.summon-angel",
    anchor: "holy-summon-angel",
    name: "Summon Angel",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You conjure a celestial warrior from the heavenly realms.",
      frequency: "Spell 2 (Holy)",
      duration: "Focus until scene ends",
      keywords: "Magical, Summon, Range",
      effect: "You summon an angelic warrior within 1 zone.",
    },
    supplement: (
      <Monster
        name="Angelic Warrior"
        type="Medium Angel"
        hp="10 per spell tier (ST)"
        evn="11 + double ST"
        mgt="10 + double ST"
        res="9 + double ST"
        pb="double ST"
        speeds="fly 1"
        resistances="holy"
        weaknesses="unholy"
        summons
        accordion
        traits={[
          {
            name: "Celestial Aura",
            description: (
              <span>
                <span>
                  Angel and allies within the angel’s zone gain{" "}
                  <Modifier type="f" count="1" /> to{" "}
                  <Link className="internal-link" to="/rules/combat#overcome">
                    overcome rolls
                  </Link>
                </span>
              </span>
            ),
          },
        ]}
        basicMelee="double ST holy"
        maneuvers={[
          {
            name: "Angelic Prayer",
            frequency: "Once per spell",
            keywords: "magical, range",
            target: "1 creature within 1 zone",
            effect:
              "Target can spend a recovery, but instead regains 6 hit points per ST",
          },
        ]}
      />
    ),
  },
  {
    id: "spell.holy.banish",
    anchor: "holy-banish",
    name: "Banish",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor:
        "With a prayer you attempt to send a creature back to its home realm of existence.",
      frequency: "Spell 2 (Holy)",
      target:
        "1 creature (+1 creatures for each higher spell tier) within 2 zones that is not native to the current realm",
      defense: "Spirit",
      keywords: "Escalation, Magical, Range",
      critical: (
        <span>
          <span>
            Same as a success, but if the creature fails an{" "}
            <Link className="internal-link" to="/rules/combat#overcome">
              overcome roll
            </Link>{" "}
            against this spell, then they can't return unless through other
            means
          </span>
        </span>
      ),
      success: "Returned to their home realm (overcome ends)",
      partial: "Returned to their home realm (next turn ends)",
    },
  },
  {
    id: "spell.holy.holy-word",
    anchor: "holy-holy-word",
    name: "Holy Word",
    tier: 3,
    actionType: "Action",
    card: {
      descriptor:
        "As you proclaim a divine word, you scour the souls of your foes with righteous wrath.",
      frequency: "Spell 3 (Holy)",
      target: "All enemies within 1 zone",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      damage: "2 holy damage per spell tier",
      critical:
        "Same as a success, but the banishment's duration is (overcome ends)",
      success:
        "If the target isn’t from this realm, then they’re banished to their home realm (next turn ends)",
      effect: (
        <span>
          You and each ally within 1 zone gain 2{" "}
          <Link
            className="internal-link"
            to="/rules/combat#temporary-hit-points"
          >
            temporary hit points
          </Link>{" "}
          per spell tier (scene ends)
        </span>
      ),
    },
  },
] as const satisfies readonly BattleSpell[];
