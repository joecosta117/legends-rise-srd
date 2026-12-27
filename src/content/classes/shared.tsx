import { Link } from "react-router-dom";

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
