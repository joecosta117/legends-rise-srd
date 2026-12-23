// Class companions only. The reference and sheet share the same scaling
// terms. No current HP, hero stats or active summons belong in this module.
export const beastTypes = ["air", "water", "land"] as const;
export const familiarTypes = ["aberration", "fiend", "undead"] as const;

export const beastSpeeds = {
  air: { fly: 1 },
  water: { swim: 1 },
} as const;

export const familiarResistances = {
  fiend: "unholy",
  undead: "necrotic",
  aberration: "psychic",
} as const satisfies Record<(typeof familiarTypes)[number], string>;
export const familiarWeakness = {
  damageType: "holy",
  types: ["fiend", "undead"],
} as const;

const base = {
  size: "Medium",
  guard: 10,
  spirit: 8,
  land: 1,
  melee: { amount: "PB", type: "physical" },
} as const;
const summon = {
  ...base,
  type: "Creature (type determined by your subclass)",
} as const;

export const companions = {
  minor: {
    ...summon,
    name: "Minor Summons",
    hp: "PB",
    melee: { amount: 1, type: "physical" },
  },
  major: { ...summon, name: "Major Summons", hp: 10 },
  beast: { ...base, name: "Primal Beast", type: "Animal", hp: 8 },
  empowered: {
    ...base,
    name: "Empowered Familiar",
    type: "Aberration, Fiend, or Undead (same as your familiar)",
    hp: 8,
  },
} as const;

// A numeric HP or melee amount is per hero tier. Preserve the original
// location of the PB abbreviation in each published block.
function bookBlock(key: keyof typeof companions) {
  const { name, size, type, hp, guard, spirit, melee } = companions[key];
  const pb = "your proficiency bonus (PB)";
  return {
    name,
    type: size + " " + type,
    hp: hp === "PB" ? pb : hp + " per your tier",
    guard: guard + " + " + (key === "major" || key === "empowered" ? pb : "PB"),
    spirit: spirit + " + PB",
    pb: "PB",
    basicMelee:
      melee.amount +
      " " +
      melee.type +
      (melee.amount === "PB" ? "" : " per tier"),
    summons: true,
  };
}

export const companionBlocks = {
  minor: bookBlock("minor"),
  major: bookBlock("major"),
  beast: {
    ...bookBlock("beast"),
    speeds: `fly ${beastSpeeds.air.fly} (Air only), swim ${beastSpeeds.water.swim} (Water only)`,
  },
  empowered: {
    ...bookBlock("empowered"),
    resistances: Object.entries(familiarResistances)
      .map(([type, damage]) => `${damage} (${type} only)`)
      .join(", "),
    weaknesses: `${familiarWeakness.damageType} (${familiarWeakness.types.join(" and ")} only)`,
  },
};
