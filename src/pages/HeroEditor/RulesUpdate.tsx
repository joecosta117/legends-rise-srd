import { useRef, useState } from "react";
import ConfirmationDialog from "../../components/ConfirmationDialog";
import { download } from "../../character/download";
import { parseDraft, type HeroDraft } from "../../character/drafts";
import {
  equipmentSources,
  itemLabel,
  loadAttacks,
} from "../../character/equipment";
import { wornArmor } from "../../character/inventory";
import { resolveHero } from "../../character/resolve";
import { applyRules } from "../../character/rulesUpdate";
import { statChanges } from "./reviewStats";
import "./rulesUpdate.scss";

type Resolution = Awaited<ReturnType<typeof resolveHero>>;
async function preview(
  draft: HeroDraft,
  before: Resolution,
  selected: Resolution["changes"],
) {
  const updated = applyRules(draft, selected);
  parseDraft(JSON.stringify(updated));
  const after = await resolveHero(updated);
  if (
    !before.hero ||
    !after.hero ||
    after.missing.length ||
    after.withheld.length
  )
    throw new Error("Review selections first");
  const lines = statChanges(before, after);
  for (const speed of after.hero.statistics.movement) {
    const previous = before.hero.statistics.movement.find(
      (m) => m.type === speed.type,
    );
    if (previous && previous.speed !== speed.speed)
      lines.push(
        speed.type + " speed · " + previous.speed + " → " + speed.speed,
      );
  }
  for (const [key, label] of [
    ["hp", "Current HP"],
    ["recoveries", "Recoveries left"],
    ["mana", "Current mana"],
  ] as const) {
    const value = draft.state[key];
    if (value !== updated.state[key])
      lines.push(label + " · " + value + " → " + updated.state[key]);
  }
  if (
    updated.sheet.statistics.armorTraining !==
    draft.sheet?.statistics.armorTraining
  ) {
    const armor = await equipmentSources.armor();
    const previous = wornArmor(
      before.gear,
      armor,
      before.hero.statistics.armorTraining,
    );
    for (const [i, row] of wornArmor(
      after.gear,
      armor,
      after.hero.statistics.armorTraining,
    ).entries())
      if (row.trained && !previous[i].trained)
        lines.push((await itemLabel(row.item)) + " · Now trained");
  }
  if (
    updated.sheet.statistics.weaponTraining !==
    draft.sheet?.statistics.weaponTraining
  ) {
    const [a, b] = await Promise.all([
      loadAttacks(before.hero),
      loadAttacks(after.hero),
    ]);
    for (const [i, attack] of b.entries()) {
      const item = after.gear.weapons.find((w) => w.id === attack.weaponId);
      if (attack.training !== a[i].training)
        lines.push(
          (item ? await itemLabel(item) : attack.id) + " · " + attack.training,
        );
    }
  }
  return { updated, lines };
}

export default function RulesUpdate({
  draft,
  resolved,
  close,
  save,
  review,
}: {
  draft: HeroDraft;
  resolved: Resolution;
  close: () => void;
  save: (next: HeroDraft) => void;
  review: () => void;
}) {
  const { changes, withheld, missing } = resolved;
  const [selected, setSelected] = useState<Resolution["changes"]>([]);
  const [result, setResult] = useState<Awaited<ReturnType<typeof preview>>>();
  const [failed, setFailed] = useState(false);
  const revision = useRef(0);
  async function toggle(change: Resolution["changes"][number]) {
    const request = ++revision.current;
    const next = selected.includes(change)
      ? selected.filter((c) => c !== change)
      : [...selected, change];
    setSelected(next);
    setResult(undefined);
    setFailed(false);
    if (!next.length) return;
    try {
      const candidate = await preview(draft, resolved, next);
      if (request === revision.current) setResult(candidate);
    } catch {
      if (request === revision.current) setFailed(true);
    }
  }
  const manual =
    changes.some((c) => !c.apply) || !!withheld.length || !!missing.length;
  const editable = changes.some((c) => c.apply);
  return (
    <ConfirmationDialog
      title="Character Rules Update"
      onCancel={close}
      confirmLabel={editable ? "Apply Selected Changes" : "Review in Editor"}
      disabled={editable && !result}
      onConfirm={() => {
        if (!editable) review();
        else if (result) save(result.updated);
      }}
    >
      <div className="rules-comparison">
        <p>
          Saved values differ from current Legends Rise rules. Keep any
          intentional GM values. Cancel to leave everything unchanged.
        </p>
        {editable && (
          <p>
            Choose which saved values to replace. Manual adjustments stay in
            effect.
          </p>
        )}
        {changes.map((c) => (
          <label key={c.label}>
            {c.apply && (
              <input
                type="checkbox"
                checked={selected.includes(c)}
                onChange={() => toggle(c)}
              />
            )}
            <span>
              <strong>{c.label}</strong>
              {!c.apply && " · Manual review"}
              <br />
              {c.saved} → {c.published}
            </span>
          </label>
        ))}
        {!!withheld.length && (
          <p>
            Unverified class resources hidden · {withheld.join(", ")}. Balances
            are preserved.
          </p>
        )}
        {manual && (
          <p>
            Check class, equipment and affected selections with your GM. Only
            additive training and supported ordinary class values can be applied
            here.
          </p>
        )}
        {!!missing.length && <p>Unavailable · {missing.join(", ")}</p>}
        <div role="status">
          {failed ? (
            "Couldn’t verify these changes. Review your selections before applying."
          ) : result ? (
            <>
              <strong>After Applying</strong>
              {result.lines.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
              {result.lines.length
                ? "Other counters stay unchanged."
                : "Effective statistics and counters stay unchanged."}
            </>
          ) : selected.length ? (
            "Checking changes…"
          ) : null}
        </div>
        <button
          type="button"
          className="button button--secondary"
          onClick={() => download(draft)}
        >
          Export Backup
        </button>
        {manual && editable && (
          <button
            type="button"
            className="button button--tertiary"
            onClick={review}
          >
            Review in Editor
          </button>
        )}
      </div>
    </ConfirmationDialog>
  );
}
