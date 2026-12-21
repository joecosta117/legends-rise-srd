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
import { Check, LockKeyhole } from "lucide-react";
import { classIds, loadClass } from "../../character/abilities";
import {
  applyClass,
  classDetails,
  currentClass,
  featureName,
} from "../../character/classes";
import { resolveHero } from "../../character/resolve";
import type { HeroDraft } from "../../character/drafts";
import {
  remainingSlots,
  talentName,
  talentOffer,
  ambitious,
  type TalentSlot,
  type TalentEdit,
} from "../../character/talents";
import type { ClassTalent } from "../../content/classes/types";
import Dropdown from "../../components/Dropdown";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import AbilityCard from "../../components/AbilityCard";
import TierGroups from "./TierGroups";
import "./talents.scss";

const views = ["Eligible", "All", "Acquired"] as const;
type View = (typeof views)[number];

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
}: {
  values: string[];
  value?: string;
  choose: (value: string) => void;
}) {
  return (
    <Dropdown
      type="talent-choice"
      label="Talent Option"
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
              <TalentChoice values={choices} value={value} choose={setValue} />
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
  themeMode?: boolean;
  draft: HeroDraft;
  change: (result: ReturnType<typeof applyClass>) => void;
};
export default function TalentEditor({
  draft,
  change,
  themeMode = false,
}: Props) {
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
  const owner = use(loadClass(choice.id));
  if (
    choice.subclassId &&
    !owner.subclasses.some((s) => s.id === choice.subclassId)
  )
    return <p>Review your unavailable subclass before changing talents.</p>;
  const { d: ancestry, active: relics } = use(resolveHero(draft));
  const learned = draft.sheet.abilities;
  const d = classDetails(owner, choice, draft.level, learned, draft.sources);
  const groups = themeGroups(draft.sources, d.acquired);
  const allSlots = selectionSlots(draft, d);
  const acquired = themeMode ? d.themeAcquired : d.acquired;
  const other = themeMode ? "class" : "theme";
  const sharedUsed = (themeMode ? d.acquired : d.themeAcquired).some(
    (a) => a.entry.talentSlot === ambitious,
  );
  const slots = allSlots.filter(
    (s) =>
      s.kind !== (themeMode ? "Class" : "Theme") &&
      !(sharedUsed && s.id === ambitious),
  );
  const remaining = remainingSlots(slots, learned);
  const spent = slots.length - remaining.length;
  const extra = acquired.length - spent;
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
    : owner.talents.map((t) => ({
        t,
        name: talentName(t),
        copies: d.acquired.filter((a) => a.talent === t),
        offer: talentOffer(t, choice.subclassId, slots, learned),
      }));
  const selectedTheme =
    groups.length > 1 && groups.find((g) => g.theme.id === filter)?.theme;
  const results = options.filter(
    ({ theme, t, name, copies, offer }) =>
      (active === "All" ||
        (active === "Eligible" ? offer.slot : copies.length)) &&
      (compact ||
        ((!selectedTheme || theme === selectedTheme) &&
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
  const edit = (action: TalentEdit) =>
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
  const resetFilters = () => {
    setQuery("");
    setTier("All");
    setFilter("");
  };
  const grantable = options.filter(
    ({ offer }) => offer.reason !== "Acquired" && offer.choices?.length !== 0,
  );
  function learn(t: ClassTalent, value?: string) {
    edit({ learn: t.id, choice: value });
    if (
      active === "Eligible" &&
      (remaining.length === 1 ||
        ("otherThemeBelowTier" in t && t.otherThemeBelowTier))
    ) {
      setView(undefined);
      resetFilters();
    }
    if (active === "Eligible" && (!t.repeatable || remaining.length === 1)) {
      summary.current?.focus();
    }
  }
  return (
    <div className="talent-editor">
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
                {slots.length === 1 ? "talent" : "talents"} acquired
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
            {remaining.map((s) => (
              <div key={s.id}>
                {s.label} · Tier {s.tier}
                {s.themes && " · " + s.themes.map(displayName).join(" / ")}
                {s.kind === "Shared" ? " · Class or theme" : ""}
              </div>
            ))}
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
        {sharedUsed ? (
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
          {views.map((label) => (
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
              const locked = theme
                ? offer.reason
                : t.requiresSubclass && t.requiresSubclass !== choice.subclassId
                  ? offer.reason
                  : remaining.length
                    ? "Requires a tier " + t.tier + " or higher selection"
                    : "No selections remaining";
              return (
                <PowerAccordion
                  key={t.id}
                  lazy
                  variant="talent"
                  title={name}
                  subtitle={ownedOnly ? tierLabel : undefined}
                  actType={"card" in t ? t.card.actType : undefined}
                  prerequisite={t.prerequisite}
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
                          <span>{tierLabel}</span>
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
                      {copies.map(({ entry }) => (
                        <div key={entry.id}>
                          <Check size={16} aria-label="Acquired" />
                          <span>
                            {grant
                              ? "Granted by " + featureName(grant)
                              : (draft.sources.find(
                                  (s) => s.id === entry.sourceId,
                                )?.name ?? "Saved selection")}
                          </span>
                          {entry.talentSlot && (
                            <button
                              className="button button--tertiary"
                              aria-label={"Remove " + name}
                              onClick={() => edit({ remove: entry.id })}
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      ))}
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
          setView("Acquired");
          resetFilters();
          summary.current?.focus();
        }}
      />
    </div>
  );
}
