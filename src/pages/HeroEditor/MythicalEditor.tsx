import "../../components/Accordion/choice.scss";
import { lazy, Suspense, use, useRef, useState } from "react";
import {
  availableMythicalTalents,
  mythicalSlot,
  type MythicalSelection,
} from "../../character/mythicalTalents";
import { mythicalSummary } from "../../character/mythicalSummary";
import { normalLevelLimit } from "../../character/progression";
import { resolveHero } from "../../character/resolve";
import type { HeroDraft } from "../../character/drafts";
import { damageTypes } from "../../content/damageTypes";
import { mythicalTalents } from "../../content/mythicalTalents";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import Dropdown from "../../components/Dropdown";
import { sections } from "./sections";
const MythicalSpell = lazy(() => import("./MythicalSpell"));

export default function MythicalEditor({
  draft,
  navigate,
  change,
}: {
  draft: HeroDraft;
  navigate: (index: number, slot?: string) => void;
  change: (picks: MythicalSelection[]) => Promise<void>;
}) {
  const { hero, project, progression } = use(resolveHero(draft));
  const eligible = project(draft.adjustments).manaEligible;
  const [replace, setReplace] = useState<string>();
  const [browse, setBrowse] = useState(false);
  const catalog = useRef<HTMLHeadingElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const picks = draft.mythicalTalents ?? [];
  const selected = mythicalSummary(
    picks,
    draft.sources,
    draft.sheet?.abilities,
  );
  const available = availableMythicalTalents(draft);
  let next = normalLevelLimit + 1;
  for (const { level } of selected) if (level === next) next++;
  const current = selected.find((s) => s.pick.slot === replace);
  const level = current?.level ?? next;
  const slot = mythicalSlot(level);
  function update(pick: MythicalSelection) {
    return change(picks.map((p) => (p.slot === pick.slot ? pick : p)));
  }
  function focus(node: HTMLElement | null) {
    node?.focus({ preventScroll: true });
    node?.scrollIntoView({ block: "center" });
  }
  return (
    <div className="mythical-editor" ref={list}>
      <div role="status">
        <strong>
          {picks.length} selected · {available} available
        </strong>
      </div>
      {selected.map(({ talent, pick, label, detail, level }) => {
        const magic = pick.contentId === "mythical.magic";
        const resistance = pick.contentId === "mythical.resistance";
        const shared = pick.contentId === "mythical.hero";
        return (
          <div className="mythical-pick" key={pick.slot} data-slot={pick.slot}>
            <PowerAccordion
              variant="talent"
              title={talent.name}
              subtitle={label}
              content={<div className="choice-body">{talent.body}</div>}
              footer={
                <div className="actions">
                  <button
                    className="button button--secondary"
                    aria-label={"Replace " + talent.name + " Level " + level}
                    onClick={() => {
                      setReplace(pick.slot);
                      requestAnimationFrame(() => focus(catalog.current));
                    }}
                  >
                    Replace
                  </button>
                  <button
                    className="button button--tertiary"
                    aria-label={"Remove " + talent.name + " Level " + level}
                    onClick={() =>
                      change(picks.filter((p) => p.slot !== pick.slot))
                    }
                  >
                    Remove
                  </button>
                </div>
              }
            />
            {shared && !detail && (
              <div className="actions">
                {draft.classChoice ? (
                  <>
                    {(["talents", "themes"] as const).map((id) => (
                      <button
                        className="button button--secondary"
                        key={id}
                        onClick={() =>
                          navigate(
                            sections.findIndex((s) => s.id === id),
                            pick.slot,
                          )
                        }
                      >
                        {id === "talents" ? "Class Talents" : "Theme Talents"}
                      </button>
                    ))}
                  </>
                ) : (
                  <button
                    className="button button--secondary"
                    onClick={() =>
                      navigate(sections.findIndex((s) => s.id === "class"))
                    }
                  >
                    Choose a Class
                  </button>
                )}
              </div>
            )}
            {magic && (
              <>
                {detail && (
                  <div>
                    Once per scene · Tier {progression.tier} · No mana{" "}
                    <button
                      className="button button--tertiary"
                      onClick={() => setBrowse(!browse)}
                    >
                      {browse ? "Close" : "Change Spell"}
                    </button>
                  </div>
                )}
                {(!detail || browse) && (
                  <Suspense fallback={<p>Loading battle spells…</p>}>
                    <MythicalSpell
                      pick={pick}
                      select={(value) => {
                        update(value);
                        setBrowse(false);
                      }}
                    />
                  </Suspense>
                )}
              </>
            )}
            {resistance && (
              <div className="mythical-types">
                {[0, 1].map((i) => {
                  const other = pick.damageTypes?.[1 - i];
                  return (
                    <Dropdown
                      key={i}
                      type={"resistance-" + i}
                      label={"Resistance " + (i + 1)}
                      selected={pick.damageTypes?.[i] ?? "Choose Type"}
                      startLabel="Choose Type"
                      disabled={i === 1 && !other}
                      items={damageTypes
                        .filter((t) => t !== "Physical")
                        .filter((t) => t !== other)
                        .map((t) => ({
                          label:
                            t +
                            (hero?.statistics.resistances?.includes(t)
                              ? " (resistant)"
                              : ""),
                          onClick: () =>
                            update({
                              ...pick,
                              damageTypes: other
                                ? i
                                  ? [other, t]
                                  : [t, other]
                                : [t],
                            }),
                        }))}
                    />
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
      {(available > 0 || current) && (
        <>
          <h3 tabIndex={-1} ref={catalog}>
            {current ? "Replace " + current.talent.name : "Choose a Talent"} ·
            Level {level}
          </h3>
          {current && (
            <button
              className="button button--tertiary"
              onClick={() => setReplace(undefined)}
            >
              Cancel Replacement
            </button>
          )}
          {mythicalTalents.map((t) => {
            const repeat = "repeatable" in t;
            const mana = "minimumMana" in t;
            const reason =
              current?.talent.id === t.id
                ? "Current selection"
                : !repeat && picks.some((p) => p.contentId === t.id)
                  ? "Already selected"
                  : mana && !eligible
                    ? "Requirement unmet"
                    : undefined;
            return (
              <PowerAccordion
                key={t.id}
                variant="talent"
                title={t.name}
                subtitle={repeat ? "Repeatable" : "Once only"}
                prerequisite={
                  mana ? "Your maximum mana is 1 or higher." : undefined
                }
                content={<div className="choice-body">{t.body}</div>}
                footer={
                  <div>
                    {reason ?? (
                      <button
                        className="button button--secondary"
                        aria-label={"Choose " + t.name}
                        onClick={async () => {
                          const choice = { slot, contentId: t.id };
                          await (current
                            ? update(choice)
                            : change([...picks, choice]));
                          setReplace(undefined);
                          setBrowse(false);
                          requestAnimationFrame(() =>
                            focus(
                              list.current?.querySelector<HTMLButtonElement>(
                                '[data-slot="' +
                                  slot +
                                  '"] .spell-accordion__button',
                              ) ?? null,
                            ),
                          );
                        }}
                      >
                        Choose
                      </button>
                    )}
                  </div>
                }
              />
            );
          })}
        </>
      )}
    </div>
  );
}
