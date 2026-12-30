import { use, Suspense } from "react";
import type { HeroDraft } from "../../character/drafts";
import { defenses } from "../../character/defenses";
import Defenses from "../../components/Defenses";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import ScrollableTable from "../../components/ScrollableTable";
import { displayName } from "../../content/classStats";

function bonus(value: number) {
  return value > 0 ? "+" + value : value || "—";
}

function Breakdown({ draft }: { draft: HeroDraft }) {
  const { rows, calculated, scores, notes } = use(defenses(draft));
  return (
    <>
      <Defenses {...scores} overrides={draft.overrides} />

      <ScrollableTable label="Defense contributions">
        <thead>
          <tr>
            <th scope="col">Source</th>
            <th scope="col">Guard</th>
            <th scope="col">Spirit</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ source, guard, spirit }, i) => (
            <tr key={i}>
              <td>{source}</td>
              <td>{i ? bonus(guard) : guard}</td>
              <td>{i ? bonus(spirit) : spirit}</td>
            </tr>
          ))}
          <tr>
            <th scope="row">Calculated</th>
            <td>{calculated.guard}</td>
            <td>{calculated.spirit}</td>
          </tr>
          {draft.adjustments?.guard || draft.adjustments?.spirit ? (
            <tr>
              <th scope="row">Stat adjustments</th>
              <td>{bonus(draft.adjustments.guard ?? 0)}</td>
              <td>{bonus(draft.adjustments.spirit ?? 0)}</td>
            </tr>
          ) : null}
        </tbody>
      </ScrollableTable>
      {notes.map((note, i) => (
        <p key={i}>{note}</p>
      ))}
    </>
  );
}

export default function DefenseEditor({
  draft,
  save,
}: {
  draft: HeroDraft;
  save: (next: HeroDraft) => void;
}) {
  return (
    <div className="defense-editor">
      <Suspense fallback="Loading defenses…">
        <Breakdown draft={draft} />
      </Suspense>

      <InfoAccordion
        title="GM-Approved Exceptions"
        content={
          <>
            <p>
              Enter a final score to replace a calculation. Clear it to restore
              the calculated value with any Hero tab adjustments.
            </p>
            <div className="defense-fields">
              {(["guard", "spirit"] as const).map((key) => (
                <label key={key}>
                  <span className="field-label">
                    {displayName(key)} Override
                  </span>
                  <input
                    type="number"
                    placeholder="Automatic"
                    className="field-control"
                    value={draft.overrides[key] ?? ""}
                    onChange={(e) => {
                      const overrides = { ...draft.overrides };
                      if (e.target.value === "") delete overrides[key];
                      else overrides[key] = Number(e.target.value);
                      save({ ...draft, overrides });
                    }}
                  />
                </label>
              ))}
            </div>
          </>
        }
      />
      {draft.notes.defenses && (
        <p className="previous-notes">
          Previous notes · {draft.notes.defenses}
        </p>
      )}
    </div>
  );
}
