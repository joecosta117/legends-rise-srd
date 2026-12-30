import type { CompanionProfiles } from "../../character/companions";
import type { SheetProps } from "./index";
import { Counter } from "./Counter";
import { breakdown } from "./dice";
import { useRoller, useSheetRoller, RollerContext } from "./roller";
import { type ReactNode } from "react";
import Defenses from "../../components/Defenses";
import { DicePanel, DiceRoller, Die } from "../../components/DiceRoller";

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

export function RollerPanel({ readOnly = false }: { readOnly?: boolean }) {
  const roller = useRoller();
  if (readOnly) {
    const result = roller.latest?.result;
    return (
      <DicePanel dialog={roller.dialog}>
        <div className="roller">
          <div className="rollLine">
            <button
              type="button"
              className="button die"
              aria-label="Roll d20"
              onClick={() => roller.roll()}
            >
              <Die />
            </button>
            <output aria-label="Result">
              {result?.total ?? "—"}
              <small>{result ? breakdown(result) : "Roll d20"}</small>
            </output>
          </div>
          {result && (
            <button
              type="button"
              className="button button--secondary reroll"
              onClick={roller.keepHigher}
            >
              Reroll d20 <small>Keep higher</small>
            </button>
          )}
        </div>
      </DicePanel>
    );
  }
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
  readOnly = false,
}: SheetProps & { overrides: Partial<{ guard: number; spirit: number }> }) {
  const { maxHP, recoveries, mana, extras = [] } = hero.resources;
  function adjust(
    key: "hp" | "temporaryHP" | "recoveries" | "mana" | "heroPoints",
  ) {
    return (value: number) => setState((prev) => ({ ...prev, [key]: value }));
  }
  return (
    <aside className="dashboard">
      <RollerPanel readOnly={readOnly} />
      <div className="resource-key">Resources · Current / Maximum</div>
      <div className="resources">
        <Counter
          label="HP"
          value={state.hp}
          onChange={adjust("hp")}
          max={maxHP}
          health
          readOnly={readOnly}
        />
        <Counter
          label="Temporary HP"
          value={state.temporaryHP}
          onChange={adjust("temporaryHP")}
          readOnly={readOnly}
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
          readOnly={readOnly}
        />
        {mana !== undefined && (
          <Counter
            label="Mana"
            value={state.mana ?? 0}
            onChange={adjust("mana")}
            max={mana}
            readOnly={readOnly}
          />
        )}
        <Counter
          label="Hero Points"
          value={state.heroPoints}
          onChange={adjust("heroPoints")}
          readOnly={readOnly}
        />
        {extras.map(({ id, label, max }) => (
          <Counter
            key={id}
            label={label}
            max={max}
            value={state.extras[id] ?? 0}
            readOnly={readOnly}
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
