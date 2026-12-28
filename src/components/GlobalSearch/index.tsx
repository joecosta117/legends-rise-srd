import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Tags,
  Activity,
  ScrollText,
  TriangleAlert,
  Backpack,
  Gem,
  Dna,
  PawPrint,
  Search,
  Sparkles,
  X,
  Shield,
  ShieldCheck,
  Swords,
  Award,
} from "lucide-react";
import Dropdown from "../Dropdown";
import { loadSearch } from "../../search/load";
import type { SearchCategory, SearchResult } from "../../search/model";
import "./index.scss";

const categories = {
  ancestry: {
    group: "Hero Options",
    label: "Ancestries",
    singular: "Ancestry",
    Icon: Dna,
  },
  ancestryTrait: {
    group: "Hero Options",
    label: "Ancestry Traits",
    singular: "Ancestry Trait",
    Icon: Dna,
  },
  class: {
    group: "Hero Options",
    label: "Classes",
    singular: "Class",
    Icon: Shield,
  },
  subclass: {
    group: "Hero Options",
    label: "Subclasses",
    singular: "Subclass",
    Icon: ShieldCheck,
  },
  classFeature: {
    group: "Hero Options",
    label: "Class Features",
    singular: "Class Feature",
    Icon: Swords,
  },
  classTalent: {
    group: "Hero Options",
    label: "Class Talents",
    singular: "Class Talent",
    Icon: Award,
  },
  archetype: {
    group: "Hero Options",
    label: "Archetypes",
    singular: "Archetype",
    Icon: ShieldCheck,
  },
  archetypeFeature: {
    group: "Hero Options",
    label: "Archetype Features",
    singular: "Archetype Feature",
    Icon: Award,
  },
  themeTalent: {
    group: "Hero Options",
    label: "Theme Talents",
    singular: "Theme Talent",
    Icon: Award,
  },
  style: {
    group: "Combat and Magic",
    label: "Fighting Styles",
    singular: "Fighting Style",
    Icon: Swords,
  },
  technique: {
    group: "Combat and Magic",
    label: "Techniques",
    singular: "Technique",
    Icon: Swords,
  },
  tradition: {
    group: "Combat and Magic",
    label: "Magic Traditions",
    singular: "Magic Tradition",
    Icon: Sparkles,
  },
  spell: {
    group: "Combat and Magic",
    label: "Battle Spells",
    singular: "Battle Spell",
    Icon: Sparkles,
  },
  ritual: {
    group: "Combat and Magic",
    label: "Rituals",
    singular: "Ritual",
    Icon: Sparkles,
  },
  equipment: {
    group: "Equipment",
    label: "Equipment",
    singular: "Equipment",
    Icon: Backpack,
  },
  property: {
    group: "Equipment",
    label: "Equipment Properties",
    singular: "Equipment Property",
    Icon: Swords,
  },
  magicItem: {
    group: "Equipment",
    label: "Magic Items",
    singular: "Magic Item",
    Icon: Gem,
  },
  rule: {
    group: "Rules and Reference",
    label: "Rules",
    singular: "Rule",
    Icon: BookOpen,
  },
  condition: {
    group: "Rules and Reference",
    label: "Conditions",
    singular: "Condition",
    Icon: Activity,
  },
  generalAction: {
    group: "Rules and Reference",
    label: "General Actions",
    singular: "General Action",
    Icon: Swords,
  },
  keyword: {
    group: "Rules and Reference",
    label: "Keywords",
    singular: "Keyword",
    Icon: Tags,
  },
  adventure: {
    group: "Adventures",
    label: "Adventures",
    singular: "Adventure",
    Icon: BookOpen,
  },
  pregeneratedHero: {
    group: "Adventures",
    label: "Pregenerated Heroes",
    singular: "Pregenerated Hero",
    Icon: ShieldCheck,
  },
  gmRule: {
    group: "Game Master",
    label: "GM Rules",
    singular: "GM Rule",
    Icon: ScrollText,
  },
  monster: {
    group: "Game Master",
    label: "Monsters",
    singular: "Monster",
    Icon: PawPrint,
  },
  hazard: {
    group: "Game Master",
    label: "Hazards",
    singular: "Hazard",
    Icon: TriangleAlert,
  },
} satisfies Record<
  SearchCategory,
  { group: string; label: string; singular: string; Icon: typeof Dna }
>;
const categoryKeys = Object.keys(categories) as SearchCategory[];
const limit = 40;

// Only literal letters and digits enter the pattern. React escapes every text node.
function highlightPattern(query: string) {
  const terms = query.match(/[\p{L}\p{N}]+/gu);
  if (!terms) return;
  return new RegExp(
    "(" +
      [...new Set(terms)].sort((a, b) => b.length - a.length).join("|") +
      ")",
    "iu",
  );
}

function Result({ entry, pattern }: { entry: SearchResult; pattern?: RegExp }) {
  function highlight(text: string) {
    if (!pattern) return text;
    return text
      .split(pattern)
      .map((part, index) =>
        index % 2 ? <mark key={index}>{part}</mark> : part,
      );
  }
  const summary =
    entry.excerpt || entry.description || entry.mechanics?.slice(0, 240) || "";
  const { Icon, singular } = categories[entry.category];
  const context = [
    entry.subclass ? "Subclass Feature" : (entry.kind ?? singular),
    entry.className,
    entry.theme,
    entry.subclass,
    entry.parent,
    entry.reference,
    entry.classification,
    entry.category === "generalAction" && entry.actionType,
    entry.level && "Level " + entry.level,
    entry.cast,
    entry.tradition,
    entry.tier !== undefined && "Tier " + entry.tier,
    entry.category === "hazard" && entry.threat,
    entry.creatureType,
    entry.role,
  ];
  return (
    <>
      <Icon size={19} aria-hidden />
      <div>
        <strong>{highlight(entry.name)}</strong>
        <div className="search-context">
          {highlight(context.filter(Boolean).join(" · "))}
        </div>
        {summary && (
          <div className="search-description">{highlight(summary)}</div>
        )}
      </div>
    </>
  );
}

export default function GlobalSearch({ onDismiss }: { onDismiss: () => void }) {
  const navigate = useNavigate();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<SearchCategory>();
  const [active, setActive] = useState(0);
  const [search, setSearch] =
    useState<Awaited<ReturnType<typeof loadSearch>>>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useLayoutEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    input.current?.focus();
    return () => modal.close();
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadSearch().then(
      (engine) => {
        if (!cancelled) setSearch(() => engine);
      },
      () => {
        if (!cancelled) setFailed(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const results = useMemo(
    () => search?.(query, category) ?? [],
    [search, query, category],
  );
  const pattern = useMemo(() => highlightPattern(query), [query]);
  const selected = results[active];
  useLayoutEffect(() => {
    list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active, results]);

  function choose(entry: SearchResult) {
    onDismiss();
    navigate(entry.href);
  }
  function filter(next?: SearchCategory) {
    setCategory(next);
    setActive(0);
    input.current?.focus();
  }
  const status = failed
    ? "Search couldn’t load."
    : !search
      ? "Loading search…"
      : !query.trim()
        ? "Search by name, keyword, or description."
        : !results.length
          ? "No matches. Try another term or category."
          : "";

  return createPortal(
    <dialog
      ref={dialog}
      className="global-search"
      aria-label="Search Legends Rise"
      onKeyDown={(event) => {
        // Keep Tab cycling through controls even in browsers that tab to the address bar.
        if (event.key !== "Tab") return;
        const controls = Array.from(
          event.currentTarget.querySelectorAll<HTMLElement>("input, button"),
        ).filter((control) => control.getClientRects().length);
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.target === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss();
      }}
    >
      <div className="search-panel">
        <div className="search-row">
          <div className="search-field">
            <Search size={19} aria-hidden />
            <input
              className="field-control"
              ref={input}
              role="combobox"
              aria-label="Search Legends Rise"
              placeholder="Search Legends Rise…"
              autoComplete="off"
              spellCheck={false}
              aria-expanded={!!results.length}
              aria-controls="search-results"
              aria-autocomplete="list"
              aria-activedescendant={
                selected ? "search-option-" + active : undefined
              }
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={(event) => {
                if (!selected || event.nativeEvent.isComposing) return;
                if (event.key === "Enter") {
                  event.preventDefault();
                  choose(selected);
                }
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault();
                  const count = Math.min(limit, results.length);
                  setActive(
                    (active + (event.key === "ArrowDown" ? 1 : -1) + count) %
                      count,
                  );
                }
              }}
            />
            {query && (
              <button
                type="button"
                className="button button--tertiary"
                onClick={() => {
                  setQuery("");
                  setActive(0);
                  input.current?.focus();
                }}
              >
                Clear
              </button>
            )}
          </div>
          <button
            type="button"
            className="button button--tertiary"
            aria-label="Close search"
            onClick={onDismiss}
          >
            <X size={22} aria-hidden />
          </button>
        </div>
        <div className="search-row">
          <Dropdown
            type="search"
            startLabel="All Categories"
            selected={category ? categories[category].label : "All Categories"}
            items={[
              { label: "All Categories", onClick: () => filter() },
              ...categoryKeys.map((key, i) => ({
                heading:
                  categories[key].group !==
                  categories[categoryKeys[i - 1]]?.group
                    ? categories[key].group
                    : undefined,
                label: categories[key].label,
                onClick: () => filter(key),
              })),
            ]}
          />
          <span role="status">
            {results.length > 0 &&
              (results.length > limit
                ? `Top ${limit} of ${results.length}`
                : `${results.length} result${results.length === 1 ? "" : "s"}`)}
          </span>
        </div>
        {status && (
          <div className="search-status" role="status">
            {status}
            {failed && (
              <button
                type="button"
                className="button button--secondary"
                onClick={() => {
                  setFailed(false);
                  setAttempt((a) => a + 1);
                  input.current?.focus();
                }}
              >
                Retry
              </button>
            )}
          </div>
        )}
        <div
          ref={list}
          role="listbox"
          aria-label="Search results"
          id="search-results"
          hidden={!results.length}
        >
          {results.slice(0, limit).map((entry, i) => (
            <div
              key={entry.id}
              id={"search-option-" + i}
              role="option"
              aria-selected={active === i}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(entry)}
            >
              <Result entry={entry} pattern={pattern} />
            </div>
          ))}
        </div>
        <footer>
          <span>↑ ↓ Navigate</span>
          <span>Enter Open</span>
          <span>Esc Close</span>
        </footer>
      </div>
    </dialog>,
    document.body,
  );
}
