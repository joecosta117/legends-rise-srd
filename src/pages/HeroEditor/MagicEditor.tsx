import { use, useState, type ReactNode } from "react";
import { Check, LockKeyhole } from "lucide-react";
import { entries } from "../BattleSpells/traditions";
import { rituals } from "../../content/spells/rituals";
import { displayName } from "../../content/classStats";
import { acquiredExperiences, type HeroDraft } from "../../character/drafts";
import { resolveHero } from "../../character/resolve";
import { loadClass } from "../../character/abilities";
import {
  applyClass,
  featureName,
  type classDetails,
} from "../../character/classes";
import { magicPlan, learnMagic, reconcileMagic } from "../../character/magic";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import AbilityCard from "../../components/AbilityCard";
import Dropdown from "../../components/Dropdown";
import SelectionGrant from "./SelectionGrant";
import TierGroups from "./TierGroups";
import "./talents.scss";

type Option = {
  id: string;
  name: string;
  tradition?: string;
  tier?: number;
  actType?: string;
  content: ReactNode;
};
const traditions: Option[] = entries.map(
  ({ id, title, description, tiers }) => ({
    id,
    name: title,
    content: (
      <div className="choice-body">
        {description}
        <p>
          {tiers
            .flat()
            .map((s) => s.name)
            .join(" · ")}
        </p>
      </div>
    ),
  }),
);
const spells: Option[] = entries.flatMap(({ id, tiers }) =>
  tiers.flat().map(({ definition, spell }) => ({
    id: definition.id,
    name: definition.name,
    tradition: id,
    tier: definition.tier,
    actType: definition.actionType,
    content: spell,
  })),
);
const studies: Option[] = rituals.map(
  ({ id, card: { name, actType, ...card } }) => ({
    id,
    name,
    actType,
    content: <AbilityCard {...card} accordion />,
  }),
);
const collections = {
  "Magic Traditions": traditions,
  "Battle Spells": spells,
  Rituals: studies,
};
type Collection = keyof typeof collections;
type View = "All" | "Eligible" | "Acquired";
const label = (o: Option) =>
  o.tradition
    ? displayName(o.tradition) + " · " + o.name + " · Tier " + o.tier
    : o.name;
export default function MagicEditor({
  draft,
  details,
  change,
}: {
  draft: HeroDraft;
  details?: ReturnType<typeof classDetails>;
  change: (
    result: ReturnType<typeof reconcileMagic>,
    afterRemoval?: () => void,
  ) => void;
}) {
  const plan = magicPlan(draft, details);
  const owner =
    details && draft.classChoice
      ? use(loadClass(draft.classChoice.id))
      : undefined;
  const { d: ancestry, active: relics } = use(resolveHero(draft));
  const [browse, setBrowse] = useState(false);
  const [views, setViews] = useState<Partial<Record<Collection, View>>>({});
  const [filter, setFilter] = useState("");
  const [tier, setTier] = useState("");
  const [query, setQuery] = useState("");
  const [browseRituals, setBrowseRituals] = useState(false);
  const [study, setStudy] = useState(false);
  const experiences = acquiredExperiences(draft);
  const canStudy = plan.tier === 3 && !!experiences.length;
  const acquired = (o: Option) => plan.groups.has(o.id) || plan.known.has(o.id);
  const empty =
    !plan.remaining &&
    !plan.groups.size &&
    !spells.some(acquired) &&
    !studies.some(acquired) &&
    !plan.train &&
    !canStudy;
  const clear = () => {
    setFilter("");
    setQuery("");
    setTier("");
  };
  function reset() {
    clear();
    setViews({});
  }
  function learn(
    o: Option,
    mode: Parameters<typeof learnMagic>[3] = "selection",
  ) {
    const updated = learnMagic(draft, plan, o.id, mode);
    change({ updated, lost: [] });
    reset();
    if (traditions.includes(o)) {
      setViews({ "Magic Traditions": "Acquired", "Battle Spells": "Eligible" });
      setFilter(o.id);
    }
    if (studies.includes(o)) {
      setViews({ Rituals: "Acquired" });
      setStudy(false);
    }
  }
  function revise(next: HeroDraft, remove?: string) {
    const result = reconcileMagic(next, details, remove);
    if (next.classChoice && owner && result.lost.length) {
      const checked = applyClass(
        result.updated,
        next.classChoice,
        owner,
        ancestry,
        next.level,
        owner,
        undefined,
        undefined,
        relics,
      );
      result.updated = checked.updated;
      result.lost.push(...checked.lost);
    }
    change(result, reset);
  }
  function associate(ids: string[]) {
    const choice = draft.classChoice;
    if (choice)
      revise({
        ...draft,
        classChoice: { ...choice, picks: { ...choice.picks, faith: ids } },
      });
  }
  function collection(title: Collection) {
    const options = collections[title];
    const battle = options === spells;
    const ritual = options === studies;
    const count = options.filter(acquired).length;
    const eligible = (o: Option) =>
      !acquired(o) && (ritual ? canStudy : !!plan.offer(o.id));
    const view =
      views[title] ??
      (options.some(eligible)
        ? "Eligible"
        : count
          ? "Acquired"
          : browse
            ? "All"
            : "Eligible");
    const results = options.filter(
      (o) =>
        (view === "All" || (view === "Eligible" ? eligible(o) : acquired(o))) &&
        (!battle ||
          ((!filter || filter === o.tradition) &&
            (!tier || tier === String(o.tier)) &&
            o.name.toLowerCase().includes(query.trim().toLowerCase()))),
    );
    function renderCard(o: Option) {
      const slot = plan.offer(o.id);
      const saved =
        plan.groups.get(o.id) ??
        plan.spells.filter((s) => s.contentId === o.id);
      const removable = saved.find((s) => s.magicSlot);
      const reason = ritual
        ? "Requires tier 3 and a relevant experience"
        : o.tradition && !plan.groups.has(o.tradition)
          ? "Requires " + displayName(o.tradition)
          : o.tier !== undefined && o.tier > plan.tier
            ? "Requires tier " + o.tier
            : plan.outstanding.length
              ? "Outside remaining tier or tradition choices"
              : "No selections remaining";
      const origin = ancestry?.abilities.find(
        (a) => "contentId" in a && a.contentId === o.id,
      );
      const ancestryLabel =
        origin && draft.sources.find((s) => s.id === origin.sourceId)?.name;
      return (
        <PowerAccordion
          key={o.id}
          variant="talent"
          lazy
          title={o.name}
          actType={o.actType}
          subtitle={
            o.tradition && displayName(o.tradition) + " · Tier " + o.tier
          }
          content={o.content}
          footer={
            acquired(o) ? (
              <div>
                <Check size={16} aria-label="Acquired" />
                <span>
                  {[...saved.map(plan.labelFor), ancestryLabel]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
                {removable && (
                  <button
                    className="button button--tertiary"
                    aria-label={"Remove " + o.name}
                    onClick={() => revise(draft, removable.id)}
                  >
                    Remove
                  </button>
                )}
              </div>
            ) : eligible(o) ? (
              <div>
                <span>
                  {slot?.tier === 0
                    ? "Included with " + displayName(o.tradition ?? "")
                    : (slot?.label ?? "Ritual study")}
                </span>
                <button
                  className="button button--secondary"
                  aria-label={"Learn " + o.name}
                  disabled={ritual && !study}
                  onClick={() => learn(o, ritual ? "study" : "selection")}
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
            )
          }
        />
      );
    }
    if (ritual && !canStudy && !count && !browseRituals)
      return (
        <section>
          <h3>Rituals</h3>
          <p className="ritual-intro">
            Learning a ritual requires tier 3, a magically relevant experience
            and study of the instructions.
          </p>
          <button
            className="button button--secondary"
            onClick={() => {
              setBrowseRituals(true);
              setViews({ ...views, Rituals: "All" });
            }}
          >
            Browse Rituals
          </button>
        </section>
      );
    return (
      <section>
        <h3>{title}</h3>
        {ritual && (
          <>
            <p>
              At tier 3, learn a ritual by studying its instructions with a
              magically relevant experience. Resolve casting at the table.
            </p>
            {canStudy && (
              <label>
                <input
                  type="checkbox"
                  checked={study}
                  onChange={(e) => setStudy(e.target.checked)}
                />{" "}
                I studied the instructions and have a relevant experience (
                {experiences.join(", ")}).
              </label>
            )}
          </>
        )}
        <div className="talent-views" role="group" aria-label={"Show " + title}>
          {(["Eligible", "All", "Acquired"] as const).map((v) => (
            <button
              key={v}
              className="button button--secondary"
              aria-pressed={view === v}
              onClick={() => {
                setViews({ ...views, [title]: v });
                if (battle) clear();
              }}
            >
              {v}
              {v === "Acquired" ? " (" + count + ")" : ""}
            </button>
          ))}
        </div>
        {battle && (
          <div className="identity training-filter">
            <label>
              <span className="field-label">Search Battle Spells</span>
              <input
                type="search"
                className="field-control"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <Dropdown
              type="tradition-filter"
              label="Tradition"
              selected={displayName(filter) || "All"}
              startLabel="All"
              items={["", ...entries.map((e) => e.id)].map((id) => ({
                label: displayName(id) || "All",
                onClick: () => setFilter(id),
              }))}
            />
            <Dropdown
              type="spell-tier"
              label="Tier"
              selected={tier || "All"}
              startLabel="All"
              items={["", "0", "1", "2", "3"].map((id) => ({
                label: id || "All",
                onClick: () => setTier(id),
              }))}
            />
          </div>
        )}
        {!results.length && (
          <p>
            {battle && (query || tier || filter) ? (
              <>
                No matching spells.{" "}
                <button className="button button--tertiary" onClick={clear}>
                  Clear Filters
                </button>
              </>
            ) : view === "Acquired" ? (
              "Nothing acquired yet."
            ) : (
              "No eligible selections. Select All to browse."
            )}
          </p>
        )}
        {battle ? (
          <TierGroups items={results} tierOf={(o) => o.tier!} showMana>
            {renderCard}
          </TierGroups>
        ) : (
          results.map(renderCard)
        )}
      </section>
    );
  }
  function grant(
    options: Option[],
    title: string,
    action: string,
    mode: "gm" | "train",
  ) {
    return (
      <SelectionGrant
        label={label}
        title={title}
        action={action}
        options={options.filter((o) => !acquired(o))}
        grant={(o) => learn(o, mode)}
      />
    );
  }
  return (
    <div className="talent-editor training-editor">
      <div className="allowance" role="status">
        <strong>
          {empty
            ? "No magic selections available"
            : plan.remaining +
              " selection" +
              (plan.remaining === 1 ? "" : "s") +
              " remaining"}
        </strong>
        {plan.faithRemaining > 0 && (
          <div>Choose {plan.faithRemaining} faith associations</div>
        )}
        <LearningChoices plan={plan} details={details} />
        {!!plan.groups.size && (
          <div>
            Known traditions ·{" "}
            {[...plan.groups.keys()].map(displayName).join(", ")}
          </div>
        )}
        {[spells, studies].map(
          (list, i) =>
            list.some(acquired) && (
              <div key={i}>
                {i ? "Rituals" : "Spells"} ·{" "}
                {list
                  .filter(acquired)
                  .map((o) => o.name)
                  .join(", ")}
              </div>
            ),
        )}
      </div>
      {!!plan.faithCount && (
        <>
          <h3>Faith Associations</h3>
          <p>
            Agree on {plan.faithCount} traditions with your GM. Association
            alone doesn’t teach a tradition.
          </p>
          {plan.faith.map((id) => (
            <button
              key={id}
              className="button button--tertiary"
              onClick={() => associate(plan.faith.filter((t) => t !== id))}
            >
              Remove {displayName(id)}
            </button>
          ))}
          {plan.faith.length < plan.faithCount && (
            <SelectionGrant
              title="Associated Tradition"
              action="Associate"
              label={label}
              options={traditions.filter((o) => !plan.faith.includes(o.id))}
              grant={(o) => associate([...plan.faith, o.id])}
            />
          )}
        </>
      )}
      {empty && !browse ? (
        <button
          className="button button--secondary browse-talents"
          onClick={() => setBrowse(true)}
        >
          Browse Magic
        </button>
      ) : (
        <>
          {collection("Magic Traditions")}
          {collection("Battle Spells")}
          {collection("Rituals")}
        </>
      )}
      {(!!plan.groups.size || plan.train) && (
        <InfoAccordion
          title="Downtime Training"
          content={
            <>
              <p>
                Record a successful Train activity. Handle costs and rolls at
                the table.
              </p>
              {plan.train &&
                grant(
                  traditions,
                  "Spell Learner · Tradition",
                  "Record Tradition",
                  "train",
                )}
              {grant(
                spells.filter(
                  (o) => plan.groups.has(o.tradition!) && o.tier! <= plan.tier,
                ),
                "Known Tradition · Battle Spell",
                "Record Spell",
                "train",
              )}
            </>
          }
        />
      )}
      <InfoAccordion
        title="GM-Approved Exceptions"
        content={
          <>
            <p>
              Grant an extra selection without spending an opportunity. A
              tradition includes its tier 0 choice.
            </p>
            {grant(traditions, "Extra Tradition", "Grant Tradition", "gm")}
            {grant(spells, "Extra Battle Spell", "Grant Spell", "gm")}
            {grant(studies, "Extra Ritual", "Grant Ritual", "gm")}
          </>
        }
      />
    </div>
  );
}

type Plan = ReturnType<typeof magicPlan>;
type Choice = Plan["outstanding"][number];

function poolLabel(choice: Choice) {
  if (choice.excluded?.length)
    return "Excludes " + choice.excluded.map(displayName).join(", ") + ".";
  if (choice.eligible?.length)
    return (
      "Allowed traditions · " + choice.eligible.map(displayName).join(", ")
    );
}

function LearningChoices({
  plan,
  details,
}: {
  plan: Plan;
  details?: ReturnType<typeof classDetails>;
}) {
  const feature = details?.features.find((f) => f.magic);
  const flexible = plan.outstanding.filter(
    (s) => s.kind === "Spell or tradition",
  );
  const fixed = plan.outstanding.filter((s) => s.kind !== "Spell or tradition");
  const prerequisite = plan.faithCount
    ? "Choose a faith association first."
    : "Complete the prerequisite in Class and Subclass.";
  function instruction(s: Choice) {
    if (s.eligible?.length === 0) return prerequisite;
    if (s.kind === "Tradition") return "Learn 1 magic tradition.";
    const only =
      s.eligible?.length === 1 ? displayName(s.eligible[0]) + " " : "";
    if (s.exact) return "Choose 1 tier " + s.tier + " " + only + "spell.";
    const pool = s.anyTradition
      ? " from any tradition"
      : only
        ? ""
        : " from a known tradition";
    return (
      "Choose 1 " +
      only +
      "battle spell" +
      pool +
      ", up to tier " +
      s.tier +
      "."
    );
  }
  return (
    <>
      {fixed.map((s) => {
        const grant = plan.traditions.find((t) => "zero:" + t.id === s.id);
        const source = grant
          ? plan.labelFor(grant)
          : !s.id.startsWith("archetype.") &&
              feature &&
              s.kind === "Battle spell" &&
              s.eligible?.length === 1
            ? featureName(feature)
            : s.label;
        const pool =
          s.kind === "Tradition" &&
          (!s.eligible || s.eligible !== feature?.magic?.firstTraditions)
            ? poolLabel(s)
            : undefined;
        return (
          <div className="magic-choice" key={s.id}>
            {instruction(s)}
            <small>{source}</small>
            {pool && <small>{pool}</small>}
          </div>
        );
      })}
      {!!flexible.length && (
        <div className="magic-choice">
          {flexible[0].eligible?.length === 0
            ? prerequisite
            : flexible.length === 1
              ? "Learn a magic tradition or battle spell."
              : "Learn a magic tradition or battle spell for each selection."}
          {flexible.map((s) => (
            <small className="magic-limit" key={s.id}>
              <span>{s.label}</span>
              <span>Up to tier {s.tier}</span>
            </small>
          ))}
          {poolLabel(flexible[0]) && <small>{poolLabel(flexible[0])}</small>}
        </div>
      )}
    </>
  );
}
