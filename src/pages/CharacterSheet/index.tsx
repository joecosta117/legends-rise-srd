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
  useSearchParams,
} from "react-router-dom";
import ConfirmationDialog from "../../components/ConfirmationDialog";
import {
  acquiredExperiences,
  draftPortrait,
  fromCharacter,
  readDrafts,
  type HeroDraft,
} from "../../character/drafts";
import HeroSave from "../../components/HeroSave";
import {
  useHeroSave,
  type SaveErrorKind,
} from "../../components/HeroSave/useHeroSave";
import { download } from "../../character/download";
import { pathGrants, selections } from "../../character/archetypes";
import { ancestrySummary } from "../../character/ancestry";
import { getSheet, getSheetAccess } from "../../character/api";
import { portraitUrl } from "../../character/portrait";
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
};

function ArchetypeNames({ sources }: Pick<CharacterConfig, "sources">) {
  const names = identityNames(sources, [
    "Heroic Archetype",
    "Legendary Archetype",
  ]);
  return names ? <small className="archetypeNames">{names}</small> : null;
}

type PortraitResolver = (
  portrait: string | undefined,
) => string | undefined;

function SheetPortrait({
  value,
  resolvePortrait,
}: {
  value?: string;
  resolvePortrait?: PortraitResolver;
}) {
  const resolved = resolvePortrait ? resolvePortrait(value) : value;
  if (
    resolvePortrait &&
    resolved &&
    (resolved.startsWith("/") ||
      resolved.startsWith("http://") ||
      resolved.startsWith("https://"))
  )
    return <img className="portrait" src={resolved} alt="" />;
  return <HeroPortrait value={resolved} />;
}

function DraftHeader({
  draft,
  partial,
  resolvePortrait,
}: {
  draft: HeroDraft;
  partial?: PowerConfig;
  resolvePortrait?: PortraitResolver;
}) {
  const portrait = resolvePortrait
    ? resolvePortrait(draft.portrait)
    : draft.portrait;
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
  return portrait ? (
    <header className="draft-identity">
      <SheetPortrait value={draft.portrait} resolvePortrait={resolvePortrait} />
      <div>{identity}</div>
    </header>
  ) : (
    identity
  );
}

function HeroHeader({
  hero,
  resolvePortrait,
}: {
  hero: CharacterConfig;
  resolvePortrait?: PortraitResolver;
}) {
  const { progression, sources } = hero;
  return (
    <header>
      <SheetPortrait value={hero.portrait} resolvePortrait={resolvePortrait} />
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
}: {
  details: SheetDetails;
  adjustments: React.ReactNode;
  hero: CharacterConfig;
  encounter: EncounterState;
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
      <HeroFeatures details={details} hero={hero} encounter={encounter} />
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
    "Notes",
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
            <Inventory draft={draft} save={save} />
          </Suspense>
        )}
      </div>
      <div hidden={active !== "Notes"} className="notes">
        {readOnly ? (
          (
            [
              ["backstory", "Backstory"],
              ["campaignNotes", "Campaign Notes"],
            ] as const
          ).map(([field, name]) => (
            <label key={name}>
              {name}
              <textarea
                aria-label={name}
                className="field-control"
                rows={6}
                readOnly
                value={state[field]}
              />
            </label>
          ))
        ) : (
          <HeroNoteFields
            state={state}
            change={(field, text) =>
              setState((prev) => ({ ...prev, [field]: text }))
            }
          />
        )}
      </div>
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
  if (session.status === "pending" || !session.ready)
    return (
      <main className="sheet">
        <p role="status">Loading sheet…</p>
      </main>
    );
  return (
    <PlaySheet
      key={id}
      id={id}
      character={character}
      cloud={session.mode === "cloud"}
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
  shareId: string;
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
          resolvePortrait={(portrait) => portraitUrl(portrait, shareId)}
          readOnly
        />
      </Suspense>
    </main>
  );
}

function SaveRecovery({
  message,
  draft,
  errorKind,
  retry,
  saveAsCopy,
}: {
  draft: HeroDraft;
  message: string;
  errorKind?: SaveErrorKind;
  retry: () => void;
  saveAsCopy?: () => void;
}) {
  useBeforeUnload((event) => {
    event.preventDefault();
    event.returnValue = true;
  });
  return (
    <div className="sheetActions">
      <span role="alert">{message}</span>
      <button className="button button--primary" onClick={retry}>
        Retry Save
      </button>
      {errorKind === "deleted" && saveAsCopy && (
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
  requested,
}: {
  id: string;
  character: Character;
  cloud: boolean;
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
  const [shareId, setShareId] = useState<string | undefined>(undefined);
  const storage = useHeroSave();
  const storageRef = useRef(storage);
  storageRef.current = storage;
  // Register before the first edit. Back can arrive before React commits
  // the feedback from a failed write or a successful retry.
  const unsaved = useRef(false);
  const blocker = useBlocker(() => unsaved.current);
  // Keep the config and its cached lookups stable across counter and text edits.
  const [ready, setReady] = useState(() => draft && prepare(draft));

  useEffect(() => {
    if (!cloud || !requested) return;
    let cancelled = false;
    async function load() {
      try {
        const { draft: loaded, etag } = await getSheet(id);
        let accessShareId: string | undefined;
        if (draftPortrait(loaded)?.startsWith("art:")) {
          try {
            accessShareId = (await getSheetAccess(id)).shareId;
          } catch {
            // Keep the placeholder icon when the share link isn't available.
          }
        }
        if (cancelled) return;
        storageRef.current.clear();
        storageRef.current.setEtag(etag);
        setShareId(accessShareId);
        setSaved(loaded);
        setDraft(loaded);
        setReady(prepare(loaded));
        setLoading(false);
      } catch {
        if (cancelled) return;
        setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [cloud, requested, id]);

  useEffect(() => {
    unsaved.current = !!storage.error;
  }, [storage.error]);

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
  const state = draft.state;
  const save = (next: HeroDraft, manual = false) => {
    if (
      next.level !== draft.level ||
      next.adjustments !== draft.adjustments ||
      next.customFeatures !== draft.customFeatures ||
      next.sheet !== draft.sheet ||
      next.equipment !== draft.equipment
    )
      setReady(prepare(next));
    const result = storage.persist(next, saved, manual);
    unsaved.current = !result || !!storage.error;
    setDraft(result ?? next);
    if (result) setSaved(result);
    return result;
  };
  const saveCopy = () => {
    const copy = storage.saveAsCopy(draft);
    if (!copy) return;
    setDraft(copy);
    setSaved(copy);
    setReady(prepare(copy));
    unsaved.current = false;
  };
  const setState: SheetProps["setState"] = (update) => {
    save({
      ...draft,
      state: typeof update === "function" ? update(state) : update,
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
          Leaving this sheet will discard your unsaved changes. Cancel to retry
          saving or export a JSON backup.
        </ConfirmationDialog>
      )}
      {storage.error && (
        <SaveRecovery
          message={storage.error}
          draft={draft}
          errorKind={cloud ? storage.errorKind : undefined}
          retry={() => save(draft, true)}
          saveAsCopy={cloud ? saveCopy : undefined}
        />
      )}
      <Suspense fallback={<p role="status">Loading sheet…</p>}>
        <SheetBody
          actions={
            !storage.error && (
              <IdentityActions
                draft={draft}
                saved={saved === draft}
                save={save}
              />
            )
          }
          ready={ready}
          save={save}
          draft={draft}
          setState={setState}
          resolvePortrait={
            cloud
              ? (portrait) => portraitUrl(portrait, shareId)
              : undefined
          }
        />
      </Suspense>
      {!storage.error && (
        <div className="sheetActions">
          {!saved && (
            <span>
              {cloud
                ? "Sample hero · Edits save a copy to your account."
                : "Sample hero · Edits save a local copy."}
            </span>
          )}
          <HeroSave
            feedback={storage.feedback}
            onSave={() => save(draft, true)}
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
  resolvePortrait,
  readOnly = false,
}: {
  actions?: ReactNode;
  ready: ReturnType<typeof prepare>;
  draft: HeroDraft;
  save: (next: HeroDraft) => void;
  setState: SheetProps["setState"];
  resolvePortrait?: PortraitResolver;
  readOnly?: boolean;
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
        <HeroHeader hero={hero} resolvePortrait={resolvePortrait} />
      ) : (
        <DraftHeader
          draft={draft}
          partial={partial}
          resolvePortrait={resolvePortrait}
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
            />
          )}
          {!playable && (partial || !!draft.customFeatures?.length) && (
            <RollerPanel />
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
          />
        </div>
      </SheetRoller>
    </>
  );
}
