import { useState } from "react";
import {
  statLabels,
  type HeroDraft,
  type Adjustments,
} from "../../character/drafts";
import { changeAdjustments, type ProjectStats } from "../../character/resolve";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";

type Stat = keyof typeof statLabels;
const stats = Object.keys(statLabels) as Stat[];
function signed(value: number) {
  return value > 0 ? "+" + value : String(value);
}

export default function StatAdjustments({
  draft,
  project,
  save,
}: {
  draft: HeroDraft;
  project: ProjectStats;
  save: (draft: HeroDraft) => void;
}) {
  const [fields, setFields] = useState<Partial<Record<Stat, string>>>({});
  const [notes, setNotes] = useState(draft.adjustments?.notes ?? "");
  const changes: Adjustments = {};
  if (notes) changes.notes = notes;
  let invalid = false;
  for (const key of stats) {
    const raw = fields[key]?.trim().replace(/^−/, "-");
    const value =
      raw === undefined ? (draft.adjustments?.[key] ?? 0) : Number(raw);
    if ((raw && !/^[+-]?\d+$/.test(raw)) || !Number.isSafeInteger(value))
      invalid = true;
    else if (value) changes[key] = value;
  }
  const { calculated, resources, scores, proficiencyBonus } = project(changes);
  const totals = {
    maxHP: resources?.maxHP,
    recoveries: resources?.recoveries,
    mana: resources?.mana ?? 0,
    proficiencyBonus,
    ...scores,
  };
  const dirty =
    notes !== (draft.adjustments?.notes ?? "") ||
    stats.some(
      (key) => (changes[key] ?? 0) !== (draft.adjustments?.[key] ?? 0),
    );
  return (
    <div className="stat-adjustments">
      <InfoAccordion
        title="Stat Adjustments"
        content={
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (invalid || !dirty) return;
              save(
                changeAdjustments(
                  draft,
                  Object.keys(changes).length ? changes : undefined,
                  project,
                ),
              );
              setFields({});
            }}
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">Stat</th>
                  <th scope="col">Calculated</th>
                  <th scope="col">Adjust</th>
                  <th scope="col">Total</th>
                </tr>
              </thead>
              <tbody>
                {stats.map((key) => {
                  const override =
                    (key === "guard" || key === "spirit") &&
                    draft.overrides[key] !== undefined;
                  const value = totals[key] ?? 0;
                  return (
                    <tr key={key}>
                      <th scope="row">
                        {statLabels[key]}
                        {override && <small>GM override</small>}
                      </th>
                      <td>
                        {key === "proficiencyBonus"
                          ? signed(calculated[key])
                          : calculated[key]}
                      </td>
                      <td>
                        <input
                          type="text"
                          aria-label={statLabels[key] + " adjustment"}
                          className="field-control"
                          placeholder="0"
                          value={
                            fields[key] ??
                            (draft.adjustments?.[key]
                              ? signed(draft.adjustments[key])
                              : "")
                          }
                          onFocus={(e) => e.target.select()}
                          onChange={(e) =>
                            setFields({ ...fields, [key]: e.target.value })
                          }
                        />
                      </td>
                      <td>
                        {invalid
                          ? "—"
                          : key === "proficiencyBonus"
                            ? signed(value)
                            : value}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p>
              Enter whole numbers. Calculated HP and defenses include
              proficiency changes.
            </p>
            {(draft.overrides.guard !== undefined ||
              draft.overrides.spirit !== undefined) && (
              <p>
                GM overrides set the final defense score. Clear them in the
                editor’s Defenses section to use the adjustments.
              </p>
            )}
            <label>
              <span className="field-label">Adjustment Notes (Optional)</span>
              <textarea
                className="field-control"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </label>
            {invalid && (
              <p role="alert">Enter a whole number, such as +2 or −1.</p>
            )}
            <button
              type="submit"
              className="button button--primary"
              disabled={!dirty || invalid}
            >
              Apply Adjustments
            </button>
          </form>
        }
      />
    </div>
  );
}
