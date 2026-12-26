import { classIdentity } from "../../character/model";
import { normalLevelLimit } from "../../character/progression";
import { PermissionReminder } from "../HeroEditor/LevelPicker";
import ConfirmationDialog from "../../components/ConfirmationDialog";
import {
  outstanding,
  useProgress,
  type Advancement,
} from "../HeroEditor/progress";
import { newBenefits, type LevelPreview } from "./advancement";

export default function LevelUp({
  change,
  cancel,
  confirm,
}: {
  change: LevelPreview;
  cancel: () => void;
  confirm: (focus: Advancement) => void;
}) {
  const { draft, updated, lost, affected, stats, missing } = change;
  const before = useProgress(draft);
  const after = useProgress(updated);
  const reducing = updated.level < draft.level;
  const { automatic, choices, waiting } = reducing
    ? newBenefits(after, before)
    : newBenefits(before, after);
  const groups: [string, string[]][] = [
    ["Saved values this level change will replace", change.replacements],
    ["Statistics", stats],
    [reducing ? "Features Lost" : "Automatic Features", automatic],
    [
      reducing ? "Opportunities Lost" : "New Selections",
      choices.map((c) => c.title + " · " + c.labels.join(", ")),
    ],
    ["Magic awaits", reducing ? [] : waiting],
    ["Removed", lost],
    [
      "Kept above the new allowance",
      reducing && after.excess > 0 && after.excess > before.excess
        ? ["Experiences · " + after.excess]
        : [],
    ],
    ["Kept for GM review after losing their source", affected],
  ];
  return (
    <ConfirmationDialog
      title={
        (reducing ? "Reduce to Level " : "Advance to Level ") +
        updated.level +
        "?"
      }
      onCancel={cancel}
      onConfirm={() =>
        confirm({
          level: updated.level,
          baseline: outstanding(before),
          steps: choices.map((c) => c.id),
        })
      }
    >
      {updated.classChoice?.dual && <p>{classIdentity(updated)}</p>}
      {draft.level <= normalLevelLimit && updated.level > normalLevelLimit && (
        <PermissionReminder />
      )}
      {draft.sheet && !draft.classChoice && updated.classChoice && (
        <p>
          This legacy hero will adopt published class features and statistics.
          Check equipment and training after the level change.
        </p>
      )}
      {!!missing.length && (
        <p>Unavailable references may affect totals · {missing.join(", ")}</p>
      )}
      {groups.map(
        ([title, values]) =>
          values.length > 0 && (
            <div key={title}>
              <p>
                <strong>{title}</strong>
              </p>
              <ul>
                {values.map((v, i) => (
                  <li key={i}>{v}</li>
                ))}
              </ul>
            </div>
          ),
      )}
      {reducing ? (
        <p>Check Review for any remaining choices after reducing your level.</p>
      ) : (
        <p>Continue to {choices[0]?.title ?? "Review"}.</p>
      )}
    </ConfirmationDialog>
  );
}
