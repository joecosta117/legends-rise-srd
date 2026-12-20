import Modifier from "../../components/Modifier";
import Monster from "../../components/Monster";
import { Link } from "react-router-dom";
import type { BattleSpell } from "./types";

export const illusionSpells = [
  {
    id: "spell.illusion.distraction",
    anchor: "illusion-distraction",
    name: "Distraction",
    tier: 0,
    actionType: "Reaction",
    card: {
      descriptor: "With an illusory sound or image, you distract a foe.",
      frequency: "Spell 0 (Illusion)",
      trigger: "You see a creature within 1 zone make a roll",
      keywords: "Magical, Range",
      effect: (
        <span>
          You impose <Modifier type="mf" count="1" /> on the triggering roll.
          The target is then immune to this spell for the{" "}
          <Link className="internal-link" to="/rules/adventuring#scene">
            scene
          </Link>
          .
        </span>
      ),
    },
  },
  {
    id: "spell.illusion.imaginary-rend",
    anchor: "illusion-imaginary-rend",
    name: "Imaginary Rend",
    tier: 0,
    actionType: "Action",
    card: {
      descriptor: "You make your foe see their nightmare lash out at them.",
      frequency: "Spell 0 (Illusion)",
      target: "1 creature within 3 zones",
      defense: "Spirit",
      keywords: "Magical, Range",
      damage: "2 psychic damage per your tier",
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
    id: "spell.illusion.dancing-duplicates",
    anchor: "illusion-dancing-duplicates",
    name: "Dancing Duplicates",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You create magical duplicates that swirl around the target, potentially causing attacks to miss.",
      frequency: "Spell 1 (Illusion)",
      target: "1 creature per spell tier within your zone",
      keywords: "Magical",
      duration: "Scene ends",
      effect: (
        <span>
          You create three duplicates that mirror the target. When a creature
          succeeds or critically succeeds on a single-target{" "}
          <Link className="internal-link" to="/rules/combat#attack-roll">
            attack roll
          </Link>{" "}
          against the target, destroy a duplicate and treat the attack roll as
          one result lower. The spell ends when all three duplicates are
          destroyed.
        </span>
      ),
    },
  },
  {
    id: "spell.illusion.dazzling-lights",
    anchor: "illusion-dazzling-lights",
    name: "Dazzling Lights",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor: "You conjure faerie lights that distract weak minded foes.",
      frequency: "Spell 1 (Illusion)",
      target: "All creatures in 1 zone within 3 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      critical: (
        <span>
          <Link className="internal-link" to="/conditions#vulnerable">
            vulnerable
          </Link>{" "}
          (scene ends)
        </span>
      ),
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
    id: "spell.illusion.illusionary-creature",
    anchor: "illusion-illusionary-creature",
    name: "Illusionary Creature",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You create an illusion of a creature that you can speak through.",
      frequency: "Spell 1 (Illusion)",
      duration: "Focus until scene ends",
      keywords: "Magical, Summon, Range",
      effect: <span>You create an illusion of a creature within 1 zone.</span>,
    },
    supplement: (
      <Monster
        name="Illusionary Creature"
        type="Medium Construct"
        hp="8 per spell tier (ST)"
        evn="10 + double ST"
        mgt="12 + double ST"
        res="8 + double ST"
        pb="double ST"
        resistances="psychic"
        summons
        accordion
        basicMelee="double ST psychic"
        actions={[
          {
            // basic: false,
            name: "Scary Visage",
            keywords: "magical",
            frequency: "Once per spell",
            target: "1d4+1 enemies in the illusionary creature’s zone",
            defense: "Spirit",
            critical: "hindered (scene ends)",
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
      />
    ),
  },
  {
    id: "spell.illusion.illusionary-wall",
    anchor: "illusion-illusionary-wall",
    name: "Illusionary Wall",
    tier: 1,
    actionType: "Action",
    card: {
      descriptor:
        "You raise an illusion of an opaque wall made out of sturdy material such as stone or iron.",
      frequency: "Spell 1 (Illusion)",
      keywords: "Magical, Range",
      target:
        "1 zone border per spell tier (borders must connect) within 2 zones",
      duration: "Scene ends",
      effect: (
        <span>
          Choose creatures that can see through the wall. Others believe the
          wall is solid unless move through it, are told it's fake, or use the{" "}
          <Link className="internal-link" to="/combat-abilities#interact">
            interact
          </Link>{" "}
          maneuver. The creature can then succeed on an{" "}
          <Link className="internal-link" to="/rules/combat#overcome">
            overcome roll
          </Link>{" "}
          to see through the illusion.
        </span>
      ),
    },
  },
  {
    id: "spell.illusion.greater-invisibility",
    anchor: "illusion-greater-invisibility",
    name: "Greater Invisibility",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor: "You cloak a creature so they can’t be seen.",
      frequency: "Spell 2 (Illusion)",
      target:
        "1 creature (+1 creatures for each higher spell tier) within your zone",
      keywords: "Magical",
      duration: "Scene ends",
      effect: (
        <span>
          Target becomes{" "}
          <Link className="internal-link" to="/rules/combat#stealth">
            invisible
          </Link>
        </span>
      ),
    },
  },
  {
    id: "spell.illusion.illusionary-prison",
    anchor: "illusion-illusionary-prison",
    name: "Illusionary Prison",
    tier: 2,
    actionType: "Action",
    card: {
      descriptor:
        "You place a foe in a phantasmal prison of their worst nightmare.",
      frequency: "Spell 2 (Illusion)",
      target: "1 creature within 3 zones",
      keywords: "Escalation, Magical, Range",
      damage: "4 psychic damage per spell tier",
      defense: "Spirit",
      success:
        "Seized (scene ends), and if the target escapes, they take 2 psychic damage per spell tier",
      partial: (
        <span>
          <Link className="internal-link" to="/conditions#seized">
            seized
          </Link>{" "}
          (next turn ends)
        </span>
      ),
    },
  },
  {
    id: "spell.illusion.living-nightmares",
    anchor: "illusion-living-nightmares",
    name: "Living Nightmares",
    tier: 3,
    actionType: "Action",
    card: {
      descriptor:
        "You conjure nightmarish illusions that terrify and attack your enemies.",
      frequency: "Spell 3 (Illusion)",
      target: "All creatures in 1 zone per spell tier within 5 zones",
      keywords: "Escalation, Magical, Range",
      defense: "Spirit",
      damage: "2 psychic damage per spell tier",
      critical:
        "Same as a success, but ongoing damage increases to 2 per spell tier",
      success: (
        <span>
          <Link className="internal-link" to="/conditions#hindered">
            hindered
          </Link>{" "}
          (scene ends), and 1{" "}
          <Link className="internal-link" to="/rules/combat#ongoing-damage">
            ongoing
          </Link>{" "}
          psychic damage per spell tier while hindered
        </span>
      ),
    },
  },
] as const satisfies readonly BattleSpell[];
