import { use } from "react";
import { Link } from "react-router-dom";
import { classIds, loadClass } from "../../character/abilities";
import { type classDetails, featureName } from "../../character/classes";
import { eligibleThirdLevel, type HeroDraft } from "../../character/drafts";
import type { ClassChoice, DualChoice } from "../../character/model";
import type { PublishedClass } from "../../content/classes/types";
import { displayName } from "../../content/classStats";
import { dualPackages } from "../../content/dualClass";
import Dropdown from "../../components/Dropdown";
import { ClassFeatureBody } from "../../components/ClassHeader/ClassFeatureBody";
import { PublishedFeature } from "../../components/ClassHeader/PublishedFeature";

type Props = {
  draft: HeroDraft;
  choice?: ClassChoice;
  members?: readonly PublishedClass[];
  details?: ReturnType<typeof classDetails>;
  save: (draft: HeroDraft) => void;
  select: (choice: ClassChoice) => void;
};

export function DualChoices({
  draft,
  choice,
  members,
  details,
  save,
  select,
}: Props) {
  const dual = choice?.dual;
  const enabled = !!(dual || draft.dualSetup);
  const [a, b] = draft.dualSetup ?? [choice?.id ?? "", dual?.classId ?? ""];
  function toggle() {
    if (dual && choice) {
      select({
        id: choice.id,
        picks: choice.picks,
        subclassId:
          choice.id === "class.summoner" ? dual.summonerSubclassId : undefined,
      });
    } else save({ ...draft, dualSetup: enabled ? undefined : [a, ""] });
  }
  function pair(id: string, classId: string) {
    if (!id || !classId) return save({ ...draft, dualSetup: [id, classId] });
    if (id === choice?.id && classId === dual?.classId) return;
    const keep = (key?: string) =>
      key && (key === id || key === classId) ? key : "";
    select({
      id,
      picks: choice?.picks ?? {},
      dual: {
        ...dual,
        classId,
        defenseClassId: keep(dual?.defenseClassId),
        equipmentClassId: keep(dual?.equipmentClassId),
        summonerSubclassId:
          dual?.summonerSubclassId ??
          (choice?.id === "class.summoner" && keep(choice.id)
            ? choice.subclassId
            : undefined),
      },
    });
  }
  function update(patch: Partial<DualChoice>) {
    if (choice && dual) select({ ...choice, dual: { ...dual, ...patch } });
  }
  // The playable projection deliberately withholds an invalid owner.
  // Show only current candidates here, without granting any of them.
  let third = details?.thirdLevel;
  if (!members && choice && dual?.thirdLevelFeatureId) {
    const pair = dualPackages.filter(
      (p) => p.id === choice.id || p.id === dual.classId,
    );
    if (pair.length === 2 && pair.every((p) => classIds().includes(p.id))) {
      members = pair.map((p) => use(loadClass(p.id)));
      const eligible = eligibleThirdLevel(choice.id, dual.classId, draft);
      third = {
        selected: undefined,
        options: members.flatMap((m) =>
          m.features.filter((f) =>
            eligible.some((p) => p.thirdLevelFeatureId === f.id),
          ),
        ),
      };
    }
  }
  const summoner = members?.find((m) => m.id === "class.summoner");

  return (
    <>
      <div className="dual-toggle">
        <label>
          <input type="checkbox" checked={enabled} onChange={toggle} /> Dual
          Classing
        </label>
        <small>
          <Link
            to="/optional-rules#dual-class"
            target="_blank"
            rel="noreferrer"
          >
            Optional rule
          </Link>{" "}
          · Ask your GM first.
        </small>
      </div>
      {enabled && (
        <>
          <div className="class-fields">
            {[a, b].map((value, i) => (
              <Dropdown
                key={i}
                type={"class-" + i}
                label={i ? "Class B" : "Class A"}
                startLabel="Choose Class"
                selected={value ? displayName(value) : "Choose Class"}
                items={classIds()
                  .filter((id) => id !== (i ? a : b))
                  .map((id) => ({
                    label: displayName(id),
                    onClick: () => (i ? pair(a, id) : pair(id, b)),
                  }))}
              />
            ))}
          </div>
          {!dual && choice && (
            <p>
              Your current build stays in place until you choose both classes.
            </p>
          )}
          {dual && members && (
            <>
              <div className="dual-toggle">
                <button
                  type="button"
                  className="button button--tertiary"
                  onClick={() => pair(b, a)}
                >
                  Swap Classes
                </button>
                <small>Turning off Dual Classing keeps {displayName(a)}.</small>
              </div>
              <div className="class-fields">
                {(["defenseClassId", "equipmentClassId"] as const).map(
                  (key) => {
                    const defense = key === "defenseClassId";
                    const label = defense
                      ? "Defense Package"
                      : "Starting Equipment";
                    const items = members.map((m) => ({
                      label:
                        m.name +
                        (defense
                          ? " · " +
                            ["Guard", "Spirit"]
                              .map(
                                (stat) =>
                                  stat +
                                  " +" +
                                  m.stats.defenses.filter(
                                    (value) => value === stat,
                                  ).length,
                              )
                              .join(", ")
                          : ""),
                      onClick: () => update({ [key]: m.id }),
                    }));
                    return (
                      <Dropdown
                        key={key}
                        type={key}
                        label={label}
                        startLabel="Choose Package"
                        selected={
                          items[members.findIndex((m) => m.id === dual[key])]
                            ?.label ?? "Choose Package"
                        }
                        items={items}
                      />
                    );
                  },
                )}
              </div>
              {summoner && (
                <>
                  <Dropdown
                    type="summoner-subclass"
                    label="Summoner Subclass"
                    startLabel="Choose Subclass"
                    selected={details?.sub?.name ?? "Choose Subclass"}
                    items={summoner.subclasses.map((s) => ({
                      label: s.name,
                      onClick: () => update({ summonerSubclassId: s.id }),
                    }))}
                  />
                  <p>
                    This choice determines summon modifications, theme and the
                    effect of Summons Enhancement if selected.
                  </p>
                </>
              )}
              {third && (
                <fieldset className="third-level">
                  <legend>
                    Third-Level Feature <span>Choose one</span>
                  </legend>
                  {members.map((m) => {
                    const rule = dualPackages.find((p) => p.id === m.id)!;
                    const entry = m.features.find(
                      (f) => f.id === rule.thirdLevelFeatureId,
                    );
                    if (!entry) return null;
                    const allowed = third.options.some(
                      (f) => f.id === entry.id,
                    );
                    const sub = m.subclasses.find(
                      (s) => s.id === dual.summonerSubclassId,
                    );
                    return (
                      <div className="third-candidate" key={m.id}>
                        <label>
                          <input
                            type="radio"
                            aria-label={featureName(entry) + " · " + m.name}
                            aria-describedby={
                              allowed ? undefined : entry.id + "-requirement"
                            }
                            name="third-level"
                            checked={third.selected === entry.id}
                            disabled={!allowed}
                            onChange={() =>
                              update({ thirdLevelFeatureId: entry.id })
                            }
                          />{" "}
                          <span>
                            <strong>{featureName(entry)}</strong>
                            <small>{m.name}</small>
                          </span>
                        </label>
                        <div className="class-rules">
                          {!allowed && (
                            <p id={entry.id + "-requirement"}>
                              Unavailable · Requires Fury. Dual Classing does
                              not grant Fury.
                            </p>
                          )}
                          {"card" in entry ? (
                            <PublishedFeature entry={entry} />
                          ) : (
                            <ClassFeatureBody entry={entry} />
                          )}
                          {sub?.features
                            .filter((f) => f.grantedBy === entry.id)
                            .map((f) => (
                              <PublishedFeature
                                key={f.id}
                                entry={f}
                                embeddedGrant
                              />
                            ))}
                        </div>
                      </div>
                    );
                  })}
                </fieldset>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}
