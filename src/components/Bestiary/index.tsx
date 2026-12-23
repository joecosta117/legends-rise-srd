import GMRoller from "./GMRoller";
import { useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { RotateCcw } from "lucide-react";
import CollectionSearch from "../CollectionSearch";
import Dropdown from "../Dropdown";
import Pagination from "../Pagination";
import useSortedEntries from "../../utils/useSortedEntries";
import { useCollectionTarget } from "../../utils/useCollectionTarget";
import "./index.scss";

const options = {
  tier: ["Tier 1", "Tier 2", "Tier 3"],
  role: ["Artillery", "Bruiser", "Disabler", "Skirmisher", "Support", "Tank"],
  type: [
    "Aberration",
    "Angel",
    "Beast",
    "Construct",
    "Dragon",
    "Elemental",
    "Faerie",
    "Fiend",
    "Giant",
    "Humanoid",
    "Monstrosity",
    "Ooze",
    "Plant",
    "Undead",
  ],
  threat: ["Minion", "Minor", "Standard", "Major", "Boss"],
};
const labels = {
  tier: "Tier",
  role: "Role",
  threat: "Threat",
  type: "Creature Type",
};
const defaults = { tier: "-", role: "-", threat: "-", type: "-" };
const size = 20;
type Entry = {
  anchor: string;
  name: string;
  tier: string;
  role?: string;
  type?: string;
  threat: string;
};
type Field = keyof typeof defaults;

export default function Bestiary<T extends Entry>({
  entries,
  kind,
  children,
}: {
  entries: readonly T[];
  kind: "monsters" | "hazards";
  children: (entry: T, link: { id: string; open: boolean }) => ReactNode;
}) {
  const fields: Field[] =
    kind === "monsters"
      ? ["tier", "role", "threat", "type"]
      : ["tier", "threat"];
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(defaults);
  const [sort, setSort] = useState<"Name" | "Tier">("Name");
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const sorted = useSortedEntries(
    entries,
    sort === "Name" ? order : "asc",
    sort === "Tier" ? order : "",
  );
  const query = search.trim().toLowerCase();
  function matches(entry: T, field: Field) {
    const value = filters[field];
    if (value === "-") return true;
    if (field === "tier") return value === "Tier " + entry.tier;
    if (field === "type") return entry.type?.includes(value);
    return entry[field] === value;
  }
  const results = sorted.filter(
    (entry) =>
      entry.name.toLowerCase().includes(query) &&
      fields.every((field) => matches(entry, field)),
  );
  const target = useCollectionTarget();
  const { key } = useLocation();
  const [navigation, setNavigation] = useState<string>();
  const destination = key + ":" + target;
  // Clear conflicting criteria first, then locate the entry in the updated results.
  if (navigation !== destination) {
    const entry =
      target && sorted.find((item) => item.anchor === target);
    const index = entry ? results.indexOf(entry) : -1;
    if (entry && index < 0) {
      if (!entry.name.toLowerCase().includes(query)) setSearch("");
      const next = { ...filters };
      for (const field of fields) if (!matches(entry, field)) next[field] = "-";
      setFilters(next);
    } else {
      setNavigation(destination);
      if (index >= 0) setPage(Math.floor(index / size) + 1);
    }
  }
  function reset() {
    setSearch("");
    setFilters(defaults);
    setPage(1);
  }
  return (
    <div className="bestiary-list">
      <GMRoller />
      <CollectionSearch
        label={"Search " + kind}
        value={search}
        onChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        empty={false}
      />
      <div className="filters">
        {fields.map((field) => {
          const values =
            kind === "hazards" && field === "threat"
              ? ["Standard", "Major"]
              : options[field];
          return (
            <Dropdown
              key={field}
              label={labels[field]}
              type={field}
              selected={filters[field]}
              startLabel="All"
              items={["-", ...values].map((label) => ({
                label,
                onClick: () => {
                  setFilters({ ...filters, [field]: label });
                  setPage(1);
                },
              }))}
            />
          );
        })}
      </div>
      <div className="bestiary-results">
        <span role="status">
          {results.length} of {entries.length} {kind}
        </span>
        <button
          className="button button--tertiary"
          disabled={!search && fields.every((field) => filters[field] === "-")}
          onClick={reset}
        >
          <RotateCcw size={16} aria-hidden />
          Reset Filters
        </button>
      </div>
      <div className="sorters">
        {(["Name", "Tier"] as const).map((field) => (
          <button
            key={field}
            className="button button--tertiary"
            aria-pressed={sort === field}
            onClick={() => {
              setOrder(sort === field && order === "asc" ? "desc" : "asc");
              setSort(field);
              setPage(1);
            }}
          >
            {field} Sort{" "}
            {sort === field && (
              <span aria-label={order === "asc" ? "ascending" : "descending"}>
                {order === "asc" ? "▲" : "▼"}
              </span>
            )}
          </button>
        ))}
      </div>
      {!results.length && <p>No {kind} match your search and filters.</p>}
      {results.slice((page - 1) * size, page * size).map((entry) => {
        const id = entry.anchor;
        return (
          <div className="bestiary" key={target === id ? destination : id}>
            {children(entry, { id, open: target === id })}
          </div>
        );
      })}
      {results.length > size && (
        <Pagination
          totalItems={results.length}
          count={size}
          curPage={page}
          setPage={setPage}
        />
      )}
    </div>
  );
}
