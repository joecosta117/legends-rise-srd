import { useRef, useState } from "react";
import { Check, LockKeyhole } from "lucide-react";
import {
  learnUpgrade,
  removeUpgrade,
  type UpgradePlan,
} from "../../character/upgrades";
import type { HeroDraft } from "../../character/drafts";
import { ClassFeatureBody } from "../../components/ClassHeader/ClassFeatureBody";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import TierGroups from "./TierGroups";
import "./talents.scss";

const views = ["Eligible", "All", "Acquired"] as const;
export default function UpgradeEditor({
  draft,
  plan,
  save,
  remove,
}: {
  draft: HeroDraft;
  plan: UpgradePlan;
  save: (next: HeroDraft) => void;
  remove: (name: string, commit: () => void) => void;
}) {
  const [view, setView] = useState<(typeof views)[number]>();
  const summary = useRef<HTMLDivElement>(null);
  const { acquired, remaining } = plan;
  const required = remaining.filter((s) => !s.optional).length;
  const active = view ?? (remaining.length ? "Eligible" : "Acquired");
  const options = plan.catalog.filter(
    (u) =>
      active === "All" ||
      (active === "Eligible"
        ? plan.offer(u)
        : acquired.some((a) => a.upgrade === u)),
  );
  function update(next: HeroDraft) {
    save(next);
    setView(undefined);
    requestAnimationFrame(() => summary.current?.focus());
  }
  return (
    <div className="talent-editor upgrade-editor">
      <h3>Magesmith Upgrades</h3>
      <div className="allowance" ref={summary} tabIndex={-1} role="status">
        <div className="progress">
          <strong>
            {acquired.length} acquired · {required} remaining
          </strong>
          {!required && (
            <span>
              <Check size={16} aria-hidden />
              Complete
            </span>
          )}
        </div>
        {remaining.length > required && (
          <div>
            {remaining.length - required} optional · GM-approved exception
          </div>
        )}
        {acquired.length > 0 && (
          <div>{acquired.map((a) => a.upgrade.name).join(" · ")}</div>
        )}
      </div>
      <p>
        Learning an upgrade lets you infuse an item. Apply its effects during
        play. Each choice uses the tier at which it was granted.
      </p>
      <div
        className="talent-views"
        role="group"
        aria-label="Show Magesmith Upgrades"
      >
        {views.map((v) => (
          <button
            key={v}
            className="button button--secondary"
            aria-pressed={active === v}
            onClick={() => setView(v)}
          >
            {v}
            {v === "Acquired" ? " (" + acquired.length + ")" : ""}
          </button>
        ))}
      </div>
      {!options.length && (
        <p>
          {active === "Acquired"
            ? "No upgrades acquired yet."
            : "No eligible selections. Select All to plan ahead."}
        </p>
      )}
      <TierGroups items={options} tierOf={(u) => u.minimumTier ?? 1}>
        {(u) => {
          const owned = acquired.find((a) => a.upgrade === u);
          const slot = plan.offer(u);
          const source =
            owned &&
            (owned.slot?.label ??
              draft.sources.find((s) => s.id === owned.entry.sourceId)?.name);
          return (
            <PowerAccordion
              key={u.id}
              variant="talent"
              lazy
              title={u.name}
              prerequisite={u.prerequisite}
              content={
                <div className="choice-body">
                  <ClassFeatureBody entry={u} />
                </div>
              }
              footer={
                <div>
                  {owned ? (
                    <>
                      <Check size={16} aria-label="Acquired" />
                      <span>{source ?? "Saved selection"}</span>
                      {owned.entry.upgradeSlot && (
                        <button
                          className="button button--tertiary"
                          aria-label={"Remove " + u.name}
                          onClick={() =>
                            remove(u.name, () =>
                              update(removeUpgrade(draft, owned.entry)),
                            )
                          }
                        >
                          Remove
                        </button>
                      )}
                    </>
                  ) : slot ? (
                    <>
                      <span>
                        {slot.label} · Tier {slot.tier}
                      </span>
                      <button
                        className="button button--secondary"
                        aria-label={"Learn " + u.name}
                        onClick={() => update(learnUpgrade(draft, plan, u))}
                      >
                        Learn
                      </button>
                    </>
                  ) : (
                    <span className="selection-lock">
                      <LockKeyhole size={14} aria-hidden />
                      {!remaining.length
                        ? "No selections remaining"
                        : "Requires a tier " +
                          u.minimumTier +
                          " or higher choice"}
                    </span>
                  )}
                </div>
              }
            />
          );
        }}
      </TierGroups>
    </div>
  );
}
