import { useState, useEffect, type ReactNode, type RefObject } from "react";
import { Check, X } from "lucide-react";
import { Counter } from "../../pages/CharacterSheet/Counter";
import { formula, breakdown, type Roll } from "../../pages/CharacterSheet/dice";
import type { useRollPreference, useSharing } from "./sharing";
import "./index.scss";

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

type Sharing = ReturnType<typeof useSharing> & {
  characterName?: ReturnType<typeof useRollPreference<boolean>>;
};
function RollSharing({
  detected,
  mode,
  change,
  unsaved,
  characterName,
}: Sharing) {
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
        {(unsaved || characterName?.unsaved) &&
          " · Preference couldn’t be saved"}
      </small>
      <details>
        <summary>Roll20 Setup{characterName && " & Settings"}</summary>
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
        {mode !== "off" && characterName && (
          <label>
            <input
              type="checkbox"
              checked={characterName.value}
              onChange={(event) => characterName.change(event.target.checked)}
            />
            Include Character Name
          </label>
        )}
      </details>
    </div>
  );
}

export function DiceRoller({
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
  sharing,
  children,
}: {
  bonus: number;
  proficient: boolean;
  setProficient: (value: boolean) => void;
  fortune: number;
  setFortune: (value: number) => void;
  misfortune: number;
  setMisfortune: (value: number) => void;
  latest?: { result: Roll; ability?: string };
  context?: string;
  options: Parameters<typeof formula>[0];
  roll: () => void;
  keepHigher?: () => void;
  sharing: Sharing;
  children?: ReactNode;
}) {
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
      {result && keepHigher && (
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
      {children}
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
      <RollSharing {...sharing} />
    </div>
  );
}
export function DicePanel({
  dialog,
  children,
  collapsible = false,
}: {
  dialog: RefObject<HTMLDialogElement | null>;
  children: ReactNode;
  collapsible?: boolean;
}) {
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
  const popup =
    collapsible && !mobile && "showPopover" in HTMLElement.prototype;
  const canClose = mobile || collapsible;

  return (
    <>
      {canClose && (
        <button
          className="button die floating"
          aria-label="Open dice roller"
          aria-haspopup="dialog"
          popoverTarget={popup ? "gm-dice" : undefined}
          onClick={popup ? undefined : () => dialog.current?.showModal()}
        >
          <Die />
          {!mobile && "GM Roll"}
        </button>
      )}
      <dialog
        ref={dialog}
        id={popup ? "gm-dice" : undefined}
        popover={popup ? "auto" : undefined}
        open={canClose ? undefined : true}
        aria-label="Dice roller"
        onClick={(event) => {
          if (!popup && canClose && event.target === event.currentTarget)
            event.currentTarget.close();
        }}
      >
        <div className="rollerPanel">
          {canClose && (
            <button
              className="button button--tertiary closeRoller"
              aria-label="Close dice roller"
              onClick={() =>
                popup ? dialog.current?.hidePopover() : dialog.current?.close()
              }
            >
              <X />
            </button>
          )}
          {children}
        </div>
      </dialog>
    </>
  );
}
