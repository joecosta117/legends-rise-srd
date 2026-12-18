import { useState } from "react";
import { Minus, Plus } from "lucide-react";

type Props = {
  label: string;
  start?: number;
  max?: number;
  health?: boolean;
  onChange?: (value: number) => void;
};
export function Counter({ label, start = 0, max, health, onChange }: Props) {
  const [text, setText] = useState(String(start));
  const value = Number(text);
  const threshold = Math.floor((max ?? 0) / 2);
  const shaken = health && value <= threshold;
  function update(raw: string) {
    const next = Math.max(
      0,
      Math.min(max ?? Number.MAX_SAFE_INTEGER, Math.trunc(Number(raw))),
    );
    setText(raw === "" ? "" : String(next));
    onChange?.(next);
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
          aria-label={"Decrease " + label}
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
            aria-label={label}
            value={text}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => update(e.target.value)}
            onBlur={() => {
              if (!text) update("0");
            }}
          />
          {max !== undefined && <span>/{max}</span>}
        </label>
        <button
          type="button"
          className="button button--tertiary"
          aria-label={"Increase " + label}
          disabled={value === max}
          onClick={() => update(String(value + 1))}
        >
          <Plus size={17} />
        </button>
      </div>
      {health && <progress aria-label="Health" max={max} value={value} />}
    </div>
  );
}
