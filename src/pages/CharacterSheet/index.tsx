import { trainingValue } from "../../content/classStats";
import { Link, useSearchParams } from "react-router-dom";
import {
  acquiredExperiences,
  fromCharacter,
  readDrafts,
  saveDraft,
  sheetConfig,
  type HeroDraft,
} from "../../character/drafts";
import { download } from "../../character/download";
import {
  applyBenefits,
  ancestrySummary,
  type Details,
} from "../../character/ancestry";
import { checkAncestry, checkReferences } from "../../character/references";
import { itemLabel } from "../../character/equipment";
import { Counter } from "./Counter";
import { UserRound, Ruler, Eye, Footprints } from "lucide-react";
import {
  Suspense,
  use,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import type {
  CharacterConfig,
  GameplayState,
  Character,
} from "../../character/model";
import { vesper } from "../../character/vesper";
import { Dashboard } from "./Dashboard";
import {
  Combat,
  HeroFeatures,
  type EncounterState,
  type PowerConfig,
} from "./Combat";
import "./sheet.scss";

export type SheetProps = {
  hero: CharacterConfig;
  state: GameplayState;
  setState: Dispatch<SetStateAction<GameplayState>>;
};

function HeroHeader({ hero }: { hero: CharacterConfig }) {
  const { portrait, progression } = hero;
  const identity = ["Ancestry", "Class", "Subclass"]
    .flatMap((kind) =>
      hero.sources
        .filter((source) => source.kind === kind)
        .map((source) => source.name),
    )
    .filter(Boolean)
    .join(" · ");
  return (
    <header>
      {portrait ? (
        <img className="portrait" src={portrait} alt="" />
      ) : (
        <UserRound className="portrait" aria-hidden />
      )}
      <div>
        <h1>{hero.name}</h1>
        {identity}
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
function Gear({ hero, state, setState }: SheetProps) {
  const { equipment } = hero;
  const capacity = equipment.alignmentCapacity;
  const gear = [
    ["Weapons", equipment.weapons],
    ["Armor", equipment.armor],
    ["Items", equipment.items],
  ] as const;
  return (
    <div className="inventory">
      <Counter
        label="Gold"
        value={state.gold}
        onChange={(gold) => setState((prev) => ({ ...prev, gold }))}
      />
      {capacity > 0 && (
        <div className="slots">
          Relic Alignment
          {Array.from({ length: capacity }, (_, i) => (
            <label key={i}>
              <input
                type="checkbox"
                aria-label={"Relic slot " + (i + 1)}
                checked={state.aligned.includes(i)}
                onChange={() =>
                  setState((prev) => ({
                    ...prev,
                    aligned: toggleEntry(prev.aligned, i),
                  }))
                }
              />
              <span>{i + 1}</span>
            </label>
          ))}
        </div>
      )}
      <dl>
        {gear.map(
          ([name, items]) =>
            items.length > 0 && (
              <div key={name}>
                <dt>{name}</dt>
                <dd>
                  {items
                    .map(
                      (item) =>
                        (item.name ?? use(itemLabel(item))) +
                        (item.description ? " (" + item.description + ")" : ""),
                    )
                    .join(", ")}
                </dd>
              </div>
            ),
        )}
      </dl>
    </div>
  );
}
function CharacterTabs({
  experiences,
  hero,
  partial,
  summary,
  state,
  setState,
}: Omit<SheetProps, "hero"> & {
  hero?: CharacterConfig;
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
  const tabs = [
    ...(powers ? ["Combat"] : []),
    ...(powers || experiences.length ? ["Hero"] : []),
    "Gear",
    "Notes",
  ];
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
        {powers && <Combat hero={powers} encounter={encounter} />}
      </div>
      {!hero && active === "Hero" && (
        <div className="overview">
          <Experiences names={experiences} />
          {partial && (
            <>
              <h2>Hero Features</h2>
              <p>{summary}</p>
              <HeroFeatures hero={partial} encounter={encounter} />
            </>
          )}
        </div>
      )}
      {hero && active === "Hero" && (
        <Overview hero={hero} encounter={encounter} />
      )}
      <div hidden={active !== "Gear"}>
        {hero && <Gear hero={hero} state={state} setState={setState} />}
        <div className="notes">
          <label>
            Miscellaneous Gear
            <textarea
              className="field-control"
              rows={6}
              value={state.miscellaneousGear ?? ""}
              onChange={(event) => {
                const miscellaneousGear = event.target.value;
                setState((prev) => ({ ...prev, miscellaneousGear }));
              }}
            />
          </label>
        </div>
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
  const [error, setError] = useState("");
  // Keep the config and its cached lookups stable across counter and text edits.
  const [hero] = useState(() => draft && sheetConfig(draft));
  const [ready] = useState(
    () =>
      draft?.ancestry &&
      checkAncestry(draft.ancestry).then(({ details, missing }) => ({
        details,
        missing,
        full:
          hero && details
            ? applyBenefits(hero, details, draft.overrides)
            : undefined,
        partial:
          !hero && details
            ? { sources: draft.sources, abilities: details.abilities }
            : undefined,
      })),
  );
  if (!draft)
    return (
      <main className="sheet">
        <p role="alert">This hero couldn’t be loaded in this browser.</p>
        <Link className="button button--secondary" to="/hero-editor">
          Hero Editor
        </Link>
      </main>
    );
  const state = draft.state;
  const save = (next: HeroDraft) => {
    setDraft(next);
    try {
      saveDraft(next, saved);
      setSaved(next);
      setError("");
    } catch {
      setError("Changes couldn’t be saved. Export a backup before leaving.");
    }
  };
  const setState: SheetProps["setState"] = (update) => {
    save({
      ...draft,
      state: typeof update === "function" ? update(state) : update,
    });
  };
  return (
    <main className="sheet">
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
              : acquiredExperiences(draft).length
                ? "Hero, Gear and Notes are available while you plan your hero."
                : "Gear and Notes are available while you plan your hero."}
          </p>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <Suspense fallback={<p role="status">Loading sheet…</p>}>
        <SheetBody
          ready={ready}
          hero={hero}
          draft={draft}
          setState={setState}
        />
      </Suspense>
      <div className="sheetActions">
        {saved === draft ? (
          <>
            <span>Saved in this browser</span>
            <Link
              className="button button--secondary"
              to={"/hero-editor?hero=" + encodeURIComponent(id)}
            >
              Edit Hero
            </Link>
          </>
        ) : (
          <>
            {!error && <span>Sample hero · Edits save a local copy.</span>}
            <button
              className="button button--secondary"
              onClick={() => save(draft)}
            >
              Save Hero
            </button>
          </>
        )}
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

function SheetBody({
  ready,
  hero,
  draft,
  setState,
}: {
  ready?: Promise<{
    details?: Details;
    missing: string[];
    full?: CharacterConfig;
    partial?: PowerConfig;
  }>;
  hero?: CharacterConfig;
  draft: HeroDraft;
  setState: SheetProps["setState"];
}) {
  const ancestry = ready ? use(ready) : undefined;
  const missing = [
    ...(draft.sheet ? use(checkReferences(draft.sheet)) : []),
    ...(ancestry?.missing ?? []),
  ];
  const playable = missing.length ? undefined : (ancestry?.full ?? hero);
  const d = ancestry?.details;
  const summary = d ? ancestrySummary(d, draft.overrides) : undefined;
  const state = draft.state;
  return (
    <>
      {missing.length > 0 && (
        <p role="alert">
          Couldn’t load {missing.join(", ")}. References are preserved. Gear,
          Notes and any recorded experiences remain available.
        </p>
      )}

      <div className={playable ? "sheetLayout" : undefined}>
        {playable && (
          <Dashboard hero={playable} state={state} setState={setState} />
        )}
        <CharacterTabs
          experiences={playable?.experiences ?? acquiredExperiences(draft)}
          partial={missing.length ? undefined : ancestry?.partial}
          summary={summary}
          hero={playable}
          state={state}
          setState={setState}
        />
      </div>
    </>
  );
}
