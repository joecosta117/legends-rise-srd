import type { SheetProps } from "./index";
import { Counter } from "./Counter";
import {
  modifiers,
  formula,
  rollDice,
  reroll,
  breakdown,
  type Roll,
} from "./dice";
import { useState, useRef, useEffect } from "react";
import { X, Shield, Sparkles, Check } from "lucide-react";

function Die() {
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

function Defenses({
  guard,
  spirit,
}: Pick<SheetProps["hero"]["statistics"], "guard" | "spirit">) {
  return (
    <div className="defenses">
      <span className="guard">
        <Shield aria-hidden size={18} /> Guard <strong>{guard}</strong>
      </span>
      <span className="spirit">
        <Sparkles aria-hidden size={18} /> Spirit <strong>{spirit}</strong>
      </span>
    </div>
  );
}

function DiceRoller({ bonus }: { bonus: number }) {
  const [proficient, setProficient] = useState(false);
  const [fortune, setFortune] = useState(0);
  const [misfortune, setMisfortune] = useState(0);
  const [result, show] = useState<Roll>();
  const options = modifiers(proficient ? bonus : 0, fortune, misfortune);
  return (
    <div className="roller">
      <div className="rollLine">
        <button
          className="button die"
          aria-label="Roll d20"
          onClick={() => show(rollDice(options))}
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
          className="button button--secondary reroll"
          onClick={() => show(reroll(result))}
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
        Proficient (+{bonus})
      </button>
      <Counter label="Fortune" value={fortune} onChange={setFortune} />
      <Counter label="Misfortune" value={misfortune} onChange={setMisfortune} />
    </div>
  );
}
export function Dashboard({ hero, state, setState }: SheetProps) {
  const { maxHP, recoveries, mana, extras = [] } = hero.resources;
  function adjust(
    key: "hp" | "temporaryHP" | "recoveries" | "mana" | "heroPoints",
  ) {
    return (value: number) => setState((prev) => ({ ...prev, [key]: value }));
  }
  const dialog = useRef<HTMLDialogElement>(null);
  const [mobile, setMobile] = useState(
    () => matchMedia("(max-width: 899px)").matches,
  );
  useEffect(() => {
    const query = matchMedia("(max-width: 899px)");
    const update = () => {
      dialog.current?.close();
      setMobile(query.matches);
    };
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <aside className="dashboard">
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
          <DiceRoller bonus={hero.progression.proficiencyBonus} />
        </div>
      </dialog>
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
