import Modifier from "../../components/Modifier";
import Monster from "../../components/Monster";
import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const shadowSpells = [
  {
    id: "spell.shadow.dim-the-lights",
    anchor: "shadow-dim-the-lights",
    name: "Dim the Lights",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You temporarily darken a nearby area.",
      frequency: "Spell 0 (Shadow)",
      target: "1 zone within 2 zones",
      keywords: "Magical, Range",
      duration: "End of your next turn",
      effect: "You reduce the lighting of an area to darkness.",
    },
  },
  {
    id: "spell.shadow.shadow-dart",
    anchor: "shadow-shadow-dart",
    name: "Shadow Dart",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor:
        "You fire a shadowy projectile that distracts your foe with imaginary threats.",
      frequency: "Spell 0 (Shadow)",
      target: "1 creature within 3 zones",
      defense: "Spirit",
      keywords: "Magical, Range",
      damage: "2 necrotic damage per your tier",
      critical: (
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
    id: "spell.shadow.animate-shadow",
    anchor: "shadow-animate-shadow",
    name: "Animate Shadow",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You bring to life the shadow of a friend or enemy to aid you.",
      frequency: "Spell 1 (Shadow)",
      duration: "Focus until scene ends",
      target: "1 creature within 1 zone",
      keywords: "Magical, Range, Summon",
      effect: "Target’s shadow becomes under your control.",
    },
    supplement: (
      <Monster
        name="Living Shadow"
        type="Medium Undead"
        hp="8 per spell tier (ST)"
        evn="10 + double ST"
        mgt="10 + double ST"
        res="8 + double ST"
        pb="double ST"
        resistances="necrotic"
        weaknesses="holy"
        vision="night"
        summons
        accordion
        basicMelee="double ST necrotic"
        traits={[
          {
            name: "Shadow Enmity",
            description: (
              <span>
                Living shadow gains <Modifier type="f" count="1" /> on{" "}
                <Link className="internal-link" to="/rules/combat#attack-roll">
                  attack rolls
                </Link>{" "}
                against its original owner.
              </span>
            ),
          },
        ]}
      />
    ),
  },
  {
    id: "spell.shadow.blind",
    anchor: "shadow-blind",
    name: "Blind",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You cover a foe’s eyes in magical darkness to blind them.",
      frequency: "Spell 1 (Shadow)",
      target: "1 creature per spell tier within 2 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      partial: (
        <span>
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          (next turn ends)
        </span>
      ),
      success: (
        <span>
          <Link className="internal-link" to="/rules/combat#stealth">
            blinded
          </Link>{" "}
          (next turn ends)
        </span>
      ),
      critical: <span>blinded (scene ends)</span>,
    },
  },
  {
    id: "spell.shadow.darkness",
    anchor: "shadow-darkness",
    name: "Darkness",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You darken an area.",
      frequency: "Spell 1 (Shadow)",
      target: "1 zone per spell tier within 2 zones",
      keywords: "Magical, Range",
      duration: "Scene ends",
      effect: "Targeted zones' lighting becomes darkness",
    },
  },
  {
    id: "spell.shadow.wall-of-gloom",
    anchor: "shadow-wall-of-gloom",
    name: "Wall of Gloom",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You create a wall of inky darkness that whispers terrors to those that dare approach.",
      frequency: "Spell 1 (Shadow)",
      target:
        "1 zone border per spell tier (borders must connect) within 2 zones",
      keywords: "Magical, Range",
      duration: "Scene ends",
      effect: (
        <span>
          The wall is made of magical darkness, and when a creature passes
          through the wall, they take 2 necrotic damage per spell tier.
        </span>
      ),
    },
  },
  {
    id: "spell.shadow.eclipse-rift",
    anchor: "shadow-eclipse-rift",
    name: "Eclipse Rift",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor:
        "With a shadowy explosion, you open a tear to the shadow realm that blankets an area in darkness.",
      frequency: "Spell 2 (Shadow)",
      target: "All creatures in 1 zone within 3 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      damage: "3 necrotic damage per spell tier",
      effect:
        "The targeted zone's lighting becomes magical darkness (scene ends).",
    },
  },
  {
    id: "spell.shadow.umbral-armor",
    anchor: "shadow-umbral-armor",
    name: "Umbral Armor",
    tier: 2,
    actionType: "Maneuver",
    card: {
      descriptor:
        "You surround an ally with shadows that shroud them but also lash out at attackers.",
      frequency: "Spell 2 (Shadow)",
      duration: "Scene ends",
      keywords: "Magical",
      target:
        "1 creature (+1 creatures per higher spell tier) within your zone",
      effect: (
        <span>
          Target gains{" "}
          <Link className="internal-link" to="/rules/combat#cover">
            cover
          </Link>
          . When a creature damages the target with a melee ability, they take 2
          necrotic damage per spell tier.
        </span>
      ),
    },
  },
  {
    id: "spell.shadow.shadow-army",
    anchor: "shadow-shadow-army",
    name: "Shadow Army",
    tier: 3,
    actionType: "Action",
    attackRoll: true,
    card: {
      descriptor:
        "You conjure an army of shadowy duplicates that swarm the battlefield around you.",
      frequency: "Spell 3 (Shadow)",
      target: "1 zone per spell tier within 5 zones",
      keywords: "Magical, Range",
      effect: (
        <span>
          Targeted zones become{" "}
          <Link className="internal-link" to="/rules/combat#zone-types">
            dangerous zones
          </Link>{" "}
          (1 necrotic damage per spell tier) that only hurts enemies. When a
          creature takes this damage, make an attack roll against their Spirit.
          On a success, the target is{" "}
          <Link className="internal-link" to="/conditions#vulnerable">
            vulnerable
          </Link>{" "}
          (next turn ends). Your duplicates also give you and allies{" "}
          <Link className="internal-link" to="/rules/combat#cover">
            cover
          </Link>{" "}
          in the targeted zones.
        </span>
      ),
      duration: "Scene ends",
    },
  },
] as const satisfies readonly BattleSpell[];
