import { currentClass, type classDetails } from "../../character/classes";
import { magicPlan } from "../../character/magic";
import { trainingPlan } from "../../character/training";
import { Fragment, use, useState } from "react";
import { ChevronDown, Check, LockKeyhole } from "lucide-react";
import {
  catalog,
  eligiblePath,
  kindOf,
  paths,
  selectPath,
  selections,
  type Section,
  type Selection,
  type Path,
} from "../../character/archetypes";
import { resolveHero } from "../../character/resolve";
import type { HeroDraft } from "../../character/drafts";
import { displayName } from "../../content/classStats";
import { ArchetypeBody } from "../../components/ArchetypeBody";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import Dropdown from "../../components/Dropdown";
import SelectionGrant from "./SelectionGrant";
import { sections } from "./sections";
import "./class.scss";

const allCategories = "All Categories";

function Preview({ owner }: { owner: Path }) {
  const [open, setOpen] = useState(false);
  return (
    <details onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        <ChevronDown size={17} aria-hidden />
        Preview {owner.title} Features
      </summary>
      {open && (
        <div className="class-rules">
          <ArchetypeBody owner={owner} compact />
        </div>
      )}
    </details>
  );
}

export default function ArchetypeEditor({
  draft,
  details,
  section,
  change,
  navigate,
}: {
  draft: HeroDraft;
  details?: ReturnType<typeof classDetails>;
  section: Section;
  change: (next: Selection[], title: string, done?: () => void) => void;
  navigate: (index: number) => void;
}) {
  const entries = use(catalog(section));
  const { progression } = use(resolveHero(draft));
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(allCategories);
  const categories = [
    ...new Set(entries.flatMap((o) => ("category" in o ? [o.category] : []))),
  ].sort();
  const [browse, setBrowse] = useState(false);
  const magic = magicPlan(draft, details);
  const training = trainingPlan(draft, details);
  const roots = selections(draft.sources);
  const acquired = paths(roots, draft.level, draft.mythicalTalents).filter(
    (p) => p.source.kind === kindOf(section),
  );
  const standard = acquired.find((p) => !p.source.archetype.gm);
  const locked = draft.level < entries[0].level;
  const show = browse || (!locked && !standard);
  const choice = currentClass(draft);
  const allowed = (o: Path) => eligiblePath(o, choice);
  const available = entries.filter((o) => !acquired.some((p) => p.owner === o));
  const search = query.trim().toLowerCase();
  const results = available.filter(
    (o) =>
      (category === allCategories ||
        ("category" in o && o.category === category)) &&
      [
        o.title,
        "category" in o ? o.category : "",
        ...o.features.map((f) => ("card" in f ? f.card.name : f.name)),
      ].some((s) => s.toLowerCase().includes(search)),
  );
  function choose(o: Path, gm = false) {
    change(
      [...roots.filter((s) => gm || s !== standard?.source), selectPath(o, gm)],
      "Change Archetype?",
      () => {
        setQuery("");
        setCategory(allCategories);
        setBrowse(false);
      },
    );
  }
  return (
    <div className="class-editor path-editor">
      {!locked && !standard && <p>Choose one {section} archetype.</p>}
      {locked && (
        <div className="class-summary">
          <LockKeyhole size={15} aria-hidden /> Unlocks at level{" "}
          {entries[0].level}.
          <div>
            <button
              className="button button--secondary"
              onClick={() => setBrowse(!browse)}
              aria-expanded={browse}
            >
              {browse ? "Close Catalog" : "Browse Archetypes"}
            </button>
          </div>
        </div>
      )}
      {acquired.map((p) => {
        const { source, owner, options, picks, features } = p;
        function pick(key: string, value: string) {
          const next = { ...picks, [key]: value };
          if (!value) delete next[key];
          change(
            roots.map((s) =>
              s === source
                ? { ...s, archetype: { ...s.archetype, picks: next } }
                : s,
            ),
            "Change Archetype Choice?",
          );
        }
        const prefix = "path:" + source.id + ":";
        const remaining = [
          ...magic.outstanding,
          ...training.outstanding,
        ].filter(
          (s) =>
            s.id.startsWith(owner.id + ".") ||
            s.id.startsWith(owner.id + ":") ||
            s.id.startsWith("zero:" + prefix) ||
            s.id.startsWith("style:" + prefix) ||
            draft.sources.some(
              (t) =>
                t.magicSlot?.startsWith(owner.id + ".") &&
                s.id === "zero:" + t.id,
            ),
        );
        const learning = [...new Set(remaining.map((s) => s.kind))].map(
          (kind) =>
            remaining.filter((s) => s.kind === kind).length +
            " " +
            kind.toLowerCase() +
            (remaining.filter((s) => s.kind === kind).length === 1 ? "" : "s"),
        );
        const hp =
          p.hp +
          p.benefits.reduce(
            (n, b) =>
              n + (b.hpPerProficiency ?? 0) * progression.proficiencyBonus,
            0,
          );
        const links = sections.flatMap(({ id, title }, index) => {
          const match = features.some((f) =>
            id === "magic"
              ? f.magic ||
                f.spellGrants ||
                f.ritualGrant ||
                f.spellFromAnyTradition
              : id === "styles"
                ? f.training || f.style || f.techniqueGrant
                : id === "themes"
                  ? f.talents?.theme
                  : id === "talents"
                    ? f.talents?.class
                    : id === "class"
                      ? p.classOptions.length
                      : false,
          );
          return match
            ? [
                <button
                  key={id}
                  className="button button--secondary"
                  onClick={() => navigate(index)}
                >
                  {title}
                </button>,
              ]
            : [];
        });
        return (
          <article key={source.id}>
            <div className="subclass-option" aria-current="true">
              <div className="subclass-name">
                <h3>{owner.title}</h3>
                <span>
                  <Check size={16} aria-hidden />
                  {source.archetype.gm ? "GM-approved exception" : "Acquired"}
                </span>
              </div>
              {!allowed(owner) && (
                <p role="alert">
                  Incompatible with your starting class. Replace or remove this
                  archetype to review dependent losses.
                </p>
              )}
              {owner.description}
              {!!hp && (
                <p>
                  <strong>+{hp} maximum HP</strong>
                  {details?.mana &&
                    !details.baseMana &&
                    details.active.find((a) => a.features.some((f) => f.magic))
                      ?.source === source &&
                    " · " + details.mana + " mana"}
                  {p.benefits
                    .flatMap((b) => b.resistances ?? [])
                    .map((r) => " · " + r + " resistance")}
                  {p.fixed && " · " + displayName(p.fixed) + " tradition"}
                  {features.map(
                    (f) => f.style && " · " + displayName(f.style) + " style",
                  )}
                </p>
              )}
              <div className="path-actions">
                {!source.archetype.gm && (
                  <button
                    className="button button--secondary"
                    aria-expanded={browse}
                    onClick={() => setBrowse(!browse)}
                  >
                    {browse ? "Cancel Change" : "Change Archetype"}
                  </button>
                )}
                <button
                  className="button button--tertiary"
                  onClick={() =>
                    change(
                      roots.filter((s) => s !== source),
                      "Remove Archetype?",
                      () => setBrowse(false),
                    )
                  }
                >
                  Remove {owner.title}
                </button>
              </div>
            </div>
            {(!browse || source.archetype.gm) && (
              <>
                {options.map(({ key, label, values }) => {
                  const weapons =
                    (draft.sheet?.equipment ?? draft.equipment)?.weapons ?? [];
                  const weapon = key === "class.swordmage.arcane-weapon";
                  const name = (value: string) =>
                    weapon
                      ? (weapons.find((w) => w.id === value)?.name ?? "Choose")
                      : displayName(value);
                  if (weapon && !weapons.length)
                    return (
                      <p key={key}>
                        Add a weapon in Equipment to choose your Arcane Weapon.
                      </p>
                    );
                  return (
                    <div key={key} className="class-pick">
                      <Dropdown
                        label={label}
                        type={key}
                        startLabel="Choose"
                        selected={picks[key] ? name(picks[key]) : "Choose"}
                        items={(weapon ? weapons.map((w) => w.id) : values)
                          .filter(
                            (value) =>
                              !options.some(
                                (o) =>
                                  o.key !== key &&
                                  o.label === label &&
                                  picks[o.key] === value,
                              ),
                          )
                          .map((value) => ({
                            label: name(value),
                            onClick: () => pick(key, value),
                          }))}
                      />
                    </div>
                  );
                })}
                {!!links.length && (
                  <>
                    <h4>Learning and Grants</h4>
                    {learning.length > 0 && (
                      <p>Remaining · {learning.join(" · ")}</p>
                    )}
                    <div className="path-actions">{links}</div>
                  </>
                )}
                {p.exchanges.map((e) => {
                  const used =
                    roots.some(
                      (s) => s !== source && s.archetype.picks[e.key],
                    ) ||
                    [
                      ...draft.sources,
                      ...(draft.sheet?.abilities ?? [
                        ...(draft.spells ?? []),
                        ...(draft.techniques ?? []),
                      ]),
                    ].some(
                      (a) => a.magicSlot === e.key || a.trainingSlot === e.key,
                    ) ||
                    draft.sheet?.abilities.some((a) => a.talentSlot === e.key);
                  if (used) return null;
                  return (
                    <Fragment key={e.key}>
                      {e.upgrades && !picks[e.key] && (
                        <button
                          className="button button--tertiary"
                          onClick={() => pick(e.key, "Upgrades")}
                        >
                          Use Level {e.level} Class Talent for {e.upgrades}{" "}
                          Upgrades
                        </button>
                      )}
                      <button
                        key={e.key}
                        className="button button--tertiary"
                        onClick={() => pick(e.key, picks[e.key] ? "" : e.kind)}
                      >
                        {picks[e.key]
                          ? "Restore Level " + e.level + " Class Talent"
                          : "Reserve Level " +
                            e.level +
                            " Class Talent for " +
                            (e.kind === "Training"
                              ? "Fighting Styles and Techniques"
                              : e.kind)}
                      </button>
                    </Fragment>
                  );
                })}
                <div className="class-rules">
                  <ArchetypeBody
                    owner={owner}
                    compact
                    level={Math.max(owner.level, draft.level)}
                    branch={picks.branch}
                  />
                </div>
              </>
            )}
          </article>
        );
      })}
      <InfoAccordion
        title="GM-Approved Exceptions"
        content={
          <SelectionGrant
            options={available.filter(allowed)}
            label={(o) => o.title}
            title="Extra Archetype"
            action="Grant Archetype"
            grant={(o) => choose(o, true)}
          />
        }
      />
      {show && (
        <>
          <div className="class-fields">
            <label>
              <span className="field-label">Search Archetypes</span>
              <input
                type="search"
                className="field-control"
                placeholder="Name or feature"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            {section === "heroic" && (
              <Dropdown
                label="Category"
                type="archetype-category"
                startLabel={allCategories}
                selected={category}
                items={[allCategories, ...categories].map((label) => ({
                  label,
                  onClick: setCategory,
                }))}
              />
            )}
          </div>
          {!results.length && <p>No matching archetypes.</p>}
          {results.map((o) => (
            <article className="subclass-option" key={o.id}>
              <div className="subclass-name">
                <h4>{o.title}</h4>
                <small>
                  {"category" in o ? o.category : "Legendary"}
                  {o.hitPoints && " · +" + o.hitPoints + " HP"}
                </small>
              </div>
              {o.description}
              {!allowed(o) ? (
                <p>Unavailable · Already a starting class.</p>
              ) : (
                !locked && (
                  <button
                    className="button button--primary"
                    onClick={() => choose(o)}
                  >
                    Choose {o.title}
                  </button>
                )
              )}
              <Preview owner={o} />
            </article>
          ))}
        </>
      )}
      {draft.notes[section] && (
        <p className="class-summary previous-notes">
          Previous notes · {draft.notes[section]}
        </p>
      )}
    </div>
  );
}
