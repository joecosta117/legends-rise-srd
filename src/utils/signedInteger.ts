export function signed(value: number) {
  return value > 0 ? "+" + value : String(value);
}

// An empty adjustment restores the base value. Keep invalid edits distinct.
export function parseAdjustment(input: string) {
  const raw = input.trim().replace(/^−/, "-");
  if (!raw) return 0;
  const value = Number(raw);
  return /^[+-]?\d+$/.test(raw) && Number.isSafeInteger(value)
    ? value
    : undefined;
}
