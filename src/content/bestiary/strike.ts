export type Strike = Readonly<
  { id: string } & (
    | { amount: number; damageType: string; zones?: number }
    | { text: string }
  )
>;

export function strikeText(strike: Strike) {
  if ("text" in strike) return strike.text;
  const range = strike.zones === undefined ? "" : ` (${strike.zones} zones)`;
  return `${strike.amount} ${strike.damageType}${range}`;
}
