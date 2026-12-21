import CustomFeatures from "../../components/Inventory/CustomFeatures";
import { defenses } from "../../character/defenses";
import { isShield } from "../../character/equipment";
import { trainingValue } from "../../content/classStats";
import { Link, useSearchParams } from "react-router-dom";
import {
  tierForLevel,
  acquiredExperiences,
  fromCharacter,
  readDrafts,
  sheetConfig,
  type HeroDraft,
} from "../../character/drafts";
import HeroSave from "../../components/HeroSave";
import { useHeroSave } from "../../components/HeroSave/useHeroSave";
import { download } from "../../character/download";
import {
  pathStatistics,
  pathGrants,
  selections,
} from "../../character/archetypes";
import { applyBenefits, ancestrySummary } from "../../character/ancestry";
import { checkAncestry, checkReferences } from "../../character/references";
import {
  alignedCustomRelics,
  proficiencyBonusFromRelics,
  activeRelics,
  applyRelics,
  inventory,
  relicPowers,
} from "../../character/inventory";

import { UserRound, Ruler, Eye, Footprints } from "lucide-react";
import {
  lazy,
  Suspense,
  use,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import {
  identityNames,
  type CharacterConfig,
  type GameplayState,
  type Character,
} from "../../character/model";
import { vesper } from "../../character/vesper";
import { Dashboard } from "./Dashboard";
import {
  Combat,
  HeroFeatures,
  FeaturePower,
  type EncounterState,
  type PowerConfig,
} from "./Combat";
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
  return (
    <header>
      {portrait ? (
        <img className="portrait" src={portrait} alt="" />
      ) : (
        <UserRound className="portrait" aria-hidden />
      )}
      <div>
        <h1>{hero.name}</h1>
        {identityNames(sources, ["Ancestry", "Class", "Subclass"])}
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
          <strong>+{progression.proficiencyBonus}</strong>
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
  hero,
  encounter,
}: {
  hero: CharacterConfig;
  encounter: EncounterState;
}) {
  return (
    <div className="overview">
      <div className="sectionTitle">
        <h2>Hero Statistics</h2>
      </div>
      <HeroStatistics hero={hero.statistics} />
      <Experiences names={hero.experiences} />
      <div className="sectionTitle">
        <h2>Hero Features</h2>
      </div>
      <HeroFeatures hero={hero} encounter={encounter} />
    </div>
  );
}
function toggleEntry<T>(entries: T[], value: T) {
  return entries.includes(value)
    ? entries.filter((entry) => entry !== value)
    : [...entries, value];
}
const Inventory = lazy(() => import("../../components/Inventory"));
function CharacterTabs({
  draft,
  save,
  experiences,
  hero,
  partial,
  summary,
  state,
  setState,
}: Omit<SheetProps, "hero"> & {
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
  const tabs = [...(powers ? ["Combat"] : []), "Hero", "Gear", "Notes"];
  const [active, set] = useState(tabs[0]);
  return (
    <div>
      <nav aria-label="Character sections">
        {tabs.map((name) => (
          <button
            key={name}
            className={
              "button button--" + (name === active ? "primary" : "secondary")
            }
            aria-pressed={name === active}
            onClick={() => set(name)}
          >
            {name}
          </button>
        ))}
      </nav>
      <div hidden={active !== "Combat"}>
        {powers && (
          <Combat
            features={draft.customFeatures}
            hero={powers}
            encounter={encounter}
          />
        )}
      </div>
      {!hero && active === "Hero" && (
        <div className="overview">
          <Experiences names={experiences} />
          {partial && (
            <>
              <h2>Hero Features</h2>
              {summary && <p>{summary}</p>}
              <HeroFeatures hero={partial} encounter={encounter} />
            </>
          )}
        </div>
      )}
      {hero && active === "Hero" && (
        <Overview hero={hero} encounter={encounter} />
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
                        (f) => f.id === old.id && f.custom.encounter,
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

function PlaySheet({ id, character }: { id: string; character: Character }) {
  const [library] = useState(readDrafts);
  const [saved, setSaved] = useState(() =>
    library.drafts.find((entry) => entry.id === id),
  );
  const [draft, setDraft] = useState<HeroDraft | undefined>(
    () =>
      saved ??
      (id === character.config.id ? fromCharacter(character) : undefined),
  );
  const storage = useHeroSave();
  // Keep the config and its cached lookups stable across counter and text edits.
  const [ready, setReady] = useState(() => draft && prepare(draft));
  if (!draft || !ready)
    return (
      <main className="sheet">
        <p role="alert">This hero couldn’t be loaded in this browser.</p>
        <Link className="button button--secondary" to="/hero-editor">
          Hero Editor
        </Link>
      </main>
    );
  const state = draft.state;
  const save = (next: HeroDraft, manual = false) => {
    if (
      next.customFeatures !== draft.customFeatures ||
      next.sheet !== draft.sheet ||
      next.equipment !== draft.equipment
    )
      setReady(prepare(next));
    const result = storage.persist(next, saved, manual);
    setDraft(result ?? next);
    if (result) setSaved(result);
  };
  const setState: SheetProps["setState"] = (update) => {
    save({
      ...draft,
      state: typeof update === "function" ? update(state) : update,
    });
  };
  return (
    <main className="sheet">
      {storage.error && <p role="alert">{storage.error}</p>}
      <Suspense fallback={<p role="status">Loading sheet…</p>}>
        <SheetBody
          ready={ready}
          save={save}
          draft={draft}
          setState={setState}
        />
      </Suspense>
      <div className="sheetActions">
        {saved === draft ? (
          <Link
            className="button button--secondary"
            to={"/hero-editor?hero=" + encodeURIComponent(id)}
          >
            Edit Hero
          </Link>
        ) : (
          !storage.error && <span>Sample hero · Edits save a local copy.</span>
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
    </main>
  );
}

async function prepare(draft: HeroDraft) {
  const gear = inventory(draft);
  const [ancestry, unresolved, active, defense, techniques, spells] =
    await Promise.all([
      draft.ancestry && checkAncestry(draft.ancestry),
      checkReferences(draft.sheet ?? gear),
      activeRelics(gear),
      defenses(draft),
      draft.techniques ? checkReferences(draft.techniques) : [],
      draft.spells ? checkReferences(draft.spells) : [],
    ]);
  const d = ancestry?.details;
  const missing = [
    ...unresolved,
    ...techniques,
    ...spells,
    ...(ancestry?.missing ?? []),
  ];
  const base = sheetConfig(draft, defense.calculated);
  const equipped =
    base && !missing.length ? applyRelics(base, active, draft.overrides) : base;
  const withAncestry =
    equipped && d && !missing.length
      ? applyBenefits(equipped, d, draft.overrides)
      : equipped;
  const hero =
    withAncestry &&
    pathStatistics(
      withAncestry,
      draft.overrides,
      draft.sheet?.proficiencyBonus,
    );
  const tier = tierForLevel(draft.level);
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
          progression: {
            level: draft.level,
            tier,
            proficiencyBonus: tier * 2 + proficiencyBonusFromRelics(active),
          },
        }
      : undefined;
  return {
    hero,
    partial,
    missing,
    summary: d ? ancestrySummary(d, draft.overrides) : undefined,
  };
}
function SheetBody({
  ready,
  draft,
  save,
  setState,
}: {
  ready: ReturnType<typeof prepare>;
  draft: HeroDraft;
  save: (next: HeroDraft) => void;
  setState: SheetProps["setState"];
}) {
  const { hero, partial, missing, summary } = use(ready);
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
      {missing.length > 0 && (
        <p role="alert">
          Couldn’t load {missing.join(", ")}. References are preserved. Gear,
          Notes and any recorded experiences remain available.
        </p>
      )}

      <div className={playable ? "sheetLayout" : undefined}>
        {playable && (
          <Dashboard
            overrides={draft.overrides}
            hero={playable}
            state={state}
            setState={setState}
          />
        )}
        <CharacterTabs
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
    </>
  );
}
