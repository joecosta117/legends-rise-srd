import { use, useState } from "react";
import { Check, LockKeyhole } from "lucide-react";
import { loadStyles } from "../../character/abilities";
import type { classDetails } from "../../character/classes";
import type { HeroDraft } from "../../character/drafts";
import {
  learnTraining,
  reconcileTraining,
  trainingPlan,
} from "../../character/training";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import AbilityCard from "../../components/AbilityCard";
import Dropdown from "../../components/Dropdown";
import "./talents.scss";

const catalog = loadStyles();
type Style = Awaited<typeof catalog>[number];
const views = ["Eligible", "All", "Acquired"] as const;
type View = (typeof views)[number];
type Option = { style: Style; technique?: Style["techniques"][number] };

export default function TrainingEditor({
  draft,
  details,
  change,
}: {
  draft: HeroDraft;
  details?: ReturnType<typeof classDetails>;
  change: (
    result: ReturnType<typeof reconcileTraining>,
    afterRemoval?: () => void,
  ) => void;
}) {
  const styles = use(catalog);
  const plan = trainingPlan(draft, details);
  const [browse, setBrowse] = useState(false);
  const [styleView, setStyleView] = useState<View>();
  const [techView, setTechView] = useState<View>();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const options = styles.flatMap((style) =>
    style.techniques.map((technique) => ({ style, technique })),
  );
  const known = (style: Style) =>
    plan.styles.find((s) => s.contentId === style.id);
  const acquired = ({ style, technique }: Option) =>
    technique
      ? plan.techniques.find((t) => t.contentId === technique.id)
      : known(style);
  const empty =
    !plan.styles.length && !plan.techniques.length && !plan.remaining.length;
  const clear = () => {
    setFilter("");
    setQuery("");
  };
  function learn(
    { style, technique }: Option,
    mode: "selection" | "train" | "gm" = "selection",
  ) {
    const updated = learnTraining(draft, plan, style, technique?.id, mode);
    change({ updated, lost: [] });
    clear();
    if (!technique) {
      setStyleView("Acquired");
      setTechView("Eligible");
      setFilter(style.id);
    } else setTechView(undefined);
  }
  function collection(tech: boolean) {
    const all: Option[] = tech ? options : styles.map((style) => ({ style }));
    const count = tech ? plan.techniques.length : plan.styles.length;
    const eligible = ({ style }: Option) => plan.offer(style.id, tech);
    const available = all.some((o) => !acquired(o) && eligible(o));
    const selectedView = tech ? techView : styleView;
    const view =
      selectedView ??
      (available
        ? "Eligible"
        : count
          ? "Acquired"
          : browse
            ? "All"
            : "Eligible");
    const setView = tech ? setTechView : setStyleView;
    const results = all.filter(
      (o) =>
        (view === "All" ||
          (view === "Acquired" ? acquired(o) : !acquired(o) && eligible(o))) &&
        (!tech ||
          ((!filter || filter === o.style.id) &&
            (o.technique?.card.name + " " + o.style.name)
              .toLowerCase()
              .includes(query.trim().toLowerCase()))),
    );
    const title = tech ? "Techniques" : "Fighting Styles";
    return (
      <section>
        <h3>{title}</h3>
        <div className="talent-views" role="group" aria-label={"Show " + title}>
          {views.map((v) => (
            <button
              key={v}
              className="button button--secondary"
              aria-pressed={v === view}
              onClick={() => {
                setView(v);
                if (tech) clear();
              }}
            >
              {v}
              {v === "Acquired" ? " (" + count + ")" : ""}
            </button>
          ))}
        </div>
        {tech && (
          <div className="identity training-filter">
            <label>
              <span className="field-label">Search Techniques</span>
              <input
                type="search"
                className="field-control"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <Dropdown
              type="style-filter"
              label="Fighting Style"
              startLabel="All"
              selected={styles.find((s) => s.id === filter)?.name ?? "All"}
              items={[
                { label: "All", onClick: () => setFilter("") },
                ...styles.map((s) => ({
                  label: s.name,
                  onClick: () => setFilter(s.id),
                })),
              ]}
            />
          </div>
        )}
        {!results.length && (
          <p>
            {tech && (filter || query) ? (
              <>
                No matching techniques.{" "}
                <button className="button button--tertiary" onClick={clear}>
                  Clear Filters
                </button>
              </>
            ) : view === "Acquired" ? (
              "Nothing acquired yet."
            ) : tech && !plan.styles.length ? (
              "Learn a fighting style first. Select All to browse."
            ) : (
              "No eligible selections. Select All to plan ahead."
            )}
          </p>
        )}
        {results.map((o) => {
          const { style, technique } = o;
          const name = technique?.card.name ?? style.name;
          const entry = acquired(o);
          const slot = eligible(o);
          const reason =
            tech && !known(style)
              ? "Requires " + style.name
              : tech && plan.outstanding.some((s) => s.eligible)
                ? "Choose from the indicated style"
                : "No selections remaining";

          return (
            <PowerAccordion
              key={technique?.id ?? style.id}
              variant="talent"
              lazy
              title={name}
              actType={technique?.card.actType}
              subtitle={
                technique &&
                !slot?.eligible &&
                !entry?.trainingSlot?.startsWith("style:")
                  ? style.name
                  : undefined
              }
              content={
                technique ? (
                  <AbilityCard {...technique.card} accordion />
                ) : (
                  <div className="choice-body">{style.description}</div>
                )
              }
              footer={
                <>
                  {entry ? (
                    <div>
                      <Check size={16} aria-label="Acquired" />
                      <span>{plan.labelFor(entry)}</span>
                      <button
                        className="button button--tertiary"
                        aria-label={"Remove " + name}
                        onClick={() =>
                          change(
                            reconcileTraining(draft, details, entry.id),
                            () => {
                              clear();
                              setStyleView(undefined);
                              setTechView(undefined);
                            },
                          )
                        }
                      >
                        Remove
                      </button>
                    </div>
                  ) : slot ? (
                    <div>
                      <span>
                        {slot.eligible
                          ? "Included with " + slot.label
                          : slot.label}
                      </span>
                      <button
                        className="button button--secondary"
                        aria-label={"Learn " + name}
                        onClick={() => learn(o)}
                      >
                        Learn
                      </button>
                    </div>
                  ) : (
                    <div>
                      <span className="selection-lock">
                        <LockKeyhole size={14} aria-hidden />
                        {reason}
                      </span>
                    </div>
                  )}
                </>
              }
            />
          );
        })}
      </section>
    );
  }
  const unlearned = options.filter((o) => !acquired(o));
  const newStyles = styles.filter((s) => !known(s)).map((style) => ({ style }));
  const downtime = plan.slots.find((s) => s.downtime);
  return (
    <div className="talent-editor training-editor">
      <div className="allowance" role="status">
        <strong>
          {empty
            ? "No fighting style or technique selections available"
            : plan.outstanding.length
              ? plan.outstanding.length +
                " selection" +
                (plan.outstanding.length === 1 ? "" : "s") +
                " remaining"
              : "No selections remaining"}
        </strong>
        {plan.outstanding.map((s) => (
          <div key={s.id}>
            {s.eligible
              ? "Choose 1 " + s.label + " technique"
              : s.kind === "Fighting style"
                ? s.label
                : s.label + " · " + s.kind}
          </div>
        ))}
        {plan.styles.length > 0 && (
          <div>Styles · {plan.styles.map((s) => s.name).join(", ")}</div>
        )}
        {plan.techniques.length > 0 && (
          <div>
            Techniques ·{" "}
            {options
              .filter(acquired)
              .map((o) => o.technique.card.name)
              .join(", ")}
          </div>
        )}
      </div>
      {empty && !browse ? (
        <button
          className="button button--secondary browse-talents"
          onClick={() => setBrowse(true)}
        >
          Browse Fighting Styles and Techniques
        </button>
      ) : (
        <>
          {collection(false)}
          {collection(true)}
        </>
      )}
      {(!!plan.styles.length || downtime) && (
        <InfoAccordion
          title="Downtime Training"
          content={
            <>
              <p>
                Record a completed Train activity. Resolve the roll and any gold
                cost at the table.
              </p>
              {downtime && (
                <Grant
                  title={downtime.label + " · Fighting Style"}
                  options={newStyles}
                  action="Record Style"
                  grant={(o) => learn(o, "train")}
                />
              )}
              <Grant
                title="Technique From a Known Style"
                options={unlearned.filter((o) => known(o.style))}
                action="Record Technique"
                grant={(o) => learn(o, "train")}
              />
            </>
          }
        />
      )}
      <InfoAccordion
        title="GM-Approved Exceptions"
        content={
          <>
            <p>
              Grant a style or technique without spending a selection. A granted
              style includes one technique choice.
            </p>
            <Grant
              title="Extra Fighting Style"
              options={newStyles}
              action="Grant Style"
              grant={(o) => learn(o, "gm")}
            />
            <Grant
              title="Extra Technique"
              options={unlearned}
              action="Grant Technique"
              grant={(o) => learn(o, "gm")}
            />
          </>
        }
      />
    </div>
  );
}

function Grant({
  title,
  options,
  action,
  grant,
}: {
  title: string;
  options: Option[];
  action: string;
  grant: (o: Option) => void;
}) {
  const [id, setId] = useState("");
  const label = (o: Option) =>
    o.style.name + (o.technique ? " · " + o.technique.card.name : "");
  const selected = options.find((o) => label(o) === id);
  if (!options.length) return <p>{title} · None available</p>;
  return (
    <div className="talent-grant">
      <Dropdown
        label={title}
        type={action.toLowerCase().replace(" ", "-")}
        selected={selected ? id : "Choose"}
        startLabel="Choose"
        items={options.map((o) => ({
          label: label(o),
          onClick: () => setId(label(o)),
        }))}
      />
      <button
        className="button button--secondary"
        disabled={!selected}
        onClick={() => {
          if (selected) grant(selected);
          setId("");
        }}
      >
        {action}
      </button>
    </div>
  );
}
