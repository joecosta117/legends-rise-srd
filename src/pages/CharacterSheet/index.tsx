import type { CompanionProfiles } from "../../character/companions";
import IdentityActions from "./IdentityActions";
import StatAdjustments from "./StatAdjustments";
import CustomFeatures from "../../components/Inventory/CustomFeatures";
import HeroNoteFields from "../../components/HeroNoteFields";
import HeroPortrait from "../../components/HeroPortrait";
import { resolveHero, type ProjectStats } from "../../character/resolve";
import { isShield } from "../../character/equipment";
import { trainingValue } from "../../content/classStats";
import {
  Link,
  useBeforeUnload,
  useBlocker,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import ConfirmationDialog from "../../components/ConfirmationDialog";
import {
  acquiredExperiences,
  fromCharacter,
  readDrafts,
  type HeroDraft,
} from "../../character/drafts";
import HeroSave from "../../components/HeroSave";
import { useHeroSave } from "../../components/HeroSave/useHeroSave";
import { download } from "../../character/download";
import { pathGrants, selections } from "../../character/archetypes";
import { ancestrySummary } from "../../character/ancestry";
import { getSheet } from "../../character/api";
import { useSheetSession } from "../../character/sheetSession";

import { alignedCustomRelics, relicPowers } from "../../character/inventory";

import { Ruler, Eye, Footprints, RefreshCw } from "lucide-react";
import {
  lazy,
  Suspense,
  use,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import {
  classIdentity,
  identityNames,
  powerLimit,
  type CharacterConfig,
  type GameplayState,
  type Character,
} from "../../character/model";
import { vesper } from "../../character/vesper";
import { Dashboard, SheetRoller, RollerPanel } from "./Dashboard";
import {
  Combat,
  HeroFeatures,
  FeaturePower,
  type EncounterState,
} from "./Combat";
import type { PowerConfig, SheetDetails } from "./powers";
import "./sheet.scss";

export type SheetProps = {
  hero: CharacterConfig;
  state: GameplayState;
  setState: Dispatch<SetStateAction<GameplayState>>;
  readOnly?: boolean;
};

function ArchetypeNames({ sources }: Pick<CharacterConfig, "sources">) {
  const names = identityNames(sources, [
    "Heroic Archetype",
    "Legendary Archetype",
  ]);
  return names ? <small className="archetypeNames">{names}</small> : null;
}

function DraftHeader({
  draft,
  partial,
  sheetId,
  shareId,
}: {
  draft: HeroDraft;
  partial?: PowerConfig;
  sheetId?: string;
  shareId?: string;
}) {
  const identity = (
    <>
      <h1>{draft.name || "Unnamed Hero"}</h1>
      <p>
        Level {draft.level} draft ·{" "}
        {draft.ancestry
          ? draft.sources
              .filter((s) => s.kind === "Ancestry")
              .map((s) => s.name)
              .join(" / ")
          : partial
            ? "Your equipment is available during play."
            : acquiredExperiences(draft).length
              ? "Hero, Gear and Notes are available while you plan your hero."
              : "Gear and Notes are available while you plan your hero."}
        <ArchetypeNames sources={draft.sources} />
      </p>
    </>
  );
  return draft.portrait ? (
    <header className="draft-identity">
      <HeroPortrait
        value={draft.portrait}
        sheetId={sheetId}
        shareId={shareId}
      />
      <div>{identity}</div>
    </header>
  ) : (
    identity
  );
}

function HeroHeader({
  hero,
  sheetId,
  shareId,
}: {
  hero: CharacterConfig;
  sheetId?: string;
  shareId?: string;
}) {
  const { portrait, progression, sources } = hero;
  return (
    <header>
      <HeroPortrait value={portrait} sheetId={sheetId} shareId={shareId} />
      <div>
        <h1>{hero.name}</h1>
        {[
          identityNames(sources, ["Ancestry"]),
          classIdentity(hero),
          identityNames(sources, ["Subclass"]),
        ]
          .filter(Boolean)
          .join(" · ")}
        <ArchetypeNames sources={sources} />
      </div>
      <div className="stats">
        <span>
          Level<strong>{progression.level}</strong>
        </span>
        <span>
          Tier<strong>{progression.tier}</strong>
        </span>
        <span>
          <abbr title="Proficiency Bonus">PB</abbr>
          <strong>
            {progression.proficiencyBonus >= 0 ? "+" : ""}
            {progression.proficiencyBonus}
          </strong>
        </span>
      </div>
    </header>
  );
}
function HeroStatistics({ hero }: { hero: CharacterConfig["statistics"] }) {
  return (
    <div className="heroStats">
      <section>
        <h3>
          <Ruler aria-hidden size={15} />
          Size
        </h3>
        {hero.size}
        {hero.creatureType && <div>{hero.creatureType}</div>}
      </section>
      <section>
        <h3>
          <Eye aria-hidden size={15} />
          Vision
        </h3>
        {hero.vision}
      </section>
      <section>
        <h3>
          <Footprints aria-hidden size={15} />
          Movement
        </h3>
        {hero.movement.map(({ type, speed }) => (
          <div key={type}>
            {type} {speed}
          </div>
        ))}
        {hero.movementNotes?.map((note) => <div key={note}>{note}</div>)}
      </section>
      {(["resistances", "weaknesses"] as const).map((key) => (
        <section key={key} className={key}>
          <h3>{key === "resistances" ? "Resistances" : "Weaknesses"}</h3>
          {hero[key].length ? (
            <div className="damageTypes">
              {hero[key].map((value) => (
                <span key={value}>{value}</span>
              ))}
            </div>
          ) : (
            <span className="emptyStat">None</span>
          )}
        </section>
      ))}
      <section className="training">
        <h3>Training</h3>
        <div>
          <b>Weapons</b>
          <span>{trainingValue(hero.weaponTraining)}</span>
          <b>Armor</b>
          <span>{trainingValue(hero.armorTraining)}</span>
        </div>
      </section>
    </div>
  );
}
function Experiences({ names }: { names: string[] }) {
  if (!names.length) return null;
  return (
    <>
      <div className="sectionTitle">
        <h2>Experiences</h2>
      </div>
      <div className="chips">
        {names.map((name, i) => (
          <span key={i}>{name}</span>
        ))}
      </div>
    </>
  );
}
function Overview({
  details,
  adjustments,
  hero,
  encounter,
  readOnly = false,
}: {
  details: SheetDetails;
  adjustments: React.ReactNode;
  hero: CharacterConfig;
  encounter: EncounterState;
  readOnly?: boolean;
}) {
  return (
    <div className="overview">
      <div className="sectionTitle">
        <h2>Hero Statistics</h2>
      </div>
      <HeroStatistics hero={hero.statistics} />
      {adjustments}
      <Experiences names={hero.experiences} />
      <div className="sectionTitle">
        <h2>Hero Features</h2>
      </div>
      <HeroFeatures
        details={details}
        hero={hero}
        encounter={encounter}
        readOnly={readOnly}
      />
    </div>
  );
}
function toggleEntry<T>(entries: T[], value: T) {
  return entries.includes(value)
    ? entries.filter((entry) => entry !== value)
    : [...entries, value];
}
const Inventory = lazy(() => import("../../components/Inventory"));
const Companions = lazy(() => import("./Companions"));
function CharacterTabs({
  details,
  selected,
  set,
  companions,
  project,
  draft,
  save,
  experiences,
  hero,
  partial,
  summary,
  state,
  setState,
  readOnly = false,
  cloud = false,
}: Omit<SheetProps, "hero"> & {
  details: SheetDetails;
  selected?: string;
  set: (name: string) => void;
  companions: CompanionProfiles;
  project: ProjectStats;
  hero?: CharacterConfig;
  draft: HeroDraft;
  save: (next: HeroDraft) => void;
  experiences: string[];
  partial?: PowerConfig;
  summary?: string;
  readOnly?: boolean;
  cloud?: boolean;
}) {
  const encounter: EncounterState = {
    expended: state.expended,
    toggle: (id) =>
      setState((prev) => ({
        ...prev,
        expended: toggleEntry(prev.expended, id),
      })),
    reset: () => setState((prev) => ({ ...prev, expended: [] })),
  };
  const powers = hero ?? partial;
  const eligible = hero && Object.keys(companions).length > 0;
  const tabs = [
    ...(powers ? ["Combat"] : []),
    ...(eligible ? ["Companions"] : []),
    "Hero",
    "Gear",
    ...(readOnly ? [] : ["Notes"]),
  ];
  const active = selected && tabs.includes(selected) ? selected : tabs[0];
  const [visited, visit] = useState(false);
  return (
    <div>
      <nav aria-label="Character sections" data-companions={eligible}>
        {tabs.map((name) => (
          <button
            key={name}
            className={
              "button button--" + (name === active ? "primary" : "secondary")
            }
            aria-pressed={name === active}
            onClick={() => {
              if (name === "Companions") visit(true);
              set(name);
            }}
          >
            {name}
          </button>
        ))}
      </nav>
      <div hidden={active !== "Combat"}>
        {powers && (
          <Combat
            details={details}
            draft={draft}
            setOrder={(abilityOrder) => save({ ...draft, abilityOrder })}
            hero={powers}
            encounter={encounter}
            readOnly={readOnly}
            manualSave={cloud}
          />
        )}
      </div>
      {eligible && visited && (
        <div hidden={active !== "Companions"}>
          <Suspense fallback={<p role="status">Loading companions…</p>}>
            <Companions
              profiles={companions}
              hero={hero}
              state={state}
              setState={setState}
              encounter={encounter}
              readOnly={readOnly}
            />
          </Suspense>
        </div>
      )}
      {!hero && active === "Hero" && (
        <div className="overview">
          <Experiences names={experiences} />
          {partial && (
            <>
              <h2>Hero Features</h2>
              {summary && <p>{summary}</p>}
              <HeroFeatures
                details={details}
                hero={partial}
                encounter={encounter}
                readOnly={readOnly}
              />
            </>
          )}
        </div>
      )}
      {hero && active === "Hero" && (
        <Overview
          details={details}
          adjustments={
            readOnly ? null : (
              <StatAdjustments project={project} draft={draft} save={save} />
            )
          }
          hero={hero}
          encounter={encounter}
          readOnly={readOnly}
        />
      )}
      {active === "Hero" && (
        <section>
          <h2>Custom Features</h2>
          <div className="gear-editor">
            <div className="gear-form">
              {readOnly ? (
                (draft.customFeatures ?? []).map((feature) => (
                  <FeaturePower
                    key={feature.id}
                    feature={feature}
                    encounter={encounter}
                    readOnly
                  />
                ))
              ) : (
                <CustomFeatures
                  features={draft.customFeatures ?? []}
                  render={(feature) => (
                    <FeaturePower feature={feature} encounter={encounter} />
                  )}
                  change={(customFeatures) => {
                    const lost = draft.customFeatures?.filter(
                      (old) =>
                        !customFeatures.some(
                          (f) => f.id === old.id && powerLimit(f.custom),
                        ),
                    );
                    save({
                      ...draft,
                      customFeatures,
                      state: {
                        ...state,
                        expended: state.expended.filter(
                          (id) => !lost?.some((f) => f.id === id),
                        ),
                      },
                    });
                  }}
                />
              )}
            </div>
          </div>
        </section>
      )}
      <div hidden={active !== "Gear"}>
        {active === "Gear" && (
          <Suspense fallback={<p>Loading equipment…</p>}>
            <Inventory draft={draft} save={save} readOnly={readOnly} />
          </Suspense>
        )}
      </div>
      {!readOnly && (
        <div hidden={active !== "Notes"} className="notes">
          <HeroNoteFields
            state={state}
            change={(field, text) =>
              setState((prev) => ({ ...prev, [field]: text }))
            }
          />
        </div>
      )}
    </div>
  );
}
export default function CharacterSheet({
  character = vesper,
}: {
  character?: Character;
}) {
  const [params] = useSearchParams();
  const session = useSheetSession();
  const requested = params.get("hero");
  const id = requested ?? character.config.id;
  if (session.status === "pending")
    return (
      <main className="sheet">
        <p role="status">Loading sheet…</p>
      </main>
    );
  const user = session.user;
  if (session.mode === "cloud" && !user)
    return (
      <main className="sheet">
        <p role="status">Loading sheet…</p>
      </main>
    );
  const cloud = session.mode === "cloud";
  const accountId = cloud && user ? user.id : undefined;
  return (
    <PlaySheet
      key={(cloud ? "cloud:" + accountId : "local") + ":" + id}
      id={id}
      character={character}
      cloud={cloud}
      accountId={accountId}
      requested={requested !== null}
    />
  );
}

const noop = () => {};
const readOnlySetState: SheetProps["setState"] = () => {};

export function ReadOnlySheet({
  draft,
  shareId,
}: {
  draft: HeroDraft;
  shareId?: string;
}) {
  const ready = useMemo(() => prepare(draft), [draft]);
  return (
    <main className="sheet" data-readonly="true">
      <Suspense fallback={<p role="status">Loading sheet…</p>}>
        <SheetBody
          ready={ready}
          draft={draft}
          save={noop}
          setState={readOnlySetState}
          readOnly
          shareId={shareId}
        />
      </Suspense>
    </main>
  );
}

function newCopyDraft(source: HeroDraft): HeroDraft {
  const copy: HeroDraft = { ...source, id: crypto.randomUUID() };
  // Deleting the source sheet removes its stored art objects. Do not carry a
  // dead cloud art reference onto the copy; inline portraits can still stage.
  if (copy.portrait?.startsWith("art:")) delete copy.portrait;
  if (copy.sheet?.portrait?.startsWith("art:")) {
    const sheet = { ...copy.sheet };
    delete sheet.portrait;
    copy.sheet = sheet;
  }
  return copy;
}

function SaveRecovery({
  message,
  draft,
  retry,
  saveAsCopy,
}: {
  draft: HeroDraft;
  message: string;
  retry: () => void;
  saveAsCopy?: () => void;
}) {
  return (
    <div className="sheetActions">
      <span role="alert">{message}</span>
      <button className="button button--primary" onClick={retry}>
        Retry Save
      </button>
      {saveAsCopy && (
        <button className="button button--secondary" onClick={saveAsCopy}>
          Save as New Copy
        </button>
      )}
      <button
        className="button button--secondary"
        onClick={() => download(draft)}
      >
        Export JSON
      </button>
    </div>
  );
}

function PlaySheet({
  id,
  character,
  cloud,
  accountId,
  requested,
}: {
  id: string;
  character: Character;
  cloud: boolean;
  accountId?: string;
  requested: boolean;
}) {
  const [library] = useState(() =>
    cloud
      ? { drafts: [], repairs: [], unreadable: [], warning: "" }
      : readDrafts(),
  );
  const repair = cloud
    ? undefined
    : library.repairs.find((entry) => entry.id === id);
  const [saved, setSaved] = useState<HeroDraft | undefined>(() =>
    cloud ? undefined : library.drafts.find((entry) => entry.id === id),
  );
  const [draft, setDraft] = useState<HeroDraft | undefined>(() =>
    cloud
      ? requested
        ? undefined
        : fromCharacter(character)
      : saved ??
        (!repair && id === character.config.id
          ? fromCharacter(character)
          : undefined),
  );
  const [loading, setLoading] = useState(cloud && requested);
  const [confirmCopy, setConfirmCopy] = useState(false);
  const navigate = useNavigate();
  const storage = useHeroSave(accountId);
  const storageRef = useRef(storage);
  storageRef.current = storage;
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const savedRef = useRef(saved);
  savedRef.current = saved;
  const accountRef = useRef(accountId);
  accountRef.current = accountId;
  const mounted = useRef(true);
  const editVersion = useRef(0);
  const copying = useRef(false);
  // Register before the first edit. Back can arrive before React commits
  // failed or pending feedback.
  const unsaved = useRef(false);
  const blocker = useBlocker(() => unsaved.current);
  // Keep the config and its cached lookups stable across counter and text edits.
  const [ready, setReady] = useState(() => draft && prepare(draft));

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!cloud || !requested) return;
    let cancelled = false;
    const capturedAccount = accountId;
    async function load() {
      try {
        const { draft: loaded } = await getSheet(id);
        if (cancelled || accountRef.current !== capturedAccount) return;
        storageRef.current.clear();
        setReady(prepare(loaded));
        savedRef.current = loaded;
        setSaved(loaded);
        draftRef.current = loaded;
        setDraft(loaded);
        unsaved.current = false;
        setLoading(false);
      } catch {
        if (cancelled || accountRef.current !== capturedAccount) return;
        setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [cloud, requested, id, accountId]);

  useEffect(() => {
    if (storage.error) unsaved.current = true;
  }, [storage.error]);

  useBeforeUnload((event) => {
    if (!unsaved.current) return;
    event.preventDefault();
    event.returnValue = true;
  });

  if (loading)
    return (
      <main className="sheet">
        <p role="status">Loading sheet…</p>
      </main>
    );
  if (!draft || !ready)
    return (
      <main className="sheet">
        <p role="alert">
          {repair
            ? "This hero needs numerical repair. Export the original in Manage Heroes."
            : cloud
              ? "This hero couldn’t be loaded from your account."
              : "This hero couldn’t be loaded in this browser."}
        </p>
        <Link className="button button--secondary" to="/hero-editor">
          Hero Editor
        </Link>
      </main>
    );
  function needsPrepare(next: HeroDraft, current: HeroDraft) {
    return (
      next.level !== current.level ||
      next.adjustments !== current.adjustments ||
      next.customFeatures !== current.customFeatures ||
      next.sheet !== current.sheet ||
      next.equipment !== current.equipment
    );
  }
  function updateDraft(next: HeroDraft) {
    draftRef.current = next;
    setDraft(next);
  }
  function updateSaved(next: HeroDraft) {
    savedRef.current = next;
    setSaved(next);
  }
  function applyEdit(next: HeroDraft) {
    const current = draftRef.current;
    if (!current) return;
    if (needsPrepare(next, current)) setReady(prepare(next));
    const result = storageRef.current.edit(next, savedRef.current);
    editVersion.current += 1;
    if (cloud) {
      unsaved.current = true;
      updateDraft(result ?? next);
      return;
    }
    unsaved.current = !result;
    if (result) updateSaved(result);
    updateDraft(result ?? next);
  }
  async function persistNow(
    target: HeroDraft,
    previous: HeroDraft | undefined,
  ) {
    const version = editVersion.current;
    const capturedAccount = accountId;
    const result = await storageRef.current.save(target, previous);
    if (!mounted.current || accountRef.current !== capturedAccount)
      return result;
    if (!result) {
      unsaved.current = true;
      return undefined;
    }
    updateSaved(result);
    if (editVersion.current === version) {
      updateDraft(result);
      unsaved.current = false;
    } else {
      unsaved.current = true;
    }
    return result;
  }
  async function saveNow(next?: HeroDraft) {
    const targetInput = next ?? draftRef.current;
    if (!targetInput) return undefined;
    const current = draftRef.current;
    if (current && targetInput !== current) {
      if (needsPrepare(targetInput, current)) setReady(prepare(targetInput));
      updateDraft(targetInput);
      editVersion.current += 1;
      unsaved.current = true;
    }
    return persistNow(draftRef.current!, savedRef.current);
  }
  async function saveHero() {
    await saveNow();
  }
  async function saveCopy() {
    if (copying.current) return;
    const source = draftRef.current;
    if (!source) return;
    copying.current = true;
    try {
      const copy = newCopyDraft(source);
      const capturedAccount = accountId;
      const result = await storageRef.current.save(copy, undefined);
      if (!mounted.current || accountRef.current !== capturedAccount) return;
      if (!result) {
        unsaved.current = true;
        return;
      }
      if (needsPrepare(result, draftRef.current!))
        setReady(prepare(result));
      updateSaved(result);
      updateDraft(result);
      unsaved.current = false;
      navigate("/character-sheet?hero=" + encodeURIComponent(result.id), {
        replace: true,
      });
    } finally {
      copying.current = false;
    }
  }
  const setState: SheetProps["setState"] = (update) => {
    const current = draftRef.current;
    if (!current) return;
    applyEdit({
      ...current,
      state:
        typeof update === "function" ? update(current.state) : update,
    });
  };
  return (
    <main className="sheet">
      {blocker.state === "blocked" && (
        <ConfirmationDialog
          title="Discard Unsaved Changes?"
          onCancel={blocker.reset}
          onConfirm={blocker.proceed}
        >
          {storage.error
            ? "Leaving this sheet will discard your unsaved changes. Cancel to retry saving or export a JSON backup."
            : "Leaving this sheet will discard your unsaved changes. Cancel to save or export a JSON backup."}
        </ConfirmationDialog>
      )}
      {confirmCopy && (
        <ConfirmationDialog
          title="Save Unsaved Changes as New Copy?"
          onCancel={() => setConfirmCopy(false)}
          onConfirm={() => {
            setConfirmCopy(false);
            void saveCopy();
          }}
        >
          This saves your current draft as a new hero copy. The deleted original
          stays deleted.
        </ConfirmationDialog>
      )}
      {storage.error && (
        <SaveRecovery
          message={storage.error}
          draft={draft}
          retry={() => void saveHero()}
          saveAsCopy={
            cloud && storage.errorKind === "deleted"
              ? () => setConfirmCopy(true)
              : undefined
          }
        />
      )}
      <Suspense fallback={<p role="status">Loading sheet…</p>}>
        <SheetBody
          actions={
            !storage.error && (
              <IdentityActions
                draft={draft}
                saved={saved === draft}
                cloud={cloud}
                saving={storage.status === "saving"}
                save={saveNow}
              />
            )
          }
          ready={ready}
          save={applyEdit}
          draft={draft}
          setState={setState}
          cloud={cloud}
          sheetId={cloud ? id : undefined}
        />
      </Suspense>
      {!storage.error && (
        <div className="sheetActions">
          {!saved && (
            <span>
              {cloud
                ? "Sample hero · Edits save a copy to your account when you save."
                : "Sample hero · Edits save a local copy."}
            </span>
          )}
          <HeroSave
            status={storage.status}
            onSave={() => void saveHero()}
          />
          <button
            className="button button--tertiary"
            onClick={() => download(draft)}
          >
            Export JSON
          </button>
        </div>
      )}
    </main>
  );
}

async function prepare(draft: HeroDraft) {
  const {
    hero,
    companions,
    missing,
    defense,
    gear,
    active,
    d,
    progression,
    base,
    project,
    changes,
    withheld,
  } = await resolveHero(draft);
  const partial: PowerConfig | undefined =
    !base &&
    (selections(draft.sources).length ||
      d ||
      draft.sources.some(
        (s) => s.kind === "Fighting Style" || s.kind === "Magic Tradition",
      ) ||
      draft.techniques?.length ||
      draft.spells?.length ||
      gear.weapons.length ||
      gear.armor.some(isShield) ||
      draft.customFeatures?.length ||
      alignedCustomRelics(gear).length ||
      active.length)
      ? {
          sources: draft.sources,
          abilities: relicPowers(gear, active, [
            ...pathGrants(
              draft,
              selections(draft.sources),
              draft.level,
            ).abilities.filter(
              (a) =>
                "contentId" in a &&
                !/^(spell|ritual|technique)\./.test(a.contentId),
            ),
            ...(d?.abilities ?? []),
            ...(draft.techniques ?? []),
            ...(draft.spells ?? []),
          ]),
          equipment: gear,
          attacks: [],
          strikeDamageAdjustment: draft.adjustments?.strikeDamage,
          progression,
        }
      : undefined;
  return {
    details: defense.classDetails,
    bonus: progression.proficiencyBonus,
    companions,
    hero,
    project,
    partial,
    changes,
    withheld,
    missing,
    summary: d ? ancestrySummary(d, draft.overrides) : undefined,
  };
}
function SheetBody({
  actions,
  ready,
  draft,
  save,
  setState,
  readOnly = false,
  cloud = false,
  sheetId,
  shareId,
}: {
  actions?: ReactNode;
  ready: ReturnType<typeof prepare>;
  draft: HeroDraft;
  save: (next: HeroDraft) => void;
  setState: SheetProps["setState"];
  readOnly?: boolean;
  cloud?: boolean;
  sheetId?: string;
  shareId?: string;
}) {
  const {
    details,
    bonus,
    companions,
    hero,
    partial,
    changes,
    withheld,
    missing,
    summary,
    project,
  } = use(ready);
  const [selected, set] = useState<string>();
  const playable = missing.length ? undefined : hero;
  const state = draft.state;
  return (
    <>
      {hero ? (
        <HeroHeader hero={hero} sheetId={sheetId} shareId={shareId} />
      ) : (
        <DraftHeader
          draft={draft}
          partial={partial}
          sheetId={sheetId}
          shareId={shareId}
        />
      )}
      {actions}
      {!!withheld.length && (
        <p>
          Unverified class resources hidden · {withheld.join(", ")}. Saved
          values are preserved.
        </p>
      )}
      {actions && (changes.length > 0 || withheld.length > 0) && (
        <Link
          className="button button--secondary button--rules-update"
          to={"/hero-editor?hero=" + encodeURIComponent(draft.id)}
          state={{ rules: true }}
        >
          <RefreshCw size={17} aria-hidden />
          Review Rules Updates
        </Link>
      )}
      {missing.length > 0 && (
        <p role="alert">
          Couldn’t load {missing.join(", ")}. References are preserved. Gear,
          Notes and any recorded experiences remain available.
        </p>
      )}

      <SheetRoller
        profiles={playable ? companions : {}}
        companionTab={selected === "Companions"}
        bonus={bonus}
        heroName={hero?.name || draft.name}
      >
        <div className={playable ? "sheetLayout" : undefined}>
          {playable && (
            <Dashboard
              overrides={draft.overrides}
              hero={playable}
              state={state}
              setState={setState}
              readOnly={readOnly}
            />
          )}
          {!playable && (partial || !!draft.customFeatures?.length) && (
            <RollerPanel readOnly={readOnly} />
          )}
          <CharacterTabs
            details={details}
            selected={selected}
            set={set}
            companions={companions}
            project={project}
            experiences={playable?.experiences ?? acquiredExperiences(draft)}
            partial={missing.length ? undefined : partial}
            draft={draft}
            save={save}
            summary={summary}
            hero={playable}
            state={state}
            setState={setState}
            readOnly={readOnly}
            cloud={cloud}
          />
        </div>
      </SheetRoller>
    </>
  );
}
