import type { ReactElement, ReactNode } from "react";
import { Link } from "react-router-dom";
import Modifier from "../components/Modifier";
import ToolTip from "../components/ToolTip";
import { cardRules } from "../components/AbilityCard/rules";
import type { statblockAbility } from "../components/Monster/clipboard";
import type { MonsterStats, Role } from "./monsterCreation";

type Feature = {
  name: string;
  type:
    | "Trait"
    | "Action"
    | "Recharge Action"
    | "Maneuver"
    | "Reaction"
    | "Attack Rider"
    | "Enhancement"
    | "Action or Maneuver";
  // Omit stats for the rulebook. Only the rules are copied into GM notes.
  rules: (stats?: MonsterStats) => ReactElement | ReturnType<typeof ability>;
  guidance?: ReactNode | ((stats?: MonsterStats) => ReactNode);
  examples?: ReactNode;
};

type Suggestions = readonly [Feature, Feature, Feature, Feature, Feature];

function link(to: string, label: string) {
  return (
    <Link className="internal-link" to={to}>
      {label}
    </Link>
  );
}

const strike = link("/combat-abilities#strike", "strike");
const move = link("/combat-abilities#move", "move");
const shaken = <ToolTip preset="shaken" />;
const engaged = link("/rules/combat#engaged", "engaged");
const hindered = link("/conditions#hindered", "hindered");
const seized = link("/conditions#seized", "seized");
const difficult = link("/rules/combat#zone-types", "difficult zone");
const fortune = <Modifier type="f" count="1" />;
const misfortune = <Modifier type="mf" count="1" />;

function ability(fields: Omit<Parameters<typeof statblockAbility>[0], "name">) {
  const { keywords } = fields;
  const content = (
    <>
      {keywords && (
        <div className="power-card__meta">
          {link("/abilities-and-keywords#keywords", keywords)}
        </div>
      )}
      {cardRules({ descriptor: "", ...fields })}
    </>
  );
  return { content, fields };
}

function automaticFire(stats?: MonsterStats) {
  if (!stats) return "the monster’s automatic damage as fire damage";
  if (stats.automatic === undefined) return "fire damage";
  return stats.automatic + " fire damage";
}

export const monsterFeatures: Record<Role, Suggestions> = {
  Bruiser: [
    {
      name: "Bloodied Fury",
      type: "Trait",
      rules: () => (
        <>
          While {shaken}, the monster gains {fortune} to attack rolls.
        </>
      ),
    },
    {
      name: "Regeneration",
      type: "Trait",
      rules: (stats) => (
        <>
          The monster has <ToolTip preset="regen" />{" "}
          {stats ? stats.pb : "equal to its proficiency bonus"} while {shaken}.
        </>
      ),
      examples: link("/monsters#troll", "Troll"),
    },
    {
      name: "Sweeping Strike",
      type: "Attack Rider",
      rules: (stats) => (
        <>
          The monster can target 2 {engaged} creatures with its melee {strike},
          dealing{" "}
          {stats
            ? stats.damage("melee").atWill + " damage"
            : "its normal melee damage"}{" "}
          to each target.
        </>
      ),
      guidance:
        "Use the monster’s normal melee damage, including the Bruiser bonus.",
      examples: (
        <>
          {link("/monsters#cyclops-warrior", "Cyclops Warrior")} and{" "}
          {link("/monsters#frost-giant", "Frost Giant")}
        </>
      ),
    },
    {
      name: "Crushing Blow",
      type: "Attack Rider",
      rules: () => (
        <>
          On a success or higher with a melee attack, the target also falls{" "}
          {link("/conditions#prone", "prone")}.
        </>
      ),
      examples: link("/monsters#mountain-giant", "Mountain Giant"),
    },
    {
      name: "Furious Retaliation",
      type: "Reaction",
      rules: () =>
        ability({
          trigger: <>The monster becomes {shaken}.</>,
          effect: (
            <>
              The monster can {strike} or{" "}
              {link("/combat-abilities#charge", "charge")}.
            </>
          ),
        }),
    },
  ],
  Disabler: [
    {
      name: "Disruptive Maneuver",
      type: "Maneuver",
      rules: () =>
        ability({
          keywords: "magical, range",
          target: "1 creature within 2 zones",
          defense: "Guard",
          critical: <>{seized} (overcome ends)</>,
          success: <>{seized} (next turn ends)</>,
        }),
      examples: link("/monsters#aberrant-cultist", "Aberrant Cultist"),
    },
    {
      name: "Battlefield Control",
      type: "Action or Maneuver",
      rules: (stats) =>
        ability({
          target: "1 zone within 2 zones",
          effect: (
            <>
              The target becomes a {difficult} or a{" "}
              {link("/rules/combat#zone-types", "dangerous zone")} (
              {automaticFire(stats)}).
            </>
          ),
        }),
      guidance: (stats) => (
        <>
          {stats && stats.automatic === undefined && (
            <div>Automatic damage is not recommended for minor monsters.</div>
          )}
          <div>Suggested durations</div>
          <div>
            <b>At-will action:</b> Scene ends, with focus.
          </div>
          <div>
            <b>Recharge action:</b> Scene ends, possibly without focus.
          </div>
          <div>
            <b>Maneuver:</b> Next turn ends.
          </div>
        </>
      ),
    },
    {
      name: "Debilitating Aura",
      type: "Trait",
      rules: () => (
        <>
          <b>Choose one aura.</b>
          <ul>
            <li>The monster’s zone is a {difficult} only for enemies.</li>
            <li>
              Once per turn, when an enemy enters or starts their turn in the
              monster’s zone, the monster makes an attack roll against their
              Spirit. On a success or higher, the enemy is {hindered} (next turn
              ends).
            </li>
          </ul>
        </>
      ),
      examples: (
        <>
          {link("/monsters#ice-elemental", "Ice Elemental")} and{" "}
          {link("/monsters#dryad-queen", "Dryad Queen")}
        </>
      ),
    },
    {
      name: "Potent Affliction",
      type: "Enhancement",
      rules: () => (
        <>
          Improve a condition on an existing attack. Replace {hindered} with{" "}
          {link("/conditions#dazed", "dazed")} or extend the duration from (next
          turn ends) to (overcome ends).
        </>
      ),
      guidance:
        "Usually change just one. For example, Maddening Thought could impose hindered (overcome ends).",
    },
    {
      name: "Mass Affliction",
      type: "Action",
      rules: () =>
        ability({
          target: "All enemies in the monster’s zone",
          defense: "Spirit",
          critical: <>{hindered} (overcome ends)</>,
          success: <>{hindered} (next turn ends)</>,
        }),
      guidance: (
        <>
          Consider{" "}
          {link("/abilities-and-keywords#rules/keywords/recharge", "recharge")}{" "}
          for this dedicated attack. Disabling a group is the major feature. An
          ordinary condition on a damaging special attack is part of the role.
        </>
      ),
      examples: link("/monsters#griffon", "Griffon"),
    },
  ],
  Artillery: [
    {
      name: "Splash Damage",
      type: "Attack Rider",
      rules: (stats) => (
        <>
          On a success or higher with a ranged {strike}, another creature in the
          target’s zone takes{" "}
          {stats
            ? stats.pb + " lightning damage"
            : "lightning damage equal to the monster’s proficiency bonus"}
          .
        </>
      ),
      examples: link("/monsters#air-elemental", "Air Elemental"),
    },
    {
      name: "Volley",
      type: "Action",
      rules: (stats) => {
        const damage = stats?.damage("range-multi").atWill;
        return ability({
          keywords: "range, weapon",
          target: "1d4 enemies in 1 zone within 3 zones",
          defense: "Guard",
          damage:
            damage === undefined
              ? "at-will range-multi damage (physical)"
              : damage + " physical damage",
        });
      },
      guidance: (stats) =>
        stats &&
        stats.damage("range-multi").atWill === undefined &&
        "At-will multi-target damage is not recommended for minor monsters.",
      examples: link("/monsters#archer", "Archer"),
    },
    {
      name: "Devastating Blast",
      type: "Recharge Action",
      rules: (stats) =>
        ability({
          keywords: "magical, range, recharge",
          target: "All creatures in 1 zone within 3 zones",
          defense: "Guard",
          damage: stats
            ? stats.damage("range-multi").recharge + " fire damage"
            : "recharge range-multi damage (fire)",
        }),
      examples: link(
        "/monsters#fire-giant-pyromancer",
        "Fire Giant Pyromancer",
      ),
    },
    {
      name: "Take Aim",
      type: "Maneuver",
      rules: () => (
        <>The monster gains {fortune} to its next attack roll this turn.</>
      ),
      examples: link("/monsters#sharpshooter", "Sharpshooter"),
    },
    {
      name: "Lingering Damage",
      type: "Attack Rider",
      rules: (stats) => (
        <>
          On a success or higher with an attack, the target takes{" "}
          {stats?.automatic !== undefined && stats.automatic + " "}
          {link("/rules/combat#ongoing-damage", "ongoing")} fire damage
          (overcome ends).
          {!stats && " Use the monster’s automatic damage."}
        </>
      ),
      guidance: (stats) =>
        stats &&
        stats.automatic === undefined &&
        "Ongoing damage is not recommended for minor monsters.",
      examples: link("/monsters#fire-genie", "Fire Genie"),
    },
  ],
  Tank: [
    {
      name: "Opportunity Attack",
      type: "Reaction",
      rules: () =>
        ability({
          keywords: "melee",
          trigger: (
            <>
              The monster sees an {engaged} enemy {move} or use a range or
              magical ability.
            </>
          ),
          effect: (
            <>
              {link("/combat-abilities#strike", "Strike")} the triggering enemy.
            </>
          ),
        }),
    },
    {
      name: "Resilience",
      type: "Maneuver",
      rules: () => (
        <>
          The monster makes an {link("/rules/combat#overcome", "overcome roll")}{" "}
          against one effect on it.
        </>
      ),
      examples: link("/monsters#tough", "Tough"),
    },
    {
      name: "Intercept",
      type: "Reaction",
      rules: () =>
        ability({
          trigger: "The monster sees an ally in its zone take damage.",
          effect: (
            <>
              The monster can {move} next to the ally and take the triggering
              damage instead.
            </>
          ),
        }),
    },
    {
      name: "Protective Reaction",
      type: "Reaction",
      rules: () =>
        ability({
          trigger:
            "The monster sees an attack roll made against an ally within 1 zone.",
          effect: (
            <>
              The triggering attack roll takes {misfortune} against that ally
              only.
            </>
          ),
        }),
      examples: link(
        "/monsters#mountain-giant-geomancer",
        "Mountain Giant Geomancer",
      ),
    },
    {
      name: "Taunting Strike",
      type: "Attack Rider",
      rules: () => (
        <>
          On a success or higher with a {strike}, the target is{" "}
          {link("/conditions#taunted", "taunted")} by the monster (next turn
          ends).
        </>
      ),
      examples: link("/monsters#mummy-guardian", "Mummy Guardian"),
    },
  ],
  Skirmisher: [
    {
      name: "Vanish",
      type: "Maneuver",
      rules: () => (
        <>
          The monster becomes {link("/rules/combat#stealth", "invisible")} (next
          turn ends). Invisibility ends early if the monster uses a hostile
          ability.
        </>
      ),
      examples: link("/monsters#forest-hag", "Forest Hag"),
    },
    {
      name: "Elusive",
      type: "Reaction",
      rules: () =>
        ability({
          trigger: "The monster takes damage.",
          effect: (
            <>
              If the monster has {link("/rules/combat#cover", "cover")}, it can{" "}
              {link("/combat-abilities#hide", "hide")}.
            </>
          ),
        }),
      examples: link("/monsters#legendary-assassin", "Legendary Assassin"),
    },
    {
      name: "Mobile Strike",
      type: "Attack Rider",
      rules: () => (
        <>
          When the monster uses {strike}, it can {move} before or after the
          attack roll as part of the same ability.
        </>
      ),
      examples: link("/monsters#assassin", "Assassin"),
    },
    {
      name: "Teleport",
      type: "Maneuver",
      rules: () =>
        ability({
          keywords: "magical, range",
          target: "1 zone within 1 zone",
          effect: (
            <>
              The monster {link("/rules/combat#special-movement", "teleports")}{" "}
              anywhere within the target zone.
            </>
          ),
        }),
      examples: link("/monsters#spellsword", "Spellsword"),
    },
    {
      name: "Swift Movement",
      type: "Trait",
      rules: () => <>Increase one of the monster’s speeds by 1.</>,
    },
  ],
  Support: [
    {
      name: "Bolster Ally",
      type: "Maneuver",
      rules: (stats) =>
        ability({
          target: "1 ally within 1 zone",
          effect: (
            <>
              The target gains {stats && stats.pb + " "}
              {link("/rules/combat#temporary-hit-points", "temporary HP")}
              {!stats && " equal to the monster’s proficiency bonus"} (scene
              ends).
            </>
          ),
        }),
      examples: link("/monsters#dark-priest", "Dark Priest"),
    },
    {
      name: "Inspiring Aura",
      type: "Trait",
      rules: () => (
        <>Allies in the monster’s zone gain {fortune} to attack rolls.</>
      ),
      examples: link("/monsters#void-herald", "Void Herald"),
    },
    {
      name: "Timely Assistance",
      type: "Reaction",
      rules: () =>
        ability({
          trigger: (
            <>
              The monster sees an ally within 1 zone make an{" "}
              {link("/rules/combat#attack-roll", "attack roll")}.
            </>
          ),
          effect: <>The ally gains {fortune} to the triggering roll.</>,
        }),
    },
    {
      name: "Coordinated Strike",
      type: "Attack Rider",
      rules: () => (
        <>
          On a success or higher with a {strike}, 1 ally in the monster’s zone
          can use their reaction to {move} or {strike}.
        </>
      ),
      examples: link("/monsters#captain", "Captain"),
    },
    {
      name: "Summon Reinforcements",
      type: "Maneuver",
      rules: (stats) =>
        ability({
          keywords: "magical, range",
          duration: "Scene ends",
          effect: (
            <>
              {stats
                ? `The monster summons ${stats.pb} tier ${stats.tier} minions within 1 zone.`
                : "The monster summons minions of its tier within 1 zone. The number summoned equals its proficiency bonus."}{" "}
              At most {stats ? 3 + stats.tier : "3 + its tier"} minions summoned
              by this monster can be active at once. If there’s room for fewer,
              summon only that many.
            </>
          ),
        }),
      examples: link("/monsters#necromancer", "Necromancer"),
    },
  ],
};
