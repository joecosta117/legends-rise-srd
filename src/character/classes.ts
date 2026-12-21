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
  ambitious,
  gmLabel,
  type TalentEdit,
} from "./talents";
import {
  talentLevels,
  type PublishedClass,
  type ClassFeature,
} from "../content/classes/types";
import { displayName } from "../content/classStats";
import { loadClass, classIds, type OfficialAbilityId } from "./abilities";
import {
  ordinaryExperiences,
  tierForLevel,
  type HeroDraft,
  type SheetData,
} from "./drafts";
import type { ClassChoice, FeatureSource, LearnedAbility } from "./model";
import {
  ancestryResources,
  adjustCounters,
  type Details as AncestryDetails,
} from "./ancestry";
import { checkAncestry } from "./references";

export { selectionSlots };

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
  owner: PublishedClass,
  choice: ClassChoice,
  level: number,
) {
  const sub = owner.subclasses.find((s) => s.id === choice.subclassId);
  const all = [...owner.features, ...(sub?.features ?? [])];
  return { sub, all, features: all.filter((f) => f.level <= level) };
}

export function classDetails(
  owner: PublishedClass,
  choice: ClassChoice,
  level: number,
  learned: readonly LearnedAbility[] = [],
) {
  const { sub, all, features } = classFeatures(owner, choice, level);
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
    element && sub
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
  const talentBenefits = acquired.flatMap(({ talent }) =>
    talent.benefit ? [talent.benefit] : [],
  );
  const pathfinders = acquired.flatMap(({ key, talent }) =>
    talent.additionalChoices && "name" in talent
      ? [
          {
            key,
            name: talent.name,
            options: talent.additionalChoices,
            value: choice.picks[key]?.[0],
          },
        ]
      : [],
  );
  const performances =
    owner.reference && "performances" in owner.reference
      ? owner.reference.performances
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
  const proficiencyBonus = tier * 2;
  const stats = owner.stats;
  const bonuses = [
    ...features.flatMap((f) => (f.benefit ? [f.benefit] : [])),
    ...talentBenefits,
  ];
  const defense = (source: string, values: readonly string[]) => ({
    source,
    guard: values.filter((v) => v === "Guard").length,
    spirit: values.filter((v) => v === "Spirit").length,
  });
  const defenseBonuses = [
    defense(owner.name, stats.defenses),
    ...acquired.flatMap(({ talent }) =>
      talent.benefit?.defenses
        ? [defense(talentName(talent), talent.benefit.defenses)]
        : [],
    ),
    ...features.flatMap((f) =>
      f.benefit?.defenses
        ? [
            defense(
              (sub?.features.includes(f) ? sub.name : owner.name) +
                " · " +
                featureName(f),
              f.benefit.defenses,
            ),
          ]
        : [],
    ),
  ];
  const magic = features.find((f) => f.magic)?.magic;
  const alignmentCapacity = talentBenefits.some((b) => b.alignmentByProficiency)
    ? proficiencyBonus
    : tier + bonuses.reduce((n, b) => n + (b.extraAlignment ?? 0), 0);
  const speed = 1 + bonuses.reduce((n, b) => n + (b.speed ?? 0), 0);
  return {
    all,
    acquired,
    themeAcquired,
    origin,
    originTradition,
    talentTraditions: acquired.flatMap(({ talent, entry }) =>
      talent.originMagic && originTradition
        ? [{ id: originTradition, sourceId: entry.sourceId }]
        : talent.traditionChoice?.length === 1
          ? [{ id: talent.traditionChoice[0], sourceId: entry.sourceId }]
          : [],
    ),
    subclassGrants,
    elementFeature,
    element,
    elementSource,
    pathfinders,
    performances,
    performanceSlots,
    known,
    features,
    sub,
    tier,
    proficiencyBonus,
    alignmentCapacity,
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
      ...stats.themes,
      ...(origin && acquired.some(({ talent }) => talent.originThemeTalent)
        ? [origin.theme]
        : []),
      ...(sub?.alignment ? [sub.alignment.theme] : []),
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
    maxHP:
      (bonuses.find((b) => b.hp)?.hp ?? stats.hp) +
      talentBenefits.reduce(
        (n, b) => n + (b.hpPerProficiency ?? 0) * proficiencyBonus,
        0,
      ),
    recoveries:
      (bonuses.find((b) => b.recoveries)?.recoveries ?? stats.recoveries) +
      talentBenefits.reduce((n, b) => n + (b.extraRecoveries ?? 0), 0),
    mana: magic?.mana[level >= 8 ? 8 : level >= 5 ? 5 : 1],
    counters: features.flatMap((f) =>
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
  const extra = f.bestiary
    ? "creatureTypes"
    : f.environments
      ? "environments"
      : undefined;
  const bonus = extra
    ? details.pathfinders.reduce(
        (sum, p) => sum + (p.value === extra ? p.options[extra] : 0),
        0,
      )
    : 0;
  return {
    options,
    count: (f.bestiary ? total(f.bestiary.picks, level) : 1) + bonus,
  };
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
      slot.id === ambitious ||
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
  for (const { key: sourceId, talent: t } of d.acquired) {
    if (t.learnUpgrades)
      result.push({ sourceId, kind: "Upgrade", count: t.learnUpgrades });
    if (t.knownTraditionSpells || t.spellFromAnyTradition)
      result.push({
        sourceId,
        kind: "Battle spell",
        count: t.knownTraditionSpells ?? 1,
        requirement: t.knownTraditionSpells
          ? "Known traditions · Up to hero tier"
          : "Any tradition",
      });
    if (t.traditionChoice && t.traditionChoice.length > 1)
      result.push({
        sourceId,
        kind: "Tradition",
        count: 1,
        eligible: t.traditionChoice,
      });
    if (t.originMagic && !d.originTradition)
      result.push({
        sourceId,
        kind: "Tradition",
        count: 1,
        requirement: "Choose your origin first",
      });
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
  for (const f of d.features) {
    const sourceId = f.id;
    if (f.upgradesLearned)
      result.push({
        sourceId,
        kind: "Upgrade",
        count: total(f.upgradesLearned, draft.level),
      });
    if (f.faithTraditions)
      result.push({
        sourceId,
        kind: "Faith association",
        count: f.faithTraditions,
        requirement: "Agree on traditions with your GM",
      });
    const m = f.magic;
    if (!m) continue;
    if (m.firstTraditions)
      result.push({
        sourceId,
        kind: "Tradition",
        count: 1,
        eligible: m.firstTraditions,
      });
    const pool = {
      eligible: m.fromSubclass ? d.sub?.alignment?.traditions : m.traditions,
      excluded: m.excludedTraditions,
      requirement: m.fromFaith
        ? "Associated with your faith"
        : m.fromSubclass && !d.sub
          ? "Choose a subclass first"
          : undefined,
    };
    const elemental = m.fromSubclass && d.elementFeature;
    if (!elemental)
      result.push({
        sourceId,
        kind: "Tradition",
        count:
          m.startingTraditions -
          Number(!!m.fixedTradition) -
          Number(!!m.firstTraditions),
        ...pool,
      });
    result.push({
      sourceId,
      kind: "Battle spell",
      eligible: elemental && d.element ? [d.element] : undefined,
      count: m.startingSpellsFromTradition * m.startingTraditions,
      requirement:
        (m.startingSpellTier ? "Tier " + m.startingSpellTier + " · " : "") +
        m.startingSpellsFromTradition +
        " per starting tradition, in addition to its tier 0 spell",
    });
    const count = m.spellOrTraditionLevels.filter(
      (n) => n <= draft.level,
    ).length;
    const extra = d.acquired.filter(({ talent }) => talent.spellOrTradition);
    if (!count && !extra.length) continue;
    const later = {
      sourceId,
      kind: "Spell or tradition",
      count,
      ...pool,
    } as const;
    const offers = [
      ...(count ? [later] : []),
      ...extra.map(({ key }) => ({ ...later, sourceId: key, count: 1 })),
    ];
    if (!elemental) {
      result.push(...offers);
      continue;
    }
    const known = new Set(
      draft.sources
        .filter((s) => s.kind === "Magic Tradition")
        .map((s) => s.contentId),
    );
    for (const offer of offers)
      result.push({
        ...offer,
        spellTraditions: pool.eligible,
        eligible: d.element
          ? pool.eligible?.filter((id) => id !== d.element && !known.has(id))
          : undefined,
        requirement: d.element ? undefined : "Choose your element first",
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
    return [{ feature, list, count, values, selected, status }];
  });
}

function grants(
  owner: PublishedClass,
  d: Details,
  choice: ClassChoice,
  weapons: SheetData["equipment"]["weapons"] = [],
) {
  const root = "grant:" + owner.id;
  const sources: FeatureSource[] = [
    {
      id: root,
      kind: "Class",
      name: owner.name,
      contentId: owner.id,
      features: [],
    },
  ];
  const abilities: LearnedAbility[] = [];
  if (d.sub)
    sources.push({
      id: "grant:" + d.sub.id,
      sourceId: root,
      kind: "Subclass",
      name: d.sub.name,
      contentId: d.sub.id,
      features: [],
    });
  // Keep separate grants even when two sources supply the same theme.
  function addTheme(id: string, sourceId: string) {
    const key = root + ":" + id;
    sources.push({
      id: sources.some((s) => s.id === key) ? key + ":" + sourceId : key,
      sourceId,
      kind: "Theme",
      name: displayName(id),
      contentId: id,
    });
  }
  for (const id of owner.stats.themes) addTheme(id, root);
  for (const { talent, entry } of d.acquired)
    if (talent.originThemeTalent && d.origin)
      addTheme(d.origin.theme, entry.sourceId);
  if (d.sub?.alignment) addTheme(d.sub.alignment.theme, "grant:" + d.sub.id);
  for (const f of d.features) {
    const source = d.sub?.features.includes(f) ? sources[1] : sources[0];
    const sourceId = source.id;
    const values = choice.picks[f.id] ?? [];
    if (values.length && !f.learnPerformances)
      source.features?.push(
        featureName(f) +
          " · " +
          values.map((v) => pickName(f, v, weapons)).join(", "),
      );
    const fixed = f.magic?.fixedTradition;
    if (fixed)
      sources.push({
        id: root + ":" + fixed,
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
  for (const { id, sourceId } of d.talentTraditions)
    sources.push({
      id: root + ":" + id,
      sourceId,
      kind: "Magic Tradition",
      contentId: id,
      name: displayName(id),
    });
  for (const slot of d.performanceSlots) {
    if (!slot.selected) continue;
    const id = slot.selected.id;
    abilities.push({
      id: "grant:" + id,
      contentId: id as OfficialAbilityId,
      sourceId: root,
    });
    sources[0].features?.push(slot.name + " · " + slot.selected.card.name);
  }
  return { sources, abilities };
}

export async function changeClass(
  draft: HeroDraft,
  requested: ClassChoice,
  level = draft.level,
) {
  const owner = await loadClass(requested.id);
  const previous = currentClass(draft);
  const oldOwner =
    previous && classIds().includes(previous.id)
      ? await loadClass(previous.id)
      : undefined;
  const ancestry = draft.ancestry
    ? (await checkAncestry(draft.ancestry)).details
    : undefined;
  return applyClass(draft, requested, owner, ancestry, level, oldOwner);
}

// In-section edits already have the published owner and ancestry in memory.
// Apply them synchronously so a controlled text field never reverts mid-entry.
export function applyClass(
  draft: HeroDraft,
  requested: ClassChoice,
  owner: PublishedClass,
  ancestry: AncestryDetails | undefined,
  level: number,
  oldOwner: PublishedClass | undefined,
  edit?: TalentEdit,
) {
  const initial = classFeatures(owner, requested, level);
  const {
    kept: classLearned,
    removed,
    slots,
  } = reconcileTalents(
    { ...draft, level },
    owner,
    initial.features,
    requested.subclassId,
    edit,
  );
  const projected = classDetails(owner, requested, level, classLearned);
  if (requested.subclassId && !projected.sub)
    throw new Error("Unknown subclass");
  const previous = currentClass(draft);
  const changed =
    previous?.id !== owner.id || previous?.subclassId !== projected.sub?.id;
  const old =
    oldOwner && previous
      ? classDetails(oldOwner, previous, draft.level, draft.sheet?.abilities)
      : undefined;
  const priorRoot = draft.sources.find(
    (s) => s.kind === "Class" && s.contentId === previous?.id,
  );
  const priorSources = draft.sources.filter(
    (s) =>
      priorRoot &&
      (s.id === priorRoot.id ||
        (s.sourceId === priorRoot.id &&
          ((s.kind === "Subclass" && s.contentId === previous?.subclassId) ||
            s.id.startsWith("grant:") ||
            (!draft.classChoice &&
              s.kind === "Theme" &&
              old?.themes.includes(s.contentId ?? ""))))),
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
    projectedSources,
    classLearned,
    edit,
  );
  const learned = themeResult.kept;
  removed.push(...themeResult.removed);
  const d =
    themeResult.removed.length ||
    (edit && "learn" in edit && edit.learn.startsWith("theme."))
      ? classDetails(owner, requested, level, learned)
      : projected;
  const removedKeys = changed
    ? Object.keys(previous?.picks ?? {}).filter(
        (key) =>
          !d.all.some((f) => f.id === key) &&
          !d.performanceSlots.some((slot) => slot.key === key) &&
          !d.pathfinders.some((p) => p.key === key),
      )
    : [];
  const lost = removedKeys.flatMap((key) => {
    const f = old?.all.find((feature) => feature.id === key);
    const name = f
      ? featureName(f)
      : (old?.performanceSlots.find((slot) => slot.key === key)?.name ??
        old?.pathfinders.find((p) => p.key === key)?.name ??
        displayName(key));
    return (
      previous?.picks[key].map(
        (v) => name + " · " + pickName(f, v, draft.sheet?.equipment.weapons),
      ) ?? []
    );
  });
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
  const picks = { ...requested.picks };
  for (const key of removedKeys) delete picks[key];
  const choice = { ...requested, picks };
  for (const { entry } of d.acquired) {
    if (!entry.talentSlot || next.sources.some((s) => s.id === entry.sourceId))
      continue;
    next.sources.push({
      kind: "Class Talents",
      id: entry.sourceId,
      sourceId: "grant:" + owner.id,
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
    if (!priorIds.has(a.sourceId) || !("contentId" in a)) return true;
    if (
      draft.classChoice
        ? a.id !== "grant:" + a.contentId
        : !oldGrants.some(
            (g) => "contentId" in g && g.contentId === a.contentId,
          )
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
  const affected: string[] = [];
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
        !priorIds.has(child.id),
    );
    const remaining = kept.filter((a) => a.sourceId === s.id);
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
      ...(draft.techniques ?? []),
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
  const state = adjustCounters(
    draft,
    ancestryResources(sheet.resources, d.proficiencyBonus, ancestry),
    ancestry,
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
    equipment: undefined,
    experiences: undefined,
    level,
    classChoice: choice,
    sheet,
    state,
    sources: [...sources, ...next.sources],
  };
  const training = reconcileTraining(updated, d);
  return {
    updated: training.updated,
    lost: [...lost, ...training.lost],
    affected,
  };
}
