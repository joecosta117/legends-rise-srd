export const trainingChoice = {
  choose: 1,
  from: ["style", "technique"],
} as const;
export const heroicMana = {
  mana: { 5: 3, 8: 5 },
  spellTiers: { 5: [1], 9: [3] },
} as const;
export const legendaryMana = {
  mana: { 8: 5 },
  spellTiers: { 8: [1, 2] },
} as const;

export const hp10 = (
  <>
    <p>Your hit points increase by +10, and you gain the following features.</p>
  </>
);
export const hp12 = (
  <>
    <p>Your hit points increase by +12, and you gain the following features.</p>
  </>
);
export const hp14 = (
  <>
    <p>Your hit points increase by +14, and you gain the following features.</p>
  </>
);

export const styleTraining = (
  <>
    fighting style. If you already know this style, then learn a technique or
    another fighting style. When you pick a class talent, you can instead learn
    a technique or fighting style.
  </>
);
export const heroicMagic = (
  <>
    If you don’t have mana, then your mana equals 3, increasing to 5 at 8th
    level, and you immediately learn a tier 1 battle spell and later a tier 3
    battle spell at 9th level. When you gain a class talent, you can instead
    learn a magic tradition or battle spell.
  </>
);
export const legendaryMagic = (
  <>
    and a battle spell from that tradition. If you don’t have mana, then your
    mana equals 5, and you learn a tier 1 and tier 2 battle spell. When you gain
    a class talent, you can instead learn a magic tradition or battle spell.
  </>
);
