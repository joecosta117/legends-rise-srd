import type { CompanionProfiles } from "../../character/companions";
import IdentityActions from "./IdentityActions";
import StatAdjustments from "./StatAdjustments";
import CustomFeatures from "../../components/Inventory/CustomFeatures";
import { portraitSource } from "../../character/portrait";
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
  fromCharacter,
  readDrafts,
  type HeroDraft,
} from "../../character/drafts";
import HeroSave from "../../components/HeroSave";
import { useHeroSave } from "../../components/HeroSave/useHeroSave";
import { download } from "../../character/download";
import { pathGrants, selections } from "../../character/archetypes";
import { ancestrySummary } from "../../character/ancestry";

import { alignedCustomRelics, relicPowers } from "../../character/inventory";

import { UserRound, Ruler, Eye, Footprints, RefreshCw } from "lucide-react";
import {
  lazy,
  Suspense,
  use,
  useMemo,
  useRef,
  useState,
  type Dispatch,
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

function HeroHeader({ hero }: { hero: CharacterConfig }) {
  const { portrait, progression, sources } = hero;
  const { src } = useMemo(() => portraitSource(portrait), [portrait]);
  const [failed, setFailed] = useState<string>();
  return (
    <header>
      {src && src !== failed ? (
        <img
          className="portrait"
          src={src}
          alt=""
          onError={() => setFailed(src)}
        />
      ) : (
        <UserRound className="portrait" aria-hidden />
      )}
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
            <StatAdjustments project={project} draft={draft} save={save} />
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
        {(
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
              value={state[field]}
              onChange={(event) => {
                const text = event.target.value;
                setState((prev) => ({ ...prev, [field]: text }));
              }}
            />
          </label>
        ))}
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
  const id = params.get("hero") ?? character.config.id;
  return <PlaySheet key={id} id={id} character={character} />;
}

function SaveRecovery({
  draft,
  retry,
}: {
  draft: HeroDraft;
  retry: () => void;
}) {
  useBeforeUnload((event) => {
    event.preventDefault();
    event.returnValue = true;
  });
  return (
    <div className="sheetActions">
      <span role="alert">
        Couldn’t save this hero. Your edits are only in this tab. Check browser
        storage and retry. If another tab changed this hero, export your edits
        before reloading.
      </span>
      <button className="button button--primary" onClick={retry}>
        Retry Save
      </button>
      <button
        className="button button--secondary"
        onClick={() => download(draft)}
      >
        Export JSON
      </button>
    </div>
  );
}

function PlaySheet({ id, character }: { id: string; character: Character }) {
  const [library] = useState(readDrafts);
  const repair = library.repairs.find((entry) => entry.id === id);
  const [saved, setSaved] = useState(() =>
    library.drafts.find((entry) => entry.id === id),
  );
  const [draft, setDraft] = useState<HeroDraft | undefined>(
    () =>
      saved ??
      (!repair && id === character.config.id
        ? fromCharacter(character)
        : undefined),
  );
  const storage = useHeroSave();
  // Register before the first edit. Back can arrive before React commits
  // the feedback from a failed write or a successful retry.
  const unsaved = useRef(false);
  const blocker = useBlocker(() => unsaved.current);
  // Keep the config and its cached lookups stable across counter and text edits.
  const [ready, setReady] = useState(() => draft && prepare(draft));
  if (!draft || !ready)
    return (
      <main className="sheet">
        <p role="alert">
          {repair
            ? "This hero needs numerical repair. Export the original in Manage Heroes."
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
    unsaved.current = !result;
    setDraft(result ?? next);
    if (result) setSaved(result);
    return result;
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
        <SaveRecovery draft={draft} retry={() => save(draft, true)} />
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
        />
      </Suspense>
      {!storage.error && (
        <div className="sheetActions">
          {!saved && <span>Sample hero · Edits save a local copy.</span>}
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
}: {
  actions: React.ReactNode;
  ready: ReturnType<typeof prepare>;
  draft: HeroDraft;
  save: (next: HeroDraft) => void;
  setState: SheetProps["setState"];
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
        <HeroHeader hero={hero} />
      ) : (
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
          />
        </div>
      </SheetRoller>
    </>
  );
}
