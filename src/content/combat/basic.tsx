import { Link } from "react-router-dom";
import Modifier from "../../components/Modifier";
import type { CombatAbility } from "./types";

export const charge = {
  id: "combat.charge",
  anchor: "charge",
  attackRoll: true,
  card: {
    name: "Charge",
    actType: "Action",
    descriptor: "You rush forward before attacking.",
    frequency: "At-will",
    effect: "Move and end your movement to strike with a melee weapon.",
  },
} as const satisfies CombatAbility;

export const rally = {
  id: "combat.rally",
  anchor: "rally",
  card: {
    name: "Rally",
    actType: "Action",
    descriptor: "You push yourself to stay in the fight longer.",
    frequency: "At-will",
    effect: (
      <span>
        Spend a recovery and{" "}
        <Link className="internal-link" to="/rules/combat#attack-roll">
          attack rolls
        </Link>{" "}
        against you take <Modifier type="mf" count="1" /> (next turn ends). Only
        heroes can use this ability.
      </span>
    ),
  },
} as const satisfies CombatAbility;

export const disrupt = {
  id: "combat.disrupt",
  anchor: "disrupt",
  card: {
    name: "Disrupt",
    actType: "Maneuver",
    descriptor:
      "You attempt to disrupt a foe's focus or composure through deception, intimidation, distraction, or other mundane or magical means.",
    frequency: "At-will",
    keywords: "Range",
    target: "1 creature within your zone",
    defense: "Spirit",
    critical: "hindered (overcome ends)",
    success: (
      <span>
        <Link className="internal-link" to="/conditions#hindered">
          hindered
        </Link>{" "}
        (next turn ends)
      </span>
    ),
  },
} as const satisfies CombatAbility;

export const help = {
  id: "combat.help",
  anchor: "help",
  card: {
    name: "Help",
    actType: "Maneuver",
    descriptor:
      "You aid an ally through encouraging words, a clever insight, magic, or a well timed distraction.",
    frequency: "At-will",
    keywords: "Range",
    target: "1 ally within your zone",
    effect: (
      <span>
        Target gains <Modifier type="f" count="1" /> to their next{" "}
        <Link className="internal-link" to="/rules/combat#attack-roll">
          attack roll
        </Link>{" "}
        or{" "}
        <Link className="internal-link" to="/rules/combat#overcome">
          overcome roll
        </Link>{" "}
        (next turn ends).
      </span>
    ),
  },
} as const satisfies CombatAbility;

export const hide = {
  id: "combat.hide",
  anchor: "hide",
  card: {
    name: "Hide",
    actType: "Maneuver",
    descriptor: "You stealthily fade away from sight.",
    frequency: "At-will",
    requirement: (
      <span>
        You have{" "}
        <Link className="internal-link" to="/rules/combat#cover">
          cover
        </Link>
      </span>
    ),
    effect: (
      <span>
        You become{" "}
        <Link className="internal-link" to="/rules/combat#hidden">
          hidden
        </Link>
      </span>
    ),
  },
} as const satisfies CombatAbility;

export const interact = {
  id: "combat.interact",
  anchor: "interact",
  card: {
    name: "Interact",
    actType: "Maneuver",
    descriptor: "You manipulate nearby scenery or an object.",
    frequency: "At-will",
    effect:
      "You manipulate a part of the terrain or objects, such as pulling out a potion and drinking it, feeding someone a potion, picking up a dropped weapon, switching what weapons you’re wielding, or trying to pick a lock. Quick manipulations only require a free action, such as opening an unlocked door or drawing a weapon already on you.",
  },
} as const satisfies CombatAbility;

export const move = {
  id: "combat.move",
  anchor: "move",
  card: {
    name: "Move",
    actType: "Maneuver",
    descriptor: "You reposition yourself or regain your footing.",
    frequency: "At-will",
    effect: (
      <span>
        You stride up to a number of zones equal to your speed or stand up from{" "}
        <Link className="internal-link" to="/conditions#prone">
          prone
        </Link>
        .
      </span>
    ),
  },
} as const satisfies CombatAbility;

export const overpower = {
  id: "combat.overpower",
  anchor: "overpower",
  card: {
    name: "Overpower",
    actType: "Maneuver",
    descriptor: "With a physical exploit, you throw your foe off balance.",
    frequency: "At-will",
    target: (
      <span>
        1{" "}
        <Link className="internal-link" to="/rules/combat#engaged">
          engaged
        </Link>{" "}
        creature
      </span>
    ),
    keywords: "Melee",
    defense: "Guard",
    damage:
      "(+1 fortune for each size larger you are than the target, or +1 misfortune for each size smaller you are than the target)",
    success: (
      <span>
        Choose one of the following effects: choose an item for the target to
        drop, target falls{" "}
        <Link className="internal-link" to="/conditions#prone">
          prone
        </Link>
        , target is{" "}
        <Link className="internal-link" to="/conditions#seized">
          seized
        </Link>{" "}
        until you let go, or target is pushed within their zone
      </span>
    ),
    critical: "Choose two effects from the success list",
  },
} as const satisfies CombatAbility;

export const study = {
  id: "combat.study",
  anchor: "study",
  card: {
    name: "Study",
    actType: "Maneuver",
    descriptor:
      "You focus your attention on the battlefield to notice anything of interest.",
    frequency: "At-will",
    keywords: "Range",
    target: "1 creature, terrain, or object that you can see",
    effect: (
      <span>
        <span>
          You learn general information about the target as well as one
          significant fact of your choice about the target such as current hit
          points, defenses, resistances or weaknesses, traits, or abilities.
        </span>
      </span>
    ),
  },
} as const satisfies CombatAbility;

export { strike } from "./strike";
