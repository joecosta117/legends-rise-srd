import { loadClassInput, type ClassInput } from "./dualClass";
import { resolveHero } from "./resolve";
import {
  levelFields,
  validMythicalSelections,
  hasMythical,
  heroSlots,
  reconcileMythicalUses,
  reconcileMythicalMana,
  type MythicalSelection,
} from "./mythicalTalents";
import { damageTypes } from "../content/damageTypes";
import { normalProgressionLevel } from "./progression";
import { reconcileCompanions } from "./companionState";
import { activeRelics, inventory, type Active } from "./inventory";
import { upgradePlan } from "./upgrades";
import {
  paths,
  pathGrants,
  compatiblePaths,
  selections,
  pathMagic,
  prepareArchetype,
  type Selection,
} from "./archetypes";
import { magicPlan, reconcileMagic, transferClassMagic } from "./magic";
import { trainingPlan, reconcileTraining } from "./training";
import {
  themeSelections,
  selectionSlots,
  reconcileThemes,
  themeTalentSources,
} from "./themeTalents";
import {
  acquiredTalents,
  reconcileTalents,
  remainingSlots,
  talentName,
  talentOwner,
  pathfinderOptions,
  ownedFeatureIds,
  ambitious,
  gmLabel,
  type TalentEdit,
} from "./talents";
import {
  talentLevels,
  type ClassFeature,
  type ClassTalent,
  type ChoiceBenefit,
} from "../content/classes/types";
import { displayName } from "../content/classStats";
import { classIds, type OfficialAbilityId } from "./abilities";
import {
  ordinaryExperiences,
  eligibleThirdLevel,
  tierForLevel,
  type HeroDraft,
  type SheetData,
} from "./drafts";
import type { ClassChoice, FeatureSource, LearnedAbility } from "./model";
import {
  resourceTotals,
  adjustCounters,
  type Details as AncestryDetails,
} from "./ancestry";
import { checkAncestry } from "./references";

export { selectionSlots, loadClassInput };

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
type Details = ReturnType<typeof classDetails>;
export function featureOptions(
  f: ClassFeature,
  details: Details,
  level: number,
) {
  const origin = f.origin;
  const options =
    f.attunements ??
    f.companionTypes ??
    f.environments ??
    f.bestiary?.types ??
    f.suits?.map((s) => s.id) ??
    (origin
      ? "byForm" in origin
        ? Object.keys(origin.byForm)
        : origin.forms
      : undefined) ??
    (details.elementFeature === f
      ? details.sub?.alignment?.traditions
      : undefined);
  return { options, count: details.featureCount(f, level) };
}

export type Opportunity = {
  label?: string;
  sourceId: string;
  kind:
    | "Fighting style or technique"
    | "Fighting style"
    | "Technique"
    | "Tradition"
    | "Faith association"
    | "Battle spell"
    | "Spell or tradition"
    | "Class talent"
    | "Theme talent"
    | "Class or theme talent"
    | "Third-level feature"
    | "Performance"
    | "Upgrade";
  count: number;
  eligible?: readonly string[];
  // The spell branch may still use a tradition already learned.
  spellTraditions?: readonly string[];
  excluded?: readonly string[];
  requirement?: string;
};
export function opportunities(d: Details, draft: HeroDraft) {
  const result: Opportunity[] = d.performanceSlots
    .filter((slot) => !slot.selected)
    .map((slot) => ({ sourceId: slot.key, kind: "Performance", count: 1 }));
  if (d.thirdLevel && !d.thirdLevel.selected)
    result.push({
      kind: "Third-level feature",
      count: 1,
      sourceId: "progression",
      eligible: d.thirdLevel.options.map((f) => f.id),
    });
  const remaining = remainingSlots(
    selectionSlots(draft, d),
    draft.sheet?.abilities ?? [],
  );
  for (const kind of ["Class", "Theme"] as const) {
    const levels = talentLevels.filter((level) =>
      remaining.some((s) => s.id === kind + ":" + level),
    );
    if (levels.length)
      result.push({
        sourceId: "progression",
        kind: kind === "Class" ? "Class talent" : "Theme talent",
        count: levels.length,
        requirement: "Levels " + levels.join(", "),
      });
  }
  for (const slot of remaining) {
    if (
      slot.themes ||
      slot.id.startsWith("archetype.") ||
      slot.id === ambitious ||
      slot.kind === "Shared" ||
      d.features.some((f) => f.id === slot.id)
    )
      result.push({
        sourceId: slot.id,
        kind:
          slot.kind === "Shared"
            ? "Class or theme talent"
            : slot.kind === "Class"
              ? "Class talent"
              : "Theme talent",
        count: 1,
        eligible: slot.themes,
        requirement: "Tier " + slot.tier,
      });
  }
  for (const slot of d.upgrades.remaining) {
    const previous = result.find(
      (o) => o.kind === "Upgrade" && o.sourceId === slot.sourceId,
    );
    if (previous) previous.count++;
    else result.push({ sourceId: slot.sourceId, kind: "Upgrade", count: 1 });
  }
  result.push(...trainingPlan(draft, d).remaining);
  for (const { key: sourceId, talent } of d.themeAcquired)
    if (talent.downtimeTraining === "Tradition")
      result.push({
        sourceId,
        kind: talent.downtimeTraining,
        count: 1,
        requirement: "Only when training during downtime",
      });
  for (const p of d.active) {
    const count = p.classOptions.filter((o) => !p.picks[o.key]).length;
    if (count)
      result.push({
        sourceId: p.owner.id,
        kind: p.features.some((f) => f.upgrades) ? "Upgrade" : "Performance",
        count,
        label: p.owner.title,
      });
  }
  const plan = magicPlan(draft, d);
  if (plan.faithRemaining)
    result.push({
      sourceId: "faith",
      label: "Divine Origin",
      kind: "Faith association",
      count: plan.faithRemaining,
      requirement: "Agree on traditions with your GM",
    });
  // Summarize like opportunities on the class page while the editor keeps
  // the level and tier of each individual choice.
  for (const slot of plan.outstanding) {
    const { sourceId, kind, label, eligible, excluded, tier, exact } = slot;
    const flexible = kind === "Spell or tradition";
    const previous = result.find(
      (o) =>
        o.sourceId === sourceId &&
        o.kind === kind &&
        (flexible || o.label === label),
    );
    if (previous) {
      previous.count++;
      if (flexible)
        previous.requirement += " · " + label + " (tier " + tier + ")";
      continue;
    }
    const separatePools = flexible && slot.spellTraditions;
    result.push({
      sourceId,
      kind,
      count: 1,
      label: flexible ? undefined : label,
      excluded,
      eligible: separatePools
        ? eligible?.filter((id) => !plan.groups.has(id))
        : eligible,
      spellTraditions: slot.spellTraditions,
      requirement: flexible
        ? label + " (tier " + tier + ")"
        : kind === "Battle spell"
          ? (exact ? "Tier " : "Up to tier ") + tier
          : undefined,
    });
  }
  return result;
}

export function pickName(
  feature: ClassFeature | undefined,
  value: string,
  weapons: SheetData["equipment"]["weapons"] = [],
) {
  if (feature?.faithTraditions) return value;
  if (feature?.id === "class.swordmage.arcane-weapon")
    return weapons.find((w) => w.id === value)?.name ?? value;
  return displayName(value);
}

// Read selections from the character even when an older saved source
// has no display labels. Unavailable features stay out of both views.
export function classPicks(
  d: Details,
  choice: ClassChoice,
  level: number,
  weapons: SheetData["equipment"]["weapons"] = [],
) {
  return d.features.flatMap((feature) => {
    const { options, count } = featureOptions(feature, d, level);
    const list =
      feature.id === "class.swordmage.arcane-weapon"
        ? weapons.map((w) => w.id)
        : options;
    if (!list && !feature.faithTraditions) return [];
    const values = choice.picks[feature.id] ?? [];
    const selected = values
      .map((v) => pickName(feature, v, weapons))
      .join(", ");
    const remaining =
      count -
      values.filter((v) => v.trim() && (!list || list.includes(v))).length;
    const status =
      remaining < 0
        ? "Review choices"
        : remaining > 0
          ? count === 1
            ? "Choice needed"
            : remaining + " remaining"
          : "";
    return [{ feature, list, count, values, selected, remaining, status }];
  });
}

function grants(
  owner: ClassInput,
  d: Details,
  choice: ClassChoice,
  weapons: SheetData["equipment"]["weapons"] = [],
) {
  const members = owner.members ?? [owner];
  const root = "grant:" + owner.id;
  const roots: FeatureSource[] = members.map((member) => ({
    id: "grant:" + member.id,
    kind: "Class",
    name: member.name,
    contentId: member.id,
    features: [],
  }));
  const sources = [...roots];
  const abilities: LearnedAbility[] = [];
  const subclass: FeatureSource | undefined = d.sub && {
    id: "grant:" + d.sub.id,
    sourceId: owner.members ? "grant:class.summoner" : root,
    kind: "Subclass",
    name: d.sub.name,
    contentId: d.sub.id,
    features: [],
  };
  if (subclass) sources.push(subclass);
  // Keep separate grants even when two sources supply the same theme.
  function addTheme(id: string, sourceId: string, parent = root) {
    const key = parent + ":" + id;
    sources.push({
      id: sources.some((s) => s.id === key) ? key + ":" + sourceId : key,
      sourceId,
      kind: "Theme",
      name: displayName(id),
      contentId: id,
    });
  }
  for (const [i, member] of members.entries())
    for (const id of member.stats.themes)
      addTheme(id, roots[i].id, roots[i].id);
  for (const { talent, entry } of d.acquired)
    if (talent.originThemeTalent && d.origin)
      addTheme(d.origin.theme, entry.sourceId);
  if (d.sub?.alignment && subclass)
    addTheme(d.sub.alignment.theme, subclass.id, subclass.sourceId);
  for (const f of d.features) {
    const source = d.sub?.features.includes(f)
      ? subclass
      : owner.members
        ? roots.find((r) => r.contentId === d.featureOwner(f).id)
        : roots[0];
    if (!source) throw new Error("Missing owner for " + f.id);
    const sourceId = source.id;
    const values = choice.picks[f.id] ?? [];
    if (values.length && f.learnPerformances === undefined)
      source.features?.push(
        featureName(f) +
          " · " +
          values.map((v) => pickName(f, v, weapons)).join(", "),
      );
    const fixed = f.magic?.fixedTradition;
    if (fixed)
      sources.push({
        id: sourceId + ":" + fixed,
        sourceId,
        kind: "Magic Tradition",
        name: displayName(fixed),
        contentId: fixed,
      });
    const suit = f.suits?.find((s) => s.id === values[0]);
    const ids = [
      f.id,
      f.talentGrant,
      f.themeGrant,
      suit?.ability.id,
      ...(f.spellGrants ?? []).map((g) => g.contentId),
    ];
    for (const id of ids)
      if (id)
        abilities.push({
          id: "grant:" + id,
          sourceId,
          contentId: id as OfficialAbilityId,
        });
  }
  if (d.elementSource) sources.push(d.elementSource);
  for (const { id, sourceId, parent } of d.talentTraditions)
    sources.push({
      id: parent + ":" + id,
      sourceId,
      kind: "Magic Tradition",
      contentId: id,
      name: displayName(id),
    });
  const performanceOwner =
    roots.find((r) => r.contentId === "class.bard") ?? roots[0];
  for (const slot of d.performanceSlots) {
    if (!slot.selected) continue;
    const id = slot.selected.id;
    abilities.push({
      id: "grant:" + id,
      contentId: id as OfficialAbilityId,
      sourceId: performanceOwner.id,
    });
    performanceOwner.features?.push(
      slot.name + " · " + slot.selected.card.name,
    );
  }
  return { sources, abilities };
}

function samePaths(draft: HeroDraft, roots: Selection[]) {
  const prior = selections(draft.sources);
  return (
    roots.length === prior.length && roots.every((root, i) => root === prior[i])
  );
}

// A level-only change above the ordinary boundary must not rebuild a
// recognized legacy class or replace saved statistics with published ones.
function mythicLevelChange(
  draft: HeroDraft,
  roots: Selection[],
  level: number,
) {
  if (
    level === draft.level ||
    normalProgressionLevel(level) !== normalProgressionLevel(draft.level)
  )
    return;
  if (!samePaths(draft, roots)) return;
  const lost: string[] = [];
  return {
    updated: { ...draft, ...levelFields(draft, level, lost) },
    lost,
    affected: [],
  };
}

// Only a lost Hero opportunity needs to rebuild dependent class purchases.
// Pure stat edits also work on incomplete drafts and opaque legacy sheets.
export async function changeMythicalTalents(
  draft: HeroDraft,
  picks: MythicalSelection[],
): Promise<{ updated: HeroDraft; lost: string[]; affected: string[] }> {
  if (!validMythicalSelections(picks, draft.level))
    throw new Error("Invalid mythical selection");
  const before = await resolveHero(draft);
  const next = { ...draft, mythicalTalents: picks };
  const lost: string[] = [];
  const removed = new Set<string>(
    heroSlots(draft.mythicalTalents, draft.level).map((s) => s.key),
  );
  for (const slot of heroSlots(picks, draft.level)) removed.delete(slot.key);
  const spent = [...draft.sources, ...(draft.sheet?.abilities ?? [])].some(
    (a) =>
      removed.has(a.magicSlot ?? "") ||
      removed.has(a.trainingSlot ?? "") ||
      ("talentSlot" in a && removed.has(a.talentSlot ?? "")) ||
      ("archetype" in a &&
        Object.keys(a.archetype?.picks ?? {}).some((k) => removed.has(k))),
  );
  const change = spent
    ? await changePaths(
        next,
        selections(next.sources),
        next.level,
        draft.mythicalTalents,
      )
    : { updated: next, lost, affected: [] };
  const after = await resolveHero(change.updated);
  const maximum = after.project(draft.adjustments);
  const spell = picks.find((p) => p.contentId === "mythical.magic");
  if (
    spell?.spellId &&
    after.missing.includes(spell.spellId) &&
    !draft.mythicalTalents?.some(
      (p) =>
        p.contentId === "mythical.magic" &&
        p.slot === spell.slot &&
        p.spellId === spell.spellId,
    )
  )
    throw new Error("Unavailable battle spell");
  if (
    hasMythical(picks, "mythical.mana") &&
    !maximum.manaEligible &&
    !hasMythical(draft.mythicalTalents, "mythical.mana")
  )
    throw new Error("Mythical Mana requires maximum mana of 1 or higher");
  let updated = reconcileMythicalMana(
    change.updated,
    maximum.manaEligible,
    change.lost,
  );
  if (maximum.resources) {
    const counters = adjustCounters(
      draft.state,
      before.hero?.resources,
      maximum.resources,
    );
    updated = {
      ...updated,
      state: { ...counters, expended: updated.state.expended },
    };
    updated = reconcileCompanions(
      draft,
      updated,
      before.defense.classDetails,
      after.defense.classDetails,
      after.active,
      change.lost,
    );
  }
  return {
    ...change,
    updated: reconcileMythicalUses(draft, updated, change.lost),
  };
}

function sameConfiguration(a: ClassChoice | undefined, b: ClassChoice) {
  return (
    a?.id === b.id &&
    a.subclassId === b.subclassId &&
    JSON.stringify(a.dual) === JSON.stringify(b.dual) &&
    JSON.stringify(a.picks) === JSON.stringify(b.picks)
  );
}

export async function changeClass(
  draft: HeroDraft,
  requested: ClassChoice,
  level = draft.level,
  roots = selections(draft.sources),
  previousMythical = draft.mythicalTalents,
) {
  const choice = currentClass(draft);
  if (sameConfiguration(choice, requested)) {
    const onlyLevel = mythicLevelChange(draft, roots, level);
    if (onlyLevel) return reconcileLevel(draft, onlyLevel);
  }
  await Promise.all(
    [...selections(draft.sources), ...roots].map(prepareArchetype),
  );
  // A copied configuration can lose a candidate when a member is
  // replaced or the character crosses back below level three.
  const dual = requested.dual;
  if (dual && choice?.dual) {
    const next = { ...dual };
    if (
      dual.thirdLevelFeatureId &&
      dual.thirdLevelFeatureId === choice.dual.thirdLevelFeatureId &&
      (level < 3 ||
        !eligibleThirdLevel(requested.id, dual.classId, draft).some(
          (p) => p.thirdLevelFeatureId === dual.thirdLevelFeatureId,
        ))
    )
      delete next.thirdLevelFeatureId;
    if (
      dual.summonerSubclassId === choice.dual.summonerSubclassId &&
      ![requested.id, dual.classId].includes("class.summoner")
    )
      delete next.summonerSubclassId;
    requested = { ...requested, dual: next };
  }
  const owner = await loadClassInput(requested, level, draft);
  // Order, defense and equipment ownership do not fund any purchases.
  // Preserve even the original learned array when only these fields change.
  if (
    choice?.dual &&
    requested.dual &&
    draft.sheet &&
    level === draft.level &&
    previousMythical === draft.mythicalTalents &&
    (choice.id !== requested.id ||
      choice.dual.defenseClassId !== requested.dual.defenseClassId ||
      choice.dual.equipmentClassId !== requested.dual.equipmentClassId) &&
    owner.members?.every(
      (m) => m.id === choice.id || m.id === choice.dual?.classId,
    ) &&
    choice.dual.thirdLevelFeatureId === requested.dual.thirdLevelFeatureId &&
    choice.dual.summonerSubclassId === requested.dual.summonerSubclassId &&
    JSON.stringify(choice.picks) === JSON.stringify(requested.picks) &&
    samePaths(draft, roots) &&
    compatiblePaths(draft, roots, requested).length === roots.length
  ) {
    let sheet = draft.sheet;
    if (choice.dual.defenseClassId !== requested.dual.defenseClassId) {
      const { guard, spirit } = classDetails(
        owner,
        requested,
        level,
        sheet.abilities,
        draft.sources,
        draft.mythicalTalents,
      );
      sheet = {
        ...sheet,
        statistics: { ...sheet.statistics, guard, spirit },
      };
    }
    return {
      updated: { ...draft, classChoice: requested, sheet },
      lost: [],
      affected: [],
    };
  }
  const oldOwner =
    choice && classIds().includes(choice.id)
      ? await loadClassInput(choice, draft.level, draft)
      : undefined;
  const ancestry = draft.ancestry
    ? (await checkAncestry(draft.ancestry)).details
    : undefined;
  return applyClass(
    draft,
    requested,
    owner,
    ancestry,
    level,
    oldOwner,
    undefined,
    roots,
    await activeRelics(inventory(draft)),
    previousMythical,
  );
}

// In-section edits already have the published owner and ancestry in memory.
// Apply them synchronously so a controlled text field never reverts mid-entry.
export function applyClass(
  draft: HeroDraft,
  requested: ClassChoice,
  owner: ClassInput,
  ancestry: AncestryDetails | undefined,
  level: number,
  oldOwner: ClassInput | undefined,
  edit?: TalentEdit,
  roots = selections(draft.sources),
  active: Active[] = [],
  previousMythical = draft.mythicalTalents,
) {
  if (!edit && level !== draft.level) {
    const previous = currentClass(draft);
    if (sameConfiguration(previous, requested)) {
      const onlyLevel = mythicLevelChange(draft, roots, level);
      if (onlyLevel && !onlyLevel.lost.length) return onlyLevel;
    }
  }
  roots = compatiblePaths(draft, roots, requested);
  const original = draft;
  draft = transferClassMagic(draft, oldOwner, owner);
  const initial = classFeatures(owner, requested, level);
  const grantsForPaths = pathGrants(
    draft,
    roots,
    level,
    initial.features.flatMap((f) => [
      f.id,
      ...(f.spellGrants ?? []).map((g) => g.contentId),
    ]),
    previousMythical,
  );
  if (roots.length || selections(draft.sources).length) {
    const { sources, retained, abilities, state } = grantsForPaths;
    draft = {
      ...draft,
      sources,
      state,
      ...(draft.sheet
        ? { sheet: { ...draft.sheet, abilities: [...retained, ...abilities] } }
        : { spells: undefined, techniques: undefined }),
    };
  }

  const {
    kept: classLearned,
    learnedId,
    removed,
    slots,
  } = reconcileTalents(
    { ...draft, level },
    owner,
    initial.features,
    initial.sub?.id,
    edit,
  );
  if (learnedId && edit && "learn" in edit && edit.choice) {
    const talent = owner.talents.find((t) => t.id === edit.learn);
    if (!talent || (!summonOptions(talent) && !talent.additionalChoices))
      throw new Error("Unexpected talent choice");
    requested = {
      ...requested,
      picks: { ...requested.picks, ["talent:" + learnedId]: [edit.choice] },
    };
  }
  const projected = classDetails(
    owner,
    requested,
    level,
    classLearned,
    draft.sources,
    draft.mythicalTalents,
  );
  // Allow older saves with missing choices to be repaired in place.
  // A new purchase or a changed selection must be valid and distinct.
  for (const pick of projected.pathfinders) {
    const values = requested.picks[pick.key];
    if (
      values?.length &&
      (!pick.value || values.length !== 1) &&
      JSON.stringify(values) !==
        JSON.stringify(draft.classChoice?.picks[pick.key])
    )
      throw new Error("Unavailable pathfinder benefit");
  }
  for (const pick of projected.summonChoices) {
    const before = draft.classChoice?.picks[pick.key] ?? [];
    const after = requested.picks[pick.key] ?? [];
    const changedPick =
      before.length !== after.length || before.some((v, i) => after[i] !== v);
    if ((pick.id === learnedId || changedPick) && !pick.value)
      throw new Error("Choose an available option for " + pick.name);
  }
  if (requested.subclassId && !projected.sub)
    throw new Error("Unknown subclass");
  const previous = currentClass(draft);
  const changed =
    previous?.id !== requested.id ||
    previous?.subclassId !== requested.subclassId ||
    JSON.stringify(previous?.dual) !== JSON.stringify(requested.dual);
  const old =
    oldOwner && previous
      ? classDetails(
          oldOwner,
          previous,
          draft.level,
          original.sheet?.abilities,
          original.sources,
          previousMythical,
        )
      : undefined;
  // Match only the configured roots. Other class-like records on legacy
  // sheets do not establish dual membership or become managed grants.
  const previousIds = previous?.dual
    ? [previous.id, previous.dual.classId]
    : previous
      ? [previous.id]
      : [];
  const priorRoots = new Set(
    previousIds
      .map(
        (id) =>
          draft.sources.find((s) => s.kind === "Class" && s.contentId === id)
            ?.id,
      )
      .filter(Boolean),
  );
  const priorSources = draft.sources.filter(
    (s) =>
      priorRoots.has(s.id) ||
      (s.sourceId &&
        priorRoots.has(s.sourceId) &&
        ((s.kind === "Subclass" &&
          s.contentId ===
            (previous?.dual?.summonerSubclassId ?? previous?.subclassId)) ||
          s.id.startsWith("grant:") ||
          (!draft.classChoice &&
            s.kind === "Theme" &&
            old?.themes.includes(s.contentId ?? "")))),
  );
  const priorIds = new Set(priorSources.map((s) => s.id));
  for (const s of draft.sources)
    if (s.sourceId && priorIds.has(s.sourceId) && s.id.startsWith("grant:"))
      priorIds.add(s.id);
  // Class choices determine all theme and tradition grants. Resolve those
  // before validating dependent selections against the new sources.
  const next = grants(
    owner,
    projected,
    requested,
    (draft.sheet?.equipment ?? draft.equipment)?.weapons,
  );
  const projectedSources = [
    ...draft.sources.filter((s) => !priorIds.has(s.id)),
    ...next.sources,
  ];
  const themeResult = reconcileThemes(
    { ...draft, level },
    projected,
    reconcileMagic(
      { ...draft, level, classChoice: requested, sources: projectedSources },
      projected,
    ).updated.sources,
    classLearned,
    edit,
  );
  const learned = themeResult.kept;
  removed.push(...themeResult.removed);
  const d =
    themeResult.removed.length ||
    (edit && "learn" in edit && edit.learn.startsWith("theme."))
      ? classDetails(
          owner,
          requested,
          level,
          learned,
          draft.sources,
          draft.mythicalTalents,
        )
      : projected;
  const removedKeys = changed
    ? Object.keys(previous?.picks ?? {}).filter(
        (key) =>
          !(key === "faith" && d.features.some((f) => f.faithTraditions)) &&
          !d.all.some((f) => f.id === key && f.learnPerformances !== 0) &&
          !d.performanceSlots.some((slot) => slot.key === key) &&
          !d.summonChoices.some((p) => p.key === key) &&
          !d.damageChoices.some((p) => p.key === key) &&
          !d.pathfinders.some((p) => p.key === key),
      )
    : [];
  for (const pick of d.pathfinders)
    if (
      !pick.value &&
      previous?.picks[pick.key]?.length &&
      requested.picks[pick.key]?.length &&
      !removedKeys.includes(pick.key)
    )
      removedKeys.push(pick.key);
  const lost = removedKeys.flatMap((key) => {
    const f = old?.all.find((feature) => feature.id === key);
    const name = f
      ? featureName(f)
      : (old?.performanceSlots.find((slot) => slot.key === key)?.name ??
        old?.summonChoices.find((p) => p.key === key)?.name ??
        old?.damageChoices.find((p) => p.key === key)?.name ??
        old?.pathfinders.find((p) => p.key === key)?.name ??
        displayName(key));
    return (
      previous?.picks[key].map(
        (v) => name + " · " + pickName(f, v, draft.sheet?.equipment.weapons),
      ) ?? []
    );
  });
  const former = old?.thirdLevel?.selected;
  if (former && !d.features.some((f) => f.id === former))
    lost.push("Third-level feature · " + displayName(former));
  if (
    previous?.dual?.summonerSubclassId &&
    old?.sub &&
    d.sub?.id !== old.sub.id
  )
    lost.push("Summoner subclass · " + old.sub.name);
  lost.push(...grantsForPaths.lost);
  for (const a of removed) {
    const talent =
      old?.acquired.find((t) => t.entry.id === a.id)?.talent ??
      old?.themeAcquired.find((t) => t.entry.id === a.id)?.talent;
    const name = talent ? talentName(talent) : a.id;
    if (draft.state.expended.includes(a.id))
      lost.push("Expended use · " + name);
    lost.push(
      name +
        " · " +
        (draft.sources.find((s) => s.id === a.sourceId)?.name ?? a.talentSlot),
    );
    const key = "talent:" + a.id;
    if (!removedKeys.includes(key)) {
      removedKeys.push(key);
      for (const v of previous?.picks[key] ?? [])
        lost.push(name + " · " + displayName(v));
    }
  }
  // Recheck only managed selections. Older saves and archetype grants
  // have no upgradeSlot and keep their own provenance.
  for (const entry of learned) {
    if (!entry.upgradeSlot || !("contentId" in entry)) continue;
    const slot = d.upgrades.slots.find((s) => s.id === entry.upgradeSlot);
    const upgrade = d.upgrades.catalog.find((u) => u.id === entry.contentId);
    if (slot && (!upgrade || d.upgrades.eligible(upgrade, slot))) continue;
    const previousUpgrade = old?.upgrades.acquired.find(
      (a) => a.entry.id === entry.id,
    );
    lost.push(
      [
        previousUpgrade?.upgrade.name ?? displayName(entry.contentId),
        previousUpgrade?.slot?.label,
      ]
        .filter(Boolean)
        .join(" · "),
    );
    removed.push(entry);
  }
  const picks = { ...requested.picks };
  for (const key of removedKeys) delete picks[key];
  const choice = { ...requested, picks };
  for (const { entry, talent } of d.acquired) {
    if (!entry.talentSlot || next.sources.some((s) => s.id === entry.sourceId))
      continue;
    next.sources.push({
      kind: "Class Talents",
      id: entry.sourceId,
      sourceId: "grant:" + talentOwner(talent),
      name: slots.find((s) => s.id === entry.talentSlot)?.label ?? gmLabel,
    });
  }
  next.sources.push(
    ...themeTalentSources(d, themeResult.slots, "grant:" + owner.id),
  );
  const base = draft.sheet;
  const oldGrants =
    old && oldOwner && previous
      ? grants(oldOwner, old, previous).abilities
      : [];
  const replaced = new Map<string, string>();
  const kept = learned.filter((a) => {
    if (a.upgradeSlot && removed.includes(a)) return false;
    if (!priorIds.has(a.sourceId) || !("contentId" in a)) return true;
    // A generated ID alone doesn't establish ownership. Older exports may
    // reference a retired power that neither set of grants can rebuild.
    if (draft.classChoice && a.id !== "grant:" + a.contentId) return true;
    if (
      !oldGrants.some((g) => "contentId" in g && g.contentId === a.contentId) &&
      !next.abilities.some((g) => g.id === a.id)
    )
      return true;
    replaced.set(a.id, "grant:" + a.contentId);
    return false;
  });
  // A legacy class can acquire a generated ID on its first subclass edit.
  // Reattach dependents to the same owner instead of invalidating them.
  const aliases = new Map<string, string>();
  if (!draft.classChoice && previous?.id === owner.id) {
    for (const source of priorSources) {
      const match = next.sources.find(
        (n) => n.contentId === source.contentId && n.kind === source.kind,
      );
      if (match) aliases.set(source.id, match.id);
    }
  }
  const affected = [...grantsForPaths.affected];
  const sources = draft.sources.flatMap((s): FeatureSource[] => {
    if (aliases.has(s.id) || next.sources.some((n) => n.id === s.id)) return [];
    if (s.sourceId && aliases.has(s.sourceId))
      return [{ ...s, sourceId: aliases.get(s.sourceId) }];
    if (!priorIds.has(s.id)) return [s];
    const dependents = draft.sources.filter(
      // Managed styles are reconciled with their techniques below.
      (child) =>
        child.sourceId === s.id &&
        !child.trainingSlot &&
        !child.magicSlot &&
        !priorIds.has(child.id),
    );
    const remaining = kept.filter((a) => a.sourceId === s.id && !a.magicSlot);
    if (!dependents.length && !remaining.length) return [];
    affected.push(
      ...dependents.map((child) => child.name ?? child.id),
      ...remaining.map((a) => ("custom" in a ? a.custom.name : a.contentId)),
    );
    return [
      {
        ...s,
        kind: "Custom",
        sourceId: undefined,
        name: s.name + " (previous source)",
        features: undefined,
      },
    ];
  });
  const stats = base?.statistics;
  const sheet: SheetData = {
    ...base,
    tier: d.tier,
    proficiencyBonus: d.proficiencyBonus,
    statistics: {
      size: "Unselected",
      resistances: [],
      weaknesses: [],
      ...stats,
      guard: d.guard,
      spirit: d.spirit,
      vision: d.nightVision
        ? "Night Vision"
        : old?.nightVision
          ? "Normal"
          : (stats?.vision ?? "Normal"),
      classSpeedBonus: d.speed - 1,
      movement: (stats?.movement ?? [{ type: "Land", speed: 1 }]).map((m) => ({
        ...m,
        speed: m.speed + d.speed - (old?.speed ?? 1),
      })),
      armorTraining: d.armorTraining,
      weaponTraining: d.weaponTraining,
    },
    resources: {
      maxHP: d.maxHP,
      startingHeroPoints: d.startingHeroPoints,
      recoveries: d.recoveries,
      mana: d.mana,
      extras: [
        ...(base?.resources.extras ?? []).filter(
          (e) => !old?.counters.some((c) => c.id === e.id),
        ),
        ...d.counters,
      ],
    },
    abilities: [
      ...kept.map((a) => ({
        ...a,
        sourceId: aliases.get(a.sourceId) ?? a.sourceId,
      })),
      ...(!base && roots.length
        ? [...grantsForPaths.retained, ...grantsForPaths.abilities]
        : []),
      ...(draft.techniques ?? []),
      ...(draft.spells ?? []),
      ...next.abilities,
    ],
    attacks: base?.attacks ?? [],
    experiences: ordinaryExperiences(draft),
    equipment: {
      weapons: [],
      armor: [],
      items: [],
      ...(base?.equipment ?? draft.equipment),
      alignmentCapacity: d.alignmentCapacity,
    },
  };
  const fields = levelFields(original, level, lost);
  const picksAfter = fields.mythicalTalents ?? draft.mythicalTalents;
  const totals = resourceTotals(
    sheet,
    draft.adjustments,
    ancestry,
    active,
    d.hpPerProficiency,
    picksAfter,
  );
  const state = adjustCounters(
    draft.state,
    draft.sheet &&
      resourceTotals(
        draft.sheet,
        draft.adjustments,
        ancestry,
        active,
        old?.hpPerProficiency,
        original.mythicalTalents,
      ).resources,
    totals.resources,
  );
  state.expended = state.expended.flatMap((id) => {
    if (removed.some((a) => a.id === id)) return [];
    const replacement = replaced.get(id);
    if (!replacement) return [id];
    if (next.abilities.some((a) => a.id === replacement)) return [replacement];
    lost.push("Expended use · " + displayName(replacement));
    return [];
  });
  const updated: HeroDraft = {
    ...draft,
    techniques: undefined,
    spells: undefined,
    equipment: undefined,
    experiences: undefined,
    ...fields,
    classChoice: choice,
    sheet,
    state,
    sources: [...sources, ...next.sources],
  };
  const training = reconcileTraining(
    reconcileMythicalMana(
      reconcileMythicalUses(original, updated, lost),
      totals.manaEligible,
      lost,
    ),
    d,
  );
  const magic = reconcileMagic(training.updated, d);
  return {
    updated: reconcileCompanions(original, magic.updated, old, d, active, lost),
    lost: [...lost, ...training.lost, ...magic.lost],
    affected,
  };
}

async function reconcileLevel(
  draft: HeroDraft,
  change: NonNullable<ReturnType<typeof mythicLevelChange>>,
) {
  if (!change.lost.length) return change;
  const result = await changeMythicalTalents(
    draft,
    change.updated.mythicalTalents ?? [],
  );
  return {
    ...result,
    updated: { ...result.updated, level: change.updated.level },
    lost: [...change.lost, ...result.lost],
  };
}

export async function changePaths(
  draft: HeroDraft,
  roots: Selection[],
  level = draft.level,
  previousMythical = draft.mythicalTalents,
) {
  const onlyLevel = mythicLevelChange(draft, roots, level);
  if (onlyLevel) return reconcileLevel(draft, onlyLevel);
  const choice = currentClass(draft);
  if (choice && classIds().includes(choice.id))
    return changeClass(draft, choice, level, roots, previousMythical);
  await Promise.all(
    [...selections(draft.sources), ...roots].map(prepareArchetype),
  );
  const { sources, abilities, retained, lost, affected, state } = pathGrants(
    draft,
    roots,
    level,
    [],
    previousMythical,
  );
  const all = [...retained, ...abilities];
  const pending = (prefix: string) =>
    all.filter((a) => "contentId" in a && a.contentId.startsWith(prefix));
  const next = {
    ...draft,
    ...levelFields(draft, level, lost),
    sources,
    state,
    ...(draft.sheet
      ? { sheet: { ...draft.sheet, abilities: all } }
      : {
          techniques: pending("technique."),
          spells: [...pending("spell."), ...pending("ritual.")],
        }),
  };
  const training = reconcileTraining(reconcileMythicalUses(draft, next, lost));
  const magic = reconcileMagic(training.updated);
  return {
    updated: magic.updated,
    lost: [...lost, ...training.lost, ...magic.lost],
    affected,
  };
}
