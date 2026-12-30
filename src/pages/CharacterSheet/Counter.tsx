import { shakenThreshold, validCounter } from "../../character/model";
import { useState } from "react";
import { Minus, Plus } from "lucide-react";

type Props = {
  label: string;
  context?: string;
  value: number;
  max?: number;
  health?: boolean;
  readOnly?: boolean;
  onChange: (value: number) => void;
};
export function Counter({
  label,
  context,
  value,
  max,
  health,
  readOnly = false,
  onChange,
}: Props) {
  const name = context ? context + " " + label : label;
  const [blank, setBlank] = useState(false);
  const text = blank && value === 0 ? "" : String(value);
  const threshold = shakenThreshold(max ?? 0);
  const shaken = health && value <= threshold;
  // Native arrow keys and buttons must both spend a recorded surplus one
  // point at a time, without allowing it to increase.
  const limit = Math.max(
    value,
    Math.min(max ?? Infinity, Number.MAX_SAFE_INTEGER),
  );
  const inlineMax = max !== undefined && text.length + String(max).length <= 6;
  function update(raw: string) {
    const entered = Number(raw);
    if (!Number.isFinite(entered)) return;
    const next = Math.max(0, Math.min(limit, Math.trunc(entered)));
    // A custom maximum can be fractional even when the input is whole.
    if (!validCounter(next)) return;
    setBlank(raw === "");
    onChange(next);
  }
  const heading = (
    <span>
      {label}
      {health && <small>{shaken ? "Shaken" : "Shaken at " + threshold}</small>}
      {max !== undefined && !inlineMax && <small> Maximum {max}</small>}
      {max !== undefined && !validCounter(max) && (
        <small role="status">
          {" "}
          {max < 0 || max > Number.MAX_SAFE_INTEGER
            ? "Maximum outside the counter range."
            : "Fractional maximum. Track whole points."}
        </small>
      )}
    </span>
  );
  if (readOnly)
    return (
      <div className="counter" data-resource={label} data-shaken={shaken}>
        {heading}
        <div className="stepper">
          <span className="amount counter-value">
            {text}
            {inlineMax && <span>/{max}</span>}
          </span>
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
  return (
    <div className="counter" data-resource={label} data-shaken={shaken}>
      {heading}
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
              inlineMax ? { width: Math.max(1, text.length) + "ch" } : undefined
            }
            type="number"
            inputMode="numeric"
            min={0}
            max={limit}
            aria-label={name}
            aria-description={
              max === undefined ? undefined : "Current value, maximum " + max
            }
            value={text}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              if (!e.currentTarget.validity.badInput)
                update(e.currentTarget.value);
            }}
            onBlur={() => setBlank(false)}
          />
          {inlineMax && <span>/{max}</span>}
        </label>
        <button
          type="button"
          className="button button--tertiary"
          aria-label={"Increase " + name}
          disabled={value + 1 > limit}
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
