import { createContext, use, useRef, useState } from "react";
import { modifiers, rollDice, reroll, type Roll } from "./dice";
import type { CompanionProfiles } from "../../character/companions";
import { abilityTitle, type SharedAbility } from "./abilityMessage";
import { useRollSharing } from "./beyond20";

function useCounts() {
  const [fortune, setFortune] = useState(0);
  const [misfortune, setMisfortune] = useState(0);
  return { fortune, setFortune, misfortune, setMisfortune };
}

// A learned power can have separate attacks but only one expenditure.
export function rollSource(power: SharedAbility & { id: string }) {
  return power.attacker ? power.attacker + ":" + power.id : power.id;
}

export function useSheetRoller(
  bonus: number,
  heroName: string,
  profiles: CompanionProfiles,
  companionTab: boolean,
) {
  const sharing = useRollSharing(heroName);
  const [proficient, setProficient] = useState(false);
  const hero = useCounts();
  const companion = useCounts();
  const eligible = Object.keys(profiles).length > 0;
  const counts = eligible && companionTab ? companion : hero;
  const [latest, setLatest] = useState<{
    source?: string;
    ability?: string;
    attack?: SharedAbility;
    result: Roll;
  }>();
  const dialog = useRef<HTMLDialogElement>(null);
  const options = modifiers(
    proficient ? bonus : 0,
    counts.fortune,
    counts.misfortune,
  );
  function roll(power?: SharedAbility & { id: string; attackBonus?: number }) {
    // The tab controls manual dice. The attacking creature controls power rolls
    // even when the player activates an enhancement from Combat or Hero.
    const actor = power?.attacker ? companion : hero;
    const result = rollDice(
      power
        ? modifiers(power.attackBonus ?? bonus, actor.fortune, actor.misfortune)
        : options,
    );
    const ability = power
      ? abilityTitle(power)
      : counts === companion
        ? "Companions - d20 Roll"
        : undefined;
    setLatest({
      source: power && rollSource(power),
      ability,
      attack: power,
      result,
    });
    sharing.shareRoll(result, power ?? ability);
    if (power && dialog.current && !dialog.current.open)
      dialog.current.showModal();
  }
  function keepHigher() {
    if (!latest) return;
    const result = reroll(latest.result);
    setLatest({ ...latest, result });
    sharing.shareRoll(result, latest.attack ?? latest.ability);
  }
  return {
    sharing,
    bonus,
    proficient,
    setProficient,
    ...counts,
    profiles,
    context: eligible
      ? counts === companion
        ? "Companion"
        : "Hero"
      : undefined,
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
