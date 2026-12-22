import { shakenThreshold } from "../../character/model";
import { useState } from "react";
import { Minus, Plus } from "lucide-react";

type Props = {
  label: string;
  context?: string;
  value: number;
  max?: number;
  health?: boolean;
  onChange: (value: number) => void;
};
export function Counter({
  label,
  context,
  value,
  max,
  health,
  onChange,
}: Props) {
  const name = context ? context + " " + label : label;
  const [blank, setBlank] = useState(false);
  const text = blank && value === 0 ? "" : String(value);
  const threshold = shakenThreshold(max ?? 0);
  const shaken = health && value <= threshold;
  function update(raw: string) {
    const next = Math.max(
      0,
      Math.min(max ?? Number.MAX_SAFE_INTEGER, Math.trunc(Number(raw))),
    );
    setBlank(raw === "");
    onChange(next);
  }
  return (
    <div className="counter" data-resource={label} data-shaken={shaken}>
      <span>
        {label}
        {health && (
          <small>{shaken ? "Shaken" : "Shaken at " + threshold}</small>
        )}
      </span>
      <div className="stepper">
        <button
          type="button"
          className="button button--tertiary"
          aria-label={"Decrease " + name}
          disabled={value <= 0}
          onClick={() => update(String(value - 1))}
        >
          <Minus size={17} />
        </button>
        <label className="amount">
          <input
            style={
              max === undefined
                ? undefined
                : { width: Math.max(1, text.length) + "ch" }
            }
            type="number"
            inputMode="numeric"
            min={0}
            max={max}
            aria-label={name}
            aria-description={
              max === undefined ? undefined : "Current value, maximum " + max
            }
            value={text}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => update(e.target.value)}
            onBlur={() => setBlank(false)}
          />
          {max !== undefined && <span>/{max}</span>}
        </label>
        <button
          type="button"
          className="button button--tertiary"
          aria-label={"Increase " + name}
          disabled={value === max}
          onClick={() => update(String(value + 1))}
        >
          <Plus size={17} />
        </button>
      </div>
      {health && (
        <progress
          aria-label={context ? context + " Health" : "Health"}
          max={max}
          value={value}
        />
      )}
    </div>
  );
}
