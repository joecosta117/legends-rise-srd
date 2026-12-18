import { Counter } from "./Counter";
import { UserRound, Ruler, Eye, Footprints } from "lucide-react";
import { useState } from "react";
import { Dashboard } from "./Dashboard";
import { Combat, HeroFeatures, type EncounterState } from "./Combat";
import "./sheet.scss";

const bonus = 2;
function HeroHeader({ portrait }: { portrait?: string }) {
  return (
    <header>
      {portrait ? (
        <img className="portrait" src={portrait} alt="" />
      ) : (
        <UserRound className="portrait" aria-hidden />
      )}
      <div>
        <h1>Vesper Vale</h1>Cambion · Swordmage · Chaos Knight
      </div>
      <div className="stats">
        <span>
          Level<strong>1</strong>
        </span>
        <span>
          Tier<strong>1</strong>
        </span>
        <span>
          <abbr title="Proficiency Bonus">PB</abbr>
          <strong>+{bonus}</strong>
        </span>
      </div>
    </header>
  );
}
const hero = {
  experiences: ["Knight", "Historian"],
  alignmentCapacity: 1,
  movement: [{ type: "Land", speed: 1 }],
  size: "Medium",
  vision: "Normal",
  resistances: ["Unholy"],
  weaknesses: [] as string[],
  weapons: ["All weapons"],
  armor: ["Light armor", "Mystic robes"],
  sources: [
    { heading: "Ancestry", source: "Cambion" },
    {
      heading: "Class",
      source: "Swordmage",
      features: ["Fighting Style", "Swordmage Magic"],
    },
    { heading: "Subclass", source: "Chaos Knight" },
    { heading: "Class Talents", source: "", features: [] },
    { heading: "Heroic Archetype", source: "", features: [] },
    { heading: "Legendary Archetype", source: "", features: [] },
    { heading: "Theme", source: "", features: ["Arcane"] },
    { heading: "Theme Talents", source: "", features: [] },
    { heading: "Fighting Style", source: "Skirmish" },
    { heading: "Magic Tradition", source: "Air" },
  ],
};
function HeroStatistics() {
  return (
    <div className="heroStats">
      <section>
        <h3>
          <Ruler aria-hidden size={15} />
          Size
        </h3>
        {hero.size}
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
          <span>{hero.weapons.join(", ")}</span>
          <b>Armor</b>
          <span>{hero.armor.join(", ")}</span>
        </div>
      </section>
    </div>
  );
}
function Overview({ encounter }: { encounter: EncounterState }) {
  return (
    <div className="overview">
      <div className="sectionTitle">
        <h2>Hero Statistics</h2>
      </div>
      <HeroStatistics />
      <div className="sectionTitle">
        <h2>Experiences</h2>
      </div>
      <div className="chips">
        {hero.experiences.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <div className="sectionTitle">
        <h2>Hero Features</h2>
      </div>
      <HeroFeatures sources={hero.sources} encounter={encounter} />
    </div>
  );
}
const gear = [
  ["Weapons", "Scimitar (arcane weapon and implement), long ranged bow"],
  ["Armor", "Light armor"],
  ["Items", "Rope, lantern, journal"],
];
function Gear({ capacity }: { capacity: number }) {
  return (
    <div className="inventory">
      <Counter label="Gold" start={12} />
      <div className="slots">
        Relic Alignment
        {Array.from({ length: capacity }, (_, i) => (
          <label key={i}>
            <input type="checkbox" aria-label={"Relic slot " + (i + 1)} />
            <span>{i + 1}</span>
          </label>
        ))}
      </div>
      <dl>
        {gear.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
function useEncounter() {
  const [used, set] = useState<Record<string, boolean>>({});
  return {
    used,
    toggle: (name: string) =>
      set((current) => ({ ...current, [name]: !current[name] })),
    reset: () => set({}),
  };
}
function CharacterTabs() {
  const encounter = useEncounter();
  const [active, set] = useState("Combat");
  return (
    <div>
      <nav aria-label="Character sections">
        {["Combat", "Hero", "Gear", "Notes"].map((name) => (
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
        <Combat encounter={encounter} />
      </div>
      {active === "Hero" && <Overview encounter={encounter} />}
      <div hidden={active !== "Gear"}>
        <Gear capacity={hero.alignmentCapacity} />
      </div>
      <div hidden={active !== "Notes"} className="notes">
        {["Backstory", "Campaign Notes"].map((name) => (
          <label key={name}>
            {name}
            <textarea className="field-control" rows={6} />
          </label>
        ))}
      </div>
    </div>
  );
}
export default function CharacterSheet() {
  return (
    <main className="sheet">
      <HeroHeader />
      <div className="sheetLayout">
        <Dashboard bonus={bonus} mana={1} />
        <CharacterTabs />
      </div>
      <p>Sample hero · Changes last until you leave or reload this page.</p>
    </main>
  );
}
