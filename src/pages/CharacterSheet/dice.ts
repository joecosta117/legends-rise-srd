export function modifiers(
  proficiency: number,
  fortune: number,
  misfortune: number,
) {
  const net = fortune - misfortune;
  // Opposing counts cancel before the single remaining die is capped.
  const sides = net === 0 ? 0 : Math.min(12, 2 + 2 * Math.abs(net));
  return { proficiency, sides, sign: Math.sign(net) };
}
type Modifiers = ReturnType<typeof modifiers>;
function die(sides: number) {
  return Math.floor(Math.random() * sides) + 1;
}
export function rollDice(options: Modifiers) {
  const original = die(20);
  const extra = options.sides ? die(options.sides) : 0;
  return {
    ...options,
    original,
    extra,
    kept: original,
    rerolls: [] as number[],
    total: original + options.proficiency + options.sign * extra,
  };
}
export type Roll = ReturnType<typeof rollDice>;
export function reroll(previous: Roll): Roll {
  const next = die(20);
  const kept = Math.max(previous.kept, next);
  return {
    ...previous,
    rerolls: [...previous.rerolls, next],
    kept,
    total: kept + previous.proficiency + previous.sign * previous.extra,
  };
}
function bonus(value: number) {
  return value < 0 ? " − " + Math.abs(value) : value ? " + " + value : "";
}
export function formula({ proficiency, sign, sides }: Modifiers) {
  return (
    "1d20" +
    bonus(proficiency) +
    (sides ? (sign > 0 ? " + " : " − ") + "1d" + sides : "")
  );
}
export function breakdown(roll: Roll, brackets: "()" | "[]" = "()") {
  const [open, close] = brackets;
  const dice = [roll.original, ...roll.rerolls].join(", ");
  return (
    "d20 " +
    open +
    dice +
    close +
    (roll.rerolls.length ? " → " + roll.kept : "") +
    bonus(roll.proficiency) +
    (roll.sides
      ? (roll.sign > 0 ? " + " : " − ") +
        "d" +
        roll.sides +
        " " +
        open +
        roll.extra +
        close
      : "")
  );
}
