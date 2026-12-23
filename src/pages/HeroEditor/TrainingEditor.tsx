import SelectionGrant from "./SelectionGrant";
import { use, useState } from "react";
import { Check, LockKeyhole } from "lucide-react";
import { loadStyles } from "../../character/abilities";
import type { classDetails } from "../../character/classes";
import type { HeroDraft } from "../../character/drafts";
import {
  learnTraining,
  reconcileTraining,
  type trainingPlan,
} from "../../character/training";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import AbilityCard from "../../components/AbilityCard";
import Dropdown from "../../components/Dropdown";
import { views as tabs, useLearningCards, initialView } from "./learningViews";
import "./talents.scss";

const catalog = loadStyles();
type Style = Awaited<typeof catalog>[number];
type Option = { style: Style; technique?: Style["techniques"][number] };

export default function TrainingEditor({
  draft,
  details,
  plan,
  change,
}: {
  draft: HeroDraft;
  details?: ReturnType<typeof classDetails>;
  plan: ReturnType<typeof trainingPlan>;
  change: (result: ReturnType<typeof reconcileTraining>) => void;
}) {
  const styles = use(catalog);

  const cardState = useLearningCards();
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
    !plan.styles.length &&
    !plan.techniques.length &&
    !plan.remaining.length &&
    !plan.alternatives.length;
  const [browse, setBrowse] = useState(!empty);
  const styleOptions: Option[] = styles.map((style) => ({ style }));
  const eligible = ({ style, technique }: Option) =>
    plan.offer(style.id, !!technique);
  const available = (o: Option) => !acquired(o) && !!eligible(o);
  const [styleView, setStyleView] = useState(() =>
    initialView(styleOptions, available, acquired, empty),
  );
  const [techView, setTechView] = useState(() =>
    initialView(options, available, acquired, empty),
  );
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
  }
  function collection(tech: boolean) {
    const all = tech ? options : styleOptions;
    const count = tech ? plan.techniques.length : plan.styles.length;
    const view = tech ? techView : styleView;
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
          {tabs.map((v) => (
            <button
              key={v}
              className="button button--secondary"
              aria-pressed={v === view}
              onClick={() => setView(v)}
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
              {...cardState(technique?.id ?? style.id)}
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
                      {!entry.id.startsWith("path:") && (
                        <button
                          className="button button--tertiary"
                          aria-label={"Remove " + name}
                          onClick={() =>
                            change(reconcileTraining(draft, details, entry.id))
                          }
                        >
                          Remove
                        </button>
                      )}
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
                        aria-label={
                          plan.alternatives.includes(slot)
                            ? "Spend Class Talent to Learn " + name
                            : "Learn " + name
                        }
                        onClick={() => learn(o)}
                      >
                        {plan.alternatives.includes(slot)
                          ? "Spend Class Talent"
                          : "Learn"}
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
        {plan.alternatives.map((s) => (
          <div key={s.id}>
            {s.label} · Spend here on a fighting style or technique instead of a
            class talent.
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

function Grant(props: {
  title: string;
  options: Option[];
  action: string;
  grant: (o: Option) => void;
}) {
  return (
    <SelectionGrant
      {...props}
      label={(o) =>
        o.style.name + (o.technique ? " · " + o.technique.card.name : "")
      }
    />
  );
}
