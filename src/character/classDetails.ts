import type { ClassInput } from "./dualClass";
import { damageTypes } from "../content/damageTypes";
import { normalProgressionLevel } from "./progression";
import { upgradePlan } from "./upgrades";
import { paths, pathMagic } from "./archetypes";
import { themeSelections } from "./themeTalents";
import {
  acquiredTalents,
  talentName,
  talentOwner,
  pathfinderOptions,
  ownedFeatureIds,
} from "./talents";
import type {
  ClassFeature,
  ClassTalent,
  ChoiceBenefit,
} from "../content/classes/types";
import { displayName } from "../content/classStats";
import { tierForLevel, type HeroDraft } from "./drafts";
import type { ClassChoice, FeatureSource, LearnedAbility } from "./model";

export function currentClass(draft: HeroDraft): ClassChoice | undefined {
  if (draft.classChoice) return draft.classChoice;
  const source = draft.sources.find((s) => s.kind === "Class");
  if (source?.contentId)
    return {
      id: source.contentId,
      subclassId: draft.sources.find(
        (s) => s.kind === "Subclass" && s.sourceId === source.id,
      )?.contentId,
      picks: {},
    };
}
export function featureName(f: ClassFeature) {
  return "card" in f ? f.card.name : f.name;
}
function total(gains: Readonly<Record<1 | 5 | 8, number>>, level: number) {
  return gains[1] + (level >= 5 ? gains[5] : 0) + (level >= 8 ? gains[8] : 0);
}

export type DefenseContribution = {
  source: string;
  guard: number;
  spirit: number;
};

export function defenseTotals(
  rows: Pick<DefenseContribution, "guard" | "spirit">[],
) {
  return rows.reduce(
    (total, row) => ({
      guard: total.guard + row.guard,
      spirit: total.spirit + row.spirit,
    }),
    { guard: 0, spirit: 0 },
  );
}

export function baseDefenses(proficiency: number): DefenseContribution[] {
  return [
    { source: "Base", guard: 8, spirit: 8 },
    { source: "Proficiency bonus", guard: proficiency, spirit: proficiency },
  ];
}

export function classFeatures(
  owner: ClassInput,
  choice: ClassChoice,
  level: number,
) {
  level = normalProgressionLevel(level);
  if (!!choice.dual !== !!owner.members)
    throw new Error("Class configuration does not match loaded content");
  const sub = owner.subclasses.find(
    (s) => s.id === (choice.dual?.summonerSubclassId ?? choice.subclassId),
  );
  const all = [...owner.features, ...(sub?.features ?? [])];
  return { sub, all, features: all.filter((f) => f.level <= level) };
}

// These purchases use the same per-instance keys as other class picks.
// Aura damage never grants a resistance to the hero.
export function summonOptions(talent: ClassTalent) {
  if (talent.adaptations) return Object.keys(talent.adaptations);
  return talent.chooseAuraDamageType ? damageTypes : undefined;
}

function summonSelections(
  acquired: ReturnType<typeof acquiredTalents>,
  choice: ClassChoice,
) {
  let adaptationNumber = 0;
  return acquired.flatMap(({ entry, talent, key }) => {
    const all = summonOptions(talent);
    if (!all) return [];
    const options = all.filter(
      (value) =>
        !acquired.some(
          (other) =>
            other.talent === talent &&
            other.key !== key &&
            choice.picks[other.key]?.[0] === value,
        ),
    );
    const values = choice.picks[key] ?? [];
    const value =
      values.length === 1 && options.includes(values[0])
        ? values[0]
        : undefined;
    return [
      {
        id: entry.id,
        key,
        name: talentName(talent),
        options,
        value,
        label: talent.adaptations
          ? "Choice " + ++adaptationNumber
          : "Damage Type",
      },
    ];
  });
}

export function classDetails(
  owner: ClassInput,
  choice: ClassChoice,
  level: number,
  learned: readonly LearnedAbility[] = [],
  sources: readonly FeatureSource[] = [],
  mythicalTalents?: HeroDraft["mythicalTalents"],
) {
  const active = paths(sources, level, mythicalTalents);
  level = normalProgressionLevel(level);
  const { sub, all, features } = classFeatures(owner, choice, level);
  // The same root must own the feature and any slots it supplies.
  const featureOwner = (feature: ClassFeature) =>
    owner.members?.find((member) => feature.id.startsWith(member.id + ".")) ??
    owner;
  const upgradeFeature = features.find((f) => f.upgradesLearned);
  const subclassGrants = (sub?.features ?? []).filter((f) =>
    owner.features.some((parent) => parent.id === f.grantedBy),
  );
  const elementFeature = sub?.features.find((f) => f.elementChoice);
  const element = elementFeature
    ? sub?.alignment?.traditions.find(
        (id) => choice.picks[elementFeature.id]?.[0] === id,
      )
    : undefined;
  const elementSource: FeatureSource | undefined =
    element && sub && features.some((f) => f.magic?.fromSubclass)
      ? {
          id: "grant:" + owner.id + ":" + element,
          kind: "Magic Tradition",
          sourceId: "grant:" + sub.id,
          contentId: element,
          name: displayName(element),
        }
      : undefined;
  // Repeatable talents use the local learned instance, not the shared talent ID.
  const acquired = acquiredTalents(owner, learned);
  const themeAcquired = themeSelections(learned);
  const originFeature = features.find((f) => f.origin);
  const origin = originFeature?.origin;
  const form = originFeature && choice.picks[originFeature.id]?.[0];
  const originTradition =
    origin &&
    ("tradition" in origin
      ? origin.tradition
      : form && Object.prototype.hasOwnProperty.call(origin.byForm, form)
        ? origin.byForm[form]
        : undefined);
  const inherited = active
    .flatMap((p) => p.inherited)
    .filter((f) => !features.some((item) => item.id === f.id));
  const elementBenefits = acquired.flatMap(({ talent }) => {
    const benefit = element && talent.elementBenefits?.[element];
    return benefit ? [{ ...benefit, source: talentName(talent) }] : [];
  });
  const talentBenefits = [
    ...acquired.flatMap(({ talent }) =>
      talent.benefit ? [talent.benefit] : [],
    ),
    ...active.flatMap((p) => p.benefits),
  ];
  const owned = ownedFeatureIds(features, learned, sources);
  // An independent official grant can support a benefit without becoming
  // a starting feature or supplying the ordinary class progression.
  const independent =
    owner.members?.flatMap((member) =>
      member.features.filter(
        (f) =>
          owned.has(f.id) &&
          !features.some((grant) => grant.id === f.id) &&
          !inherited.some((grant) => grant.id === f.id),
      ),
    ) ?? [];
  const pathfinders = acquired.flatMap(({ key, talent }) => {
    if (!talent.additionalChoices || !("name" in talent)) return [];
    const options = pathfinderOptions(talent.additionalChoices, owned);
    const value = choice.picks[key]?.[0];
    return [
      {
        key,
        name: talent.name,
        options,
        value:
          value && Object.prototype.hasOwnProperty.call(options, value)
            ? value
            : undefined,
      },
    ];
  });
  // A fixed grant may not be in the learned list yet during class edits.
  const damageChoices = owner.talents
    .filter((t) => t.chooseDeityDamageType)
    .flatMap((talent) => {
      const ids = features.some((f) => f.talentGrant === talent.id)
        ? ["grant:" + talent.id]
        : acquired
            .filter(
              (a) => a.talent === talent && !a.entry.id.startsWith("grant:"),
            )
            .map((a) => a.entry.id);
      return ids.map((id) => {
        const key = "talent:" + id;
        const value = damageTypes.find((v) => v === choice.picks[key]?.[0]);
        return {
          id,
          key,
          name: talentName(talent),
          options: damageTypes,
          value,
        };
      });
    });
  const attunementCount = Math.max(
    1,
    ...acquired.map((a) => a.talent.attunementCount ?? 1),
  );
  function featureCount(f: ClassFeature, level: number) {
    level = normalProgressionLevel(level);
    if (f.attunements) return attunementCount;
    const extra = f.bestiary
      ? "creatureTypes"
      : f.environments
        ? "environments"
        : undefined;
    const bonus = extra
      ? pathfinders.reduce(
          (sum, p) => sum + (p.value === extra ? (p.options[extra] ?? 0) : 0),
          0,
        )
      : 0;
    return (f.bestiary ? total(f.bestiary.picks, level) : 1) + bonus;
  }
  const choiceBenefits: ChoiceBenefit[] = [
    ...elementBenefits,
    ...damageChoices.flatMap((p) => (p.value ? [{ resistance: p.value }] : [])),
  ];
  function collect(f: ClassFeature, values: string[], count: number) {
    const benefits = f.choiceBenefits;
    if (!benefits) return;
    // Preserve excess picks for review without continuing to grant their benefits.
    for (const value of new Set(values)) {
      if (!count) break;
      if (Object.prototype.hasOwnProperty.call(benefits, value)) {
        choiceBenefits.push(benefits[value]);
        count--;
      }
    }
  }
  for (const f of features)
    if (f.choiceBenefits)
      collect(f, choice.picks[f.id] ?? [], featureCount(f, level));
  for (const p of active)
    for (const f of p.inherited) collect(f, [p.picks[f.id + ":0"]], 1);
  const bard = owner.members?.find((m) => m.id === "class.bard") ?? owner;
  const performances =
    bard.reference && "performances" in bard.reference
      ? bard.reference.performances
      : [];
  const learners = [
    ...features.flatMap((f) =>
      f.learnPerformances
        ? [{ key: f.id, name: featureName(f), count: f.learnPerformances }]
        : [],
    ),
    ...acquired.flatMap(({ key, talent }) =>
      talent.learnPerformances && "name" in talent
        ? [{ key, name: talent.name, count: talent.learnPerformances }]
        : [],
    ),
  ];
  const known = new Set(
    learned.flatMap((a) =>
      "contentId" in a && a.id !== "grant:" + a.contentId
        ? [a.contentId as string]
        : [],
    ),
  );
  const performanceSlots = learners.flatMap(({ key, name, count }) =>
    Array.from({ length: count }, (_, index) => {
      const id = choice.picks[key]?.[index];
      const selected = performances.find(
        (p) => p.id === id && !known.has(p.id),
      );
      if (selected) known.add(selected.id);
      return { key, name, index, selected };
    }),
  );
  const tier = tierForLevel(level);
  const proficiencyBonus =
    tier * 2 +
    active
      .flatMap((p) => p.benefits)
      .reduce((n, b) => n + (b.proficiency ?? 0), 0);
  const stats = owner.stats;
  const bonuses = [
    ...[...features, ...inherited].flatMap((f) =>
      f.benefit ? [f.benefit] : [],
    ),
    ...talentBenefits,
  ];
  // A starting-stat improvement such as Summoner Warrior cannot lower
  // either value inherited from the other class.
  const classHP = Math.max(stats.hp, ...bonuses.map((b) => b.hp ?? 0));
  const classRecoveries = Math.max(
    stats.recoveries,
    ...bonuses.map((b) => b.recoveries ?? 0),
  );
  const hpPerProficiency = [...talentBenefits, ...elementBenefits].reduce(
    (n, b) => n + (b.hpPerProficiency ?? 0),
    0,
  );
  const defense = (source: string, values: readonly string[]) => ({
    source,
    guard: values.filter((v) => v === "Guard").length,
    spirit: values.filter((v) => v === "Spirit").length,
  });
  const defenseBonuses = [
    defense(owner.defenseName ?? owner.name, stats.defenses),
    ...active.flatMap((p) =>
      p.benefits.flatMap((b) =>
        b.defenses ? [defense(p.owner.title, b.defenses)] : [],
      ),
    ),
    ...acquired.flatMap(({ talent }) =>
      talent.benefit?.defenses
        ? [defense(talentName(talent), talent.benefit.defenses)]
        : [],
    ),
    ...features.flatMap((f) =>
      f.benefit?.defenses
        ? [
            defense(
              (sub?.features.includes(f) ? sub.name : featureOwner(f).name) +
                " · " +
                featureName(f),
              f.benefit.defenses,
            ),
          ]
        : [],
    ),
  ];
  const magic = features.find((f) => f.magic?.mana)?.magic;
  const baseMana = (owner.progression?.mana ?? magic?.mana)?.[
    level >= 8 ? 8 : level >= 5 ? 5 : 1
  ];
  const schedule = pathMagic(active, baseMana)?.magic?.withoutMana.mana;
  const mana =
    baseMana ??
    (level >= 8 ? schedule?.[8] : undefined) ??
    schedule?.[5] ??
    schedule?.[8];
  const alignmentByProficiency = talentBenefits.some(
    (b) => b.alignmentByProficiency,
  );
  const alignmentCapacity = alignmentByProficiency
    ? proficiencyBonus
    : tier + bonuses.reduce((n, b) => n + (b.extraAlignment ?? 0), 0);
  const speed = 1 + bonuses.reduce((n, b) => n + (b.speed ?? 0), 0);
  return {
    all,
    thirdLevel:
      level >= 3 && owner.thirdLevelOptions
        ? {
            options: owner.thirdLevelOptions,
            selected: choice.dual?.thirdLevelFeatureId,
          }
        : undefined,
    needsSubclass:
      !sub &&
      (!owner.members || owner.members.some((m) => m.id === "class.summoner")),
    baseMana,
    classProgression: owner.progression,
    active,
    classHP,
    classRecoveries,
    acquired,
    themeAcquired,
    origin,
    originTradition,
    talentTraditions: acquired.flatMap(({ talent, entry }) => {
      const id =
        talent.originMagic && originTradition
          ? originTradition
          : talent.traditionChoice?.length === 1
            ? talent.traditionChoice[0]
            : undefined;
      return id
        ? [
            {
              id,
              sourceId: entry.sourceId,
              parent: "grant:" + talentOwner(talent),
            },
          ]
        : [];
    }),
    owned,
    independent,
    subclassGrants,
    elementFeature,
    element,
    elementSource,
    pathfinders,
    summonChoices: summonSelections(acquired, choice),
    damageChoices,
    choiceBenefits,
    featureCount,
    performances,
    performanceSlots,
    featureOwner,
    upgrades: upgradePlan(
      upgradeFeature ? featureOwner(upgradeFeature) : owner,
      features,
      acquired,
      learned,
      sources,
      level,
    ),
    known,
    features,
    sub,
    tier,
    proficiencyBonus,
    alignmentCapacity,
    alignmentByProficiency,
    startingHeroPoints:
      1 +
      bonuses.reduce((n, b) => n + (b.extraHeroPoints ?? 0), 0) +
      themeAcquired.reduce(
        (n, { talent }) => n + (talent.extraHeroPoints ?? 0),
        0,
      ),
    speed,
    nightVision: bonuses.some((b) => b.nightVision),
    themes: [
      ...new Set([
        ...stats.themes,
        ...(origin && acquired.some(({ talent }) => talent.originThemeTalent)
          ? [origin.theme]
          : []),
        ...(sub?.alignment ? [sub.alignment.theme] : []),
      ]),
    ],
    defenseBonuses,
    ...defenseTotals([...baseDefenses(proficiencyBonus), ...defenseBonuses]),
    weaponTraining: [
      ...new Set([
        ...stats.weapons,
        ...bonuses.flatMap((b) => b.weapons ?? []),
      ]),
    ],
    armorTraining: [
      ...new Set([...stats.armor, ...bonuses.flatMap((b) => b.armor ?? [])]),
    ],
    hpPerProficiency,
    elementBenefits,
    maxHP:
      classHP +
      active.reduce((n, p) => n + p.hp, 0) +
      hpPerProficiency * proficiencyBonus,
    recoveries:
      classRecoveries +
      talentBenefits.reduce((n, b) => n + (b.extraRecoveries ?? 0), 0),
    mana:
      mana === undefined
        ? undefined
        : mana +
          active
            .flatMap((p) => p.benefits)
            .reduce((n, b) => n + (b.extraMana ?? 0), 0),
    counters: [...features, ...inherited].flatMap((f) =>
      f.benefit?.counter
        ? [{ id: "grant:" + f.id, label: f.benefit.counter }]
        : [],
    ),
  };
}
