import ConfirmationDialog from "../../components/ConfirmationDialog";
import { useProgress } from "../HeroEditor/progress";
import { newBenefits, type preview } from "./advancement";

export default function LevelUp({
  change,
  cancel,
  confirm,
}: {
  change: Awaited<ReturnType<typeof preview>>;
  cancel: () => void;
  confirm: (target: string) => void;
}) {
  const { draft, updated, lost, affected, stats, missing } = change;
  const before = useProgress(draft);
  const after = useProgress(updated);
  const { automatic, choices, waiting } = newBenefits(before, after);
  const groups: [string, string[]][] = [
    ["Statistics", stats],
    ["Automatic Features", automatic],
    [
      "New Selections",
      choices.map((c) => c.title + " · " + c.labels.join(", ")),
    ],
    ["Magic awaits", waiting],
    ["Removed", lost],
    ["Kept for GM review after losing their source", affected],
  ];
  return (
    <ConfirmationDialog
      title={"Advance to Level " + updated.level + "?"}
      onCancel={cancel}
      onConfirm={() => confirm(choices[0]?.id ?? "review")}
    >
      {draft.sheet && !draft.classChoice && updated.classChoice && (
        <p>
          This legacy hero will adopt published class features and statistics.
          Check equipment and training after advancing.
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
      <p>Continue to {choices[0]?.title ?? "Review"}.</p>
    </ConfirmationDialog>
  );
}
