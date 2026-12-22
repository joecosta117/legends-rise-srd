import type { CompanionProfiles } from "../../character/companions";
import type { SheetProps } from "./index";
import { Counter } from "./Counter";
import { formula, breakdown } from "./dice";
import { useRoller, useSheetRoller, RollerContext } from "./roller";
import { useState, useEffect, type ReactNode } from "react";
import Defenses from "../../components/Defenses";
import { X, Check } from "lucide-react";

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

export function Die() {
  return (
    <svg viewBox="0 0 60 64" width="54" height="58" aria-hidden="true">
      <path fill="currentColor" d="M30 1 58 17V47L30 63 2 47V17Z" />
      <path
        stroke="#30271b"
        strokeWidth="1.6"
        fill="none"
        d="M30 2 13 42 57 17 30 11 3 17 13 42 47 42 57 17M47 42 30 2M3 17 47 42 30 62 13 42 2 47M47 42 58 47"
      />
      <path
        fill="currentColor"
        stroke="#30271b"
        strokeWidth="1.6"
        d="M30 11 13 42H47Z"
      />
      <text
        x="30"
        y="37"
        textAnchor="middle"
        fontSize="14"
        fontWeight="bold"
        fill="#242424"
      >
        20
      </text>
    </svg>
  );
}

function RollSharing() {
  const {
    sharing: { detected, mode, change, unsaved },
  } = useRoller();
  return (
    <div className="rollSharing">
      <label>
        <input
          type="checkbox"
          checked={mode !== "off"}
          onChange={(event) => change(event.target.checked ? "card" : "off")}
        />
        Share Rolls with Roll20
      </label>
      <small role="status">
        {detected
          ? "Beyond20 detected"
          : "Beyond20 not detected · Local rolls only"}
        {unsaved && " · Preference couldn’t be saved"}
      </small>
      <details>
        <summary>Roll20 Setup</summary>
        <ol>
          <li>
            <a
              href="https://beyond20.here-for-more.info/install"
              target="_blank"
              rel="noopener noreferrer"
            >
              Install Beyond20
            </a>{" "}
            in your browser.
          </li>
          <li>
            In Beyond20’s advanced options, add <code>{location.origin}/*</code>{" "}
            to custom domains. Select Apply, allow access and reload this page.
          </li>
          <li>
            Keep your Roll20 campaign open in this browser. In Beyond20 on that
            tab, choose This Specific Tab and check any other forwarding
            settings.
          </li>
          <li>
            Enable sharing for this browser. Check public chat to confirm
            delivery.
          </li>
        </ol>
        {mode !== "off" && (
          <label>
            <input
              type="checkbox"
              checked={mode === "text"}
              onChange={(event) =>
                change(event.target.checked ? "text" : "card")
              }
            />
            Use Plain Text
          </label>
        )}
      </details>
    </div>
  );
}

function DiceRoller() {
  const {
    bonus,
    proficient,
    setProficient,
    fortune,
    setFortune,
    misfortune,
    setMisfortune,
    latest,
    context,
    options,
    roll,
    keepHigher,
  } = useRoller();
  const result = latest?.result;
  return (
    <div className="roller">
      <div className="rollLine">
        <button
          className="button die"
          aria-label="Roll d20"
          onClick={() => roll()}
        >
          <Die />
        </button>
        <output aria-label="Result">
          {result?.total ?? "—"}
          <small>{result ? breakdown(result) : "Roll d20"}</small>
        </output>
      </div>
      {context && latest?.ability && (
        <small className="resource-key rollOrigin">{latest.ability}</small>
      )}
      {result && (
        <button
          className="button button--secondary reroll"
          onClick={keepHigher}
        >
          Reroll d20 <small>Keep higher</small>
        </button>
      )}
      <div className="formulaPreview">
        Next roll <b>{formula(options)}</b>
      </div>
      <button
        type="button"
        className={
          "button proficiency " +
          (proficient ? "button--primary" : "button--secondary")
        }
        aria-pressed={proficient}
        onClick={() => setProficient(!proficient)}
      >
        <Check size={17} aria-hidden />
        Proficient ({bonus >= 0 ? "+" : ""}
        {bonus})
      </button>
      {context && (
        <div className="resource-key" key={context}>
          {context} modifiers
        </div>
      )}
      <Counter
        key={context + "fortune"}
        label="Fortune"
        value={fortune}
        onChange={setFortune}
      />
      <Counter
        key={context + "misfortune"}
        label="Misfortune"
        value={misfortune}
        onChange={setMisfortune}
      />
      <RollSharing />
    </div>
  );
}
export function RollerPanel() {
  const { dialog } = useRoller();
  const [mobile, setMobile] = useState(
    () => matchMedia("(max-width: 899px)").matches,
  );
  useEffect(() => {
    const query = matchMedia("(max-width: 899px)");
    const update = () => {
      // React controls the desktop open attribute. Only close a mobile
      // modal here, including when media changes are batched by the browser.
      if (dialog.current?.matches(":modal")) dialog.current.close();
      setMobile(query.matches);
    };
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [dialog]);

  return (
    <>
      {mobile && (
        <button
          className="button die floating"
          aria-label="Open dice roller"
          onClick={() => dialog.current?.showModal()}
        >
          <Die />
        </button>
      )}
      <dialog
        ref={dialog}
        open={mobile ? undefined : true}
        aria-label="Dice roller"
        onClick={(event) => {
          if (mobile && event.target === event.currentTarget)
            event.currentTarget.close();
        }}
      >
        <div className="rollerPanel">
          {mobile && (
            <form method="dialog">
              <button
                className="button button--tertiary closeRoller"
                aria-label="Close dice roller"
              >
                <X />
              </button>
            </form>
          )}
          <DiceRoller />
        </div>
      </dialog>
    </>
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
