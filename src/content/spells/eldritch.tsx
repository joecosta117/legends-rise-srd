import Monster from "../../components/Monster";
import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const eldritchSpells = [
  {
    id: "spell.eldritch.telekinetic-push",
    anchor: "eldritch-telekinetic-push",
    name: "Telekinetic Push",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "With the powers of your mind, you shove a creature away.",
      frequency: "Spell 0 (Eldritch)",
      target: "1 creature within 3 zones",
      defense: "Guard",
      keywords: "Magical, Range",
      damage: "2 physical damage per your tier",
      critical: "Pushed within their zone",
    },
  },
  {
    id: "spell.eldritch.visions-of-the-void",
    anchor: "eldritch-visions-of-the-void",
    name: "Visions of the Void",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You open a foe’s mind to the madness of the void realm.",
      frequency: "Spell 0 (Eldritch)",
      target: "1 creature within 3 zones",
      keywords: "Magical, Range",
      defense: "Spirit",
      damage: "2 psychic damage per your tier",
      critical: (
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
    id: "spell.eldritch.curse-of-madness",
    anchor: "eldritch-curse-of-madness",
    name: "Curse of Madness",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You infuse a foe’s mind with the madness of the void realm.",
      frequency: "Spell 1 (Eldritch)",
      target: "1 creature per spell tier within 2 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      critical: (
        <span>
          1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          psychic damage per spell tier while confused
        </span>
      ),
      success: (
        <span>
          Target is confused (scene ends). While confused, they must use an
          action to{" "}
          <Link className="internal-link" to="/combat-abilities#charge">
            charge
          </Link>{" "}
          or{" "}
          <Link className="internal-link" to="/combat-abilities#strike">
            strike
          </Link>{" "}
          their closest ally
        </span>
      ),
      partial: <span>Same as a success, but confused (next turn ends)</span>,
    },
  },
  {
    id: "spell.eldritch.eldritch-tentacles",
    anchor: "eldritch-eldritch-tentacles",
    name: "Eldritch Tentacles",
    tier: 1,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor: "You summon strange tentacles from the void realm. ",
      frequency: "Spell 1 (Eldritch)",
      keywords: "Magical, Range",
      target: "1 zone per spell tier within 2 zones",
      duration: "Scene ends",
      effect: (
        <span>
          <span>
            Targeted zones become dangerous zones (1 physical damage per spell
            tier). When a creature takes this damage, make an{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against their Guard, and on a success, the creature becomes{" "}
            <Link className="internal-link" to="/conditions#seized">
              seized
            </Link>{" "}
            (scene ends).
          </span>
        </span>
      ),
    },
  },
  {
    id: "spell.eldritch.otherworldly-whispers",
    anchor: "eldritch-otherworldly-whispers",
    name: "Otherworldly Whispers",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You unleash a cacophony of whispering voices that overwhelm the minds of your enemies",
      frequency: "Spell 1 (Eldritch)",
      target: "All creatures in 1 zone within 3 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      damage: "2 psychic damage per spell tier",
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
    id: "spell.eldritch.twist-reality",
    anchor: "eldritch-twist-reality",
    name: "Twist Reality",
    tier: 1,
    actionType: "Reaction",
    card: {
      descriptor:
        "As you bend reality for a more favorable outcome, you risk your own mind.",
      frequency: "Spell 1 (Eldritch)",
      keywords: "Magical, Range",
      trigger: "You see the result of an enemy’s roll within 1 zone",
      effect: (
        <span>
          Target rerolls the triggering roll and takes the lower result. You
          must then succeed on an{" "}
          <Link className="internal-link" to="/rules/combat#overcome">
            overcome roll
          </Link>{" "}
          or become{" "}
          <Link className="internal-link" to="/conditions#dazed">
            dazed
          </Link>{" "}
          (next turn ends).
        </span>
      ),
    },
  },
  {
    id: "spell.eldritch.summon-aberration",
    anchor: "eldritch-summon-aberration",
    name: "Summon Aberration",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor:
        "You conjure a tentacled, psychic nightmare from the void realm.",
      frequency: "Spell 2 (Eldritch)",
      duration: "Focus until scene ends",
      keywords: "Magical, Summon, Range",
      effect: "You summon an aberration within 1 zone.",
    },
    supplement: (
      <Monster
        name="Aberration"
        type="Large Aberration"
        hp="10 per spell tier (ST)"
        evn="10 + double ST"
        mgt="10 + double ST"
        res="8 + double ST"
        resistances="psychic"
        pb="double ST"
        summons
        accordion
        basicMelee="double ST physical"
        actions={[
          {
            // basic: true,
            name: "Tentacle",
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
                {" "}
                <Link className="internal-link" to="/conditions#seized">
                  seized
                </Link>{" "}
                (scene ends)
              </span>
            ),
          },
          {
            // basic: false,
            name: "Mind Blast",
            keywords: "magical, range",
            target: "1 creature within 3 zones",
            defense: "Spirit",
            damage: "double ST psychic damage",
          },
        ]}
      />
    ),
  },
  {
    id: "spell.eldritch.telekinesis",
    anchor: "eldritch-telekinesis",
    name: "Telekinesis",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You manipulate objects or creatures with your mind.",
      frequency: "Spell 2 (Eldritch)",
      target: "1 huge or smaller creature within 2 zones",
      duration: "Focus until scene ends",
      keywords: "Escalation, Magical, Range",
      defense: "Guard",
      critical:
        "Same as a success, but you can move the target up to 1 zone away",
      success: (
        <span>
          <Link className="internal-link" to="/conditions#seized">
            seized
          </Link>{" "}
          (scene ends) and you can move the target within their zone
        </span>
      ),
      partial: "Seized (next turn ends)",
      effect: (
        <span>
          <span>
            When you focus on this spell, you can move your seized target up to
            1 zone or repeat this spell's{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack roll
            </Link>{" "}
            against another target. You can only have one seized target at a
            time.
          </span>
        </span>
      ),
    },
  },
  {
    id: "spell.eldritch.psychic-overload",
    anchor: "eldritch-psychic-overload",
    name: "Psychic Overload",
    tier: 3,
    actionType: "Action",
    card: {
      descriptor:
        "You shatter your foes' minds with relentless psychic energy that threatens to destroy them.",
      frequency: "Spell 3 (Eldritch)",
      target: "All enemies within 1 zone",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      damage:
        "3 psychic damage per spell tier. If any damage from this spell kills the target, then their head explodes.",
      success: (
        <span>
          <Link className="internal-link" to="/conditions#dazed">
            dazed
          </Link>{" "}
          (scene ends)
        </span>
      ),
    },
  },
] as const satisfies readonly BattleSpell[];
