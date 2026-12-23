import type { Tier } from "./monsterCreation";

export const minionsPerAdversary = { 1: 4, 2: 5, 3: 6 } as const;
export const minorsPerAdversary = 2;
export const majorValue = 2;
export const bossValue = 6;

const thresholds = { easy: 0.5, hardTarget: 1.5, maximum: 2 };

export const bossParty = {
  halfHP: 2,
  quarterOff: 3,
  typical: 4,
  thirdTurn: 6,
  fourthTurn: 8,
};

export function bossAdvice(heroes: number) {
  if (heroes < bossParty.halfHP)
    return "The rules give no solo boss adjustment for one hero.";
  if (heroes === bossParty.halfHP) return "Halve the boss’s hit points.";
  if (heroes === bossParty.quarterOff)
    return "Reduce the boss’s hit points by one fourth.";
  if (heroes < bossParty.thirdTurn) return "Use the boss as written.";
  const adjustment =
    heroes < bossParty.fourthTurn
      ? "Increase the boss’s hit points by one third and give it a third turn each round."
      : "Double the boss’s hit points and give it a fourth turn each round.";
  return (
    adjustment + " Alternatively, leave the boss unchanged and add lackeys."
  );
}

// Count in whole units so sixths and halves compare exactly at boundaries.
export function encounter(
  tier: Tier,
  heroes: number,
  counts: Record<ThreatLabel, number>,
) {
  const group = minionsPerAdversary[tier];
  const unit = group * minorsPerAdversary;
  const contributions = {
    Minions: counts.Minions * minorsPerAdversary,
    Minors: counts.Minors * group,
    Standards: counts.Standards * unit,
    Majors: counts.Majors * majorValue * unit,
    Bosses: counts.Bosses * bossValue * unit,
  };
  const total = Object.values(contributions).reduce((sum, n) => sum + n, 0);
  const party = heroes * unit;
  const exceedsMaximum = total > party * thresholds.maximum;
  function format(n: number) {
    const whole = Math.floor(n / unit);
    const remainder = n % unit;
    if (!remainder) return String(whole);
    let divisor = remainder;
    while (unit % divisor || remainder % divisor) divisor--;
    return (
      (whole ? whole + " " : "") + remainder / divisor + "/" + unit / divisor
    );
  }
  return {
    contribution: (label: ThreatLabel) => format(contributions[label]),
    total: format(total),
    difficulty: exceedsMaximum ? "Exceeds Maximum" : difficulty(total, party),
    veryDangerous: total > party * thresholds.hardTarget,
    exceedsMaximum,
    missingMinions: (group - (counts.Minions % group)) % group,
    unpairedMinor: counts.Minors % minorsPerAdversary !== 0,
  };
}

function difficulty(total: number, party: number) {
  if (!total) return "No threats";
  if (total < party * thresholds.easy) return "Below Easy";
  if (total < party) return "Easy";
  if (total === party) return "Medium";
  return "Hard";
}

export const threatLabels = [
  "Minions",
  "Minors",
  "Standards",
  "Majors",
  "Bosses",
] as const;
type ThreatLabel = (typeof threatLabels)[number];

// Inline values used by the published page and its static search excerpts.
export const encounterValues = {
  minions1: minionsPerAdversary[1],
  minions2: minionsPerAdversary[2],
  minions3: minionsPerAdversary[3],
  majorValue,
  bossValue,
  halfHP: bossParty.halfHP,
  quarterOff: bossParty.quarterOff,
  typical: `${bossParty.typical}-${bossParty.thirdTurn - 1}`,
  thirdTurn: `${bossParty.thirdTurn}-${bossParty.fourthTurn - 1}`,
  fourthTurn: bossParty.fourthTurn,
};
