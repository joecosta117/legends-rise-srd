import { DualChoices } from "./DualChoices";
import { Link } from "react-router-dom";
import UpgradeEditor from "./UpgradeEditor";
import { selections, type Selection } from "../../character/archetypes";
import { themeGroups } from "../../character/themeTalents";
import { talentName } from "../../character/talents";
import { Fragment, use } from "react";
import { Check, ChevronDown, LockKeyhole, CircleDashed } from "lucide-react";
import type { PublishedClass } from "../../content/classes/types";
import { alignmentLimit } from "../../character/inventory";
import { resolveHero } from "../../character/resolve";
import { classIds, loadClass } from "../../character/abilities";
import {
  applyClass,
  currentClass,
  featureName,
  classPicks,
  pickName,
  opportunities,
} from "../../character/classes";
import type { HeroDraft } from "../../character/drafts";
import type { ClassChoice } from "../../character/model";
import { displayName, trainingValue } from "../../content/classStats";
import { starterBuilds } from "../../character/starterBuilds";
import {
  ClassComplexity,
  ComplexityInfo,
} from "../../components/ClassComplexity";
import { PublishedFeature } from "../../components/ClassHeader/PublishedFeature";
import { AbilityTalent } from "../../components/Accordion/AbilityTalent";
import { InfoAccordion } from "../../components/Accordion/InfoAccordion";
import Dropdown from "../../components/Dropdown";
import "./class.scss";

type Props = {
  followUp: boolean;
  changeBuild?: () => void;
  builds?: {
    selection?: string;
    changingBuild: boolean;
    choose: (selection: string) => void;
    busy: boolean;
  };
  removeUpgrade: (name: string, commit: () => void) => void;
  changePaths: (roots: Selection[], title: string) => void;
  draft: HeroDraft;
  select: (choice: ClassChoice) => void;
  save: (hero: HeroDraft) => void;
};
function BuildChoices({
  owner,
  builds,
}: {
  owner: PublishedClass;
  builds: NonNullable<Props["builds"]>;
}) {
  const options = [
    ...starterBuilds
      .filter((b) => b.classId === owner.id)
      .map((b) => ({
        id: b.subclassId,
        title: b.title,
        subclass: owner.subclasses.find((s) => s.id === b.subclassId)?.name,
        description: b.description,
      })),
    {
      id: "custom",
      title: "Custom Build",
      subclass: undefined,
      description: builds.changingBuild
        ? "Keep your selections and continue editing them yourself."
        : "Choose your own subclass, equipment and abilities.",
    },
  ];
  return (
    <fieldset className="build-choices" disabled={builds.busy}>
      <legend>Choose a Build</legend>
      <div className="build-options">
        {options.map(({ id, title, subclass, description }) => (
          <label key={id}>
            <input
              type="radio"
              name="build"
              value={id}
              checked={builds.selection === id}
              onChange={() => builds.choose(id)}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.currentTarget.click();
              }}
              aria-labelledby={id + "-title"}
              aria-describedby={id + "-description"}
            />
            <span>
              <strong id={id + "-title"}>{title}</strong>
              <span id={id + "-description"}>
                {subclass && <small>{subclass}</small>}
                {description}
              </span>
            </span>
          </label>
        ))}
      </div>
      <small>All starter builds can be customized.</small>
    </fieldset>
  );
}

function CompareSubclasses({
  owner,
  choice,
  select,
}: Pick<Props, "select"> & { owner: PublishedClass; choice: ClassChoice }) {
  return (
    <InfoAccordion
      title="Compare Subclasses"
      content={owner.subclasses.map((s) => {
        const selected = s.id === choice.subclassId;
        return (
          <div
            className="subclass-option"
            key={s.id}
            aria-current={selected ? "true" : undefined}
          >
            <div className="subclass-name">
              <h4>
                {s.name} · {s.subtitle}
              </h4>
              {selected && (
                <span>
                  <Check size={16} aria-hidden />
                  Selected
                </span>
              )}
            </div>
            {s.description}
            {!selected && (
              <>
                <div className="actions">
                  <button
                    type="button"
                    className="button button--primary"
                    onClick={() => select({ ...choice, subclassId: s.id })}
                  >
                    Choose {s.name}
                  </button>
                </div>
                <details>
                  <summary>
                    <ChevronDown size={17} aria-hidden />
                    Preview {s.name} Features
                  </summary>
                  <div className="class-rules">
                    {s.features.map((f) => (
                      <div key={f.id}>
                        {!f.levelHeading && <small>Level {f.level}</small>}
                        <PublishedFeature entry={f} subclass />
                      </div>
                    ))}
                  </div>
                </details>
              </>
            )}
          </div>
        );
      })}
    />
  );
}

export default function ClassEditor({
  followUp,
  changeBuild,
  builds,
  draft,
  select,
  save,
  changePaths,
  removeUpgrade,
}: Props) {
  const choice = currentClass(draft);
  const {
    d: ancestry,
    defense: { owner, classDetails: d },
    active: relics,
    hero,
    progression,
  } = use(resolveHero(draft));
  const ids = classIds();
  const single =
    choice && !choice.dual && owner ? use(loadClass(choice.id)) : undefined;
  if (single && builds?.changingBuild)
    return (
      <div className="class-editor">
        <BuildChoices owner={single} builds={builds} />
      </div>
    );
  const equipment =
    single ??
    owner?.members?.find((m) => m.id === choice?.dual?.equipmentClassId);
  const sub = d?.sub;
  const preview = single && builds && builds.selection !== "custom";
  const weapons = draft.sheet?.equipment.weapons;
  const picks = d && choice ? classPicks(d, choice, draft.level, weapons) : [];
  const upcoming =
    d?.all.filter(
      (f) => f.level > draft.level && !d.subclassGrants.includes(f),
    ) ?? [];
  const maximum = hero?.resources;
  const labels = new Map(d?.features.map((f) => [f.id, featureName(f)]));
  for (const { key, talent } of [
    ...(d?.acquired ?? []),
    ...(d?.themeAcquired ?? []),
  ])
    labels.set(key, talentName(talent));
  function updatePick(key: string, values: string[]) {
    if (!owner || !choice) return;
    const next = { ...choice, picks: { ...choice.picks, [key]: values } };
    if (
      key === d?.elementFeature?.id ||
      d?.features.some((f) => f.id === key && f.origin)
    ) {
      select(next);
      return;
    }
    const result = applyClass(
      draft,
      next,
      owner,
      ancestry,
      draft.level,
      owner,
      undefined,
      undefined,
      relics,
    );
    if (result.lost.length || result.affected.length) select(next);
    else save(result.updated);
  }
  // A guided return brings the existing choices ahead of the class reference.
  const fields = picks.map(({ feature: f, list, count, values, status }) => {
    const indicator = status && (
      <span role="status" className="choice-status">
        <CircleDashed size={15} aria-hidden />
        {status}
      </span>
    );
    const label = featureName(f);
    const update = (values: string[]) => updatePick(f.id, values);
    if (f.faithTraditions)
      return (
        <label className="class-pick" key={f.id}>
          <span className="field-label">
            Divine Origin · Deity, Cause or Belief {indicator}
          </span>
          <input
            className="field-control"
            value={values[0] ?? ""}
            onChange={(e) => update(e.target.value ? [e.target.value] : [])}
          />
        </label>
      );
    if (!list) return null;
    if (!list.length)
      return (
        <p key={f.id}>
          {indicator} Choose your arcane weapon once you have a weapon in your
          inventory.
        </p>
      );
    const name = (id: string) => pickName(f, id, weapons);
    return count === 1 && values.length <= 1 ? (
      <div key={f.id} className="class-pick single-choice">
        <Dropdown
          type={f.id.slice(f.id.lastIndexOf(".") + 1)}
          label={label}
          startLabel="Choose One"
          selected={values[0] ? name(values[0]) : "Choose One"}
          items={list.map((v) => ({
            label: name(v),
            onClick: () => update([v]),
          }))}
        />
        {indicator}
      </div>
    ) : (
      <fieldset key={f.id}>
        <legend>
          {label} · {values.length} / {count} {indicator}
        </legend>
        {list.map((v) => (
          <label key={v}>
            <input
              type="checkbox"
              checked={values.includes(v)}
              disabled={values.length >= count && !values.includes(v)}
              onChange={(e) =>
                update(
                  e.target.checked
                    ? [...values, v]
                    : values.filter((x) => x !== v),
                )
              }
            />
            {name(v)}
          </label>
        ))}
        {values.length > count && (
          <p>Review the selections above your current allowance.</p>
        )}
      </fieldset>
    );
  });
  return (
    <div className="class-editor">
      {followUp && fields}
      <DualChoices
        draft={draft}
        choice={choice}
        members={owner?.members}
        details={d}
        save={save}
        select={select}
      />
      {!choice?.dual && !draft.dualSetup && (
        <div className="class-fields">
          <Dropdown
            type="class"
            label="Class"
            startLabel="Choose Class"
            selected={owner?.name ?? "Choose Class"}
            items={ids.map((id) => ({
              label: displayName(id),
              onClick: () => {
                if (id !== choice?.id) select({ id, picks: {} });
              },
            }))}
          />
          {single && builds && <BuildChoices owner={single} builds={builds} />}
          {!preview && owner && choice && (
            <Dropdown
              type="subclass"
              label="Subclass"
              startLabel="Choose Subclass"
              selected={sub?.name ?? "Choose Subclass"}
              items={owner.subclasses.map((s) => ({
                label: s.name,
                onClick: () => {
                  if (s.id !== choice.subclassId)
                    select({ ...choice, subclassId: s.id });
                },
              }))}
            />
          )}
          {changeBuild && (
            <button className="button button--secondary" onClick={changeBuild}>
              Change Build
            </button>
          )}
        </div>
      )}
      {draft.notes.class && (
        <p className="class-summary previous-notes">
          Previous notes · {draft.notes.class}
        </p>
      )}
      {choice && (!owner || (choice.subclassId && !sub)) && (
        <p role="alert">
          This saved class or subclass is unavailable. Its data is preserved
          until you choose a replacement.
        </p>
      )}
      {!preview && !draft.dualSetup && owner && choice && d && (
        <>
          {(owner.members ?? (single ? [single] : [])).map((member) => (
            <Fragment key={member.id}>
              <div className="class-rating">
                <h3>
                  {single ? (
                    member.name
                  ) : (
                    <Link
                      target="_blank"
                      rel="noreferrer"
                      to={"/classes/" + member.id.slice(6)}
                    >
                      {member.name}
                    </Link>
                  )}
                </h3>
                <span>
                  Complexity <ClassComplexity name={member.name} />
                  <ComplexityInfo />
                </span>
              </div>
              {member.description}
              {single?.origins && (
                <div className="class-rules">{single.origins}</div>
              )}
            </Fragment>
          ))}
          <div className="class-summary">
            <strong>
              Level {draft.level} · Tier {d.tier} · Proficiency{" "}
              {progression.proficiencyBonus >= 0 ? "+" : ""}
              {progression.proficiencyBonus}
            </strong>
            <div>
              <b>Themes</b>{" "}
              {themeGroups(draft.sources)
                .map((g) => g.theme.name)
                .join(", ") ||
                (choice.dual ? "None selected" : "Choose a subclass")}
            </div>
            <div>
              <b>Class start</b> {d.classHP} HP · {d.classRecoveries} recoveries
            </div>
            <div>
              <b>Maximums</b> {maximum?.maxHP} HP · {maximum?.recoveries}{" "}
              recoveries
              {maximum?.mana !== undefined && (
                <>
                  {" "}
                  · <span>{maximum.mana} mana</span>
                </>
              )}
            </div>
            <div>
              <b>Base defenses</b> Guard {d.guard} · Spirit {d.spirit}
            </div>
            <div>
              <b>Relic limit</b> {alignmentLimit(draft, d, relics)}
            </div>
            {d.counters.map((c) => (
              <div key={c.id}>
                <b>Resource</b> {c.label}
              </div>
            ))}
            <div>
              <b>Published armor training</b> {trainingValue(d.armorTraining)}
            </div>
            <div>
              <b>Published weapon training</b> {trainingValue(d.weaponTraining)}
            </div>
            {d.startingHeroPoints > 1 && (
              <div>
                <b>Starting hero points</b> {d.startingHeroPoints}
              </div>
            )}
            {d.nightVision && <div>Night Vision</div>}
            {d.speed > 1 && <div>All speeds +{d.speed - 1}</div>}
            <small>
              Maximums include adjustments. Base defenses exclude ancestry,
              equipment, adjustments and overrides.
            </small>
          </div>
          {(single || sub) && <h3>{sub?.name ?? "Subclass"}</h3>}
          {sub ? (
            <>
              <h4>{sub.subtitle}</h4>
              {sub.description}
            </>
          ) : (
            single?.subclassIntro
          )}
          {single && (
            <CompareSubclasses
              owner={single}
              key={owner.id}
              choice={choice}
              select={select}
            />
          )}
          {d.performanceSlots.length > 0 && (
            <div className="performances">
              <h3>{owner.reference?.name ?? "Bardic Performances"}</h3>
              {d.features
                .filter((f) =>
                  d.performanceSlots.some((slot) => slot.key === f.grantedBy),
                )
                .map((f) => (
                  <p key={f.id}>
                    Automatically granted · <b>{featureName(f)}</b>
                  </p>
                ))}
              {d.performanceSlots.map(({ key, index, name, selected }, i) => {
                const available = d.performances.filter(
                  (p) => p === selected || !d.known.has(p.id),
                );
                return (
                  <div
                    key={key + ":" + index}
                    className="class-pick single-choice"
                  >
                    {available.length ? (
                      <Dropdown
                        label={name + " · Choice " + (i + 1)}
                        type={"performance-" + (i + 1)}
                        startLabel="Choose Performance"
                        selected={selected?.card.name ?? "Choose Performance"}
                        items={available.map((p) => ({
                          label: p.card.name,
                          onClick: () => {
                            const picks = [...(choice.picks[key] ?? [])];
                            picks[index] = p.id;
                            updatePick(key, picks);
                          },
                        }))}
                      />
                    ) : (
                      <p>All published performances are known.</p>
                    )}
                    {!selected && available.length > 0 && (
                      <span role="status" className="choice-status">
                        <CircleDashed size={15} aria-hidden />
                        Choice needed
                      </span>
                    )}
                  </div>
                );
              })}
              {d.performances.map((p) => (
                <AbilityTalent key={p.id} {...p.card} />
              ))}
            </div>
          )}
          {[
            ...d.damageChoices.map((p) => ({
              ...p,
              label: "Deity Damage Type",
              type: "deity-damage",
            })),
            ...d.summonChoices.map((p, index) => ({
              ...p,
              type: "summon-choice-" + index,
            })),
          ].map(({ key, name, label, type, value, options }) => (
            <div key={key} className="class-pick single-choice">
              <Dropdown
                type={type}
                label={name + " · " + label}
                startLabel="Choose One"
                selected={value ? displayName(value) : "Choose One"}
                items={options.map((label) => ({
                  label: displayName(label),
                  onClick: () => updatePick(key, [label]),
                }))}
              />
              {!value && (
                <span role="status" className="choice-status">
                  <CircleDashed size={15} aria-hidden />
                  Choice needed
                </span>
              )}
            </div>
          ))}
          {d.pathfinders.map(({ key, name, options, value }, index) => {
            const labels = {
              creatureTypes: "Monster Bestiary +" + options.creatureTypes,
              environments: "Favored Environment +" + options.environments,
            };
            return (
              <div key={key} className="class-pick">
                <Dropdown
                  type={"pathfinder-" + index}
                  label={name + " · Choice " + (index + 1)}
                  startLabel="Choose Benefit"
                  selected={
                    value === "creatureTypes" || value === "environments"
                      ? labels[value]
                      : "Choose Benefit"
                  }
                  items={Object.entries(labels)
                    .filter(([key]) => key in options)
                    .map(([id, label]) => ({
                      label,
                      onClick: () => updatePick(key, [id]),
                    }))}
                />
              </div>
            );
          })}
          {!followUp && fields}
          {!choice.dual && d.elementFeature && (
            <p className="class-summary">
              {d.element ? (
                <>
                  {featureName(d.elementFeature)} automatically grants the{" "}
                  <b>{displayName(d.element)}</b> starting tradition. Learning
                  another tradition won’t change your chosen element.
                </>
              ) : (
                "Choose one element for your summons and starting magic tradition."
              )}
            </p>
          )}
          {!!d.upgrades.catalog.length && draft.sheet && (
            <UpgradeEditor
              key={draft.id}
              draft={draft}
              plan={d.upgrades}
              save={save}
              remove={removeUpgrade}
            />
          )}
          {d.active.map(
            ({ source, owner: archetype, classOptions, picks }) =>
              classOptions.length > 0 && (
                <div key={source.id}>
                  <h3>{archetype.title}</h3>
                  {classOptions.map(({ key, label, values }, i) => (
                    <div className="class-pick" key={key}>
                      <Dropdown
                        type={key}
                        label={label + " · " + (i + 1)}
                        startLabel="Choose"
                        selected={
                          picks[key] ? displayName(picks[key]) : "Choose"
                        }
                        items={values
                          .filter(
                            (id) =>
                              id === picks[key] ||
                              !draft.sheet?.abilities.some(
                                (a) => "contentId" in a && a.contentId === id,
                              ),
                          )
                          .map((id) => ({
                            label: displayName(id),
                            onClick: () =>
                              changePaths(
                                selections(draft.sources).map((s) =>
                                  s === source
                                    ? {
                                        ...s,
                                        archetype: {
                                          ...s.archetype,
                                          picks: { ...picks, [key]: id },
                                        },
                                      }
                                    : s,
                                ),
                                "Change " + label + "?",
                              ),
                          }))}
                      />
                    </div>
                  ))}
                </div>
              ),
          )}
          <LearningOpportunities
            items={opportunities(d, draft)}
            labels={labels}
          />
          {equipment && (
            <ul className="starting-gear">
              {equipment.equipment}
              {sub?.equipmentOption}
            </ul>
          )}
          {[
            ...(owner.members?.map((member) => ({
              id: member.id,
              name: member.name,
              features: owner.features.filter(
                (f) => d.featureOwner(f).id === member.id,
              ),
            })) ?? [owner]),
            sub,
          ].map(
            (group) =>
              group && (
                <div className="class-rules" key={group.id}>
                  <h2>{group.name} Features</h2>
                  {group.features
                    .filter(
                      (f) =>
                        f.level <= draft.level && !d.subclassGrants.includes(f),
                    )
                    .map((f) => (
                      <Fragment key={f.id}>
                        <PublishedFeature entry={f} />
                        {d.subclassGrants
                          .filter(
                            (child) =>
                              child.grantedBy === f.id &&
                              child.level <= draft.level,
                          )
                          .map((child) => (
                            <PublishedFeature
                              key={child.id}
                              entry={child}
                              embeddedGrant
                            />
                          ))}
                      </Fragment>
                    ))}
                </div>
              ),
          )}
          {upcoming.length > 0 && (
            <div className="upcoming">
              <h3>Upcoming Features</h3>
              {upcoming.map((f) => (
                <div key={f.id}>
                  <LockKeyhole size={16} aria-hidden />
                  <span>
                    {featureName(f)}
                    {d.subclassGrants
                      .filter((child) => child.grantedBy === f.id)
                      .map((child) => (
                        <span className="upcoming-grant" key={child.id}>
                          Grants {featureName(child)} from your {sub?.name}{" "}
                          subclass.
                        </span>
                      ))}
                  </span>
                  <small>Level {f.level}</small>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function LearningOpportunities({
  items,
  labels,
}: {
  items: ReturnType<typeof opportunities>;
  labels: Map<string, string>;
}) {
  const visible = items.filter(
    (o) =>
      o.kind !== "Third-level feature" &&
      o.kind !== "Performance" &&
      (o.kind !== "Upgrade" || !!o.label),
  );
  if (!visible.length) return null;
  // Keep each tradition's included spell and class spell adjacent, without
  // changing the order in which the planner offers the slots.
  const rows = visible.map((o) => {
    const spell =
      o.kind === "Battle spell" && o.eligible?.length === 1
        ? displayName(o.eligible[0])
        : undefined;
    const source = o.label ?? labels.get(o.sourceId) ?? displayName(o.sourceId);
    const parts = source.split(" · ");
    const label = spell
      ? parts.filter((part) => part !== spell).join(" · ") || source
      : source;
    return { o, spell, label };
  });
  // Stable sorting keeps the planner's order within a tradition and for
  // all other opportunities.
  rows.sort((a, b) => (a.spell ?? "").localeCompare(b.spell ?? ""));
  return (
    <div className="learning-opportunities">
      <h3>Learning Opportunities</h3>
      <ul className="opportunities">
        {rows.map(({ o, spell, label }, i) => {
          return (
            <li key={i}>
              <div>
                <b>
                  {spell ? spell + " battle spell" : o.kind}
                  {o.count > 1 && " × " + o.count}
                </b>
                {o.requirement && <> · {o.requirement}</>}
              </div>
              <small>Source · {label}</small>
              {o.spellTraditions && (
                <small>
                  Battle spell · {o.spellTraditions.map(displayName).join(", ")}
                </small>
              )}
              {!spell && o.eligible && (
                <small>
                  {o.spellTraditions && "New tradition · "}
                  {o.eligible.map(displayName).join(", ") || "None remaining"}
                </small>
              )}
              {o.excluded && (
                <small>Excludes {o.excluded.map(displayName).join(", ")}</small>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
