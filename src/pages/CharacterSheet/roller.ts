import { createContext, use, useRef, useState } from "react";
import { modifiers, rollDice, reroll, type Roll } from "./dice";
import type { SharedAbility } from "./abilityMessage";
import { useRollSharing } from "./beyond20";

export function useSheetRoller(bonus: number, heroName: string) {
  const sharing = useRollSharing(heroName);
  const [proficient, setProficient] = useState(false);
  const [fortune, setFortune] = useState(0);
  const [misfortune, setMisfortune] = useState(0);
  const [latest, setLatest] = useState<{
    source?: string;
    ability?: string;
    result: Roll;
  }>();
  const dialog = useRef<HTMLDialogElement>(null);
  const options = modifiers(proficient ? bonus : 0, fortune, misfortune);
  function roll(power?: SharedAbility & { id: string }) {
    const result = rollDice(
      power ? { ...options, proficiency: bonus } : options,
    );
    setLatest({ source: power?.id, ability: power?.name, result });
    sharing.shareRoll(result, power);
    if (power && dialog.current && !dialog.current.open)
      dialog.current.showModal();
  }
  function keepHigher() {
    if (!latest) return;
    const result = reroll(latest.result);
    setLatest({ ...latest, result });
    sharing.shareRoll(result, latest.ability);
  }
  return {
    sharing,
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
