import { DualClassGrant } from "../components/ClassHeader/grantContext";
import { dualMagic, dualPackages, type DualGrant } from "../content/dualClass";
import type { ClassFeature, PublishedClass } from "../content/classes/types";
import { displayName } from "../content/classStats";
import { loadClass } from "./abilities";
import type { ClassChoice } from "./model";
import { classShape, eligibleThirdLevel, type HeroDraft } from "./drafts";

// Ordinary classes already satisfy this input. Only dual choices need projection.
export type ClassInput = Pick<
  PublishedClass,
  "id" | "name" | "stats" | "features" | "subclasses" | "talents" | "reference"
> & {
  members?: readonly PublishedClass[];
  defenseName?: string;
  thirdLevelOptions?: readonly ClassFeature[];
  progression?: (typeof dualMagic.oneCaster | typeof dualMagic.twoCasters) & {
    contributors: readonly string[];
  };
};

function feature(owner: PublishedClass, id: string) {
  const result = owner.features.find((f) => f.id === id);
  if (!result) throw new Error("Unknown class grant " + id);
  return result;
}

function starting(
  owner: PublishedClass,
  grant: DualGrant,
  twoCasters: boolean,
): ClassFeature[] {
  const f = feature(owner, grant.id);
  if (!grant.magic && !grant.performance && !grant.upgradesLearned) return [f];
  if (!("body" in f)) throw new Error("Expected a text feature " + f.id);
  let body = (
    <DualClassGrant.Provider value={true}>{f.body}</DualClassGrant.Provider>
  );
  let magic;
  if (grant.magic) {
    if (!f.magic) throw new Error("Missing magic definition " + f.id);
    magic = {
      ...f.magic,
      ...dualMagic[grant.magic],
      mana: undefined,
      spellOrTraditionLevels: [],
    };
    const pool = magic.traditions?.map(displayName).join(", ");
    const initial = magic.fixedTradition
      ? displayName(magic.fixedTradition)
      : (magic.firstTraditions?.map(displayName).join(" or ") ??
        "one tradition from " + pool);
    const full = grant.magic === "full";
    const schedule = twoCasters ? dualMagic.twoCasters : dualMagic.oneCaster;
    const restriction = magic.fromFaith
      ? "traditions associated with your faith"
      : magic.excludedTraditions
        ? "all traditions except " +
          magic.excludedTraditions.map(displayName).join(", ")
        : pool;
    body = (
      <>
        <p>
          Learn {initial} and its tier 0 battle spell.
          {full && " Also learn a tier 1 battle spell from that tradition."}
        </p>
        {full ? (
          <p>
            Your {twoCasters && "shared "}mana starts at {schedule.mana[1]},
            increasing to {schedule.mana[5]} at 5th level and {schedule.mana[8]}{" "}
            at 8th level. Learn one battle spell or tradition at each of levels{" "}
            {schedule.spellOrTraditionLevels.join(", ")}.
            {twoCasters &&
              " Each shared choice may use either mana-granting class’s rules."}{" "}
            This class allows {restriction}
            {magic.fixedTradition && pool && " and spells from " + initial}.
          </p>
        ) : (
          <p>This feature grants no mana or further magical learning.</p>
        )}
      </>
    );
  }
  const modified: ClassFeature = {
    ...f,
    magic,
    learnPerformances: grant.performance ? 0 : undefined,
    upgradesLearned: grant.upgradesLearned,
    body,
  };
  return grant.performance
    ? [modified, feature(owner, grant.performance)]
    : [modified];
}

export async function loadClassInput(
  choice: ClassChoice,
  level: number,
  draft?: HeroDraft,
  purpose: "current" | "previous" = "current",
): Promise<ClassInput> {
  const { dual } = choice;
  if (!dual) return loadClass(choice.id);

  // Fixed content order keeps grants and slot identities independent of selection order.
  const packages = dualPackages.filter(
    (p) => p.id === choice.id || p.id === dual.classId,
  );
  // A previous projection is only for reconstructing grants during a
  // transition. Never relax eligibility for a proposed or playable owner.
  const previous = purpose === "previous" && choice === draft?.classChoice;
  const eligible = eligibleThirdLevel(choice.id, dual.classId, draft);
  if (
    !classShape(choice, level) ||
    packages.length !== 2 ||
    (dual.summonerSubclassId !== undefined &&
      !packages.some((p) =>
        p.subclassIds?.some((id) => id === dual.summonerSubclassId),
      )) ||
    (!previous &&
      dual.thirdLevelFeatureId !== undefined &&
      !eligible.some((p) => p.thirdLevelFeatureId === dual.thirdLevelFeatureId))
  )
    throw new Error("Invalid dual class configuration");
  const members = await Promise.all(packages.map((p) => loadClass(p.id)));
  const defense = members.find((m) => m.id === dual.defenseClassId);
  const contributors = packages.flatMap((p) =>
    p.grants.filter((g) => g.magic === "full").map((g) => g.id),
  );
  const casters = contributors.length;
  const features = packages.flatMap((p, i) => {
    const owner = members[i];
    const selected = p.grants.flatMap((g) => starting(owner, g, casters === 2));
    if (previous && dual.thirdLevelFeatureId) {
      const old = owner.features.find((f) => f.id === dual.thirdLevelFeatureId);
      if (old && !selected.some((f) => f.id === old.id)) selected.push(old);
    } else if (dual.thirdLevelFeatureId === p.thirdLevelFeatureId)
      selected.push(feature(owner, p.thirdLevelFeatureId));
    return selected;
  });
  const sub = members
    .find((m) => m.id === "class.summoner")
    ?.subclasses.find((s) => s.id === dual.summonerSubclassId);
  const union = (key: "armor" | "weapons" | "themes") => [
    ...new Set(members.flatMap((m) => m.stats[key])),
  ];
  return {
    members,
    thirdLevelOptions: eligible.flatMap((p) =>
      members
        .find((m) => m.id === p.id)!
        .features.filter((f) => f.id === p.thirdLevelFeatureId),
    ),
    id: members[0].id,
    name: members[0].name,
    defenseName: defense?.name ?? "Choose defenses",
    stats: {
      defenses: defense?.stats.defenses ?? [],
      hp: Math.max(...members.map((m) => m.stats.hp)),
      recoveries: Math.max(...members.map((m) => m.stats.recoveries)),
      armor: union("armor"),
      weapons: union("weapons"),
      themes: union("themes"),
    },
    features,
    progression: casters
      ? {
          ...(casters === 2 ? dualMagic.twoCasters : dualMagic.oneCaster),
          contributors,
        }
      : undefined,
    subclasses: sub
      ? [
          {
            ...sub,
            features: sub.features.flatMap((f): ClassFeature[] => {
              if (f.summonAlignment && "name" in f)
                return [
                  {
                    id: f.id,
                    level: f.level,
                    name: f.name,
                    elementChoice: f.elementChoice,
                    body: (
                      <DualClassGrant.Provider value={true}>
                        {f.body}
                      </DualClassGrant.Provider>
                    ),
                  },
                ];
              return f.grantedBy === "class.summoner.summons-enhancement" &&
                dual.thirdLevelFeatureId === f.grantedBy
                ? [f]
                : [];
            }),
          },
        ]
      : [],
    talents: members.flatMap((member) => member.talents),
  };
}
