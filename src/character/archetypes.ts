import { heroSlots } from "./mythicalTalents";
import { normalProgressionLevel } from "./progression";
import type {
  ArchetypeFeature,
  HeroicArchetype,
  LegendaryArchetype,
} from "../content/archetypes/types";
import type { PublishedClass } from "../content/classes/types";
import { talentLevels } from "../content/classes/types";
import { displayName } from "../content/classStats";
import type {
  ClassChoice,
  FeatureSource,
  LearnedAbility,
  CharacterConfig,
} from "./model";
import type { HeroDraft } from "./drafts";
import type { OfficialAbilityId } from "./abilities";

export type Path = HeroicArchetype | LegendaryArchetype;
export type Section = "heroic" | "legendary";
export type Selection = FeatureSource & {
  archetype: NonNullable<FeatureSource["archetype"]>;
};
export const kindOf = (section: Section) =>
  section === "heroic" ? "Heroic Archetype" : "Legendary Archetype";
export const selections = (sources: readonly FeatureSource[]) =>
  sources.filter((s): s is Selection => !!s.archetype);
const owners = new Map<string, Path>();
const catalogs = new Map<Section, Promise<readonly Path[]>>();
export function catalog(section: Section) {
  let request = catalogs.get(section);
  if (!request) {
    request = (async () => {
      const entries: readonly Path[] =
        section === "heroic"
          ? (await import("../content/archetypes/heroic")).heroicArchetypes
          : (await import("../content/archetypes/legendary"))
              .legendaryArchetypes;
      for (const owner of entries) owners.set(owner.id, owner);
      return entries;
    })();
    catalogs.set(section, request);
  }
  return request;
}

const secondClasses = new Map<string, PublishedClass>();
const loaded = new Map<string, Promise<void>>();
// Restore published owners before synchronous editor calculations on imported heroes.
export function prepareArchetype(source: Selection) {
  const id = source.contentId!;
  let request = loaded.get(id);
  if (!request) {
    request = (async () => {
      const { loadArchetype, loadClass } = await import("./abilities");
      const owner = owners.get(id) ?? (await loadArchetype(id));
      if (owner) owners.set(id, owner);
      if (owner && "secondClass" in owner)
        secondClasses.set(id, await loadClass(owner.secondClass));
    })();
    loaded.set(id, request);
  }
  return request;
}
export function eligiblePath(owner: Path, choice?: ClassChoice) {
  return (
    !choice ||
    !("secondClass" in owner) ||
    (owner.secondClass !== choice.id &&
      owner.secondClass !== choice.dual?.classId)
  );
}

// Remove conflicts before deriving grants or talent permissions. The old
// roots remain on the original draft for the normal dependent-loss preview.
export function compatiblePaths(
  draft: HeroDraft,
  roots: Selection[],
  choice: ClassChoice,
) {
  return roots.filter((root) => {
    const owner = owners.get(root.contentId!);
    if (!owner || eligiblePath(owner, choice)) return true;
    if (
      !draft.sources.some(
        (s) =>
          s.archetype && s.id === root.id && s.contentId === root.contentId,
      )
    )
      throw new Error("Unavailable multiclass archetype: " + owner.title);
    return false;
  });
}

export function selectPath(owner: Path, gm = false): Selection {
  return {
    id: crypto.randomUUID(),
    name: owner.title,
    kind:
      owner.classification === "Heroic"
        ? "Heroic Archetype"
        : "Legendary Archetype",
    contentId: owner.id,
    archetype: { gm, picks: {} },
  };
}
export const pathName = (f: ArchetypeFeature) =>
  "card" in f ? f.card.name : f.name;
export function paths(
  sources: readonly FeatureSource[],
  level: number,
  mythicalTalents?: HeroDraft["mythicalTalents"],
) {
  const extra = heroSlots(mythicalTalents, level);
  level = normalProgressionLevel(level);
  const roots = selections(sources);
  // Permissions apply from the printed unlock level, even on a hero created
  // at a higher level. Include class talents granted by other active paths.
  const levels = talentLevels
    .filter((n) => n <= level)
    .map((n) => ({ key: "Class:" + n, level: Number(n) }));
  levels.push(...extra);
  for (const root of roots) {
    const path = owners.get(root.contentId!);
    if (!path || level < path.level) continue;
    for (const f of path.features)
      if (f.talents && f.level <= level)
        for (let i = 0; i < f.talents.class; i++)
          levels.push({ key: f.id + ":Class:" + i, level: f.level });
  }
  return roots
    .flatMap((source) => {
      const owner = owners.get(source.contentId!);
      if (!owner || (!source.archetype.gm && level < owner.level)) return [];
      const picks = source.archetype.picks;
      const second = secondClasses.get(owner.id);
      const subclass = second?.subclasses.find((s) => s.id === picks.subclass);
      const visible = owner.features.filter(
        (f) => f.level <= Math.max(owner.level, level),
      );
      const branch = visible
        .flatMap((f) => f.choices ?? [])
        .find((c) => c.id === picks.branch);
      const features: ArchetypeFeature[] = [
        ...visible,
        ...(branch ? [branch] : []),
      ];
      const inherited = features.flatMap((f) => [
        ...(second?.features.filter((item) =>
          f.classGrants?.some((id) => id === item.id),
        ) ?? []),
        ...(subclass?.features.filter(
          (item) => item.level === f.subclassFeatureLevel,
        ) ?? []),
      ]);
      const options: {
        key: string;
        label: string;
        values: readonly string[];
      }[] = [];
      for (const f of visible) {
        if (f.choices)
          options.push({
            key: "branch",
            label: pathName(f),
            values: f.choices.map((c) => c.id),
          });
        const list = f.realms ?? f.mutations ?? f.energyTypes;
        if (list) options.push({ key: f.id, label: pathName(f), values: list });
        if (f.excludeSubclassTheme && second)
          options.push({
            key: "subclass",
            label: "Summoner Subclass",
            values: second.subclasses.map((s) => s.id),
          });
      }
      for (const f of inherited) {
        const values =
          f.bestiary?.types ??
          f.environments ??
          (f.elementChoice ? subclass?.alignment?.traditions : undefined);
        if (values)
          for (let i = 0; i < (f.bestiary?.picks[1] ?? 1); i++)
            options.push({
              key: f.id + ":" + i,
              label: "card" in f ? f.card.name : f.name,
              values,
            });
      }
      const arcaneWeapon = inherited.find(
        (f) => f.id === "class.swordmage.arcane-weapon",
      );
      if (arcaneWeapon)
        options.push({
          key: arcaneWeapon.id,
          label: "Arcane Weapon",
          values: [],
        });
      const element = inherited.find((f) => f.elementChoice);
      const magic = features.find((f) => f.magic)?.magic;
      const fixed =
        magic?.fixedTradition ??
        (element ? picks[element.id + ":0"] : undefined);
      const traditions =
        magic?.traditions ??
        (magic?.traditionsFrom
          ? (subclass?.alignment?.traditions ??
            second?.features.find((f) => f.id === magic.traditionsFrom)?.magic
              ?.traditions ??
            [])
          : undefined);
      const benefits = features.flatMap((f) => (f.benefit ? [f.benefit] : []));
      for (const f of features) {
        const value = picks[f.id];
        if (f.energyTypes?.includes(value))
          benefits.push({ resistances: [displayName(value)] });
        if (f.realms?.includes(value)) {
          const resistance: Record<string, string> = {
            air: "Lightning",
            earth: "Physical",
            fire: "Fire",
            ice: "Cold",
            water: "Fire",
          };
          benefits.push({
            resistances: [resistance[value]],
            fly: value === "air" ? "land" : undefined,
            swim: value === "water" ? "land" : undefined,
            nightVision: value === "fire" ? true : undefined,
          });
        }
      }
      const reference = second?.reference;
      const upgrades = features.find((f) => f.upgrades)?.upgrades;
      const exchanges = features.flatMap((f) => {
        const swap = f.insteadOfClassTalent;
        if (!swap) return [];
        const kind =
          "spellOrTradition" in swap
            ? ("Magic" as const)
            : ("Training" as const);
        return levels
          .filter((slot) => slot.level >= f.level)
          .map((slot) => ({
            ...slot,
            kind,
            upgrades: upgrades?.perClassTalent,
          }));
      });
      const classOptions: {
        key: string;
        label: string;
        values: readonly string[];
      }[] = [];
      if (reference && "performances" in reference) {
        for (const f of inherited) {
          const parent = features.find((g) =>
            g.classGrants?.some((id) => id === f.id),
          );
          const count = parent?.learnPerformances ?? f.learnPerformances ?? 0;
          for (let i = 0; i < count; i++)
            classOptions.push({
              key: f.id + ":" + i,
              label: "Bardic Performance",
              values: reference.performances.map((o) => o.id),
            });
        }
      }
      if (upgrades && reference && "upgrades" in reference) {
        const values = reference.upgrades
          .filter((o) => !o.minimumTier || level >= 5)
          .map((o) => o.id);
        const add = (key: string, count: number) => {
          for (let i = 0; i < count; i++)
            classOptions.push({
              key: key + ":" + i,
              label: "Magesmith Upgrade",
              values,
            });
        };
        add("upgrade", upgrades.initial);
        for (const e of exchanges)
          if (picks[e.key] === "Upgrades") add(e.key, upgrades.perClassTalent);
      }
      return [
        {
          source,
          classOptions,
          owner,
          picks,
          features,
          options,
          inherited,
          subclass,
          benefits,
          fixed,
          traditions,
          element,
          exchanges,
          hp: branch?.hitPoints ?? owner.hitPoints ?? 0,
        },
      ];
    })
    .sort((a, b) => a.owner.level - b.owner.level);
}
export type AcquiredPath = ReturnType<typeof paths>[number];
export function pathMagic(active: AcquiredPath[], classMana?: number) {
  return classMana
    ? undefined
    : active.flatMap((p) => p.features).find((f) => f.magic);
}

export function pathStatistics(
  hero: CharacterConfig,
  overrides: HeroDraft["overrides"],
  baseProficiency = hero.progression.proficiencyBonus,
) {
  const resources = { ...hero.resources };
  const statistics = { ...hero.statistics };
  for (const p of paths(hero.sources, hero.progression.level)) {
    for (const b of p.benefits) {
      // Class resolution already included the base proficiency contribution.
      resources.maxHP +=
        (b.hpPerProficiency ?? 0) *
        (hero.progression.proficiencyBonus - baseProficiency);
      if (b.creatureType) statistics.creatureType = b.creatureType;
      statistics.resistances = [
        ...new Set([...statistics.resistances, ...(b.resistances ?? [])]),
      ];
      for (const [type, value] of [
        ["Fly", b.fly],
        ["Swim", b.swim],
      ] as const) {
        if (!value) continue;
        const old = statistics.movement.find((m) => m.type === type);
        const land =
          statistics.movement.find((m) => m.type === "Land")?.speed ?? 1;
        const speed =
          value === 1
            ? Math.max(
                value + (statistics.classSpeedBonus ?? 0),
                old?.speed ?? 0,
              )
            : old &&
                (type === "Fly" ||
                  p.owner.id === "archetype.emergent-primordial")
              ? old.speed + 1
              : Math.max(old?.speed ?? 0, land);
        statistics.movement = [
          ...statistics.movement.filter((m) => m.type !== type),
          { type, speed },
        ];
      }
    }
  }
  return { ...hero, resources, statistics: { ...statistics, ...overrides } };
}

// Only replace grants that the published path can identify. A matching
// instance prefix can also belong to an unavailable power in an older save.
function pathAbilities(
  p: AcquiredPath,
  primary: readonly string[] = [],
  retained: readonly LearnedAbility[] = [],
) {
  const { source, picks, features } = p;
  const prefix = "path:" + source.id + ":";
  const abilities: LearnedAbility[] = [];
  const grant = (id: string) =>
    abilities.push({
      id: prefix + id,
      sourceId: source.id,
      contentId: id as OfficialAbilityId,
    });
  for (const f of features) {
    if (!f.choices) grant(f.id);
    for (const id of [
      f.techniqueGrant,
      f.ritualGrant,
      ...(f.spellGrants ?? []).map((g) => g.contentId),
      ...(f.classGrants ?? []),
    ]) {
      if (!id) continue;
      if (
        (f.ifTechniqueKnown || f.ifSpellKnown) &&
        retained.some((a) => "contentId" in a && a.contentId === id)
      )
        continue;
      if (primary.includes(id)) continue;
      grant(id);
    }
  }
  for (const option of p.classOptions)
    if (option.values.includes(picks[option.key])) grant(picks[option.key]);
  for (const f of p.inherited) {
    if (!primary.includes(f.id) && f.id.startsWith("subclass.")) grant(f.id);
    for (const g of f.spellGrants ?? [])
      if (!primary.includes(g.contentId)) grant(g.contentId);
  }
  return abilities;
}

export function pathGrants(
  draft: HeroDraft,
  roots: Selection[],
  level: number,
  primary: readonly string[] = [],
  previousMythical = draft.mythicalTalents,
) {
  const lost: string[] = [];
  const previous = selections(draft.sources);
  const standard = roots.filter((s) => !s.archetype.gm);
  if (
    new Set(standard.map((s) => s.kind)).size !== standard.length ||
    new Set(roots.map((s) => s.contentId)).size !== roots.length
  )
    throw new Error("Duplicate archetype");
  // A missing owner must never erase an imported selection on a later edit.
  if ([...roots, ...previous].some((s) => !owners.has(s.contentId!)))
    throw new Error("Unknown archetype");
  const retired = new Set(
    draft.sources
      .filter((s) =>
        previous.some(
          (root) =>
            s.id === root.id || s.id.startsWith("path:" + root.id + ":"),
        ),
      )
      .map((s) => s.id),
  );
  const prior = paths(previous, draft.level, previousMythical);
  const active = paths(roots, level, draft.mythicalTalents);
  // Older reservations named the authorizing archetype in the purchase ID.
  // Keep the very same class talent when another path still authorizes it.
  // Explicitly restoring a reserved talent must still release its purchase.
  const aliases = new Map<string, string>();
  for (const p of prior) {
    for (const e of p.exchanges) {
      if (p.picks[e.key] !== e.kind) continue;
      const permits = active.filter((next) =>
        next.exchanges.some((x) => x.key === e.key && x.kind === e.kind),
      );
      if (
        permits.length &&
        !permits.some((next) => next.owner === p.owner) &&
        !active.some((next) => next.picks[e.key] === e.kind)
      )
        aliases.set(p.owner.id + ":" + e.key, e.key);
    }
  }
  function preserve<T extends FeatureSource | LearnedAbility>(entry: T): T {
    const magicSlot = entry.magicSlot && aliases.get(entry.magicSlot);
    if (magicSlot) return { ...entry, magicSlot };
    const trainingSlot = entry.trainingSlot && aliases.get(entry.trainingSlot);
    if (trainingSlot)
      return {
        ...entry,
        trainingSlot,
        ...("kind" in entry && { sourceId: undefined }),
      };
    return entry;
  }
  const sources = draft.sources.filter((s) => !retired.has(s.id)).map(preserve);
  const existing = draft.sheet?.abilities ?? [
    ...(draft.techniques ?? []),
    ...(draft.spells ?? []),
  ];
  const oldGrants = new Set(
    prior.flatMap((p) => pathAbilities(p).map((a) => a.id)),
  );
  const retained = existing
    .filter(
      (a) =>
        "custom" in a ||
        a.id !== "path:" + a.sourceId + ":" + a.contentId ||
        !oldGrants.has(a.id),
    )
    .map(preserve);
  const abilities: LearnedAbility[] = [];
  for (const p of active) {
    const { source, features, picks, fixed, options } = p;
    const prefix = "path:" + source.id + ":";
    const allowed = new Set([
      ...[...options, ...p.classOptions].map((o) => o.key),
      ...p.exchanges
        .filter(
          (e) =>
            picks[e.key] === e.kind ||
            (e.upgrades && picks[e.key] === "Upgrades"),
        )
        .map((e) => e.key),
    ]);
    const valid = Object.fromEntries(
      Object.entries(picks).filter(([key]) => allowed.has(key)),
    );
    const labels = options.flatMap((o) =>
      valid[o.key]
        ? [
            o.label +
              " · " +
              (o.key === "class.swordmage.arcane-weapon"
                ? ((draft.sheet?.equipment ?? draft.equipment)?.weapons.find(
                    (w) => w.id === valid[o.key],
                  )?.name ?? "Choose weapon")
                : displayName(valid[o.key])),
          ]
        : [],
    );
    if (source.archetype.gm) labels.push("GM-approved exception");
    sources.push({
      ...source,
      features: labels,
      archetype: { ...source.archetype, picks: valid },
    });
    if (fixed)
      sources.push({
        id: prefix + fixed,
        sourceId: source.id,
        kind: "Magic Tradition",
        contentId: fixed,
        name: displayName(fixed),
      });
    for (const f of features) {
      if (
        f.style &&
        !sources.some(
          (s) => s.kind === "Fighting Style" && s.contentId === f.style,
        )
      )
        sources.push({
          id: prefix + f.style,
          sourceId: source.id,
          kind: "Fighting Style",
          contentId: f.style,
          name: displayName(f.style),
        });
    }
    abilities.push(...pathAbilities(p, primary, retained));
  }
  for (const old of previous) {
    const current = sources.find((s) => s.id === old.id);
    if (!current) lost.push(old.name ?? old.id);
    for (const [key, value] of Object.entries(old.archetype.picks))
      if (current?.archetype?.picks[key] !== value)
        lost.push((old.name ?? "Archetype") + " · " + displayName(value));
  }
  const removed = existing.filter(
    (a) =>
      !retained.some((b) => b.id === a.id) &&
      !abilities.some((b) => b.id === a.id),
  );
  const expended = draft.state.expended.filter((id) => {
    const a = removed.find((a) => a.id === id);
    if (a)
      lost.push(
        "Expended use · " + displayName("contentId" in a ? a.contentId : id),
      );
    return !a;
  });
  const affected: string[] = [];
  for (const old of draft.sources) {
    if (!retired.has(old.id) || sources.some((s) => s.id === old.id)) continue;
    const dependents = [
      ...sources
        .filter((s) => s.sourceId === old.id && !s.trainingSlot)
        .map((s) => s.name ?? s.id),
      ...retained
        .filter((a) => a.sourceId === old.id && !a.magicSlot && !a.trainingSlot)
        .map((a) => ("custom" in a ? a.custom.name : displayName(a.contentId))),
    ];
    if (!dependents.length) continue;
    affected.push(...dependents);
    sources.push({
      id: old.id,
      kind: "Custom",
      name: old.name + " (previous source)",
    });
  }
  return {
    sources,
    abilities,
    retained,
    affected,
    lost,
    state: { ...draft.state, expended },
  };
}
