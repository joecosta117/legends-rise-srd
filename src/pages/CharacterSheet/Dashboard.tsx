import type { CompanionProfiles } from "../../character/companions";
import type { SheetProps } from "./index";
import { Counter } from "./Counter";
import { useRoller, useSheetRoller, RollerContext } from "./roller";
import { type ReactNode } from "react";
import Defenses from "../../components/Defenses";
import { DicePanel, DiceRoller } from "../../components/DiceRoller";

export function SheetRoller({
  bonus,
  heroName,
  profiles,
  companionTab,
  children,
}: {
  bonus: number;
  heroName: string;
  profiles: CompanionProfiles;
  companionTab: boolean;
  children: ReactNode;
}) {
  const roller = useSheetRoller(bonus, heroName, profiles, companionTab);
  return (
    <RollerContext.Provider value={roller}>{children}</RollerContext.Provider>
  );
}

export function RollerPanel() {
  const roller = useRoller();
  return (
    <DicePanel dialog={roller.dialog}>
      <DiceRoller {...roller} />
    </DicePanel>
  );
}
export function Dashboard({
  hero,
  state,
  setState,
  overrides,
}: SheetProps & { overrides: Partial<{ guard: number; spirit: number }> }) {
  const { maxHP, recoveries, mana, extras = [] } = hero.resources;
  function adjust(
    key: "hp" | "temporaryHP" | "recoveries" | "mana" | "heroPoints",
  ) {
    return (value: number) => setState((prev) => ({ ...prev, [key]: value }));
  }
  return (
    <aside className="dashboard">
      <RollerPanel />
      <div className="resource-key">Resources · Current / Maximum</div>
      <div className="resources">
        <Counter
          label="HP"
          value={state.hp}
          onChange={adjust("hp")}
          max={maxHP}
          health
        />
        <Counter
          label="Temporary HP"
          value={state.temporaryHP}
          onChange={adjust("temporaryHP")}
        />
        <Defenses
          overrides={overrides}
          guard={hero.statistics.guard}
          spirit={hero.statistics.spirit}
        />
        <Counter
          label="Recoveries"
          value={state.recoveries}
          onChange={adjust("recoveries")}
          max={recoveries}
        />
        {mana !== undefined && (
          <Counter
            label="Mana"
            value={state.mana ?? 0}
            onChange={adjust("mana")}
            max={mana}
          />
        )}
        <Counter
          label="Hero Points"
          value={state.heroPoints}
          onChange={adjust("heroPoints")}
        />
        {extras.map(({ id, label, max }) => (
          <Counter
            key={id}
            label={label}
            max={max}
            value={state.extras[id] ?? 0}
            onChange={(value) =>
              setState((prev) => ({
                ...prev,
                extras: { ...prev.extras, [id]: value },
              }))
            }
          />
        ))}
      </div>
    </aside>
  );
}
