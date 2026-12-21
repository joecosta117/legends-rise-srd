import { allItems, inventory } from "../../character/inventory";
import { lazy, Suspense, use, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Download,
  ExternalLink,
  Plus,
  Save,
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
  saveDraft,
  type HeroDraft,
} from "../../character/drafts";
import { sections } from "./sections";
import { download } from "../../character/download";
import "./index.scss";

import type { ClassChoice } from "../../character/model";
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
  const [library, setLibrary] = useState(readDrafts);
  const [params] = useSearchParams();
  const [draft, setDraft] = useState(
    () =>
      library.drafts.find((item) => item.id === params.get("hero")) ??
      newDraft(),
  );
  const [error, setError] = useState(
    params.has("hero") && !library.drafts.includes(draft)
      ? "That saved hero is unavailable in this browser. This is a new draft."
      : "",
  );
  const [importing, setImporting] = useState(false);
  const [index, setIndex] = useState(0);
  const file = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const section = sections[index];
  const { id, icon: Icon } = section;
  const saved = library.drafts.find((hero) => hero.id === draft.id);
  const dirty =
    saved !== draft &&
    !!(
      saved ||
      draft.equipment ||
      draft.state.gold ||
      draft.state.miscellaneousGear ||
      acquiredExperiences(draft).length ||
      draft.ancestry ||
      draft.name ||
      draft.level !== 1 ||
      Object.keys(draft.notes).length ||
      draft.sources.length ||
      Object.keys(draft.overrides).length
    );

  function navigate(next: number) {
    setIndex(next);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "nearest" });
    });
  }

  const revision = useRef(0);
  function open(hero: HeroDraft, imported = false) {
    review({
      title: "Discard Unsaved Changes?",
      lost: dirty ? ["Unsaved changes to " + title(draft)] : [],
      affected: [],
      commit: () => {
        revision.current++;
        setError("");
        setNotice("");
        if (imported) save(hero);
        else setDraft(hero);
        navigate(0);
      },
    });
  }

  function save(hero: HeroDraft) {
    revision.current++;
    const previous = library.drafts.find((item) => item.id === hero.id);
    setDraft(hero);
    try {
      saveDraft(hero, previous);
      setLibrary({
        ...library,
        drafts: previous
          ? library.drafts.map((item) => (item === previous ? hero : item))
          : [...library.drafts, hero],
      });
      setError("");
    } catch {
      setError(
        "Couldn’t save. Browser storage may be full or the saved copy may have changed. Export JSON before leaving.",
      );
    }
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
  async function select(choice: ClassChoice, level = draft.level) {
    const request = ++revision.current;
    setBusy(true);
    try {
      const { changeClass } = await import("../../character/classes");
      const { updated, lost, affected } = await changeClass(
        draft,
        choice,
        level,
      );
      if (request !== revision.current) return;
      review({
        title:
          choice.id ===
          (draft.classChoice?.id ??
            draft.sources.find((s) => s.kind === "Class")?.contentId)
            ? "Change Subclass?"
            : "Change Class?",
        lost,
        affected,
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
  const items = library.drafts.map((hero, i) => ({
    label: `${i + 1}. ${title(hero)}`,
    onClick: () => open(hero),
  }));
  const stepLabel = (i: number) => `${i + 1}. ${sections[i].title}`;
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
          <button
            className="button button--secondary"
            onClick={() => open(newDraft())}
          >
            <Plus size={17} aria-hidden />
            New Hero
          </button>
          {items.length > 0 && (
            <Dropdown
              key={draft.id}
              type="hero"
              startLabel="Load Hero"
              selected="Load Hero"
              items={items}
            />
          )}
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
          <strong>{title(draft)}</strong>
          {saved === draft && (
            <Link
              className="button button--secondary"
              to={"/character-sheet?hero=" + encodeURIComponent(draft.id)}
            >
              Open Sheet
            </Link>
          )}
          <span role="status">
            {saved === draft
              ? "Saved in this browser"
              : dirty
                ? "Unsaved changes"
                : "New draft"}
          </span>
          <button
            className="button button--primary"
            onClick={() => save(draft)}
          >
            <Save size={17} aria-hidden />
            Save Draft
          </button>
        </div>
        <Suspense fallback={null}>
          <ReferenceWarning draft={draft} />
        </Suspense>
        {library.warning && <div role="alert">{library.warning}</div>}
        {error && <div role="alert">{error}</div>}
      </div>
      <div className="workspace">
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
            </button>
          ))}
          <Dropdown
            label="Jump to Section"
            type="section"
            startLabel={stepLabel(0)}
            selected={stepLabel(index)}
            items={sections.map((_, i) => ({
              label: stepLabel(i),
              onClick: () => navigate(i),
            }))}
          />
        </nav>
        <section>
          <h2 ref={heading} tabIndex={-1}>
            <Icon aria-hidden />
            {section.title}
          </h2>
          <p>{section.guide}</p>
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
                    draft.classChoice
                      ? select(draft.classChoice, i + 1)
                      : save({ ...draft, level: i + 1 }),
                }))}
              />
            </div>
          )}
          {id === "ancestry" ? (
            <Suspense fallback={<p>Loading ancestries…</p>}>
              <AncestryEditor
                draft={draft}
                save={save}
                onChange={({ updated, lost, affected }) =>
                  review({
                    title: "Change Ancestry?",
                    lost,
                    affected,
                    commit: () => save(updated),
                  })
                }
              />
            </Suspense>
          ) : id === "class" ? (
            <Suspense fallback={<p>Loading classes…</p>}>
              {notice && <p role="status">{notice}</p>}
              <ClassEditor draft={draft} select={select} save={save} />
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
              <label>
                <span className="field-label">{section.title} Notes</span>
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
