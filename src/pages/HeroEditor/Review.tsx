import { classIdentity } from "../../character/model";
import { mythicalSummary } from "../../character/mythicalSummary";
import { use, type ReactNode } from "react";
import { ArrowRight, Check } from "lucide-react";
import {
  acquiredExperiences,
  type HeroDraft,
  type NoteSection,
} from "../../character/drafts";
import { currentClass, featureName } from "../../character/classes";
import { resolveHero } from "../../character/resolve";
import { eligiblePath, selections } from "../../character/archetypes";
import {
  allItems,
  alignmentLimit,
  alignmentUsed,
} from "../../character/inventory";
import { itemLabel } from "../../character/equipment";
import { talentName } from "../../character/talents";
import { displayName } from "../../content/classStats";
import { reviewStats } from "./reviewStats";
import { sections } from "./sections";
import { useProgress, mythicAllowance } from "./progress";
import "./review.scss";

function compact(values: (string | undefined)[]) {
  const counts = new Map<string, number>();
  for (const value of values)
    if (value?.trim()) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts]
    .map(([name, count]) => (count === 1 ? name : name + " ×" + count))
    .join(" · ");
}

export default function Review({
  draft,
  identity,
  navigate,
  children,
}: {
  draft: HeroDraft;
  identity: string;
  navigate: (i: number, slot?: string) => void;
  children: ReactNode;
}) {
  const resolved = use(resolveHero(draft));
  const { gear, missing, defense, d, active: relics } = resolved;
  const {
    pending,
    available,
    prerequisites,
    shared,
    training,
    magic,
    details,
    excess,
    active,
    overLimit,
  } = useProgress(draft);
  const stats = reviewStats(resolved);
  const choices = sections.flatMap(({ id, title }, i) => {
    if (id === "review") return [];
    const pendingItems = pending[id] ?? [];
    const unspent = id === "mythical" ? available : 0;
    const count = pendingItems.length + unspent;
    const items = unspent
      ? [mythicAllowance(unspent), ...pendingItems]
      : pendingItems;
    return count ? [{ id, title, i, items, count }] : [];
  });
  const { sources, ancestry } = draft;
  const exceptions = [
    ancestry?.exception,
    ...Object.entries(draft.overrides).map(
      ([key, value]) => displayName(key) + " override · " + value,
    ),
    ...(draft.gmExperiences ?? []).map(
      (name) => name.trim() && "Experience · " + name,
    ),
    ...sources
      .filter(
        (s) =>
          s.archetype?.gm ||
          s.magicSlot === "gm" ||
          s.trainingSlot === "gm" ||
          (s.kind === "Theme" && s.id.startsWith("gm:")),
      )
      .map((s) => s.kind + " · " + s.name),
    ...(
      draft.sheet?.abilities ?? [
        ...(draft.techniques ?? []),
        ...(draft.spells ?? []),
      ]
    ).flatMap((a) =>
      a.magicSlot === "gm" || a.trainingSlot === "gm" || a.talentSlot === "gm"
        ? ["custom" in a ? a.custom.name : displayName(a.contentId)]
        : [],
    ),
  ];
  const equipment = allItems(gear);
  const aligned = alignmentUsed(equipment, draft.state);
  const warnings = [
    aligned > alignmentLimit(draft, details, relics)
      ? "More relics are aligned than the current allowance. Check Equipment."
      : undefined,
    missing.length
      ? "Unavailable references · " + missing.join(", ")
      : undefined,
    draft.sheet && !draft.classChoice
      ? "Legacy sheet · Check saved statistics and selections before changing class or level."
      : undefined,
    draft.classChoice && !details
      ? "Unavailable class · " + draft.classChoice.id
      : undefined,
    draft.classChoice?.subclassId && !details?.sub
      ? "Unavailable subclass · " + draft.classChoice.subclassId
      : undefined,
    ...active
      .filter((p) => !eligiblePath(p.owner, currentClass(draft)))
      .map(
        (p) =>
          p.owner.title +
          " · Incompatible with a starting class. Review this archetype.",
      ),
    ...selections(sources)
      .filter((s) => !active.some((p) => p.source === s))
      .map((s) => "Unavailable archetype · " + s.name),
    ...sources
      .filter(
        (s) => s.kind === "Custom" && s.name?.endsWith("(previous source)"),
      )
      .map((s) => s.name),
    excess > 0
      ? "Experiences above the current allowance · " + excess
      : undefined,
    ...overLimit.map(
      (label) => label + " · More choices than the current allowance.",
    ),
    ...magic.legacyWarnings,
    ...defense.notes,
  ].filter(Boolean);
  const classSelections = sources
    .filter((s) => s.kind === "Class" || s.kind === "Subclass")
    .flatMap((s) => s.features ?? []);
  const options: Partial<Record<NoteSection, (string | undefined)[]>> = {
    ancestry: [
      draft.overrides.size ?? d?.size,
      ancestry?.elven,
      ancestry?.draconic,
      ancestry?.soul,
      ...(d?.labels ?? []),
    ],
    class: [
      ...(draft.classChoice?.dual
        ? [
            classIdentity(draft),
            draft.classChoice.dual.defenseClassId &&
              "Defenses · " +
                displayName(draft.classChoice.dual.defenseClassId),
            draft.classChoice.dual.equipmentClassId &&
              "Starting equipment · " +
                displayName(draft.classChoice.dual.equipmentClassId),
          ]
        : []),
      ...(details?.features ?? [])
        .map(featureName)
        .filter(
          (name) =>
            !classSelections.some(
              (label) => label === name || label.startsWith(name + " · "),
            ),
        ),
      ...classSelections,
      ...(details?.summonChoices ?? []).map((p) =>
        compact([p.name, p.value ? displayName(p.value) : "Choice needed"]),
      ),
      ...(details?.damageChoices ?? []).map((p) => compact([p.name, p.value])),
      ...(details?.upgrades.acquired ?? [])
        .filter((a) => a.entry.upgradeSlot)
        .map((a) => a.upgrade.name),
    ],
    experiences: acquiredExperiences(draft),
    equipment: [
      ...equipment.map((item) => {
        const label = use(itemLabel(item));
        return item.customRelic
          ? label + " (" + (item.active ? "aligned" : "unaligned") + ")"
          : label;
      }),
      draft.state.miscellaneousGear,
      draft.state.gold + " gold",
    ],
    mythical: mythicalSummary(
      draft.mythicalTalents,
      sources,
      draft.sheet?.abilities,
    ).map((s) => s.talent.name + " · " + s.label),
    talents: details?.acquired.map((a) => talentName(a.talent)),
    themes: [
      ...new Set(sources.filter((s) => s.kind === "Theme").map((s) => s.name)),
      ...(details?.themeAcquired ?? []).map((a) =>
        compact([talentName(a.talent), a.entry.talentChoice]),
      ),
    ],
    styles: [
      ...training.styles.map((s) => s.name),
      ...training.techniques.map((a) => displayName(a.contentId)),
    ],
    magic: [...magic.groups.keys(), ...magic.known].map(displayName),
  };
  for (const p of active) {
    const id = p.source.kind === "Heroic Archetype" ? "heroic" : "legendary";
    (options[id] ??= []).push(
      p.owner.title,
      ...(p.source.features ?? []),
      ...p.classOptions.flatMap((o) =>
        p.picks[o.key] ? [displayName(p.picks[o.key])] : [],
      ),
    );
  }
  const custom = compact([
    ...(draft.customFeatures ?? []).map((a) => a.custom.name),
    ...(draft.sheet?.abilities ?? []).flatMap((a) =>
      "custom" in a ? [a.custom.name] : [],
    ),
  ]);
  return (
    <div className="hero-review">
      <div className="review-summary">
        <div className="review-identity">
          <h3>{draft.name.trim() || "Unnamed Hero"}</h3>
          {identity && <div>{identity}</div>}
        </div>
        {missing.length > 0 && (
          <p>
            Totals include available benefits and adjustments. Check unavailable
            references below.
          </p>
        )}
        <dl>
          {stats.map(
            ([label, value], i) =>
              value !== undefined && (
                <div key={i}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ),
          )}
        </dl>
      </div>
      {choices.length || shared.length || prerequisites.length ? (
        <>
          <h3>Outstanding Selections</h3>
          <div className="review-choices">
            {choices.map(({ id, title, i, items, count }) => (
              <button
                key={title}
                className="button button--secondary"
                onClick={() => navigate(i)}
              >
                <b>{count}</b>
                <span>
                  {title}
                  {id === "magic"
                    ? items.map((text, j) => <small key={j}>{text}</small>)
                    : id !== "experiences" &&
                      !(items.length === 1 && items[0] === title) && (
                        <small>{compact(items)}</small>
                      )}
                </span>
                <ArrowRight size={17} aria-hidden />
              </button>
            ))}
            {shared.map((slot) => (
              <div key={slot.id} className="shared-choice">
                <strong>
                  {slot.label} · Choose one tier {slot.tier} talent
                </strong>
                <div className="actions">
                  {sections.map(
                    ({ id }, i) =>
                      (id === "talents" || id === "themes") && (
                        <button
                          key={id}
                          className="button button--secondary"
                          onClick={() =>
                            navigate(
                              i,
                              slot.id.startsWith("mythical:")
                                ? slot.id
                                : undefined,
                            )
                          }
                        >
                          {id === "talents" ? "Class Talent" : "Theme Talent"}{" "}
                          <ArrowRight size={16} aria-hidden />
                        </button>
                      ),
                  )}
                </div>
              </div>
            ))}
          </div>
          {prerequisites.length > 0 && (
            <p>Magic awaits selections in {prerequisites.join(" and ")}.</p>
          )}
          <p>You can save and play while selections are still open.</p>
        </>
      ) : (
        <p className="review-complete">
          <Check size={19} aria-hidden />
          <strong>All character selections complete.</strong>
        </p>
      )}
      {warnings.length > 0 && (
        <>
          <h3>For Review</h3>
          <ul>
            {warnings.map((message, i) => (
              <li key={i}>{message}</li>
            ))}
          </ul>
        </>
      )}
      {compact(exceptions) && (
        <>
          <h3>GM-Approved Exceptions</h3>
          <div>{compact(exceptions)}</div>
        </>
      )}
      <h3>Acquired Options</h3>
      {sections.map(({ id, title }, i) => {
        if (id === "review") return null;
        const text = compact(options[id] ?? []);
        const note = draft.notes[id];
        return text || note ? (
          <div key={id} className="entry">
            <button
              className="button button--tertiary"
              onClick={() => navigate(i)}
            >
              {title}
              <ArrowRight size={15} aria-hidden />
            </button>
            <div>{text}</div>
            {note && <div>Previous notes · {note}</div>}
          </div>
        ) : null;
      })}
      {custom && (
        <>
          <h4>Custom Abilities</h4>
          {custom}
        </>
      )}
      <div className="actions review-actions">{children}</div>
    </div>
  );
}
