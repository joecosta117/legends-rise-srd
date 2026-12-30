import { useState } from "react";
import { Check, Hourglass, RotateCcw } from "lucide-react";
import "./countdown.scss";

export default function RescueCountdown({ initial }: { initial: number }) {
  const [count, setCount] = useState({ initial, remaining: initial });
  const { remaining } = count;
  // Changing the party keeps earned progress. Only a correction or reset
  // can reopen a completed rescue.
  if (initial !== count.initial) {
    const progress = count.initial - remaining;
    setCount({
      initial,
      remaining: remaining === 0 ? 0 : Math.max(0, initial - progress),
    });
  }

  function change(delta: number) {
    setCount((current) => ({
      initial,
      remaining: Math.min(initial, Math.max(0, current.remaining + delta)),
    }));
  }

  return (
    <section className="rescue-countdown" aria-label="Rescue countdown">
      <div className="countdown-title">
        <h4>
          <Hourglass aria-hidden size={18} />
          Rescue Countdown
        </h4>
        <button
          type="button"
          className="button button--tertiary"
          aria-label="Reset countdown"
          disabled={remaining === initial}
          onClick={() => setCount({ initial, remaining: initial })}
        >
          <RotateCcw size={16} aria-hidden /> Reset
        </button>
      </div>
      <div className="countdown-body">
        <output aria-live="polite" aria-atomic="true">
          <strong>{remaining}</strong> of {initial} remaining
          {remaining === 0 && (
            <span>
              <Check size={16} aria-hidden /> Rescue complete
            </span>
          )}
        </output>
        <div className="countdown-actions">
          {[-1, -2, 1].map((amount) => (
            <button
              key={amount}
              type="button"
              className={
                "button " +
                (amount < 0 ? "button--primary" : "button--secondary")
              }
              aria-label={
                amount < 0
                  ? `Reduce countdown by ${-amount}`
                  : "Increase countdown by 1"
              }
              disabled={amount < 0 ? remaining === 0 : remaining === initial}
              onClick={() => change(amount)}
            >
              {amount < 0 ? "−" : "+"}
              {Math.abs(amount)}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
