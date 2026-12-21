import { Link } from "react-router-dom";
import ToolTip from "../../components/ToolTip";
import Modifier from "../../components/Modifier";
import type { Relic } from "./types";
export const relicArmor = [
  {
    id: "item.relicarmor.battleforged-armor",
    name: "Battleforged Armor",
    tier: 1,
    description: (
      <p className="item__description">
        <i>
          This armor or clothing is enchanted to help its wearer stay alive
          during battle.
        </i>
      </p>
    ),
    body: (
      <>
        <p>
          When you{" "}
          <Link className="internal-link" to="/combat-abilities#rally">
            rally
          </Link>
          , you <ToolTip preset="heal" /> additional hit points equal to your
          proficiency bonus.
        </p>
      </>
    ),
  },
  {
    id: "item.relicarmor.energy-armor",
    name: "Energy Armor",
    benefit: { resistance: "attuned" },
    tier: 1,
    description: (
      <p className="item__description">
        <i>
          Protective runes inscribed on armor or clothes guard the wearer from
          the elements.
        </i>
      </p>
    ),
    body: (
      <>
        <p>
          Each energy armor is attuned to one of the elements chosen upon
          creation: arcane, cold, holy, fire, lightning, psychic, necrotic,
          toxic, or unholy. You gain{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>{" "}
          to the armor’s attuned damage type.
        </p>
      </>
    ),
  },
  {
    id: "item.relicarmor.mountain-armor",
    name: "Mountain Armor",
    tier: 1,
    description: (
      <p className="item__description">
        <i>
          Dwarven runes inscribed on armor or clothes keep the wearer
          unmoveable.
        </i>
      </p>
    ),
    body: (
      <>
        <p>
          Creatures take <Modifier type="mf" count="1" /> on abilities that push
          you or knock you{" "}
          <Link className="internal-link" to="/conditions#prone">
            prone
          </Link>
          .
        </p>
      </>
    ),
  },
  {
    id: "item.relicarmor.sacrificial-shield",
    name: "Sacrificial Shield",
    shield: true,
    tier: 1,
    description: (
      <p className="item__description">
        <i>This shield can be quickly sacrificed to save yourself.</i>
      </p>
    ),
    ability: {
      id: "item.relicarmor.sacrificial-shield.sacrifice-shield",
      card: {
        name: "Sacrifice Shield",
        actType: "Reaction",
        descriptor:
          "Your shield absorbs a mighty blow that breaks it into pieces.",
        keywords: "Magical",
        trigger: "You take damage",
        requirement: "You're wielding the sacrificial shield",
        effect:
          "Reduce the triggering damage to 0, but the shield shatters to pieces. At the end of the scene, the shield magically reforms itself.",
        frequency: "At-will",
      },
    },
  },
  {
    id: "item.relicarmor.vengeful-armor",
    name: "Vengeful Armor",
    tier: 1,
    description: (
      <p className="item__description">
        <i>
          Evocation runes inscribed on armor or clothes send out harmful magic
          against enemies.
        </i>
      </p>
    ),
    ability: {
      id: "item.relicarmor.vengeful-armor.vengeful-retaliation",
      card: {
        name: "Vengeful Retaliation",
        actType: "Reaction",
        trigger: "You take damage from a creature within 1 zone",
        descriptor:
          "As you are hurt, your armor magically lashes out at your attacker.",
        keywords: "Magical, Range",
        frequency: "Encounter",
        effect:
          "The triggering creature takes arcane damage equal to the damage dealt to you.",
      },
    },
  },
  {
    id: "item.relicarmor.animated-shield",
    name: "Animated Shield",
    shield: true,
    tier: 2,
    description: (
      <p className="item__description">
        <i>This shield can be animated to protect you or others.</i>
      </p>
    ),
    ability: {
      id: "item.relicarmor.animated-shield.animate-shield",
      card: {
        name: "Animate Shield",
        actType: "Maneuver",
        descriptor:
          "You set free your shield from your hand to protect your allies.",
        keywords: "Magical",
        duration: "Focus until scene ends",
        frequency: "Encounter",
        effect:
          "The shield moves up to 1 zone to guard a creature, and the creature gains +1 to their Guard. Each time you focus on this ability, you can keep the shield on the same creature or move it up to 1 zone to guard another creature.",
      },
    },
  },
  {
    id: "item.relicarmor.ghost-armor",
    name: "Ghost Armor",
    tier: 2,
    description: (
      <p className="item__description">
        <i>This pale armor or clothes is enchanted with necromantic power.</i>
      </p>
    ),
    ability: {
      id: "item.relicarmor.ghost-armor.ghost-walk",
      card: {
        name: "Ghost Walk",
        actType: "Maneuver",
        descriptor:
          "Your body becomes less substantial allowing you to walk through walls.",
        keywords: "Magical",
        duration: "Scene ends",
        frequency: "Encounter",
        effect: (
          <span>
            You gain{" "}
            <Link className="internal-link" to="/rules/combat#special-movement">
              phasing
            </Link>{" "}
            and creatures take <Modifier type="mf" count="1" /> on{" "}
            <Link className="internal-link" to="/rules/combat#attack-roll">
              attack rolls
            </Link>{" "}
            against you
          </span>
        ),
      },
    },
  },
  {
    id: "item.relicarmor.hydra-armor",
    name: "Hydra Armor",
    tier: 2,
    description: (
      <p className="item__description">
        <i>Runes of hydra imagery cover this armor or clothes.</i>
      </p>
    ),
    ability: {
      id: "item.relicarmor.hydra-armor.hydra-regeneration",
      card: {
        name: "Hydra Regeneration",
        actType: "Maneuver",
        descriptor: "As you are hurt, your armor heals your wounds.",
        keywords: "Magical",
        duration: "Scene ends",
        frequency: "Encounter",
        effect: (
          <span>
            If you’re <ToolTip preset="shaken" />, then you immediately{" "}
            <ToolTip preset="heal" /> 1 per your tier. While shaken, you gain{" "}
            <ToolTip preset="regen" /> equal to your tier. If you take toxic or
            fire damage, then this regeneration is temporarily disabled on your
            next turn.
          </span>
        ),
      },
    },
  },
  {
    id: "item.relicarmor.resilient-armor",
    name: "Resilient Armor",
    tier: 2,
    description: (
      <p className="item__description">
        <i>
          This armor or clothing is enchanted to help its wearer resist any
          ailments.
        </i>
      </p>
    ),
    body: (
      <>
        <p>
          You gain <Modifier type="f" count="1" /> to{" "}
          <Link className="internal-link" to="/rules/combat#overcome">
            overcome rolls
          </Link>
          .
        </p>
      </>
    ),
  },
  {
    id: "item.relicarmor.warded-armor",
    name: "Warded Armor",
    benefit: { resistance: "Physical" },
    tier: 2,
    description: (
      <p className="item__description">
        <i>
          This armor or clothing is warded to reduce incoming physical harm.
        </i>
      </p>
    ),
    body: (
      <>
        <p>
          You gain physical{" "}
          <Link
            className="internal-link"
            to="/rules/combat#resistances-and-weaknesses"
          >
            resistance
          </Link>
          .
        </p>
      </>
    ),
  },
  {
    id: "item.relicarmor.adamantine-armor",
    name: "Adamantine Armor",
    tier: 3,
    description: (
      <p className="item__description">
        <i>
          This armor is crafted with the rarest magical metal, and offers the
          best protection against physical and mystical threats.
        </i>
      </p>
    ),
    body: (
      <>
        <p>
          Critical successes on attack rolls against you are treated as
          successes.
        </p>
      </>
    ),
  },
  {
    id: "item.relicarmor.dimensional-armor",
    name: "Dimensional Armor",
    tier: 3,
    description: (
      <p className="item__description">
        <i>This armor has runes of teleportation.</i>
      </p>
    ),
    ability: {
      id: "item.relicarmor.dimensional-armor.dimensional-jaunt",
      card: {
        name: "Dimensional Jaunt",
        actType: "Maneuver",
        descriptor: "You use your armor to step farther than possible",
        keywords: "Magical, Range",
        target: "Up to 1 zone",
        effect: (
          <span>
            You{" "}
            <Link className="internal-link" to="/rules/combat#special-movement">
              teleport
            </Link>{" "}
            up to anywhere within the targeted zone
          </span>
        ),
        frequency: "At-will",
      },
    },
  },
  {
    id: "item.relicarmor.legendary-guardian-shield",
    name: "Legendary Guardian Shield",
    shield: true,
    tier: 3,
    description: (
      <p className="item__description">
        <i>This rare shield helps the user guard anyone from harm.</i>
      </p>
    ),
    ability: {
      id: "item.relicarmor.legendary-guardian-shield.warding-recall",
      card: {
        name: "Warding Recall",
        actType: "Reaction",
        descriptor:
          "Your shield surrounds an ally with a magical ward before whisking them away to safety.",
        keywords: "Magical, Range",
        trigger: "You see a creature within 1 zone take damage",
        effect:
          "You reduce the triggering damage to 0, and you can teleport the creature anywhere within 1 zone.",
        frequency: "Encounter",
      },
    },
  },
] as const satisfies readonly Relic[];
