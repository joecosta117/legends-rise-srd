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

export function classDetails(
  owner: PublishedClass,
  choice: ClassChoice,
  level: number,
  learned: readonly LearnedAbility[] = [],
) {
  const sub = owner.subclasses.find((s) => s.id === choice.subclassId);
  const all = [...owner.features, ...(sub?.features ?? [])];
  const features = all.filter((f) => f.level <= level);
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
  const acquired = learned.flatMap((entry) => {
    if (!("contentId" in entry)) return [];
    const talent = owner.talents.find((t) => t.id === entry.contentId);
    return talent ? [{ key: "talent:" + entry.id, talent }] : [];
  });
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
  const bonuses = features.flatMap((f) => (f.benefit ? [f.benefit] : []));
  const defense = (source: string, values: readonly string[]) => ({
    source,
    guard: values.filter((v) => v === "Guard").length,
    spirit: values.filter((v) => v === "Spirit").length,
  });
  const defenseBonuses = [
    defense(owner.name, stats.defenses),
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
  const alignmentCapacity =
    tier + bonuses.reduce((n, b) => n + (b.extraAlignment ?? 0), 0);
  const speed = 1 + bonuses.reduce((n, b) => n + (b.speed ?? 0), 0);
  return {
    all,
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
      1 + bonuses.reduce((n, b) => n + (b.extraHeroPoints ?? 0), 0),
    speed,
    nightVision: bonuses.some((b) => b.nightVision),
    themes: [...stats.themes, ...(sub?.alignment ? [sub.alignment.theme] : [])],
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
    maxHP: bonuses.find((b) => b.hp)?.hp ?? stats.hp,
    recoveries:
      bonuses.find((b) => b.recoveries)?.recoveries ?? stats.recoveries,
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

type Opportunity = {
  sourceId: string;
  kind:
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
  const levels = talentLevels.filter((n) => n <= draft.level);
  if (levels.length)
    for (const kind of ["Class talent", "Theme talent"] as const)
      result.push({
        sourceId: "progression",
        kind,
        count: levels.length,
        requirement: "Levels " + levels.join(", "),
      });
  const shared = "ancestry.human.ambitious";
  if (draft.ancestry?.grantIds?.includes(shared))
    result.push({
      sourceId: shared,
      kind: "Class or theme talent",
      count: 1,
      requirement: "Tier 1 · " + (draft.ancestry.talent ?? "Shared choice"),
    });
  for (const f of d.features) {
    const sourceId = f.id;
    if (f.training) {
      result.push(
        { sourceId, kind: "Fighting style", count: f.training.choose },
        {
          sourceId,
          kind: "Technique",
          count: f.training.choose,
          requirement: "From the chosen style",
        },
      );
    }
    if (f.themeTalentChoice)
      result.push({
        sourceId,
        kind: "Theme talent",
        count: 1,
        eligible: [f.themeTalentChoice],
      });
    if (f.extraTalentTier)
      result.push({
        sourceId,
        kind: "Class talent",
        count: 1,
        requirement: "Tier " + f.extraTalentTier,
      });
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
    if (!count) continue;
    const later = {
      sourceId,
      kind: "Spell or tradition",
      count,
      ...pool,
    } as const;
    if (!elemental) {
      result.push(later);
      continue;
    }
    const known = new Set(
      draft.sources
        .filter((s) => s.kind === "Magic Tradition")
        .map((s) => s.contentId),
    );
    result.push({
      ...later,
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
  for (const id of d.themes)
    sources.push({
      id: root + ":" + id,
      sourceId: d.sub?.alignment?.theme === id ? sources[1].id : root,
      kind: "Theme",
      name: displayName(id),
      contentId: id,
    });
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
) {
  const d = classDetails(owner, requested, level, draft.sheet?.abilities);
  if (requested.subclassId && !d.sub) throw new Error("Unknown subclass");
  const previous = currentClass(draft);
  const changed =
    previous?.id !== owner.id || previous?.subclassId !== d.sub?.id;
  const old =
    oldOwner && previous
      ? classDetails(oldOwner, previous, draft.level, draft.sheet?.abilities)
      : undefined;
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
  const picks = { ...requested.picks };
  for (const key of removedKeys) delete picks[key];
  const choice = { ...requested, picks };
  const next = grants(
    owner,
    d,
    choice,
    (draft.sheet?.equipment ?? draft.equipment)?.weapons,
  );
  const base = draft.sheet;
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
  const oldGrants =
    old && oldOwner && previous
      ? grants(oldOwner, old, previous).abilities
      : [];
  const replaced = new Map<string, string>();
  const kept = (base?.abilities ?? []).filter((a) => {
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
      (child) => child.sourceId === s.id && !priorIds.has(child.id),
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
    const replacement = replaced.get(id);
    if (!replacement) return [id];
    if (next.abilities.some((a) => a.id === replacement)) return [replacement];
    lost.push("Expended use · " + displayName(replacement));
    return [];
  });
  const updated: HeroDraft = {
    ...draft,
    equipment: undefined,
    experiences: undefined,
    level,
    classChoice: choice,
    sheet,
    state,
    sources: [...sources, ...next.sources],
  };
  return { updated, lost, affected };
}
