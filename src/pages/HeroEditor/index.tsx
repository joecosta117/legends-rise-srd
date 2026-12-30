import { normalLevelLimit } from "../../character/progression";
import LevelPicker from "./LevelPicker";
import {
  prepareArchetype,
  selections,
  type Selection,
} from "../../character/archetypes";
import type { LevelPreview } from "../CharacterSheet/advancement";
import { reconcileMagic } from "../../character/magic";
import {
  type Advancement,
  newChoices,
  guidedSection,
  useTalentSummary,
  useProgress,
} from "./progress";
import {
  lazy,
  startTransition,
  Suspense,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Check,
  Clock,
  LockKeyhole,
  ArrowLeft,
  ArrowRight,
  Download,
  ExternalLink,
  LogIn,
  Plus,
  Users,
  Upload,
} from "lucide-react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { checkAncestry, checkReferences } from "../../character/references";
import ConfirmationDialog from "../../components/ConfirmationDialog";
import Dropdown from "../../components/Dropdown";
import {
  newDraft,
  parseDraft,
  readDrafts,
  type HeroDraft,
} from "../../character/drafts";
import HeroSave from "../../components/HeroSave";
import { useHeroSave } from "../../components/HeroSave/useHeroSave";
import ManageHeroes, { type CloudLibraryApi } from "./ManageHeroes";
import { sections } from "./sections";
import { download } from "../../character/download";
import { getSheet, listSheets, type SheetSummary } from "../../character/api";
import { signInWithGoogle } from "../../character/authClient";
import { useSheetSession, type SheetMode } from "../../character/sheetSession";
import "./index.scss";

import { identityNames, type ClassChoice } from "../../character/model";
const MythicalEditor = lazy(() => import("./MythicalEditor"));
const LevelChange = lazy(() => import("../CharacterSheet/LevelUp"));
const Review = lazy(() => import("./Review"));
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
  warning?: string;
  commit: () => void;
};

type EditorBodyProps = {
  mode: SheetMode;
  initialDraft: HeroDraft;
  initialSaved?: HeroDraft;
  initialEtag?: string;
  initialError: string;
  libraryWarning: string;
  cloudLibrary?: CloudLibraryApi;
};

export default function HeroEditor() {
  const session = useSheetSession();
  if (session.status === "pending" || !session.ready)
    return (
      <main className="hero-editor">
        <p role="status">Loading…</p>
      </main>
    );
  return session.mode === "cloud" ? <CloudEditor /> : <LocalEditor />;
}

function LocalEditor() {
  const [params] = useSearchParams();
  const [initial] = useState(() => {
    const library = readDrafts();
    const saved = library.drafts.find((item) => item.id === params.get("hero"));
    return {
      draft: saved ?? newDraft(),
      saved,
      error:
        params.has("hero") && !saved
          ? "That saved hero is unavailable in this browser. This is a new draft."
          : "",
      warning: library.warning,
    };
  });
  return (
    <EditorBody
      mode="local"
      initialDraft={initial.draft}
      initialSaved={initial.saved}
      initialError={initial.error}
      libraryWarning={initial.warning}
    />
  );
}

type CloudInit = {
  draft: HeroDraft;
  saved?: HeroDraft;
  etag?: string;
  error: string;
};

function CloudEditor() {
  const [params] = useSearchParams();
  const [heroId] = useState(() => params.get("hero"));
  const [initial, setInitial] = useState<CloudInit | undefined>(() =>
    heroId ? undefined : { draft: newDraft(), error: "" },
  );
  const [library, setLibrary] = useState<{
    summaries: SheetSummary[];
    loading: boolean;
    error: string;
  }>({ summaries: [], loading: true, error: "" });
  const requestRef = useRef(0);

  const reload = useCallback(() => {
    const request = ++requestRef.current;
    setLibrary((current) => ({ ...current, loading: true }));
    return listSheets().then(
      (summaries) => {
        if (request !== requestRef.current) return;
        setLibrary({ summaries, loading: false, error: "" });
      },
      () => {
        if (request !== requestRef.current) return;
        setLibrary((current) => ({
          ...current,
          loading: false,
          error:
            "Couldn’t load your saved heroes. Check your connection and try again.",
        }));
      },
    );
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    if (!heroId) return;
    let cancelled = false;
    getSheet(heroId).then(
      ({ draft, etag }) => {
        if (cancelled) return;
        setInitial({ draft, saved: draft, etag, error: "" });
      },
      () => {
        if (cancelled) return;
        setInitial({
          draft: newDraft(),
          error:
            "That saved hero is unavailable in your account. This is a new draft.",
        });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [heroId]);

  const cloudLibrary: CloudLibraryApi = {
    summaries: library.summaries,
    loading: library.loading,
    error: library.error,
    reload,
    update: (updater) =>
      setLibrary((current) => ({
        ...current,
        summaries: updater(current.summaries),
      })),
  };

  if (!initial)
    return (
      <main className="hero-editor">
        <p role="status">Loading…</p>
      </main>
    );
  return (
    <EditorBody
      mode="cloud"
      initialDraft={initial.draft}
      initialSaved={initial.saved}
      initialEtag={initial.etag}
      initialError={initial.error}
      libraryWarning={library.error}
      cloudLibrary={cloudLibrary}
    />
  );
}

function EditorBody({
  mode,
  initialDraft,
  initialSaved,
  initialEtag,
  initialError,
  libraryWarning,
  cloudLibrary,
}: EditorBodyProps) {
  const session = useSheetSession();
  const [pending, setPending] = useState<PendingChange>();
  function review(change: PendingChange) {
    if (change.warning || change.lost.length || change.affected.length)
      setPending(change);
    else change.commit();
  }
  const [params, setParams] = useSearchParams();
  const [saved, setSaved] = useState(initialSaved);
  const [draft, setDraft] = useState(initialDraft);
  for (const source of selections(draft.sources)) use(prepareArchetype(source));
  const [managing, setManaging] = useState(false);
  const storage = useHeroSave();
  const appliedEtag = useRef(false);
  if (!appliedEtag.current) {
    appliedEtag.current = true;
    if (mode === "cloud" && initialEtag !== undefined)
      storage.setEtag(initialEtag);
  }
  const [error, setError] = useState(initialError);
  const [signInError, setSignInError] = useState("");
  const [importing, setImporting] = useState(false);
  const location = useLocation();
  const [focus, setFocus] = useState<Advancement | undefined>(() => {
    const session: Advancement | undefined = location.state?.advancement;
    return saved && session?.level === saved.level ? session : undefined;
  });
  const [index, setIndex] = useState(() =>
    focus
      ? sections.findIndex((s) => s.id === (focus.steps[0] ?? "review"))
      : 0,
  );
  const [reduction, setReduction] = useState<LevelPreview>();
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

  function openSheet() {
    const label = "Open Sheet";
    return saved === draft ? (
      <Link
        className="button button--secondary"
        to={"/character-sheet?hero=" + encodeURIComponent(draft.id)}
      >
        {label}
      </Link>
    ) : (
      <button className="button button--secondary" disabled>
        {label}
      </button>
    );
  }
  const [target, setTarget] = useState<string>();
  function navigate(next: number, slot?: string) {
    setTarget(slot);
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

  function replaceHero(hero?: HeroDraft, etag?: string) {
    revision.current++;
    storage.clear();
    if (mode === "cloud") storage.setEtag(hero ? etag : undefined);
    setFocus(undefined);
    setError("");
    setNotice("");
    setSaved(hero);
    setDraft(hero ?? newDraft());
    locate(hero?.id);
    setIndex(0);
  }

  function open(hero?: HeroDraft, imported = false, etag?: string) {
    review({
      title: "Discard Unsaved Changes?",
      lost: dirty ? ["Unsaved changes to " + title(draft)] : [],
      affected: [],
      commit: () => {
        if (imported && hero) {
          setNotice("");
          setError("");
          save(hero);
        } else replaceHero(hero, etag);
        navigate(0);
      },
    });
  }

  function save(hero: HeroDraft, manual = false) {
    revision.current++;
    if (hero.id !== draft.id || hero.level !== draft.level) setFocus(undefined);
    const previous = saved?.id === hero.id ? saved : undefined;
    const result = storage.persist(hero, previous, manual);
    setDraft(result ?? hero);
    setSaved(result ?? previous);
    if (result) setError("");
    locate((result ?? previous)?.id);
  }

  function saveAsNewCopy() {
    const current = draft;
    revision.current++;
    storage.clear();
    const copy = storage.saveAsCopy(current);
    if (!copy) return;
    setFocus(undefined);
    setError("");
    setNotice("");
    setDraft(copy);
    setSaved(copy);
    locate(copy.id);
  }

  // Persist immediately, but keep the current list mounted while the new
  // hero resolves. A loading fallback would collapse the page on each edit.
  function saveSelection(updated: HeroDraft) {
    startTransition(() => save(updated));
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
      if (level < draft.level) {
        const { preview } = await import("../CharacterSheet/advancement");
        const result = await preview(draft, level);
        if (request === revision.current) setReduction(result);
        return;
      }
      const { changePaths } = await import("../../character/classes");
      const { updated, lost, affected } = await changePaths(
        draft,
        roots,
        level,
      );
      if (request === revision.current)
        review({
          title,
          warning:
            draft.sheet && !draft.classChoice && updated.classChoice
              ? "This legacy hero will adopt the published class features and recalculate its base statistics. Check equipment and training after the change."
              : undefined,
          lost,
          affected,
          commit: () => {
            saveSelection(updated);
            done?.();
          },
        });
    } catch {
      setError("Couldn’t update this hero. Your selections are unchanged.");
    } finally {
      setBusy(false);
    }
  }
  async function select(
    choice: ClassChoice,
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
        draft.level,
      );
      if (request !== revision.current) return;
      review({
        title: ancestryEdit
          ? "Change Ancestry?"
          : choice.dual || draft.classChoice?.dual
            ? "Change Class Configuration?"
            : choice.id ===
                (draft.classChoice?.id ??
                  draft.sources.find((s) => s.kind === "Class")?.contentId)
              ? "Change Subclass?"
              : "Change Class?",
        lost: [...(ancestryEdit?.lost ?? []), ...lost],
        affected: [...(ancestryEdit?.affected ?? []), ...affected],
        commit: () => {
          setNotice(
            affected.length ? "Kept for review · " + affected.join(", ") : "",
          );
          saveSelection(
            choice.dual && draft.dualSetup
              ? { ...updated, dualSetup: undefined }
              : updated,
          );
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
        {focus
          ? "Next and Back follow new choices for level " +
            draft.level +
            ". You can still jump to any section."
          : "Follow the steps in order or jump to any section."}{" "}
        {mode === "cloud"
          ? "Edits save automatically to your account. Open Review to see your remaining choices."
          : "Edits save automatically in this browser. Open Review to see your remaining choices."}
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
          {session.status === "signedOut" && (
            <button
              type="button"
              className="button button--tertiary"
              onClick={() => {
                setSignInError("");
                void signInWithGoogle(
                  location.pathname + location.search,
                ).catch((reason: unknown) => {
                  setSignInError(
                    reason instanceof Error
                      ? reason.message
                      : "Couldn’t start sign-in. Try again.",
                  );
                });
              }}
            >
              <LogIn size={17} aria-hidden />
              Sign In
            </button>
          )}
        </div>
        <div className="actions" data-review={id === "review" || undefined}>
          <div className="hero-summary">
            <strong>{title(draft)}</strong>
            {identity && <small>{identity}</small>}
          </div>
          {openSheet()}
          <HeroSave
            primary
            feedback={storage.feedback}
            onSave={() => startTransition(() => save(draft, true))}
          />
        </div>
        {id !== "review" && (
          <Suspense fallback={null}>
            <ReferenceWarning draft={draft} />
          </Suspense>
        )}
        {libraryWarning && <div role="alert">{libraryWarning}</div>}
        {session.status === "signedIn" &&
          session.importState.status === "done" &&
          session.importState.failed > 0 && (
            <div role="alert" className="import-alert">
              {session.importState.failed} local{" "}
              {session.importState.failed === 1 ? "hero" : "heroes"} couldn’t
              upload —{" "}
              <button
                type="button"
                className="button button--tertiary"
                onClick={() => session.retryImport()}
              >
                Retry
              </button>
            </div>
          )}
        {signInError && <div role="alert">{signInError}</div>}
        {error && <div role="alert">{error}</div>}
        {storage.error && (
          <div role="alert">
            {storage.error}
            {mode === "cloud" && storage.errorKind === "deleted" && (
              <>
                {" "}
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={saveAsNewCopy}
                >
                  Save as New Copy
                </button>
              </>
            )}
          </div>
        )}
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
            id !== "legendary" &&
            !(id === "class" && (draft.dualSetup || draft.classChoice?.dual)) &&
            section.guide && <p>{section.guide}</p>}
          {id === "identity" && draft.sheet && !draft.classChoice && (
            <p>
              Changing level updates a recognized legacy class to its published
              statistics and features after confirmation.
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
              <LevelPicker
                key={draft.id + ":" + draft.level}
                level={draft.level}
                change={(level) =>
                  changeArchetypes(
                    selections(draft.sources),
                    "Change Level?",
                    undefined,
                    level,
                  )
                }
              />{" "}
            </div>
          )}
          {id === "ancestry" ? (
            <Suspense fallback={<p>Loading ancestries…</p>}>
              <AncestryEditor
                draft={draft}
                save={save}
                onChange={({ updated, lost, affected }) => {
                  if (draft.classChoice) {
                    return select(draft.classChoice, {
                      updated,
                      lost,
                      affected,
                    });
                  }
                  const result = reconcileMagic(updated);
                  review({
                    title: "Change Ancestry?",
                    lost: [...lost, ...result.lost],
                    affected,
                    commit: () => save(result.updated),
                  });
                }}
              />
            </Suspense>
          ) : id === "class" ? (
            <Suspense fallback={<p>Loading classes…</p>}>
              {notice && <p role="status">{notice}</p>}
              <ClassEditor
                removeUpgrade={(name, commit) =>
                  review({
                    title: "Remove Upgrade?",
                    lost: [name],
                    affected: [],
                    commit,
                  })
                }
                changePaths={changeArchetypes}
                draft={draft}
                select={select}
                save={saveSelection}
              />
            </Suspense>
          ) : id === "talents" || id === "themes" ? (
            <Suspense fallback={<p>Loading talents…</p>}>
              <TalentEditor
                target={target}
                navigate={navigate}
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
                    commit: () => saveSelection(updated),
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
              <LearningSection
                target={target}
                draft={draft}
                save={saveSelection}
                review={review}
              />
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
          ) : id === "mythical" ? (
            <Suspense fallback={<p>Loading mythical talents…</p>}>
              <MythicalEditor
                draft={draft}
                navigate={navigate}
                change={async (picks) => {
                  const request = ++revision.current;
                  setBusy(true);
                  try {
                    const { changeMythicalTalents } = await import(
                      "../../character/classes"
                    );
                    const { updated, lost, affected } =
                      await changeMythicalTalents(draft, picks);
                    if (request === revision.current)
                      review({
                        title: "Review Mythical Changes",
                        lost,
                        affected,
                        commit: () => saveSelection(updated),
                      });
                  } catch {
                    setError(
                      "Couldn’t apply this choice. Check the talent requirements and try again.",
                    );
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            </Suspense>
          ) : id === "review" ? (
            <Suspense fallback={<p>Loading review…</p>}>
              <Review draft={draft} identity={identity} navigate={navigate}>
                <HeroSave
                  primary
                  feedback={storage.feedback}
                  onSave={() => startTransition(() => save(draft, true))}
                />
                {openSheet()}
              </Review>
            </Suspense>
          ) : id === "magic" ? (
            <Suspense fallback={<p>Loading magic…</p>}>
              <LearningSection
                target={target}
                magic
                navigate={navigate}
                draft={draft}
                save={saveSelection}
                review={review}
              />
            </Suspense>
          ) : null}
          {(id === "styles" || id === "magic" || id === "identity") &&
            draft.notes[id] && (
              <p className="previous-talents">
                Previous notes · {draft.notes[id]}
              </p>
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
          <Suspense fallback={null}>
            <Pager
              key={draft.id + ":" + draft.level}
              focus={focus}
              draft={draft}
              index={index}
              navigate={navigate}
            />
          </Suspense>
        </section>
      </div>
      {reduction && reduction.draft === draft && (
        <Suspense fallback={<p role="status">Loading level change…</p>}>
          <LevelChange
            change={reduction}
            cancel={() => setReduction(undefined)}
            confirm={() => {
              setReduction(undefined);
              save(reduction.updated);
            }}
          />
        </Suspense>
      )}
      {managing && (
        <ManageHeroes
          currentId={draft.id}
          unsaved={dirty}
          close={() => setManaging(false)}
          load={(hero, etag) => {
            setManaging(false);
            open(hero, false, etag);
          }}
          reset={() => replaceHero()}
          cloudLibrary={cloudLibrary}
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
          {pending.warning && <p>{pending.warning}</p>}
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

function Pager({
  draft,
  index,
  navigate,
  focus,
}: SectionNavigation & { focus?: Advancement }) {
  const progress = useProgress(draft);
  const [order, setOrder] = useState(focus?.steps ?? []);
  const id = sections[index].id;
  // A new grant can unlock a section earlier in creation order, e.g. Magic
  // after Heroic Archetype. Append it and retain its place as choices close.
  const open = focus
    ? newChoices(focus.baseline, progress).map((c) => c.id)
    : [];
  const unlocked = open.filter((step) => !order.includes(step));
  if (unlocked.length) setOrder([...order, ...unlocked]);
  const route = focus
    ? [...order.filter((step) => step === id || open.includes(step)), "review"]
    : sections
        .filter((s) => s.id === id || guidedSection(s.id, progress))
        .map((s) => s.id);
  const position = route.indexOf(id);
  function step(direction: 1 | -1) {
    const next = route[position + direction];
    const shared =
      focus && next === "talents"
        ? progress.shared.find(
            (s) =>
              s.id.startsWith("mythical:") &&
              !focus.baseline.talents.includes(
                s.label + " · Class or theme talent",
              ),
          )
        : undefined;
    navigate(
      sections.findIndex((s) => s.id === next),
      shared?.id,
    );
  }
  return (
    <div className="actions pager">
      {position > 0 && (
        <button className="button button--secondary" onClick={() => step(-1)}>
          <ArrowLeft size={17} aria-hidden />
          Back
        </button>
      )}
      {position < route.length - 1 && (
        <button className="button button--primary" onClick={() => step(1)}>
          Next
          <ArrowRight size={17} aria-hidden />
        </button>
      )}
    </div>
  );
}

type SectionNavigation = {
  draft: HeroDraft;
  index: number;
  navigate: (i: number, slot?: string) => void;
};

function Navigation({ draft, index, navigate }: SectionNavigation) {
  const { pending, shared, prerequisites, magic, training, available } =
    useProgress(draft);
  const alternative = (id: string) =>
    (id === "magic" && magic.alternatives.length > 0) ||
    (id === "styles" && training.alternatives.length > 0);
  const locks = sections.map(({ id }) =>
    id === "heroic" ? 5 : id === "legendary" ? 8 : undefined,
  );
  const status = sections.map(({ id }, i) => {
    const level = locks[i];
    if (level && draft.level < level) return "Level " + level;
    const choices = id !== "review" ? pending[id] : undefined;
    const count =
      (id === "mythical" ? available : 0) +
      (choices?.length ?? 0) +
      (id === "talents" ? shared.length : 0);
    const waiting = id === "magic" && prerequisites.length > 0;
    if (waiting && !count) return "Awaiting prerequisites";
    if (count)
      return (
        count +
        " remaining" +
        (waiting ? " · Awaiting prerequisites" : "") +
        (alternative(id) ? " · Class talent available" : "") +
        (id === "talents" && shared.length
          ? " (" + shared.length + " shared with themes)"
          : "")
      );
    if (alternative(id)) return "Class talent available";
    if (choices) return "Complete";
  });
  const visible = sections
    .map((s, i) => ({ ...s, i }))
    .filter((s) => s.id !== "mythical" || draft.level > normalLevelLimit);
  const stepLabel = (i: number) =>
    `${visible.findIndex((s) => s.i === i) + 1}. ${sections[i].title}`;
  const mobile = (i: number) =>
    stepLabel(i) +
    (status[i]
      ? " · " +
        (status[i] === "Complete"
          ? "✓"
          : locks[i] && draft.level < locks[i]
            ? "🔒 " + status[i]
            : status[i])
      : "");
  return (
    <nav aria-label="Hero editor sections">
      {visible.map(({ id, icon: Step, i }) => (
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
              ) : status[i] === "Class talent available" ? (
                <ArrowRight size={15} aria-hidden />
              ) : status[i] === "Awaiting prerequisites" ? (
                <Clock size={15} aria-hidden />
              ) : locks[i] && draft.level < locks[i] ? (
                <>
                  <LockKeyhole size={13} /> {locks[i]}
                </>
              ) : (
                status[i]?.split(" ")[0] +
                (id === "talents" && shared.length ? "*" : "")
              )}
            </span>
          )}
        </button>
      ))}
      {(magic.alternatives.length > 0 || training.alternatives.length > 0) && (
        <small className="shared-hint">
          Class talent alternatives count only in Class Talents.
        </small>
      )}
      {shared.length > 0 && (
        <small className="shared-hint">
          * {shared.length === 1 ? "One talent" : shared.length + " talents"}{" "}
          can be chosen in either talent section.
        </small>
      )}
      <Dropdown
        label="Jump to Section"
        type="section"
        startLabel={mobile(0)}
        selected={mobile(index)}
        items={visible.map(({ i }) => ({
          label: mobile(i),
          onClick: () => navigate(i),
        }))}
      />
    </nav>
  );
}

function LearningSection({
  target,
  magic = false,
  navigate,
  draft,
  save,
  review,
}: {
  magic?: boolean;
  target?: string;
  navigate?: (index: number) => void;
  draft: HeroDraft;
  save: (draft: HeroDraft) => void;
  review: (change: PendingChange) => void;
}) {
  const progress = useProgress(draft, target);
  const change = ({ updated, lost }: { updated: HeroDraft; lost: string[] }) =>
    review({
      title: magic ? "Change Magic?" : "Remove Training?",
      lost,
      affected: [],
      commit: () => save(updated),
    });
  return magic ? (
    <MagicEditor
      key={draft.id}
      draft={draft}
      progress={progress}
      navigate={navigate}
      change={change}
    />
  ) : (
    <TrainingEditor
      key={draft.id}
      draft={draft}
      plan={progress.training}
      details={progress.details}
      change={change}
    />
  );
}
