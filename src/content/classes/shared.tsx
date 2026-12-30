import Modifier from "../../components/Modifier";
import ToolTip from "../../components/ToolTip";
import { Link } from "react-router-dom";

export const wardenTaunt = (
  <span>
    The target of your mark prey is also{" "}
    <Link className="internal-link" to="/conditions#taunted">
      taunted
    </Link>{" "}
    by you.
  </span>
);

export const dualPredatorsCommand = (
  <>When you use mark prey, you can command your primal beast.</>
);

export const wardenEquipment = (
  <li>
    <span>
      When choosing your starting equipment, you can choose heavy armor instead
      of light armor and a shield instead of one of your weapons.
    </span>
  </li>
);

export const expandedTraining = (
  <p>
    You learn a technique or{" "}
    <Link className="internal-link" to="/fighting-styles">
      fighting style
    </Link>
    . You can take this class talent multiple times.
  </p>
);

// These values also supply the inline numbers and damage types in the book.
// A major HP bonus is a multiple of the hero's effective PB.
export const elements = {
  air: { resistance: "lightning", fly: 1 },
  earth: { guard: 2, majorHpPerPB: 1 },
  fire: {
    resistance: "fire",
    weakness: "cold",
    strike: "fire",
    critical: "ongoing",
  },
  ice: {
    resistance: "cold",
    weakness: "fire",
    strike: "cold",
    critical: "seized",
  },
  water: {
    swim: 1,
    underwaterBreathing: true,
    resistance: "fire",
    weakness: "cold",
  },
} as const;

export const summons = {
  angels: {
    type: "angel",
    guardAndSpirit: 1,
    allyOvercomeFortune: "1",
    enhancementCondition: "taunted",
    resistance: "holy",
    weakness: "unholy",
    strike: "holy",
  },
  constructs: {
    type: "construct",
    guard: 2,
    resistance: "arcane",
    majorHpPerPB: 1,
  },
  fiends: {
    type: "fiend",
    enhancementCondition: "hindered",
    resistance: "unholy",
    weakness: "holy",
    strike: "unholy",
    majorDamagePerTier: 3,
    nightVision: true,
  },
  shadows: {
    type: "undead",
    coverMisfortune: "2",
    resistance: "necrotic",
    strike: "necrotic",
    nightVision: true,
  },
} as const;

export const adaptations = {
  fly: { fly: 1 },
  climb: { climb: 1 },
  land: { land: 2 },
  swim: { swim: 1, underwaterBreathing: true },
  "night-vision": { nightVision: true },
} as const;

export const minionCaps = { one: 4, two: 5, three: 6 } as const;
export const greaterFamiliar = {
  aberration: { condition: "dazed" },
  fiend: { fly: 1 },
  undead: { surviveAt: 1 },
} as const;

export const summonTalents = {
  explosiveSacrifice: {
    explosion: { damageType: "arcane", perTier: 1, majorMultiplier: 2 },
  },
  supernaturalGrowth: { hugeAtLevel: 8, largeMisfortune: "1" },
  loyalDefender: { majorHpPerPB: 1 },
  rangedCombatant: { farStrikeRange: 3 },
  greaterAngels: { fly: "land", guard: 1 },
  wingedTerrors: { fly: "land", majorDamagePerTier: 4 },
} as const;

export const loyalDefenderReaction = (
  <span>
    You can use your reaction to impose <Modifier type="mf" count="1" /> on an{" "}
    <Link className="internal-link" to="/rules/combat#attack-roll">
      attack roll
    </Link>{" "}
    made by a creature{" "}
    <Link className="internal-link" to="/rules/combat#engaged">
      engaged
    </Link>{" "}
    to one of your summons, provided the target isn't your summons.
  </span>
);

export const spellConduitOrigin = (
  <>You can use a magical ability from your minor and major summons’ place.</>
);

export const auraZone = (
  <>
    When you use conjure summons, you can choose to treat the zone of your major
    summons as a{" "}
    <Link className="internal-link" to="/rules/combat#zone-types">
      dangerous zone
    </Link>
  </>
);

export const auraEnd = (
  <>
    On later turns, when you command your major summons, you can end the aura as
    a free action.
  </>
);

export const jointCommand = (
  <>You can spend one maneuver to command both summons at once.</>
);

export const temporaryHitPoints = (
  <Link className="internal-link" to="/rules/combat#temporary-hit-points">
    temporary hit points
  </Link>
);

export const throesTrigger = (
  <>When one of your summons dies, it explodes in elemental energy, dealing</>
);

export const allyChoice = <>choose an ally within the same zone to gain</>;

export const meleeStrikeInstruction = <>Your major summons can melee strike</>;

export const primalBeastCommands = (
  <p>
    In combat, once per turn, you can use a maneuver to command your primal
    beast to use an action or maneuver, and it uses your reaction. The primal
    beast <ToolTip preset="heals" /> equal to its <ToolTip preset="shakenVal" />{" "}
    when you heal by spending a recovery. When the primal beast is reduced to 0
    hit points, it dies, but you can resummon it at full hit points during a
    short rest by spending a recovery. After a{" "}
    <Link className="internal-link" to="/rules/adventuring#resting">
      safe rest
    </Link>
    , you can freely resummon the primal beast and change the type of primal
    beast.
  </p>
);

export const undeadTrigger = (
  <>
    When your familiar is reduced to 0 hit points, make an{" "}
    <Link className="internal-link" to="/rules/combat#overcome">
      overcome roll
    </Link>
    . On a success, your familiar is instead reduced to
  </>
);

export const undeadExceptions = (
  <>
    hit point. Any damage from a critical success or holy damage ignores this
    feature.
  </>
);

export const aberrationTrigger = (
  <>
    On a successful{" "}
    <Link className="internal-link" to="/combat-abilities#strike">
      strike
    </Link>{" "}
    against your hex target, the target becomes
  </>
);
