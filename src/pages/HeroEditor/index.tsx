import { normalLevelLimit } from "../../character/progression";
import LevelPicker from "./LevelPicker";
import PortraitEditor from "./PortraitEditor";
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
  Suspense,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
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
  RefreshCw,
  Users,
  Upload,
} from "lucide-react";
import {
  Link,
  useBeforeUnload,
  useBlocker,
  useLocation,
  useNavigationType,
  useSearchParams,
} from "react-router-dom";
import ConfirmationDialog from "../../components/ConfirmationDialog";
import Dropdown from "../../components/Dropdown";
import {
  CounterError,
  draftPortrait,
  saveDraft,
  saveFailureReason,
  newDraft,
  parseDraft,
  readDrafts,
  type HeroDraft,
} from "../../character/drafts";
import HeroSave from "../../components/HeroSave";
import HeroNoteFields from "../../components/HeroNoteFields";
import {
  useHeroSave,
  type SaveStatus,
} from "../../components/HeroSave/useHeroSave";
import ManageHeroes, { type CloudLibraryApi } from "./ManageHeroes";
import { sections } from "./sections";
import { offerBuilds } from "../../character/starterEligibility";
import {
  appliedStarter,
  changeCreationClass,
  currentCreation,
  nextCreationStep,
  replaceStarter,
  throughExperiences,
  visit,
  type Creation,
} from "./creation";
import { portraitSource } from "../../character/portrait";
import { download } from "../../character/download";
import {
  getSheet,
  listSheets,
  portraitUrl,
  uploadSheetPortrait,
  type SheetSummary,
} from "../../character/api";
import { signInWithGoogle } from "../../character/authClient";
import { useSheetSession, type SheetMode } from "../../character/sheetSession";
import "./index.scss";

import { identityNames, type ClassChoice } from "../../character/model";
const MythicalEditor = lazy(() => import("./MythicalEditor"));
const LevelChange = lazy(() => import("../CharacterSheet/LevelUp"));
const RulesUpdate = lazy(() => import("./RulesUpdate"));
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

function withPortrait(draft: HeroDraft, portrait?: string): HeroDraft {
  if (draft.sheet) {
    const sheet = { ...draft.sheet };
    if (portrait) sheet.portrait = portrait;
    else delete sheet.portrait;
    return { ...draft, sheet };
  }
  const next = { ...draft };
  if (portrait) next.portrait = portrait;
  else delete next.portrait;
  return next;
}

type PendingChange = {
  title: string;
  lost: string[];
  affected: string[];
  warning?: string;
  commit: () => void;
};

const buildTitle = "Class and Starter Build";
const maxImportBytes = 10 * 1024 * 1024;
const unavailable =
  "That saved hero is unavailable in this browser. This is a new draft.";
const cloudUnavailable =
  "That saved hero is unavailable in your account. This is a new draft.";

function restoredIndex(session?: Creation) {
  return Math.max(
    0,
    sections.findIndex(
      (s) => s.id === session?.steps[session.steps.length - 1],
    ),
  );
}

export default function HeroEditor() {
  const session = useSheetSession();
  if (session.status === "pending")
    return (
      <main className="hero-editor">
        <p role="status">Loading…</p>
      </main>
    );
  if (session.mode === "cloud" && session.user)
    return <CloudEditor key={session.user.id} accountId={session.user.id} />;
  return <LocalEditor key="local" />;
}

function LocalEditor() {
  const [params] = useSearchParams();
  const [initial] = useState(() => {
    const library = readDrafts();
    const heroId = params.get("hero");
    const saved = library.drafts.find((item) => item.id === heroId);
    return {
      draft: saved ?? newDraft(),
      saved,
      error: heroId !== null && !saved ? unavailable : "",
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
  error: string;
};

function CloudEditor({ accountId }: { accountId: string }) {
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
      ({ draft }) => {
        if (cancelled) return;
        setInitial({ draft, saved: draft, error: "" });
      },
      () => {
        if (cancelled) return;
        setInitial({
          draft: newDraft(),
          error: cloudUnavailable,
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
      accountId={accountId}
      initialDraft={initial.draft}
      initialSaved={initial.saved}
      initialError={initial.error}
      libraryWarning={library.error}
      cloudLibrary={cloudLibrary}
    />
  );
}

type EditorBodyProps = {
  mode: SheetMode;
  accountId?: string;
  initialDraft: HeroDraft;
  initialSaved?: HeroDraft;
  initialError: string;
  libraryWarning: string;
  cloudLibrary?: CloudLibraryApi;
};

function EditorBody({
  mode,
  accountId,
  initialDraft,
  initialSaved,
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
  const heroId = params.get("hero");
  const selectedId = useRef(heroId);
  const [saved, setSaved] = useState(initialSaved);
  const [draft, setDraft] = useState(initialDraft);
  const [localWarning, setLocalWarning] = useState(libraryWarning);
  for (const source of selections(draft.sources)) use(prepareArchetype(source));
  const [managing, setManaging] = useState(false);
  const storage = useHeroSave(accountId);
  const { clear } = storage;
  const [cloudLoading, setCloudLoading] = useState(false);
  const cloudRequest = useRef(0);
  // Navigation can start before React commits the save feedback. Query
  // replacements from locate() keep this editor and its draft mounted.
  const unsaved = useRef(false);
  const [hasUnsaved, setHasUnsaved] = useState(false);
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const savingRef = useRef(false);
  const lifecycle = useRef(0);
  const changeVersion = useRef(0);
  function setUnsaved(value: boolean) {
    unsaved.current = value;
    setHasUnsaved(value);
  }
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      unsaved.current &&
      (currentLocation.pathname !== nextLocation.pathname ||
        new URLSearchParams(nextLocation.search).get("hero") !==
          selectedId.current),
  );
  useBeforeUnload((event) => {
    if (!unsaved.current) return;
    event.preventDefault();
    event.returnValue = true;
  });
  const [error, setError] = useState(initialError);
  const [signInError, setSignInError] = useState("");
  const [importing, setImporting] = useState(false);
  const location = useLocation();
  const navigationType = useNavigationType();
  const [rules, setRules] = useState<HeroDraft | undefined>(() =>
    navigationType === "PUSH" && location.state?.rules ? saved : undefined,
  );
  const [focus, setFocus] = useState<Advancement | undefined>(() => {
    const session: Advancement | undefined = location.state?.advancement;
    return saved && session?.level === saved.level ? session : undefined;
  });
  const creation = !focus
    ? currentCreation(draft, location.state?.creation)
    : undefined;
  const changingBuild = creation?.reconsider !== undefined;
  const choosing =
    changingBuild || (!!creation && offerBuilds(draft, creation));
  const selection = creation?.reconsider ?? creation?.selection;
  const guided =
    creation?.applied && creation.selection !== "custom" ? creation : undefined;
  const [buildError, setBuildError] = useState("");
  const [index, setIndex] = useState(() =>
    focus
      ? sections.findIndex((s) => s.id === (focus.steps[0] ?? "review"))
      : restoredIndex(creation),
  );
  const [reduction, setReduction] = useState<LevelPreview>();
  const file = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const section = sections[index];
  const { id, icon: Icon } = section;
  const followUp = !!guided && guided.steps.length > throughExperiences.length;
  const dirty = hasUnsaved || !!storage.error;
  const storedPortrait = draftPortrait(draft);
  const portrait =
    mode === "cloud" && storedPortrait && !storedPortrait.startsWith("data:")
      ? storedPortrait
      : undefined;
  const saveStatus: SaveStatus =
    storage.status === "saving"
      ? "saving"
      : storage.status === "failed"
        ? "failed"
        : hasUnsaved
          ? "editing"
          : storage.status;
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
    return saved?.id ? (
      <Link
        className="button button--secondary"
        to={"/character-sheet?hero=" + encodeURIComponent(saved.id)}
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
  function move(next: number, slot?: string) {
    setTarget(slot);
    setIndex(next);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({
        block:
          guided || (choosing && creation?.selection) ? "start" : "nearest",
      });
    });
  }
  function navigate(next: number, slot?: string, steps?: Creation["steps"]) {
    if (importing || (busy && choosing)) revision.current++;
    setBuildError("");
    if (creation && heroId) {
      const step = sections[next].id;
      locate(heroId ?? undefined, true, {
        ...creation,
        reconsider: undefined,
        steps: steps ?? (guided ? visit(step) : [step]),
      });
    }
    move(next, slot);
  }

  const revision = useRef(0);
  function locate(id?: string, replace = true, session?: Creation | null) {
    const same = heroId === (id ?? null);
    if (same && session === location.state?.creation) return;
    selectedId.current = id ?? null;
    const next = new URLSearchParams(params);
    if (id) next.set("hero", id);
    else next.delete("hero");
    // Commit the identity before a rapid Back can coalesce both router
    // updates into the old ID while the new draft is already visible.
    setParams(next, {
      replace,
      // Clear a finished preview in the same transition as the subclass
      // save. Clearing it early unmounts the focused Custom Build controls.
      flushSync: !same || !!session,
      state: { ...(same && location.state), creation: session },
    });
  }

  const replaceHero = useCallback(
    (hero?: HeroDraft) => {
      revision.current++;
      lifecycle.current++;
      saveRequest.current++;
      savingRef.current = false;
      changeVersion.current = 0;
      unsaved.current = false;
      setHasUnsaved(false);
      clear();
      setFocus(undefined);
      setError("");
      setNotice("");
      setBuildError("");
      setPending(undefined);
      setReduction(undefined);
      setRules(undefined);
      setTarget(undefined);
      setSaved(hero);
      setDraft(hero ?? newDraft());
      setIndex(0);
    },
    [clear],
  );

  // Local selections already own the draft. Only a different URL identity
  // (including Back/Forward) needs a fresh copy from browser storage.
  useLayoutEffect(() => {
    if (heroId === selectedId.current) return;
    selectedId.current = heroId;
    setManaging(false);
    const request = ++cloudRequest.current;
    if (mode === "local") {
      const current = readDrafts();
      setLocalWarning(current.warning);
      const hero = current.drafts.find((item) => item.id === heroId);
      replaceHero(hero);
      if (hero)
        setIndex(restoredIndex(currentCreation(hero, location.state?.creation)));
      if (heroId !== null && !hero) setError(unavailable);
      return;
    }
    if (heroId === null) {
      replaceHero();
      return;
    }
    setCloudLoading(true);
    getSheet(heroId).then(
      ({ draft }) => {
        if (request !== cloudRequest.current) return;
        setCloudLoading(false);
        replaceHero(draft);
        setIndex(restoredIndex(currentCreation(draft, location.state?.creation)));
      },
      () => {
        if (request !== cloudRequest.current) return;
        setCloudLoading(false);
        replaceHero();
        setError(cloudUnavailable);
      },
    );
  }, [heroId, replaceHero, location.state, mode]);

  useLayoutEffect(
    () => () => {
      // A file read or save can outlive the editor that started it.
      revision.current++;
      lifecycle.current++;
      saveRequest.current++;
    },
    [],
  );

  function open(hero?: HeroDraft, importRevision?: number) {
    if (importRevision === undefined && importing) revision.current++;
    review({
      title: "Discard Unsaved Changes?",
      lost: unsaved.current ? ["Unsaved changes to " + title(draft)] : [],
      affected: [],
      commit: () => {
        let next = hero;
        if (importRevision !== undefined && hero) {
          if (revision.current !== importRevision) return;
          if (mode === "cloud") {
            // Imported heroes are saved as new cloud sheets; never write to
            // browser storage while signed in. Wait for the server copy
            // before putting its ID in the URL.
            replaceHero(hero);
            changeVersion.current++;
            setUnsaved(true);
            locate(undefined, true, null);
            move(0);
            void performSave(hero, undefined, null);
            return;
          }
          // A quota or storage failure must leave the current draft and its
          // failed-save protection intact, even after confirming an import.
          try {
            next = saveDraft(hero);
          } catch (error) {
            setError(
              "Couldn’t save the imported hero. " +
                saveFailureReason(error) +
                " Your current hero is unchanged.",
            );
            return;
          }
        }
        replaceHero(next);
        locate(next?.id, !saved);
        move(0);
      },
    });
  }

  function creationFor(
    hero: HeroDraft,
    session: Creation | null | undefined = creation,
  ) {
    const next =
      session && !session.classId && hero.classChoice
        ? { ...session, classId: hero.classChoice.id, steps: [id] }
        : session;
    return currentCreation(hero, next ?? null) ?? null;
  }

  function save(hero: HeroDraft, session = creation) {
    revision.current++;
    changeVersion.current++;
    if (hero.id !== draft.id || hero.level !== draft.level) setFocus(undefined);
    const previous = saved?.id === hero.id ? saved : undefined;
    if (mode === "local") {
      const result = storage.edit(hero, previous);
      setUnsaved(!result);
      setDraft(result ?? hero);
      setSaved(result ?? previous);
      if (result) setError("");
      locate((result ?? previous)?.id, true, creationFor(hero, session));
      return;
    }
    setError("");
    setDraft(hero);
    setUnsaved(true);
    // An unsaved new cloud hero waits for Save Hero before its ID enters the URL.
    locate(saved?.id, true, creationFor(hero, session));
  }

  function changePortrait(next?: string) {
    save(withPortrait(draft, next), creation);
  }

  const saveRequest = useRef(0);
  async function performSave(
    baseDraft: HeroDraft,
    previous: HeroDraft | undefined,
    session: Creation | null | undefined,
  ) {
    const request = ++saveRequest.current;
    const life = lifecycle.current;
    const version = changeVersion.current;
    savingRef.current = true;
    try {
      const result = await storage.save(baseDraft, previous);
      if (request !== saveRequest.current || life !== lifecycle.current)
        return undefined;
      if (!result) {
        setUnsaved(true);
        return undefined;
      }
      const newerEdits = version !== changeVersion.current;
      setSaved(result);
      if (newerEdits) {
        setUnsaved(true);
        const latest = { ...draftRef.current, id: result.id };
        setDraft((current) =>
          current.id === result.id
            ? current
            : { ...current, id: result.id },
        );
        locate(result.id, true, creationFor(latest, session));
      } else {
        setUnsaved(false);
        setDraft(result);
        setError("");
        locate(result.id, true, creationFor(result, session));
      }
      return result;
    } finally {
      if (request === saveRequest.current) savingRef.current = false;
    }
  }

  async function saveNow() {
    if (savingRef.current || storage.status === "saving") return;
    revision.current++;
    const hero = draft;
    const previous = saved?.id === hero.id ? saved : undefined;
    if (mode === "local") {
      const result = storage.edit(hero, previous);
      setUnsaved(!result);
      setDraft(result ?? hero);
      setSaved(result ?? previous);
      if (result) {
        setError("");
        locate(result.id, true, creationFor(result, creation));
      }
      return;
    }
    await performSave(hero, previous, creation);
  }

  async function saveAsNewCopy() {
    if (mode !== "cloud" || !accountId || savingRef.current) return;
    const current = draft;
    const life = lifecycle.current;
    const copy = structuredClone(current);
    copy.id = crypto.randomUUID();
    copy.modifiedAt = new Date().toISOString();
    savingRef.current = true;
    revision.current++;
    setError("");
    setNotice("");
    try {
      let prepared = copy;
      const sourcePortrait = draftPortrait(copy);
      if (sourcePortrait?.startsWith("art:")) {
        const url = portraitUrl(sourcePortrait, { sheetId: current.id });
        if (!url) throw new Error("Portrait unavailable");
        const response = await fetch(url, { credentials: "same-origin" });
        if (!response.ok) throw new Error("Portrait unavailable");
        const blob = await response.blob();
        const { portrait: token } = await uploadSheetPortrait(
          copy.id,
          blob,
          accountId,
        );
        prepared = withPortrait(copy, token);
      }
      if (life !== lifecycle.current) return;
      const result = await storage.save(prepared, undefined);
      if (life !== lifecycle.current) return;
      if (!result) throw new Error("Save failed");
      setFocus(undefined);
      setError("");
      setNotice("");
      setBuildError("");
      setPending(undefined);
      setReduction(undefined);
      setRules(undefined);
      setTarget(undefined);
      changeVersion.current++;
      setUnsaved(false);
      setDraft(result);
      setSaved(result);
      locate(
        result.id,
        true,
        currentCreation(result, creation ?? null) ?? null,
      );
      void cloudLibrary?.reload();
    } catch {
      if (life === lifecycle.current) {
        setUnsaved(true);
        setError(
          "Couldn’t save this hero as a new copy. Check your connection and try again.",
        );
      }
    } finally {
      savingRef.current = false;
    }
  }

  function requestSaveAsNewCopy() {
    if (savingRef.current) return;
    if (!unsaved.current) {
      void saveAsNewCopy();
      return;
    }
    review({
      title: "Save as New Copy?",
      warning:
        "Your current hero has unsaved changes. The new copy includes your current edits.",
      lost: [],
      affected: [],
      commit: () => void saveAsNewCopy(),
    });
  }

  // Persist immediately, but keep the current list mounted while the new
  // hero resolves. A loading fallback would collapse the page on each edit.
  async function saveSelection(
    updated: HeroDraft,
    done?: () => void,
    session?: Creation,
  ) {
    const commit = () => {
      save(updated, session);
      done?.();
    };
    if (!draft.classChoice || !draft.sheet || draft.sheet === updated.sheet)
      return commit();
    // Class, talent and magic editors can all rematerialize class bases.
    const request = ++revision.current;
    try {
      const { resolveHero, replacements } = await (resolver ??= import(
        "../../character/resolve"
      ));
      const before = await resolveHero(draft);
      if (request !== revision.current) return;
      const replaced = replacements(before.changes, updated);
      if (!replaced.length) return commit();
      review({
        title: "Replace Saved Values?",
        lost: [],
        affected: [],
        warning:
          "This edit will replace values that differ from current rules. " +
          replaced.join(". "),
        commit: () => {
          if (request === revision.current) commit();
        },
      });
    } catch {
      setError("Couldn’t verify saved values. Your selections are unchanged.");
    }
  }

  async function importFile(input: HTMLInputElement) {
    const selected = input.files?.[0];
    if (!selected) return;
    input.value = "";
    if (selected.size > maxImportBytes) {
      setError(
        "This file exceeds the 10 MiB import limit. Choose a smaller Hero Editor JSON file.",
      );
      return;
    }
    const request = ++revision.current;
    setImporting(true);
    try {
      const json = await selected.text();
      if (request !== revision.current) return;
      const imported = parseDraft(json);
      if (portraitSource(draftPortrait(imported)).oversized) {
        setError(
          "The embedded portrait exceeds 2 MiB. Use a smaller image in a copy of the file, then import again.",
        );
        return;
      }
      open({ ...imported, id: crypto.randomUUID() }, request);
    } catch (error) {
      if (request !== revision.current) return;
      setError(
        error instanceof CounterError
          ? error.message + " Correct a copy of the file and import it again."
          : error instanceof SyntaxError
            ? "This file contains malformed JSON. Check the file or choose another export."
            : "Couldn’t import this file. Choose a version 1 Hero Editor JSON export.",
      );
    } finally {
      setImporting(false);
    }
  }

  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  function reconsider(value?: string) {
    if (!creation) return;
    revision.current++;
    setBuildError("");
    locate(heroId ?? undefined, true, { ...creation, reconsider: value });
    move(index);
  }
  function chooseBuild(selection: string) {
    if (!choosing || !draft.classChoice) return;
    revision.current++;
    setBuildError("");
    if (changingBuild && creation) {
      locate(heroId ?? undefined, true, { ...creation, reconsider: selection });
      return;
    }
    locate(heroId ?? undefined, true, {
      heroId: draft.id,
      classId: draft.classChoice.id,
      selection,
      steps: ["class"],
    });
  }
  async function startBuild() {
    if (busy || !choosing || !creation || !selection) return;
    if (selection === "custom") {
      // Resume manual editing without changing the hero or losing the
      // record of what the previous starter supplied.
      locate(heroId ?? undefined, true, {
        ...creation,
        selection,
        reconsider: undefined,
        steps: ["class"],
      });
      move(index);
      return;
    }
    const request = ++revision.current;
    setBusy(true);
    setBuildError("");
    try {
      if (changingBuild) {
        const change = await replaceStarter(draft, creation);
        if (request !== revision.current) return;
        review({
          title: "Change Build?",
          warning:
            "This starter replaces your current subclass and class-funded choices.",
          lost: change.lost,
          affected: change.affected,
          commit: () => {
            if (request !== revision.current) return;
            saveSelection(
              change.updated,
              () => move(restoredIndex(change.session)),
              change.session,
            );
          },
        });
        return;
      }
      const { applyStarterBuild } = await import(
        "../../character/applyStarterBuild"
      );
      const updated = await applyStarterBuild(draft, selection, creation);
      if (request !== revision.current) return;
      const session = appliedStarter(draft, updated);
      await saveSelection(updated, () => move(restoredIndex(session)), session);
    } catch {
      if (request === revision.current)
        setBuildError(
          "Couldn’t apply this build. Your hero is unchanged. Choose Custom Build to keep your selections and finish manually.",
        );
    } finally {
      setBusy(false);
    }
  }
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
            void saveSelection(updated, done);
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
    setBuildError("");
    setBusy(true);
    try {
      const { changeClass } = await import("../../character/classes");
      const { updated, lost, affected } = await changeClass(
        ancestryEdit?.updated ?? draft,
        choice,
        draft.level,
      );
      const changed =
        creation &&
        draft.classChoice &&
        !ancestryEdit &&
        !choice.dual &&
        choice.id !== draft.classChoice.id
          ? await changeCreationClass(draft, updated, creation?.applied)
          : undefined;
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
        lost: [
          ...(ancestryEdit?.lost ?? []),
          ...lost,
          ...(changed?.lost ?? []),
        ],
        affected: [...(ancestryEdit?.affected ?? []), ...affected],
        commit: () => {
          setNotice(
            affected.length ? "Kept for review · " + affected.join(", ") : "",
          );
          saveSelection(
            choice.dual && draft.dualSetup
              ? { ...updated, dualSetup: undefined }
              : (changed?.updated ?? updated),
            undefined,
            changed?.session,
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
  if (cloudLoading)
    return (
      <main className="hero-editor">
        <p role="status">Loading…</p>
      </main>
    );
  return (
    <main className="hero-editor" aria-busy={busy}>
      {blocker.state === "blocked" && (
        <ConfirmationDialog
          title="Discard Unsaved Changes?"
          onCancel={blocker.reset}
          onConfirm={blocker.proceed}
        >
          Leaving the editor will discard your unsaved changes. Cancel to retry
          saving or export a JSON backup.
        </ConfirmationDialog>
      )}
      <h1>Hero Editor</h1>
      <p>
        {guided
          ? "Next follows your remaining choices. You can revisit any section to customize your hero."
          : focus
            ? "Next and Back follow new choices for level " +
              draft.level +
              ". You can still jump to any section."
            : "Follow the steps in order or jump to any section."}{" "}
        {mode === "cloud"
          ? "Save Hero manually saves edits to your account. Browser autosave applies only while signed out. Open Review to see your remaining choices."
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
            disabled={busy}
            onClick={() => {
              if (importing) revision.current++;
              setManaging(true);
            }}
          >
            <Users size={17} aria-hidden />
            Manage Heroes
          </button>
          <button
            className="button button--tertiary"
            disabled={busy || importing}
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
                void signInWithGoogle("/hero-editor").catch((reason: unknown) => {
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
            status={saveStatus}
            onSave={() => void saveNow()}
          />
        </div>
        <Suspense fallback={null}>
          <ReferenceWarning
            draft={draft}
            showWarning={id !== "review"}
            saved={saved === draft}
            open={rules === draft}
            toggle={setRules}
            apply={(next) => {
              setRules(undefined);
              save(next);
            }}
            review={() => {
              setRules(undefined);
              navigate(sections.findIndex((s) => s.id === "review"));
            }}
          />
        </Suspense>
        {(mode === "cloud" ? libraryWarning : localWarning) && (
          <div role="alert">
            {mode === "cloud" ? libraryWarning : localWarning}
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
                  disabled={savingRef.current}
                  onClick={requestSaveAsNewCopy}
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
          <Navigation
            choosing={choosing}
            draft={draft}
            index={index}
            navigate={navigate}
          />
        </Suspense>
        <section>
          <h2 ref={heading} tabIndex={-1}>
            <Icon aria-hidden />
            {id === "class" && choosing ? buildTitle : section.title}
          </h2>
          {id !== "talents" &&
            id !== "themes" &&
            id !== "heroic" &&
            id !== "legendary" &&
            !(id === "class" && (draft.dualSetup || draft.classChoice?.dual)) &&
            section.guide && (
              <p>
                {id === "class" && changingBuild
                  ? "Choose a starter to preview the changes, or choose Custom Build to keep your selections and edit them yourself."
                  : id === "class" && choosing
                    ? "Start with a suggested build or customize your hero from scratch."
                    : id === "class" && followUp
                      ? "Review your class choices and customize them if you like."
                      : id === "experiences" && guided?.applied?.experience
                        ? `Your build suggested “${guided.applied.experience}”. You can edit your experiences to fit your hero.`
                        : section.guide}
              </p>
            )}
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
              />
              <PortraitEditor
                key={draft.id}
                value={portrait}
                sheetId={saved?.id ?? draft.id}
                accountId={accountId}
                signedIn={mode === "cloud"}
                disabled={
                  busy ||
                  importing ||
                  managing ||
                  !!pending ||
                  rules === draft ||
                  reduction?.draft === draft
                }
                change={changePortrait}
              />
              <details key={"notes:" + draft.id}>
                <summary>Backstory and Campaign Notes</summary>
                <HeroNoteFields
                  editor
                  state={draft.state}
                  change={(field, text) =>
                    save({
                      ...draft,
                      state: { ...draft.state, [field]: text },
                    })
                  }
                />
              </details>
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
                followUp={followUp}
                changeBuild={
                  !choosing && creation && draft.classChoice?.subclassId
                    ? () => reconsider("")
                    : undefined
                }
                builds={
                  choosing
                    ? {
                        selection,
                        changingBuild,
                        choose: chooseBuild,
                        busy,
                      }
                    : undefined
                }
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
                  status={saveStatus}
                  onSave={() => void saveNow()}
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
          {id === "class" && buildError && <p role="alert">{buildError}</p>}
          <Suspense fallback={null}>
            <Pager
              key={draft.id + ":" + draft.level}
              focus={focus}
              steps={changingBuild ? undefined : guided?.steps}
              cancelBuild={changingBuild ? () => reconsider() : undefined}
              start={
                id === "class" &&
                choosing &&
                (changingBuild || selection !== "custom")
                  ? startBuild
                  : undefined
              }
              disabled={id === "class" && (busy || (choosing && !selection))}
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
          accountId={accountId}
          unsaved={dirty}
          close={() => setManaging(false)}
          load={(hero) => {
            setManaging(false);
            open(hero);
          }}
          reset={() => {
            replaceHero();
            locate();
          }}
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

// Keep the full resolver off the blank editor route.
let resolver: Promise<typeof import("../../character/resolve")>;
function ReferenceWarning({
  draft,
  showWarning,
  saved,
  open,
  toggle,
  apply,
  review,
}: {
  draft: HeroDraft;
  showWarning: boolean;
  saved: boolean;
  open: boolean;
  toggle: (draft?: HeroDraft) => void;
  apply: (next: HeroDraft) => void;
  review: () => void;
}) {
  if (
    !draft.sheet &&
    !draft.equipment &&
    !draft.ancestry &&
    !draft.techniques &&
    !draft.spells &&
    !draft.mythicalTalents?.length &&
    !draft.sources.length
  )
    return null;
  const { resolveHero } = use((resolver ??= import("../../character/resolve")));
  const resolved = use(resolveHero(draft));
  const { missing, changes, withheld } = resolved;
  const offer = saved && (changes.length > 0 || withheld.length > 0);
  return (
    <>
      {offer && (
        <button
          type="button"
          className="button button--secondary button--rules-update"
          onClick={() => toggle(draft)}
        >
          <RefreshCw size={17} aria-hidden />
          Review Rules Updates
        </button>
      )}
      {offer && open && (
        <Suspense fallback={<p role="status">Loading rules…</p>}>
          <RulesUpdate
            draft={draft}
            resolved={resolved}
            close={() => toggle()}
            save={apply}
            review={review}
          />
        </Suspense>
      )}
      {showWarning && missing.length > 0 && (
        <div role="alert">
          Couldn’t load {missing.join(", ")}. All references are preserved.
          Gear, Notes and any recorded experiences remain available on the
          sheet.
        </div>
      )}
    </>
  );
}

function Pager({
  draft,
  index,
  navigate,
  focus,
  steps,
  cancelBuild,
  start,
  disabled,
}: SectionNavigation & {
  focus?: Advancement;
  steps?: Creation["steps"];
  cancelBuild?: () => void;
  start?: () => void;
  disabled: boolean;
}) {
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
  const route: Creation["steps"] = steps
    ? id === "review"
      ? steps
      : [...steps, nextCreationStep(steps, progress)]
    : focus
      ? [
          ...order.filter((step) => step === id || open.includes(step)),
          "review",
        ]
      : sections
          .filter((s) => s.id === id || guidedSection(s.id, progress))
          .map((s) => s.id);
  const position = steps ? steps.length - 1 : route.indexOf(id);
  function step(direction: 1 | -1) {
    const next = route[position + direction];
    if (steps) {
      navigate(
        sections.findIndex((s) => s.id === next),
        undefined,
        direction === 1 ? [...steps, next] : steps.slice(0, -1),
      );
      return;
    }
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
    <div
      className="actions pager"
      data-guided-class={(steps && id === "class") || undefined}
    >
      {cancelBuild ? (
        <button className="button button--secondary" onClick={cancelBuild}>
          Cancel
        </button>
      ) : (
        position > 0 && (
          <button className="button button--secondary" onClick={() => step(-1)}>
            <ArrowLeft size={17} aria-hidden />
            Back
          </button>
        )
      )}
      {position < route.length - 1 && (
        <button
          className="button button--primary"
          disabled={disabled}
          onClick={start ?? (() => step(1))}
        >
          {steps && route[position + 1] === "review" ? "Review Hero" : "Next"}
          <ArrowRight size={17} aria-hidden />
        </button>
      )}
    </div>
  );
}

type SectionNavigation = {
  draft: HeroDraft;
  index: number;
  navigate: (i: number, slot?: string, steps?: Creation["steps"]) => void;
};

function Navigation({
  draft,
  index,
  navigate,
  choosing,
}: SectionNavigation & { choosing: boolean }) {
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
    `${visible.findIndex((s) => s.i === i) + 1}. ${choosing && sections[i].id === "class" ? buildTitle : sections[i].title}`;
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
