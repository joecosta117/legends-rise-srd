import { talentPrerequisite } from "../../content/talentPrerequisite";
import {
  themes,
  themeGroups,
  themeSelections,
  themeOptions,
  themeOffer,
  selectionSlots,
  editTheme,
} from "../../character/themeTalents";
import { displayName } from "../../content/classStats";
import type { Theme } from "../../content/themes/types";
import type { LearnedAbility } from "../../character/model";
import { use, useRef, useState } from "react";
import { ArrowRight, Check, LockKeyhole } from "lucide-react";
import { classIds } from "../../character/abilities";
import {
  applyClass,
  currentClass,
  featureName,
  summonOptions,
} from "../../character/classes";
import { resolveHero } from "../../character/resolve";
import type { HeroDraft } from "../../character/drafts";
import {
  remainingSlots,
  talentName,
  talentOffer,
  ambitious,
  talentOwner,
  type TalentSlot,
  type TalentEdit,
} from "../../character/talents";
import type { ClassTalent } from "../../content/classes/types";
import Dropdown from "../../components/Dropdown";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import AbilityCard from "../../components/AbilityCard";
import { paths } from "../../character/archetypes";
import { sections } from "./sections";
import TierGroups from "./TierGroups";
import { views as tabs, useLearningCards, type View } from "./learningViews";
import "./talents.scss";

type Option = {
  t: ClassTalent;
  theme?: Theme;
  name: string;
  copies: { entry: LearnedAbility }[];
  offer: { slot?: TalentSlot; reason?: string; choices?: string[] };
};

function TalentChoice({
  values,
  value,
  choose,
  talent,
}: {
  talent?: ClassTalent;
  values: string[];
  value?: string;
  choose: (value: string) => void;
}) {
  return (
    <Dropdown
      type="talent-choice"
      label={
        talent?.chooseAuraDamageType
          ? "Damage Type"
          : talent?.adaptations
            ? "Adaptation"
            : "Talent Option"
      }
      startLabel="Choose Option"
      selected={value ? displayName(value) : "Choose Option"}
      items={values.map((v) => ({
        label: displayName(v),
        onClick: () => choose(v),
      }))}
    />
  );
}

function Exceptions({
  options,
  grant,
  groups,
  adjust,
}: {
  options: Option[];
  grant: (t: ClassTalent, choice?: string) => void;
  groups: ReturnType<typeof themeGroups>;
  adjust?: (theme: Theme, remove?: boolean) => void;
}) {
  const [id, setId] = useState("");
  const [value, setValue] = useState("");
  const [themeId, setTheme] = useState("");
  const selected = options.find((o) => o.t.id === id);
  const choices = selected?.offer.choices;
  const gmThemes = groups
    .filter((g) => g.grants.some((s) => s.gm))
    .map((g) => g.theme);
  const available = themes.filter((t) => !gmThemes.includes(t));
  const theme = available.find((t) => t.id === themeId);
  const label = (o: Option) =>
    o.theme ? o.theme.name + " · " + o.name : o.name;
  return (
    <InfoAccordion
      title="GM-Approved Exceptions"
      content={
        <>
          {adjust && (
            <>
              <div className="talent-grant">
                <Dropdown
                  type="exception-theme"
                  label="Additional Theme"
                  selected={theme?.name ?? "Choose Theme"}
                  startLabel="Choose Theme"
                  items={available.map((t) => ({
                    label: t.name,
                    onClick: () => setTheme(t.id),
                  }))}
                />
                <button
                  className="button button--secondary"
                  disabled={!theme}
                  onClick={() => {
                    if (theme) adjust(theme);
                    setTheme("");
                  }}
                >
                  Grant Theme
                </button>
              </div>
              {gmThemes.map((t) => (
                <div className="talent-grant" key={t.id}>
                  {t.name}
                  <button
                    className="button button--tertiary"
                    onClick={() => adjust(t, true)}
                  >
                    Remove {t.name} Grant
                  </button>
                </div>
              ))}
            </>
          )}
          <p>
            With GM approval, grant a talent without using a selection or
            meeting its tier and {adjust ? "theme" : "subclass"} requirements.
          </p>
          <div className="talent-grant">
            <Dropdown
              type="exception-talent"
              label="Extra Talent"
              startLabel="Choose Talent"
              selected={selected ? label(selected) : "Choose Talent"}
              items={options.map((o) => ({
                label: label(o),
                onClick: () => {
                  setId(o.t.id);
                  setValue("");
                },
              }))}
            />
            {choices && (
              <TalentChoice
                talent={selected?.t}
                values={choices}
                value={value}
                choose={setValue}
              />
            )}
            <button
              className="button button--secondary"
              disabled={!selected || (!!choices && !choices.includes(value))}
              onClick={() => {
                if (selected) grant(selected.t, choices ? value : undefined);
                setId("");
                setValue("");
              }}
            >
              Grant Talent
            </button>
          </div>
        </>
      }
    />
  );
}

function ThemeList({ groups }: { groups: ReturnType<typeof themeGroups> }) {
  return (
    <>
      {" "}
      <div className="theme-list">
        {groups.map(({ theme, grants }) => (
          <section key={theme.id}>
            <h3>{theme.name}</h3>
            <span>Granted by {grants.map((g) => g.label).join(" · ")}</span>
            <p>{theme.description}</p>
          </section>
        ))}
      </div>
      {!groups.length && <p>Choose a subclass to determine your theme.</p>}
    </>
  );
}

type Props = {
  target?: string;
  themeMode?: boolean;
  navigate: (index: number, slot?: string) => void;
  draft: HeroDraft;
  change: (result: ReturnType<typeof applyClass>) => void;
};
function TalentAlternatives({
  draft,
  remaining,
  navigate,
}: Pick<Props, "draft" | "navigate"> & { remaining: TalentSlot[] }) {
  const active = paths(draft.sources, draft.level, draft.mythicalTalents);
  return (["Magic", "Training"] as const).map((kind) => {
    const slots = remaining.filter((s) => s.alternatives?.includes(kind));
    if (!slots.length) return null;
    const sources = active.map(({ owner, exchanges }) => {
      const labels = slots
        .filter((s) => exchanges.some((e) => e.kind === kind && e.key === s.id))
        .map((s) => s.label);
      return labels.length ? (
        <div key={owner.id}>
          <b>
            {owner.title} · {labels.join(", ")}
          </b>
        </div>
      ) : null;
    });
    const magic = kind === "Magic";
    const target = sections.findIndex(
      (s) => s.id === (magic ? "magic" : "styles"),
    );
    return (
      <div key={kind} className="talent-alternative">
        {sources}
        <div>
          Instead of a class talent, you can learn{" "}
          {magic
            ? "a magic tradition or battle spell"
            : "a fighting style or technique"}
          .
        </div>
        <button
          type="button"
          className="button button--secondary"
          onClick={() =>
            navigate(
              target,
              slots.length === 1 && slots[0].id.startsWith("mythical:")
                ? slots[0].id
                : undefined,
            )
          }
        >
          {magic ? "Learn Magic" : "Learn Fighting Styles or Techniques"}
          <ArrowRight aria-hidden size={16} />
        </button>
      </div>
    );
  });
}

export default function TalentEditor({
  draft,
  change,
  themeMode = false,
  target,
  navigate,
}: Props) {
  const cardState = useLearningCards();
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState("All");
  const summary = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>();
  const [filter, setFilter] = useState("");
  const [choices, setChoices] = useState<Record<string, string>>({});
  const choice = currentClass(draft);
  if (!choice || !classIds().includes(choice.id) || !draft.sheet) {
    const saved = themeGroups(draft.sources);
    if (!themeMode || !saved.length)
      return (
        <p>
          Choose a class to see its{" "}
          {themeMode ? "themes and talents" : "talents"}.
        </p>
      );
    return (
      <div className="talent-editor">
        <ThemeList groups={saved} />
        <TierGroups
          items={themeSelections(draft.sheet?.abilities ?? [])}
          tierOf={(o) => o.talent.tier}
          heading="h3"
        >
          {({ talent, key, theme }) => (
            <PowerAccordion
              key={key}
              variant="talent"
              title={talent.name}
              subtitle={theme.name + " · Tier " + talent.tier}
              content={<div className="choice-body">{talent.body}</div>}
            />
          )}
        </TierGroups>
        <p>Choose a class to review learning opportunities.</p>
      </div>
    );
  }
  const {
    d: ancestry,
    active: relics,
    defense: { owner, classDetails: d },
  } = use(resolveHero(draft));
  if (!owner || !d || (choice.subclassId && !d.sub))
    return (
      <p>Review your unavailable class or subclass before changing talents.</p>
    );
  const learned = draft.sheet.abilities;
  const { owned } = d;
  const selectedClass =
    !themeMode && owner.members?.find((m) => m.id === filter);
  const groups = themeGroups(draft.sources, d.acquired);
  const allSlots = selectionSlots(draft, d);
  const acquired = themeMode ? d.themeAcquired : d.acquired;
  const other = themeMode ? "class" : "theme";
  const sharedUsed = new Set(
    (themeMode ? d.acquired : d.themeAcquired).map((a) => a.entry.talentSlot),
  );
  const reserved = target
    ? remainingSlots(allSlots, learned).find((s) => s.id === target)
    : undefined;
  const slots = allSlots.filter(
    (s) =>
      (!reserved || reserved.id === s.id) &&
      s.kind !== (themeMode ? "Class" : "Theme") &&
      !(s.kind === "Shared" && sharedUsed.has(s.id)),
  );
  const remaining = remainingSlots(slots, learned);
  const spent = slots.length - remaining.length;
  const exchanged = slots.filter((s) => s.spentOn);
  const alternatives = remaining.some((s) => s.alternatives?.length);
  const extra = reserved ? 0 : acquired.length - (spent - exchanged.length);
  const compact = themeMode && !remaining.length && !acquired.length && !view;
  const active = compact
    ? "Acquired"
    : (view ?? (remaining.length ? "Eligible" : "Acquired"));
  const options: Option[] = themeMode
    ? themeOptions.map(({ theme, talent: t }) => ({
        theme,
        t,
        name: talentName(t),
        copies: d.themeAcquired.filter((a) => a.talent === t),
        offer: themeOffer(t, slots, learned, draft.sources),
      }))
    : owner.talents.map((t) => {
        const copies = d.acquired.filter((a) => a.talent === t);
        const available = summonOptions(t)?.filter(
          (v) => !copies.some((c) => choice.picks[c.key]?.[0] === v),
        );
        const full =
          t.adaptations && copies.length >= Object.keys(t.adaptations).length;
        return {
          t,
          name: talentName(t),
          copies,
          offer: full
            ? { reason: "All options acquired", choices: [] }
            : {
                ...talentOffer(
                  t,
                  d.sub?.id,
                  slots,
                  learned,
                  undefined,
                  owned,
                  owner,
                ),
                choices: available,
              },
        };
      });
  const selectedTheme =
    groups.length > 1 && groups.find((g) => g.theme.id === filter)?.theme;
  const results = options.filter(
    ({ theme, t, name, copies, offer }) =>
      (active === "All" ||
        (active === "Eligible" ? offer.slot : copies.length)) &&
      (compact ||
        ((!selectedTheme || theme === selectedTheme) &&
          (!selectedClass || talentOwner(t) === selectedClass.id) &&
          (tier === "All" || tier === String(t.tier)) &&
          name.toLowerCase().includes(query.trim().toLowerCase()))) &&
      (!theme ||
        copies.length ||
        groups.some((g) => g.theme === theme) ||
        slots.some((s) => s.themes?.includes(theme.id)) ||
        !groups.length),
  );
  const adjust = (theme: Theme, remove = false) => {
    const result = applyClass(
      editTheme(draft, theme.id, remove),
      choice,
      owner,
      ancestry,
      draft.level,
      owner,
      undefined,
      undefined,
      relics,
    );
    if (remove) result.lost.unshift("GM-approved theme · " + theme.name);
    change(result);
  };
  const edit = (action: TalentEdit) => {
    if (!compact) setView(active);
    change(
      applyClass(
        draft,
        choice,
        owner,
        ancestry,
        draft.level,
        owner,
        action,
        undefined,
        relics,
      ),
    );
  };
  const resetFilters = () => {
    setQuery("");
    setTier("All");
    setFilter("");
  };
  const grantable = options.filter(
    ({ offer }) => offer.reason !== "Acquired" && offer.choices?.length !== 0,
  );
  function learn(t: ClassTalent, value?: string) {
    edit({ learn: t.id, choice: value, slotId: reserved?.id });
    if (active === "Eligible" && (!t.repeatable || remaining.length === 1)) {
      summary.current?.focus({ preventScroll: true });
    }
  }
  return (
    <div className="talent-editor">
      {target?.startsWith("mythical:") && (
        <div className="actions">
          <button
            className="button button--secondary"
            onClick={() =>
              navigate(sections.findIndex((s) => s.id === "mythical"))
            }
          >
            Back to Mythical Talents
          </button>
          {!reserved && "Mythical Hero selection spent"}
        </div>
      )}
      {themeMode && (
        <>
          <ThemeList groups={groups} />
          <h3>Theme Talents</h3>
        </>
      )}
      <div className="allowance" role="status" ref={summary} tabIndex={-1}>
        {slots.length ? (
          <>
            <div className="progress">
              <strong>
                {spent} of {slots.length}{" "}
                {alternatives || exchanged.length
                  ? slots.length === 1
                    ? "class talent selection spent"
                    : "class talent selections spent"
                  : slots.length === 1
                    ? "talent acquired"
                    : "talents acquired"}
              </strong>
              {remaining.length ? (
                <span>
                  {remaining.length} selection
                  {remaining.length === 1 ? "" : "s"} remaining
                </span>
              ) : (
                <span>
                  <Check size={16} aria-hidden /> All selections complete
                </span>
              )}
            </div>
            {exchanged.map((s) => (
              <div key={s.id}>
                {s.label} · Spent on{" "}
                {s.spentOn === "Training"
                  ? "Fighting Styles and Techniques"
                  : "Magic"}
              </div>
            ))}
            {remaining.map((s) => (
              <div key={s.id}>
                {s.label} · Tier {s.tier}
                {s.themes && " · " + s.themes.map(displayName).join(" / ")}
                {s.kind === "Shared" ? " · Class or theme" : ""}
              </div>
            ))}
            {alternatives && (
              <TalentAlternatives
                draft={draft}
                remaining={remaining}
                navigate={navigate}
              />
            )}
          </>
        ) : (
          <>
            <strong>
              No {themeMode ? "theme" : "class"} talent selections available
            </strong>
            <div>Standard selections begin at level 2.</div>
          </>
        )}
        {extra > 0 && (
          <div>
            {extra} additional {extra === 1 ? "talent" : "talents"} granted
          </div>
        )}
        {themeMode && active === "Eligible" && acquired.length > 0 && (
          <div>
            Acquired ·{" "}
            {acquired.map(({ talent }) => talentName(talent)).join(", ")}
          </div>
        )}
        {sharedUsed.has(ambitious) ? (
          <div>Human · Ambitious · Used for a {other} talent</div>
        ) : (
          draft.ancestry?.talent ===
            (themeMode ? "Class Talent" : "Theme Talent") && (
            <div>Ambitious is reserved for a {other} talent.</div>
          )
        )}
      </div>
      {compact ? (
        <button
          className="button button--secondary browse-talents"
          onClick={() => {
            resetFilters();
            setView("All");
          }}
        >
          Browse All Talents
        </button>
      ) : (
        <div className="talent-views" role="group" aria-label="Show Talents">
          {tabs.map((label) => (
            <button
              key={label}
              className="button button--secondary"
              aria-pressed={active === label}
              onClick={() => setView(label)}
            >
              {label}
              {label === "Acquired" ? " (" + acquired.length + ")" : ""}
            </button>
          ))}
        </div>
      )}
      {active === "Acquired" && !acquired.length ? (
        compact ? null : (
          <p>No talents acquired yet. Select All to browse the full list.</p>
        )
      ) : active === "Eligible" && !remaining.length ? (
        <p>No selections remaining. Select All to plan ahead.</p>
      ) : (
        <>
          {!compact && (
            <>
              {!themeMode && owner.members && (
                <Dropdown
                  type="class-filter"
                  label="Class"
                  selected={selectedClass ? selectedClass.name : "All"}
                  startLabel="All"
                  items={[
                    { label: "All", onClick: () => setFilter("") },
                    ...owner.members.map((m) => ({
                      label: m.name,
                      onClick: () => setFilter(m.id),
                    })),
                  ]}
                />
              )}
              {themeMode && groups.length > 1 && (
                <Dropdown
                  type="theme-filter"
                  label="Theme"
                  selected={
                    selectedTheme ? selectedTheme.name : "All Acquired Themes"
                  }
                  startLabel="All Acquired Themes"
                  items={[
                    {
                      label: "All Acquired Themes",
                      onClick: () => setFilter(""),
                    },
                    ...groups.map(({ theme }) => ({
                      label: theme.name,
                      onClick: () => setFilter(theme.id),
                    })),
                  ]}
                />
              )}
              <div className="identity">
                <label>
                  <span className="field-label">Search Talents</span>
                  <input
                    type="search"
                    className="field-control"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <Dropdown
                  type="talent-tier"
                  label="Tier"
                  selected={tier}
                  startLabel="All"
                  items={["All", "1", "2", "3"].map((label) => ({
                    label,
                    onClick: () => setTier(label),
                  }))}
                />
              </div>
            </>
          )}
          {!results.length && (
            <p>
              No matching talents.{" "}
              {(filter || query || tier !== "All") && (
                <button
                  className="button button--tertiary"
                  onClick={resetFilters}
                >
                  Clear Filters
                </button>
              )}
            </p>
          )}
          <TierGroups
            items={results}
            tierOf={(o) => o.t.tier}
            heading={themeMode ? "h4" : "h3"}
          >
            {({ theme, t, name, copies, offer }) => {
              const grant = d.features.find(
                (f) => f.talentGrant === t.id || f.themeGrant === t.id,
              );
              const tierLabel =
                (theme ? theme.name + " · " : "") +
                "Tier " +
                t.tier +
                (t.repeatable ? " · Repeatable" : "");
              const ownedOnly =
                copies.length > 0 && (!offer.slot || active === "Acquired");
              const value = offer.choices?.includes(choices[t.id])
                ? choices[t.id]
                : undefined;
              const locked =
                !theme &&
                choice.dual &&
                t.requiresSubclass &&
                t.requiresSubclass !== d.sub?.id
                  ? "Requires the " +
                    displayName(t.requiresSubclass) +
                    " subclass"
                  : !theme &&
                      !remaining.length &&
                      offer.reason?.startsWith("Needs a tier")
                    ? "No selections remaining"
                    : offer.reason;
              return (
                <PowerAccordion
                  key={t.id}
                  {...cardState(t.id)}
                  lazy
                  variant="talent"
                  title={name}
                  subtitle={
                    !themeMode && owner.members
                      ? displayName(talentOwner(t)) + " · " + tierLabel
                      : ownedOnly
                        ? tierLabel
                        : undefined
                  }
                  actType={"card" in t ? t.card.actType : undefined}
                  prerequisite={talentPrerequisite(owner, t)}
                  content={
                    "card" in t ? (
                      <AbilityCard {...t.card} accordion />
                    ) : (
                      <div className="choice-body">{t.body}</div>
                    )
                  }
                  footer={
                    <>
                      {!ownedOnly && offer.slot && offer.choices && (
                        <div>
                          <TalentChoice
                            talent={t}
                            values={offer.choices}
                            value={value}
                            choose={(v) =>
                              setChoices({ ...choices, [t.id]: v })
                            }
                          />
                        </div>
                      )}
                      {!ownedOnly && (
                        <div>
                          {(themeMode || !owner.members) && (
                            <span>{tierLabel}</span>
                          )}
                          {offer.slot ? (
                            <button
                              className="button button--secondary"
                              aria-label={"Learn " + name}
                              disabled={!!offer.choices && !value}
                              onClick={() => learn(t, value)}
                            >
                              {copies.length ? "Learn Again" : "Learn"}
                            </button>
                          ) : (
                            <span className="selection-lock">
                              <LockKeyhole size={14} aria-hidden />
                              {locked}
                            </span>
                          )}
                        </div>
                      )}
                      {copies.map(({ entry }) => {
                        const pick = d.summonChoices.find(
                          (p) => p.id === entry.id,
                        );
                        return (
                          <div key={entry.id}>
                            <Check size={16} aria-label="Acquired" />
                            <span>
                              {grant
                                ? "Granted by " + featureName(grant)
                                : (draft.sources.find(
                                    (s) => s.id === entry.sourceId,
                                  )?.name ?? "Saved selection")}
                            </span>
                            {pick && (
                              <span>
                                {pick.value
                                  ? displayName(pick.value)
                                  : "Choose in Class"}
                              </span>
                            )}
                            {entry.talentSlot && (
                              <button
                                className="button button--tertiary"
                                aria-label={
                                  "Remove " +
                                  name +
                                  (pick?.value
                                    ? " · " + displayName(pick.value)
                                    : "")
                                }
                                onClick={() => edit({ remove: entry.id })}
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </>
                  }
                />
              );
            }}
          </TierGroups>
        </>
      )}
      <Exceptions
        options={grantable}
        groups={groups}
        adjust={themeMode ? adjust : undefined}
        grant={(t, value) => {
          edit({ learn: t.id, exception: true, choice: value });
          if (compact) setView("Acquired");
        }}
      />
    </div>
  );
}
