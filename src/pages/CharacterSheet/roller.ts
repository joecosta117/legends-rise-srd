import { createContext, use, useRef, useState } from "react";
import { modifiers, rollDice, reroll, type Roll } from "./dice";

export function useSheetRoller(bonus: number) {
  const [proficient, setProficient] = useState(false);
  const [fortune, setFortune] = useState(0);
  const [misfortune, setMisfortune] = useState(0);
  const [latest, setLatest] = useState<{ source?: string; result: Roll }>();
  const dialog = useRef<HTMLDialogElement>(null);
  const options = modifiers(proficient ? bonus : 0, fortune, misfortune);
  function roll(source?: string) {
    setLatest({
      source,
      result: rollDice(source ? { ...options, proficiency: bonus } : options),
    });
    if (source && dialog.current && !dialog.current.open)
      dialog.current.showModal();
  }
  function keepHigher() {
    if (latest) setLatest({ ...latest, result: reroll(latest.result) });
  }
  return {
    bonus,
    proficient,
    setProficient,
    fortune,
    setFortune,
    misfortune,
    setMisfortune,
    latest,
    options,
    roll,
    keepHigher,
    dialog,
  };
}

export const RollerContext = createContext<ReturnType<
  typeof useSheetRoller
> | null>(null);

export function useRoller() {
  const roller = use(RollerContext);
  if (!roller) throw new Error("Missing sheet roller");
  return roller;
}
