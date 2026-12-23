import { useState } from "react";
import { Minus, Plus, Swords } from "lucide-react";
import Dropdown from "../../components/Dropdown";
import {
  bossAdvice,
  encounter,
  threatLabels,
} from "../../content/encounterRules";
import { tiers, type Tier } from "../../content/monsterCreation";

const defaults = {
  Heroes: 4,
  Minions: 0,
  Minors: 0,
  Standards: 0,
  Majors: 0,
  Bosses: 0,
};

export default function EncounterCalculator() {
  const [tier, setTier] = useState<Tier>(1);
  const [counts, setCounts] = useState(defaults);
  const [emptyField, setEmptyField] = useState<keyof typeof defaults>();
  const result = encounter(tier, counts.Heroes, counts);
  function quantity(label: keyof typeof defaults) {
    const value = counts[label];
    const min = label === "Heroes" ? 1 : 0;
    function change(n: number) {
      if (
        Number.isSafeInteger(n) &&
        n >= min &&
        // Reserve precision for the combined budget in fractional units.
        n <= Number.MAX_SAFE_INTEGER / 1024
      )
        setCounts({ ...counts, [label]: n });
    }
    return (
      <div className="quantity">
        <button
          type="button"
          className="button button--secondary"
          aria-label={`Decrease ${label}`}
          disabled={value === min}
          onClick={() => change(value - 1)}
        >
          <Minus size={16} />
        </button>
        <input
          className="field-control"
          type="number"
          inputMode="numeric"
          min={min}
          aria-label={label}
          value={emptyField === label ? "" : value}
          onFocus={(e) => e.currentTarget.select()}
          onBlur={() => setEmptyField(undefined)}
          onChange={(e) => {
            const raw = e.currentTarget.value;
            setEmptyField(raw === "" ? label : undefined);
            change(Math.max(min, Number(raw)));
          }}
        />
        <button
          type="button"
          className="button button--secondary"
          aria-label={`Increase ${label}`}
          onClick={() => change(value + 1)}
        >
          <Plus size={16} />
        </button>
      </div>
    );
  }
  return (
    <section className="encounter-calculator" aria-label="Encounter Calculator">
      <h3>
        <Swords size={19} aria-hidden />
        Encounter Calculator
      </h3>
      <p>Enter your party and threats to check combat difficulty.</p>
      <div className="party">
        <div>
          <span className="field-label">Heroes</span>
          {quantity("Heroes")}
        </div>
        <Dropdown
          type="tier"
          label="Party Tier"
          startLabel="1"
          selected={String(tier)}
          items={tiers.map((t) => ({
            label: String(t),
            onClick: () => setTier(t),
          }))}
        />
      </div>
      <div className="threat-row labels">
        <span>Threat</span>
        <span>Quantity</span>
        <span>Adversaries</span>
      </div>
      {threatLabels.map((label) => (
        <div className="threat-row" key={label}>
          <span>{label}</span>
          {quantity(label)}
          <span aria-label={label + " adversaries"}>
            {result.contribution(label)}
          </span>
        </div>
      ))}
      <div role="status" aria-atomic="true">
        <dl>
          <div>
            <dt>Total Adversaries</dt>
            <dd>{result.total}</dd>
          </div>
          <div>
            <dt>Difficulty</dt>
            <dd>{result.difficulty}</dd>
          </div>
        </dl>
        {result.veryDangerous && (
          <div className="encounter-warning">
            {result.exceedsMaximum && (
              <p>
                This encounter exceeds the maximum recommended number of
                adversaries and is outside the supported encounter balancing
                guidelines.
              </p>
            )}
            <strong>Very Dangerous</strong>
            <p>
              Exceptionally dangerous encounter. Generally reserve encounters of
              this difficulty for climactic battles that end a story arc or
              campaign.
            </p>
            {tier === 1 && (
              <p>
                Exercise particular caution with tier 1 heroes, as they have
                fewer abilities to overcome overwhelming threats.
              </p>
            )}
          </div>
        )}
        {!!result.missingMinions && (
          <p>
            Add {result.missingMinions} more{" "}
            {result.missingMinions === 1 ? "minion" : "minions"} to complete the
            group.
          </p>
        )}
        {result.unpairedMinor && (
          <p>Add one more minor to complete the pair.</p>
        )}
        {!!counts.Bosses && (
          <p>
            <strong>Solo boss guidance.</strong> {bossAdvice(counts.Heroes)}
          </p>
        )}
      </div>
      <div className="notes">
        Use threats of the heroes’ tier. Count Standard and Major hazards in
        their respective categories. Exclude creatures summoned by threat
        abilities.
      </div>
      <button
        type="button"
        className="button button--tertiary"
        onClick={() => {
          setEmptyField(undefined);
          setCounts(defaults);
          setTier(1);
        }}
      >
        Reset
      </button>
    </section>
  );
}
