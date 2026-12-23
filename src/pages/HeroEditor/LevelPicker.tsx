import { useState } from "react";
import Dropdown from "../../components/Dropdown";
import { normalLevelLimit } from "../../character/progression";
import { mythicRules } from "./sections";

export function PermissionReminder() {
  return (
    <p>
      With your GM's permission, you can advance beyond level 10. Each
      additional level grants one mythical talent instead of normal level
      progression.{" "}
      <a
        className="internal-link"
        target="_blank"
        rel="noopener noreferrer"
        href={mythicRules}
      >
        Optional Rule: Mythic Levels
      </a>
    </p>
  );
}

export default function LevelPicker({
  level,
  change,
}: {
  level: number;
  change: (level: number) => void;
}) {
  const mythic = level > normalLevelLimit;
  const [higher, setHigher] = useState(mythic);
  const [value, setValue] = useState(
    String(mythic ? level : normalLevelLimit + 1),
  );
  const next = Number(value);
  return (
    <>
      <Dropdown
        label="Level"
        type="level"
        startLabel="1"
        selected={mythic ? "11+" : String(level)}
        items={[
          ...Array.from({ length: normalLevelLimit }, (_, i) => ({
            label: String(i + 1),
            onClick: () => {
              if (level !== i + 1) change(i + 1);
              else setHigher(false);
            },
          })),
          { label: "11+", onClick: () => setHigher(true) },
        ]}
      />
      {higher && (
        <div style={{ gridColumn: "1 / -1" }}>
          {!mythic && <PermissionReminder />}
          <form
            className="mythic-level"
            onSubmit={(e) => {
              e.preventDefault();
              if (
                Number.isSafeInteger(next) &&
                next > normalLevelLimit &&
                next !== level
              )
                change(next);
            }}
          >
            <label>
              <span className="field-label">Mythic Level</span>
              <input
                required
                className="field-control"
                type="number"
                inputMode="numeric"
                min={normalLevelLimit + 1}
                max={Number.MAX_SAFE_INTEGER}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            </label>
            <button
              className="button button--secondary"
              disabled={next === level}
            >
              Apply Level
            </button>
          </form>
        </div>
      )}
    </>
  );
}
