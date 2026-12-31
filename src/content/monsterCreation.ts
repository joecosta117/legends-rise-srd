export type Tier = 1 | 2 | 3;
export type Role =
  | "Artillery"
  | "Bruiser"
  | "Disabler"
  | "Skirmisher"
  | "Support"
  | "Tank";
export type Threat = "Minion" | "Minor" | "Standard" | "Major" | "Boss";

// Each damage pair is [at-will, recharge]. Keep the published values explicit.
type Damage = readonly [number, number];
type Attack = "melee" | "range" | "multi" | "range-multi";

type Base = {
  hp: number;
  strong: number;
  weak: number;
  pb: number;
  melee: Damage;
  range: Damage;
  multi: Damage;
};

export const tiers = [1, 2, 3] as const;
export const baseStats: Record<Tier, Base> = {
  1: {
    hp: 10,
    strong: 12,
    weak: 10,
    pb: 2,
    melee: [3, 6],
    range: [2, 5],
    multi: [1, 3],
  },
  2: {
    hp: 26,
    strong: 14,
    weak: 12,
    pb: 4,
    melee: [6, 12],
    range: [4, 10],
    multi: [2, 6],
  },
  3: {
    hp: 48,
    strong: 16,
    weak: 14,
    pb: 6,
    melee: [9, 18],
    range: [6, 15],
    multi: [3, 9],
  },
};

type RoleRule = {
  hp: -1 | 0 | 1; // multiples of PB, before the threat multiplier
  bonus: readonly Attack[];
  guard: number;
  tip: string;
};
export const roles: Record<Role, RoleRule> = {
  Artillery: {
    hp: -1,
    bonus: ["range", "range-multi"],
    guard: 0,
    tip: "Focus on ranged attacks. Keep one melee option for heroes who get close.",
  },
  Bruiser: {
    hp: 1,
    bonus: ["melee"],
    guard: 0,
    tip: "Get into melee, hit hard and use the extra HP to absorb attacks.",
  },
  Disabler: {
    hp: 0,
    bonus: [],
    guard: 0,
    tip: "Limit heroes’ options with conditions, forced movement or battlefield control.",
  },
  Skirmisher: {
    hp: 0,
    bonus: ["melee", "range"],
    guard: 0,
    tip: "Add mobility, such as moving after an attack or turning invisible as a maneuver.",
  },
  Support: {
    hp: 0,
    bonus: [],
    guard: 0,
    tip: "Help allies with healing, temporary HP, bonuses or reactions. Support abilities usually reach 1 zone.",
  },
  Tank: {
    hp: 1,
    bonus: [],
    guard: 2,
    tip: "Protect allies or taunt heroes to draw attacks.",
  },
};

type ThreatRule = {
  hp: number | "PB";
  damage: "tier" | "-tier" | "PB" | null;
  features: number;
  other: string;
};
export const threats: Record<Threat, ThreatRule> = {
  Minion: { hp: "PB", damage: "tier", features: -1, other: "-" },
  Minor: { hp: 0.5, damage: "-tier", features: 0, other: "-" },
  Standard: { hp: 1, damage: null, features: 0, other: "-" },
  Major: { hp: 2, damage: null, features: 1, other: "Two turns per round" },
  Boss: {
    hp: 6,
    damage: "PB",
    features: 1,
    other: "Two turns per round, boss resilience, and boss actions",
  },
};

export const roleNames = Object.keys(roles) as Role[];
export const threatNames = Object.keys(threats) as Threat[];

export const companionRecoveries: Record<Role, number> = {
  Artillery: 4,
  Bruiser: 6,
  Disabler: 5,
  Skirmisher: 5,
  Support: 5,
  Tank: 6,
};

// The reference page and static search index share the same table cells.
export const tierRows = tiers.map((tier) => {
  const b = baseStats[tier];
  return [
    String(tier),
    String(b.hp),
    `${b.strong}, ${b.weak}`,
    "+" + b.pb,
    `melee ${b.melee.join("/")}, range ${b.range.join("/")}, multi ${b.multi.join("/")}`,
  ];
});

export const adjustmentRows = {
  "rules/threat-levels": threatNames.map((name) => {
    const { hp, damage, other } = threats[name];
    return [
      name,
      hp === "PB"
        ? "Equal to their proficiency bonus (PB)"
        : hp === 1
          ? "-"
          : hp === 0.5
            ? "x1/2"
            : "x" + hp,
      damage === "tier"
        ? "Equal to their tier"
        : damage === "-tier"
          ? "Subtract their tier"
          : damage === "PB"
            ? "+PB, or plus their tier for automatic damage"
            : "-",
      other,
    ];
  }),
  "rules/monster-roles": roleNames.map((name) => {
    const { hp, bonus, guard } = roles[name];
    return [
      name,
      hp === 1
        ? "Add PB"
        : hp === -1
          ? "Minus PB"
          : name === "Skirmisher"
            ? "—"
            : "-",
      bonus.length ? "Add tier to " + bonus.join(" and ") + " damage" : "-",
      guard
        ? "+" + guard + " to Guard"
        : name === "Disabler"
          ? "Special attacks impose conditions"
          : "-",
    ];
  }),
};

export function monsterStats(tier: Tier, threat: Threat, selection: Role) {
  const base = baseStats[tier];
  const rule = threats[threat];
  const role = threat === "Minion" ? undefined : selection;
  const profile = role && roles[role];
  const hp =
    rule.hp === "PB"
      ? base.pb
      : (base.hp + (profile?.hp ?? 0) * base.pb) * rule.hp;
  const guardBonus = profile?.guard ?? 0;

  const lowThreat = threat === "Minion" || threat === "Minor";

  function damage(attack: Attack) {
    const multi = attack === "multi" || attack === "range-multi";
    if (rule.damage === "tier")
      return { atWill: multi ? undefined : tier, recharge: undefined };
    const pair = base[multi ? "multi" : attack];
    const threatBonus =
      rule.damage === "PB" ? base.pb : rule.damage === "-tier" ? -tier : 0;
    const bonus = threatBonus + (profile?.bonus.includes(attack) ? tier : 0);
    return {
      atWill: lowThreat && multi ? undefined : pair[0] + bonus,
      recharge: pair[1] + bonus,
    };
  }

  const attacks = [
    { name: "Melee", ...damage("melee") },
    { name: "Range", ...damage("range") },
    { name: "Multi", ...damage("multi") },
  ];
  if (profile?.bonus.includes("range-multi"))
    attacks.push({ name: "Range-multi", ...damage("range-multi") });

  return {
    tier,
    threat,
    role,
    hp,
    pb: base.pb,
    guard: base.strong + guardBonus,
    spirit: base.weak,
    alternateGuard: base.weak + guardBonus,
    alternateSpirit: base.strong,
    features: tier + rule.features,
    automatic: lowThreat ? undefined : threat === "Boss" ? 2 * tier : tier,
    attacks,
    damage,
    tip: profile?.tip,
  };
}

export type MonsterStats = ReturnType<typeof monsterStats>;
