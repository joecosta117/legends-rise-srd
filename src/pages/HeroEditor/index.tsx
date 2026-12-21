import {
  prepareArchetype,
  selections,
  paths,
  kindOf,
  type Selection,
} from "../../character/archetypes";
import { magicPlan, reconcileMagic } from "../../character/magic";
import { trainingPlan } from "../../character/training";
import { displayName } from "../../content/classStats";
import { remainingSlots, talentName } from "../../character/talents";
import { allItems, inventory } from "../../character/inventory";
import { lazy, Suspense, use, useRef, useState } from "react";
import {
  Check,
  LockKeyhole,
  ArrowLeft,
  ArrowRight,
  Download,
  ExternalLink,
  Plus,
  Users,
  Upload,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { checkAncestry, checkReferences } from "../../character/references";
import ConfirmationDialog from "../../components/ConfirmationDialog";
import Dropdown from "../../components/Dropdown";
import {
  acquiredExperiences,
  newDraft,
  parseDraft,
  readDrafts,
  type HeroDraft,
} from "../../character/drafts";
import HeroSave from "../../components/HeroSave";
import { useHeroSave } from "../../components/HeroSave/useHeroSave";
import ManageHeroes from "./ManageHeroes";
import { sections } from "./sections";
import { download } from "../../character/download";
import "./index.scss";

import { identityNames, type ClassChoice } from "../../character/model";
const ArchetypeEditor = lazy(() => import("./ArchetypeEditor"));
const MagicEditor = lazy(() => import("./MagicEditor"));
const TrainingEditor = lazy(() => import("./TrainingEditor"));
const TalentEditor = lazy(() => import("./TalentEditor"));
const DefenseEditor = lazy(() => import("./DefenseEditor"));
const Inventory = lazy(() => import("../../components/Inventory"));
const ExperienceEditor = lazy(() => import("./ExperienceEditor"));
const ClassEditor = lazy(() => import("./ClassEditor"));
const AncestryEditor = lazy(() => import("./AncestryEditor"));

function title(draft: HeroDraft) {
  return (draft.name.trim() || "Unnamed Hero") + " · Level " + draft.level;
}

type PendingChange = {
  title: string;
  lost: string[];
  affected: string[];
  commit: () => void;
};

export default function HeroEditor() {
  const [pending, setPending] = useState<PendingChange>();
  function review(change: PendingChange) {
    if (change.lost.length || change.affected.length) setPending(change);
    else change.commit();
  }
  const [params, setParams] = useSearchParams();
  const [library] = useState(readDrafts);
  const [saved, setSaved] = useState(() =>
    library.drafts.find((item) => item.id === params.get("hero")),
  );
  const [draft, setDraft] = useState(() => saved ?? newDraft());
  for (const source of selections(draft.sources)) use(prepareArchetype(source));
  const [managing, setManaging] = useState(false);
  const storage = useHeroSave();
  const [error, setError] = useState(
    params.has("hero") && !saved
      ? "That saved hero is unavailable in this browser. This is a new draft."
      : "",
  );
  const [importing, setImporting] = useState(false);
  const [index, setIndex] = useState(0);
  const file = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const section = sections[index];
  const { id, icon: Icon } = section;
  const dirty = !!storage.error;
  const identity = identityNames(draft.sources, [
    "Ancestry",
    "Class",
    "Subclass",
    "Heroic Archetype",
    "Legendary Archetype",
  ]);
  const pathSummary = useTalentSummary(
    draft,
    id === "heroic" || id === "legendary",
  );

  function navigate(next: number) {
    setIndex(next);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "nearest" });
    });
  }

  const revision = useRef(0);
  function locate(id?: string) {
    if (params.get("hero") === (id ?? null)) return;
    const next = new URLSearchParams(params);
    if (id) next.set("hero", id);
    else next.delete("hero");
    setParams(next, { replace: true });
  }

  function replaceHero(hero?: HeroDraft) {
    revision.current++;
    storage.clear();
    setError("");
    setNotice("");
    setSaved(hero);
    setDraft(hero ?? newDraft());
    locate(hero?.id);
    setIndex(0);
  }

  function open(hero?: HeroDraft, imported = false) {
    review({
      title: "Discard Unsaved Changes?",
      lost: dirty ? ["Unsaved changes to " + title(draft)] : [],
      affected: [],
      commit: () => {
        if (imported && hero) {
          setNotice("");
          setError("");
          save(hero);
        } else replaceHero(hero);
        navigate(0);
      },
    });
  }

  function save(hero: HeroDraft, manual = false) {
    revision.current++;
    const previous = saved?.id === hero.id ? saved : undefined;
    const result = storage.persist(hero, previous, manual);
    setDraft(result ?? hero);
    setSaved(result ?? previous);
    if (result) setError("");
    locate((result ?? previous)?.id);
  }

  async function importFile(input: HTMLInputElement) {
    const selected = input.files?.[0];
    if (!selected) return;
    input.value = "";
    setImporting(true);
    try {
      const imported = parseDraft(await selected.text());
      open({ ...imported, id: crypto.randomUUID() }, true);
    } catch {
      setError(
        "Couldn’t import this file. Choose a version 1 Hero Editor JSON export.",
      );
    } finally {
      setImporting(false);
    }
  }

  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  async function changeArchetypes(
    roots: Selection[],
    title: string,
    done?: () => void,
    level = draft.level,
  ) {
    const request = ++revision.current;
    setBusy(true);
    try {
      const { changePaths } = await import("../../character/classes");
      const { updated, lost, affected } = await changePaths(
        draft,
        roots,
        level,
      );
      if (request === revision.current)
        review({
          title,
          lost,
          affected,
          commit: () => {
            save(updated);
            done?.();
          },
        });
    } catch {
      setError("Couldn’t load the archetype. Your selections are unchanged.");
    } finally {
      setBusy(false);
    }
  }
  function changeWithoutClass(
    next: HeroDraft,
    title: string,
    lost: string[] = [],
    affected: string[] = [],
  ) {
    const result = reconcileMagic(next);
    review({
      title,
      lost: [...lost, ...result.lost],
      affected,
      commit: () => save(result.updated),
    });
  }
  async function select(
    choice: ClassChoice,
    level = draft.level,
    ancestryEdit?: Pick<PendingChange, "lost" | "affected"> & {
      updated: HeroDraft;
    },
  ) {
    const request = ++revision.current;
    setBusy(true);
    try {
      const { changeClass } = await import("../../character/classes");
      const { updated, lost, affected } = await changeClass(
        ancestryEdit?.updated ?? draft,
        choice,
        level,
      );
      if (request !== revision.current) return;
      review({
        title: ancestryEdit
          ? "Change Ancestry?"
          : level !== draft.level
            ? "Change Level?"
            : choice.id ===
                (draft.classChoice?.id ??
                  draft.sources.find((s) => s.kind === "Class")?.contentId)
              ? "Change Subclass?"
              : "Change Class?",
        lost: [...(ancestryEdit?.lost ?? []), ...lost],
        affected: [...(ancestryEdit?.affected ?? []), ...affected],
        commit: () => {
          setNotice(
            affected.length
              ? "Kept from the previous class for review · " +
                  affected.join(", ")
              : "",
          );
          save(updated);
        },
      });
    } catch {
      setError(
        "Couldn’t load this class. Your previous selections are unchanged.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="hero-editor" aria-busy={busy}>
      <h1>Hero Editor</h1>
      <p>
        Follow the steps in order or jump to any section. Edits save
        automatically in this browser. Section notes are for planning. They
        don’t change your stats.
      </p>
      <div className="library">
        <div className="actions">
          <button className="button button--secondary" onClick={() => open()}>
            <Plus size={17} aria-hidden />
            New Hero
          </button>
          <button
            className="button button--secondary"
            disabled={busy || importing}
            onClick={() => setManaging(true)}
          >
            <Users size={17} aria-hidden />
            Manage Heroes
          </button>
          <button
            className="button button--tertiary"
            disabled={importing}
            onClick={() => file.current?.click()}
          >
            <Upload size={17} aria-hidden />
            Import JSON
          </button>
          <input
            hidden
            ref={file}
            type="file"
            accept=".json,application/json"
            onChange={(e) => importFile(e.currentTarget)}
          />
          <button
            className="button button--tertiary"
            onClick={() => download(draft)}
          >
            <Download size={17} aria-hidden />
            Export JSON
          </button>
        </div>
        <div className="actions">
          <div className="hero-summary">
            <strong>{title(draft)}</strong>
            {identity && <small>{identity}</small>}
          </div>
          {saved === draft ? (
            <Link
              className="button button--secondary"
              to={"/character-sheet?hero=" + encodeURIComponent(draft.id)}
            >
              Open Sheet
            </Link>
          ) : (
            <button className="button button--secondary" disabled>
              Open Sheet
            </button>
          )}
          <HeroSave
            primary
            feedback={storage.feedback}
            onSave={() => save(draft, true)}
          />
        </div>
        <Suspense fallback={null}>
          <ReferenceWarning draft={draft} />
        </Suspense>
        {library.warning && <div role="alert">{library.warning}</div>}
        {error && <div role="alert">{error}</div>}
        {storage.error && <div role="alert">{storage.error}</div>}
      </div>
      <div className="workspace">
        <Suspense fallback={<p>Loading sections…</p>}>
          <Navigation draft={draft} index={index} navigate={navigate} />
        </Suspense>
        <section>
          <h2 ref={heading} tabIndex={-1}>
            <Icon aria-hidden />
            {section.title}
          </h2>
          {id !== "talents" &&
            id !== "themes" &&
            id !== "heroic" &&
            id !== "legendary" && <p>{section.guide}</p>}
          {id === "identity" && draft.sheet && !draft.classChoice && (
            <p>
              Changing level won’t recalculate existing stats, resources or
              abilities.
            </p>
          )}
          {id === "identity" && (
            <div className="identity">
              <label>
                <span className="field-label">Hero Name</span>
                <input
                  className="field-control"
                  value={draft.name}
                  onChange={(e) => save({ ...draft, name: e.target.value })}
                />
              </label>
              <Dropdown
                label="Level"
                type="level"
                startLabel="1"
                selected={String(draft.level)}
                items={Array.from({ length: 10 }, (_, i) => ({
                  label: String(i + 1),
                  onClick: () =>
                    selections(draft.sources).length
                      ? changeArchetypes(
                          selections(draft.sources),
                          "Change Level?",
                          undefined,
                          i + 1,
                        )
                      : draft.classChoice
                        ? select(draft.classChoice, i + 1)
                        : changeWithoutClass(
                            { ...draft, level: i + 1 },
                            "Change Level?",
                          ),
                }))}
              />
            </div>
          )}
          {id === "ancestry" ? (
            <Suspense fallback={<p>Loading ancestries…</p>}>
              <AncestryEditor
                draft={draft}
                save={save}
                onChange={({ updated, lost, affected }) => {
                  if (draft.classChoice) {
                    return select(draft.classChoice, draft.level, {
                      updated,
                      lost,
                      affected,
                    });
                  }
                  changeWithoutClass(
                    updated,
                    "Change Ancestry?",
                    lost,
                    affected,
                  );
                }}
              />
            </Suspense>
          ) : id === "class" ? (
            <Suspense fallback={<p>Loading classes…</p>}>
              {notice && <p role="status">{notice}</p>}
              <ClassEditor
                changePaths={changeArchetypes}
                draft={draft}
                select={select}
                save={save}
              />
            </Suspense>
          ) : id === "talents" || id === "themes" ? (
            <Suspense fallback={<p>Loading talents…</p>}>
              <TalentEditor
                themeMode={id === "themes"}
                key={draft.id + id}
                draft={draft}
                change={({ updated, lost, affected }) =>
                  review({
                    title:
                      id === "themes"
                        ? "Review Theme Changes"
                        : "Remove Talent?",
                    lost,
                    affected,
                    commit: () => save(updated),
                  })
                }
              />
              {draft.notes[id] && (
                <p className="previous-talents">
                  Previous notes · {draft.notes[id]}
                </p>
              )}
            </Suspense>
          ) : id === "heroic" || id === "legendary" ? (
            <Suspense fallback={<p>Loading archetypes…</p>}>
              <ArchetypeEditor
                details={pathSummary?.details}
                key={draft.id + id}
                section={id}
                draft={draft}
                change={changeArchetypes}
                navigate={navigate}
              />
            </Suspense>
          ) : id === "styles" ? (
            <Suspense fallback={<p>Loading fighting styles…</p>}>
              <LearningSection draft={draft} save={save} review={review} />
              {draft.notes.styles && (
                <Notes
                  draft={draft}
                  save={save}
                  id={id}
                  title={section.title}
                />
              )}
            </Suspense>
          ) : id === "defenses" ? (
            <Suspense fallback={<p>Loading defenses…</p>}>
              <DefenseEditor draft={draft} save={save} />
            </Suspense>
          ) : id === "equipment" ? (
            <Suspense fallback={<p>Loading equipment…</p>}>
              <Inventory key={draft.id} draft={draft} save={save} editor />
            </Suspense>
          ) : id === "experiences" ? (
            <Suspense fallback={<p>Loading experiences…</p>}>
              <ExperienceEditor
                draft={draft}
                save={save}
                remove={(value, commit) =>
                  review({
                    title: "Remove Experience?",
                    lost: value.trim() ? [value] : [],
                    affected: [],
                    commit,
                  })
                }
              />
            </Suspense>
          ) : id === "review" ? (
            <>
              <h3>{title(draft)}</h3>
              {draft.sources.map((source) => (
                <div key={source.id}>
                  {source.kind} · {source.name || source.contentId || source.id}
                </div>
              ))}
              {Object.entries(draft.overrides)
                .filter(([key]) => key !== "guard" && key !== "spirit")
                .map(([key, value]) => (
                  <div key={key}>
                    {key} override · {value}
                  </div>
                ))}
              {sections.map(
                ({ id, title }, i) =>
                  id !== "review" && (
                    <div className="entry" key={id}>
                      <button
                        className="button button--tertiary"
                        onClick={() => navigate(i)}
                      >
                        {title}
                        <ArrowRight size={15} aria-hidden />
                      </button>
                      <div>
                        {id === "ancestry" ? (
                          <Suspense fallback="Loading ancestry…">
                            <AncestryReview draft={draft} />
                          </Suspense>
                        ) : id === "defenses" ? (
                          <Suspense fallback="Loading defenses…">
                            <DefenseEditor draft={draft} />
                          </Suspense>
                        ) : id === "equipment" ? (
                          [
                            draft.state.gold + " gold",
                            ...allItems(inventory(draft)).map(
                              (item) => item.name ?? item.contentId,
                            ),
                            draft.state.miscellaneousGear,
                            draft.notes.equipment,
                          ]
                            .filter(Boolean)
                            .join(" · ")
                        ) : id === "experiences" ? (
                          [
                            ...acquiredExperiences(draft),
                            draft.notes.experiences,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "No experiences yet"
                        ) : id === "talents" || id === "themes" ? (
                          <Suspense>
                            <TalentReview draft={draft} id={id} />
                          </Suspense>
                        ) : id === "magic" ? (
                          [
                            ...magicPlan(draft).groups.keys(),
                            ...magicPlan(draft).known,
                          ]
                            .map(displayName)
                            .concat(draft.notes.magic ?? "")
                            .filter(Boolean)
                            .join(" · ") || "None learned"
                        ) : id === "styles" ? (
                          [
                            ...trainingPlan(draft).styles.map((s) => s.name),
                            ...trainingPlan(draft).techniques.map((t) =>
                              displayName(t.contentId),
                            ),
                            draft.notes.styles,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "None learned"
                        ) : id === "class" && draft.classChoice ? (
                          [
                            ...draft.sources
                              .filter(
                                (s) =>
                                  s.kind === "Class" || s.kind === "Subclass",
                              )
                              .flatMap((s) => [s.name, ...(s.features ?? [])]),
                            draft.notes.class,
                          ]
                            .filter(Boolean)
                            .join(" · ")
                        ) : id === "heroic" || id === "legendary" ? (
                          [
                            ...selections(draft.sources)
                              .filter((s) => s.kind === kindOf(id))
                              .map((s) => s.name),
                            draft.notes[id],
                          ]
                            .filter(Boolean)
                            .join(" · ") || "None chosen"
                        ) : (
                          draft.notes[id]?.trim() || "No notes"
                        )}
                      </div>
                    </div>
                  ),
              )}
            </>
          ) : (
            <>
              {id === "magic" && (
                <Suspense fallback={<p>Loading magic…</p>}>
                  <LearningSection
                    magic
                    draft={draft}
                    save={save}
                    review={review}
                  />
                </Suspense>
              )}
              {id === "magic" ? (
                draft.notes.magic && (
                  <p className="previous-talents">
                    Previous notes · {draft.notes.magic}
                  </p>
                )
              ) : (
                <Notes
                  draft={draft}
                  save={save}
                  id={id}
                  title={section.title}
                />
              )}
            </>
          )}
          {id !== "ancestry" && id !== "class" && section.links.length > 0 && (
            <div className="references">
              {section.links.map(([text, to]) => (
                <a
                  className="internal-link"
                  key={to}
                  href={to}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {text}{" "}
                  <ExternalLink size={14} aria-label="opens in a new tab" />
                </a>
              ))}
            </div>
          )}
          <div className="actions pager">
            {index > 0 && (
              <button
                className="button button--secondary"
                onClick={() => navigate(index - 1)}
              >
                <ArrowLeft size={17} aria-hidden />
                Back
              </button>
            )}
            {index < sections.length - 1 && (
              <button
                className="button button--primary"
                onClick={() => navigate(index + 1)}
              >
                Next
                <ArrowRight size={17} aria-hidden />
              </button>
            )}
          </div>
        </section>
      </div>
      {managing && (
        <ManageHeroes
          currentId={draft.id}
          unsaved={dirty}
          close={() => setManaging(false)}
          load={(hero) => {
            setManaging(false);
            open(hero);
          }}
          reset={() => replaceHero()}
        />
      )}
      {pending && (
        <ConfirmationDialog
          title={pending.title}
          onCancel={() => setPending(undefined)}
          onConfirm={() => {
            setPending(undefined);
            pending.commit();
          }}
        >
          {pending.lost.length > 0 && (
            <>
              <p>This change will remove the following items.</p>
              <ul>
                {pending.lost.map((label, i) => (
                  <li key={i}>{label}</li>
                ))}
              </ul>
            </>
          )}
          {pending.affected.length > 0 && (
            <>
              <p>
                These selections will be kept, but their original source will no
                longer apply. Review them with your GM.
              </p>
              <ul>
                {pending.affected.map((label, i) => (
                  <li key={i}>{label}</li>
                ))}
              </ul>
            </>
          )}
        </ConfirmationDialog>
      )}
    </main>
  );
}

function AncestryReview({ draft }: { draft: HeroDraft }) {
  const details = draft.ancestry
    ? use(checkAncestry(draft.ancestry)).details
    : undefined;
  return (
    [
      draft.sources
        .filter((s) => s.kind === "Ancestry")
        .map((s) => s.name)
        .join(" / "),
      draft.overrides.size || details?.size,
      draft.overrides.creatureType || details?.creatureType,
      draft.ancestry?.elven,
      draft.ancestry?.draconic,
      draft.ancestry?.soul,
      draft.ancestry?.talent,
      details?.labels.join(", "),
      draft.ancestry?.exception,
      draft.notes.ancestry,
    ]
      .filter(Boolean)
      .join(" · ") || "Choose an ancestry"
  );
}

function ReferenceWarning({ draft }: { draft: HeroDraft }) {
  const references = draft.sheet ?? draft.equipment;
  const missing = [
    ...(references ? use(checkReferences(references)) : []),
    ...(draft.techniques ? use(checkReferences(draft.techniques)) : []),
    ...(draft.spells ? use(checkReferences(draft.spells)) : []),
    ...(draft.ancestry ? use(checkAncestry(draft.ancestry)).missing : []),
  ];
  if (!missing.length) return null;
  return (
    <div role="alert">
      Couldn’t load {missing.join(", ")}. All references are preserved. Gear,
      Notes and any recorded experiences remain available on the sheet.
    </div>
  );
}

// Keep class code off the initial blank draft. Suspense needs a stable
// promise across edits, while the actual picks and level can change.
async function loadSummaryOwner(id: string) {
  const [classes, abilities] = await Promise.all([
    import("../../character/classes"),
    import("../../character/abilities"),
  ]);
  if (!abilities.classIds().includes(id)) return;
  return { classes, owner: await abilities.loadClass(id) };
}
const summaryOwners = new Map<string, ReturnType<typeof loadSummaryOwner>>();
function useTalentSummary(draft: HeroDraft, enabled = true) {
  if (!enabled) return;
  const id =
    draft.classChoice?.id ??
    draft.sources.find((s) => s.kind === "Class")?.contentId;
  if (!id) return;
  let pending = summaryOwners.get(id);
  if (!pending) {
    pending = loadSummaryOwner(id).catch(() => undefined);
    summaryOwners.set(id, pending);
  }
  const loaded = use(pending);
  const choice = loaded?.classes.currentClass(draft);
  if (!loaded || !choice) return;
  const { classes, owner } = loaded;
  const details = classes.classDetails(
    owner,
    choice,
    draft.level,
    draft.sheet?.abilities,
    draft.sources,
  );
  return {
    details,
    slots: classes.selectionSlots(draft, details),
  };
}

function Navigation({
  draft,
  index,
  navigate,
}: {
  draft: HeroDraft;
  index: number;
  navigate: (i: number) => void;
}) {
  const summary = useTalentSummary(draft);

  const learned = draft.sheet?.abilities ?? [];
  const locks = sections.map(({ id }) =>
    id === "heroic" ? 5 : id === "legendary" ? 8 : undefined,
  );
  const status = sections.map(({ id }, i) => {
    const level = locks[i];
    if (level && draft.level < level) return "Level " + level;
    if (id === "heroic" || id === "legendary") {
      const selected = paths(draft.sources, draft.level).filter(
        (p) => p.source.kind === kindOf(id),
      );
      const remaining =
        Number(!selected.some((p) => !p.source.archetype.gm)) +
        selected.reduce(
          (n, p) => n + p.options.filter((o) => !p.picks[o.key]).length,
          0,
        );
      return remaining ? remaining + " remaining" : "Complete";
    }
    if (id === "class") {
      const count = paths(draft.sources, draft.level).reduce(
        (n, p) => n + p.classOptions.filter((o) => !p.picks[o.key]).length,
        0,
      );
      if (count) return count + " remaining";
    }
    if (id === "magic") {
      const plan = magicPlan(draft, summary?.details);
      if (plan.remaining) return plan.remaining + " remaining";
      if (
        plan.groups.size ||
        plan.spells.length ||
        draft.ancestry?.grantIds?.some((id) => id.startsWith("spell."))
      )
        return "Complete";
    }
    if (id === "styles") {
      const plan = trainingPlan(draft, summary?.details);
      if (plan.outstanding.length)
        return plan.outstanding.length + " remaining";
      if (plan.styles.length || plan.techniques.length) return "Complete";
    }
    if ((id === "talents" || id === "themes") && summary) {
      const slots = summary.slots.filter(
        (s) => s.kind !== (id === "themes" ? "Class" : "Theme"),
      );
      const remaining = remainingSlots(slots, learned).length;
      if (slots.length)
        return remaining ? remaining + " remaining" : "Complete";
    }
  });
  const stepLabel = (i: number) => `${i + 1}. ${sections[i].title}`;
  const mobile = (i: number) =>
    stepLabel(i) +
    (status[i] ? " · " + (status[i] === "Complete" ? "✓" : status[i]) : "");
  return (
    <nav aria-label="Hero editor sections">
      {sections.map(({ id, icon: Step }, i) => (
        <button
          key={id}
          className="button button--secondary"
          aria-current={i === index ? "step" : undefined}
          onClick={() => navigate(i)}
        >
          <Step size={18} aria-hidden />
          {stepLabel(i)}
          {status[i] && (
            <span className="step-status" aria-label={status[i]}>
              {status[i] === "Complete" ? (
                <Check size={16} />
              ) : locks[i] && draft.level < locks[i] ? (
                <>
                  <LockKeyhole size={13} /> {locks[i]}
                </>
              ) : (
                status[i]?.split(" ")[0]
              )}
            </span>
          )}
        </button>
      ))}
      <Dropdown
        label="Jump to Section"
        type="section"
        startLabel={mobile(0)}
        selected={mobile(index)}
        items={sections.map((_, i) => ({
          label: mobile(i),
          onClick: () => navigate(i),
        }))}
      />
    </nav>
  );
}

function Notes({
  draft,
  save,
  id,
  title,
}: {
  draft: HeroDraft;
  save: (draft: HeroDraft) => void;
  id: keyof HeroDraft["notes"];
  title: string;
}) {
  return (
    <label>
      <span className="field-label">{title} Notes</span>
      <textarea
        className="field-control"
        rows={5}
        value={draft.notes[id] ?? ""}
        onChange={(e) =>
          save({
            ...draft,
            notes: { ...draft.notes, [id]: e.target.value },
          })
        }
      />
    </label>
  );
}
function TalentReview({
  draft,
  id,
}: {
  draft: HeroDraft;
  id: "themes" | "talents";
}) {
  const d = useTalentSummary(draft)?.details;
  const entries = (id === "themes" ? d?.themeAcquired : d?.acquired) ?? [];
  const names =
    id === "themes"
      ? new Set(
          draft.sources.filter((s) => s.kind === "Theme").map((s) => s.name),
        )
      : [];
  return (
    [
      ...names,
      ...entries.map(({ talent }) => talentName(talent)),
      draft.notes[id],
    ]
      .filter(Boolean)
      .join(" · ") || "No talents yet"
  );
}

function LearningSection({
  magic = false,
  draft,
  save,
  review,
}: {
  magic?: boolean;
  draft: HeroDraft;
  save: (draft: HeroDraft) => void;
  review: (change: PendingChange) => void;
}) {
  const summary = useTalentSummary(draft);
  const Editor = magic ? MagicEditor : TrainingEditor;
  return (
    <Editor
      key={draft.id}
      draft={draft}
      details={summary?.details}
      change={({ updated, lost }, afterRemoval) =>
        review({
          title: magic ? "Change Magic?" : "Remove Training?",
          lost,
          affected: [],
          commit: () => {
            save(updated);
            afterRemoval?.();
          },
        })
      }
    />
  );
}
