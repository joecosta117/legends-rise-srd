import { normalProgressionLevel } from "./progression";
import {
  paths,
  pathMagic,
  pathName,
  pathGrants,
  selections,
} from "./archetypes";
import tiers from "virtual:spell-tiers";
import type { ClassInput } from "./dualClass";
import type { classDetails, Opportunity } from "./classes";
import { acquiredExperiences, tierForLevel, type HeroDraft } from "./drafts";
import type { FeatureSource, LearnedAbility } from "./model";
import type { OfficialAbilityId } from "./abilities";
import { displayName } from "../content/classStats";
import {
  learningTalents,
  talentSlots,
  talentOwner,
  talentName,
  gmLabel,
} from "./talents";

type Details = ReturnType<typeof classDetails>;
type Slot = Opportunity & {
  id: string;
  label: string;
  kind: "Tradition" | "Battle spell" | "Spell or tradition";
  tier: number;
  exact?: boolean;
  startingClassFeature?: string;
  anyTradition?: boolean;
  traditionSource?: string;
  tierZeroOnly?: boolean;
  repeatChoices?: string[];
  fromFaith?: boolean;
};
type Tradition = FeatureSource & { contentId: string };
const traditionOf = (id: string) => id.split(".")[1];
const spellIds = Object.keys(tiers);
const zeroes = new Map<string, string[]>();
for (const [id, tier] of Object.entries(tiers)) {
  if (tier !== 0) continue;
  const key = traditionOf(id);
  zeroes.set(key, [...(zeroes.get(key) ?? []), id]);
}
const special = new Map([
  ["gm", gmLabel],
  ["train", "Downtime · Train"],
  ["study", "Ritual study"],
]);
const sharedMagic = "dual:magic";

// A retained caster can still authorize the same level's purchase when
// moving into or out of the shared schedule. Reconciliation checks the new
// tier and pool and removes choices at levels that no longer grant learning.
export function transferClassMagic(
  draft: HeroDraft,
  before: ClassInput | undefined,
  after: ClassInput,
) {
  const wasShared = before?.progression?.contributors.length === 2;
  const nowShared = after.progression?.contributors.length === 2;
  if (!draft.sheet || !before || wasShared === nowShared) return draft;
  const shared = wasShared ? before : after;
  const single = wasShared ? after : before;
  const caster = single.features.find((f) =>
    shared.progression?.contributors.includes(f.id),
  );
  if (!caster) return draft;
  const from = wasShared ? sharedMagic : caster.id;
  const to = wasShared ? caster.id : sharedMagic;
  function transfer<T extends FeatureSource | LearnedAbility>(entry: T): T {
    const key = entry.magicSlot;
    if (!key?.startsWith(from + ":")) return entry;
    const level = key.slice(from.length + 1);
    return /^\d+$/.test(level)
      ? { ...entry, magicSlot: to + ":" + level }
      : entry;
  }
  return {
    ...draft,
    sources: draft.sources.map(transfer),
    sheet: { ...draft.sheet, abilities: draft.sheet.abilities.map(transfer) },
  };
}

export function magicPlan(
  draft: Pick<
    HeroDraft,
    | "level"
    | "mythicalTalents"
    | "ancestry"
    | "sources"
    | "classChoice"
    | "spells"
    | "techniques"
  > & { sheet?: { abilities: LearnedAbility[] } },
  d?: Details,
  preferredSlot?: string,
) {
  const normalLevel = normalProgressionLevel(draft.level);
  const tier = tierForLevel(normalLevel);
  const slots: Slot[] = [];
  const traditions = draft.sources.filter(
    (s): s is Tradition => s.kind === "Magic Tradition" && !!s.contentId,
  );
  const spells = (draft.sheet?.abilities ?? draft.spells ?? []).filter(
    (a): a is LearnedAbility & { contentId: OfficialAbilityId } =>
      "contentId" in a && /^(spell|ritual)\./.test(a.contentId),
  );
  const known = new Set([
    ...spells.map((a) => String(a.contentId)),
    ...(draft.mythicalTalents ?? []).flatMap((p) =>
      p.contentId === "mythical.magic" &&
      p.spellId &&
      tiers[p.spellId] !== undefined
        ? [p.spellId]
        : [],
    ),
    ...(draft.ancestry?.grantIds ?? []).filter((id) => id.startsWith("spell.")),
  ]);
  const used = new Set([...spells, ...traditions].map((a) => a.magicSlot));
  const source = (id?: string) => draft.sources.find((s) => s.id === id);
  const faithCount =
    d?.features.find((f) => f.faithTraditions)?.faithTraditions ?? 0;
  const faith = faithCount ? (draft.classChoice?.picks.faith ?? []) : [];
  const train = d?.themeAcquired.find(
    (t) => t.talent.downtimeTraining === "Tradition",
  );
  const talentPicks = talentSlots(draft, d?.features ?? []);
  function add(
    id: string,
    label: string,
    kind: Slot["kind"],
    max: number,
    options: Partial<Slot> = {},
  ) {
    slots.push({
      id,
      sourceId: id,
      label,
      kind,
      count: 1,
      tier: max,
      ...options,
    });
  }
  function starting(
    key: string,
    label: string,
    tradition: string,
    count: number,
    max: number,
    startingClassFeature?: string,
    traditionSource?: string,
  ) {
    for (let n = 0; n < count; n++)
      add(
        key + ":spell:" + n,
        label + " · " + displayName(tradition),
        "Battle spell",
        max,
        {
          eligible: [tradition],
          exact: !!startingClassFeature,
          startingClassFeature,
          traditionSource,
        },
      );
  }
  const starts = new Map<string, Set<string>>();
  const pools = new Map<string, Partial<Slot>>();
  const contributors: Partial<Slot>[] = [];
  for (const feature of d?.features ?? []) {
    const magic = feature.magic;
    if (!magic || !d) continue;
    const elementFeature = magic.fromSubclass && d.elementFeature;
    const pool =
      elementFeature && !d.element
        ? []
        : magic.fromFaith
          ? faith
          : magic.fromSubclass
            ? (d.sub?.alignment?.traditions ?? [])
            : magic.traditions;
    // A fixed starting tradition can be outside the list of additional
    // traditions. Later spells can use either pool, subject to explicit exclusions.
    const fixed =
      magic.fixedTradition ?? (elementFeature ? d.element : undefined);
    const restrictions = {
      eligible: pool,
      excluded: magic.excludedTraditions,
      fromFaith: magic.fromFaith,
    };
    const flexible = {
      ...restrictions,
      spellTraditions:
        fixed && pool ? [...new Set([...pool, fixed])] : undefined,
    };

    pools.set(d.featureOwner(feature).id, flexible);
    if (d.classProgression?.contributors.includes(feature.id))
      contributors.push(flexible);
    const startingChoices = new Set(fixed ? [fixed] : []);
    starts.set(feature.id, startingChoices);
    const name = "card" in feature ? feature.card.name : feature.name;
    if (fixed)
      starting(
        feature.id,
        name,
        fixed,
        magic.startingSpellsFromTradition,
        magic.startingSpellTier,
        feature.id,
      );
    else if (elementFeature)
      add(
        feature.id,
        name + " · Choose your element in Class and Subclass",
        "Tradition",
        1,
        { eligible: [] },
      );
    for (
      let i = Number(!!magic.fixedTradition || !!elementFeature);
      i < magic.startingTraditions;
      i++
    ) {
      const id = feature.id + ":start:" + i;
      const first = i === 0 && magic.firstTraditions;
      const label =
        name +
        (first
          ? " · Holy or Unholy"
          : magic.fromFaith
            ? " · Faith"
            : magic.fromSubclass && !d.sub
              ? " · Choose a subclass first"
              : "");
      add(id, label, "Tradition", 1, {
        sourceId: feature.id,
        tierZeroOnly: magic.startingSpellsFromTradition === 0,
        ...(first ? { eligible: first } : restrictions),
      });
      const picked = traditions.find(
        (s) =>
          s.magicSlot === id ||
          (!s.magicSlot &&
            !s.id.startsWith("grant:") &&
            source(s.sourceId)?.kind === "Class" &&
            !draft.classChoice?.dual &&
            i === 0),
      );
      if (picked) {
        startingChoices.add(picked.contentId);
        used.add(id);
        starting(
          id,
          name,
          picked.contentId,
          magic.startingSpellsFromTradition,
          magic.startingSpellTier,
          feature.id,
          picked.id,
        );
      }
    }
    for (const level of magic.spellOrTraditionLevels)
      if (level <= normalLevel)
        add(
          feature.id + ":" + level,
          name + " · Level " + level,
          "Spell or tradition",
          tierForLevel(level),
          { ...flexible, sourceId: feature.id },
        );
  }
  // Evaluate each full caster independently before combining the two branches.
  // A fixed tradition may allow spells without being a new tradition choice.
  if (d?.classProgression) {
    const union = (spell: boolean) =>
      [...zeroes.keys()].filter((id) =>
        contributors.some((pool) => allows(pool, id, spell)),
      );
    const shared = contributors.length === 2;
    const sourceId = shared ? sharedMagic : d.classProgression.contributors[0];
    const options = shared
      ? { eligible: union(false), spellTraditions: union(true) }
      : contributors[0];
    for (const level of d.classProgression.spellOrTraditionLevels)
      if (level <= normalLevel)
        add(
          sourceId + ":" + level,
          (shared ? "Shared class magic" : displayName(sourceId)) +
            " · Level " +
            level,
          "Spell or tradition",
          tierForLevel(level),
          { ...options, sourceId },
        );
  }
  for (const { talent, key, entry } of d?.acquired ?? []) {
    const label = talentName(talent);
    const max =
      talentPicks.find((s) => s.id === entry.talentSlot)?.tier ?? tier;
    if (talent.spellOrTradition) {
      const flexible =
        pools.get(talentOwner(talent)) ??
        (talent.id === "class.summoner.expanded-summoner-magic"
          ? { eligible: d?.sub?.alignment?.traditions ?? [] }
          : undefined);
      if (flexible) add(key, label, "Spell or tradition", max, flexible);
    }
    if (talent.traditionChoice && talent.traditionChoice.length > 1)
      add(key, label, "Tradition", max, {
        eligible: talent.traditionChoice,
        tierZeroOnly: true,
      });
    if (talent.originMagic && !d?.originTradition)
      add(key, label + " · Choose an origin first", "Tradition", max, {
        eligible: [],
      });
    for (
      let n = 0;
      n <
      (talent.knownTraditionSpells ?? Number(!!talent.spellFromAnyTradition));
      n++
    )
      add(key + ":" + n, label, "Battle spell", max, {
        sourceId: key,
        anyTradition: talent.spellFromAnyTradition,
      });
  }
  const active = paths(draft.sources, draft.level, draft.mythicalTalents);
  const firstMagic = pathMagic(active, d?.baseMana);
  for (const p of active) {
    for (const f of p.features) {
      const name = p.owner.title + " · " + pathName(f);
      if (f.magic) {
        const key = f.id + ":start";
        const picked = traditions.find((t) => t.magicSlot === key);
        const id = p.fixed ?? picked?.contentId;
        if (!p.fixed)
          add(
            key,
            name +
              (p.element || p.traditions?.length === 0
                ? " · Choose in Heroic Archetype"
                : ""),
            "Tradition",
            tierForLevel(f.level),
            { eligible: p.element ? [] : p.traditions },
          );
        if (id)
          starting(
            f.id,
            name,
            id,
            f.magic.startingSpellsFromTradition,
            tierForLevel(f.level),
            undefined,
            picked?.id,
          );
        if (f === firstMagic)
          for (const [at, tiers] of Object.entries(
            f.magic.withoutMana.spellTiers,
          )) {
            if (Number(at) > Math.max(normalLevel, f.level)) continue;
            for (const limit of tiers)
              add(
                f.id + ":mana:" + limit,
                name + " · Level " + at,
                "Battle spell",
                limit,
                { exact: true },
              );
          }
      }
      if (f.spellFromAnyTradition)
        add(f.id, name, "Battle spell", tierForLevel(f.level), {
          anyTradition: true,
        });
    }
    for (const e of p.exchanges)
      if (e.kind === "Magic" && p.picks[e.key] === e.kind)
        add(
          p.owner.id + ":" + e.key,
          p.owner.title + " · Level " + e.level + " class talent",
          "Spell or tradition",
          tierForLevel(e.level),
        );
  }
  const fixedLabels = new Map<string, string>(
    d?.features.flatMap((f) =>
      (f.spellGrants ?? []).map(
        (g) =>
          ["grant:" + g.contentId, "card" in f ? f.card.name : f.name] as const,
      ),
    ),
  );
  const talentLabels = new Map(
    d?.acquired
      .filter((t) => t.talent.originMagic || t.talent.traditionChoice)
      .map((t) => [t.entry.sourceId, talentName(t.talent)]),
  );
  function labelFor(a: LearnedAbility | FeatureSource): string {
    if (a.magicSlot)
      return (
        special.get(a.magicSlot) ??
        (a.magicSlot.startsWith("train:")
          ? "Spell Learner · Train"
          : slots.find((s) => s.id === a.magicSlot)?.label) ??
        "Saved selection"
      );
    return (
      fixedLabels.get(a.id) ??
      talentLabels.get(a.sourceId ?? "") ??
      source(a.sourceId)?.name ??
      "Granted"
    );
  }
  const groups = new Map<string, Tradition[]>();
  for (const t of traditions)
    groups.set(t.contentId, [...(groups.get(t.contentId) ?? []), t]);
  // A pending optional GM or Train choice must not claim the last spell
  // ahead of a required grant. Paid choices always keep their original IDs.
  const optional = (t: Tradition) =>
    t.magicSlot === "gm" || t.magicSlot?.startsWith("train:");
  const available = new Map<string, number>();
  const optionalZeroes = new Set<string>();
  for (const t of [...traditions].sort(
    (a, b) => Number(!!optional(a)) - Number(!!optional(b)),
  )) {
    const id = t.contentId;
    const key = "zero:" + t.id;
    if (
      spells.some(
        (a) => !a.magicSlot && a.sourceId === t.id && tiers[a.contentId] === 0,
      )
    )
      used.add(key);
    // Reserve only unlearned spells. Independent starting picks have their own slots.
    const left =
      available.get(id) ??
      zeroes.get(id)?.filter((s) => !known.has(s)).length ??
      0;
    if (!used.has(key) && !left) continue;
    if (!used.has(key) && optional(t)) optionalZeroes.add(id);
    available.set(id, used.has(key) ? left : left - 1);
    add(key, displayName(id) + " · " + labelFor(t), "Battle spell", 0, {
      exact: true,
      eligible: [id],
    });
  }
  for (const p of active)
    for (const f of p.features) {
      if (
        !f.ifSpellKnown ||
        !f.spellGrants?.some((g) =>
          spells.some(
            (a) => a.contentId === g.contentId && a.sourceId !== p.source.id,
          ),
        )
      )
        continue;
      const id = f.ifSpellKnown.tradition;
      if (used.has(f.id) || (available.get(id) ?? 0) > 0)
        add(f.id, p.owner.title + " · " + pathName(f), "Battle spell", 0, {
          eligible: [id],
          exact: true,
        });
    }
  const faithRemaining = Math.max(0, faithCount - faith.length);
  // Only a required choice with a complete, fully known pool can repeat.
  // "Another" and "two" still require distinct picks within a feature.
  function actionable(s: Slot) {
    if (used.has(s.id)) return false;
    // Keep the separate spell slot for reconciliation even when the hero
    // already knows every spell it can grant. It reopens if one is removed.
    if (s.traditionSource)
      return spellIds.some(
        (id) =>
          !known.has(id) &&
          accepts(s, id) &&
          (tiers[id] !== 0 || (available.get(traditionOf(id)) ?? 0) > 0),
      );
    if (s.kind !== "Tradition" || (s.fromFaith && faithRemaining)) return true;
    const candidates = (s.eligible ?? [...zeroes.keys()]).filter(
      (id) => accepts(s, id) && !starts.get(s.sourceId)?.has(id),
    );
    if (!candidates.length || candidates.some((id) => !groups.has(id)))
      return true;
    // A separate starting spell remains available even with no tier 0s left.
    s.repeatChoices = s.tierZeroOnly
      ? candidates.filter(
          (id) => (available.get(id) ?? 0) > 0 || optionalZeroes.has(id),
        )
      : candidates;
    return s.repeatChoices.length > 0;
  }
  const outstanding = slots
    .filter(actionable)
    .sort(
      (a, b) =>
        Number(a.kind === "Spell or tradition") -
          Number(b.kind === "Spell or tradition") ||
        a.tier - b.tier ||
        Number(!!b.exact) - Number(!!a.exact) ||
        Number(!a.eligible) - Number(!b.eligible),
    );
  // Offer shared class talents only after dedicated grants. They count once
  // in Class Talents until spent, never as extra required Magic selections.
  const shared: Slot[] = learningTalents(
    talentPicks,
    "Magic",
    draft.sheet?.abilities ?? [],
  ).map((s) => ({ ...s, kind: "Spell or tradition" }));
  slots.push(...shared);
  const alternatives = shared.filter((s) => !used.has(s.id));
  const preferred = alternatives.find((s) => s.id === preferredSlot);
  function allows(s: Partial<Slot>, tradition: string, spell: boolean) {
    const pool = spell ? (s.spellTraditions ?? s.eligible) : s.eligible;
    return (
      (!pool || pool.includes(tradition)) && !s.excluded?.includes(tradition)
    );
  }
  function accepts(s: Slot, id: string) {
    const spell = id.startsWith("spell.");
    const tradition = spell ? traditionOf(id) : id;
    if (!allows(s, tradition, spell)) return false;
    if (!spell) return s.kind !== "Battle spell";
    return (
      s.kind !== "Tradition" &&
      (s.anyTradition || groups.has(tradition)) &&
      (s.exact ? tiers[id] === s.tier : tiers[id] <= s.tier)
    );
  }
  function offer(id: string) {
    if (
      known.has(id) ||
      (!zeroes.has(id) && !Object.prototype.hasOwnProperty.call(tiers, id))
    )
      return;
    return groups.has(id)
      ? outstanding.find((s) => s.repeatChoices?.includes(id))
      : ((preferred && accepts(preferred, id) ? preferred : undefined) ??
          outstanding.find((s) => accepts(s, id)) ??
          alternatives.find((s) => accepts(s, id)));
  }
  // Keep blocked slots for reconciliation. Their prerequisite already has
  // its own selection in the editor and must not count a second time.
  const waiting = new Map<
    Slot,
    | "Class and Subclass"
    | "Heroic Archetype"
    | "Faith Associations"
    | "Magic Traditions"
  >();
  for (const slot of outstanding) {
    if (
      slot.fromFaith &&
      faithRemaining &&
      (!faith.length ||
        (slot.kind === "Tradition" && faith.every((id) => groups.has(id))))
    )
      waiting.set(slot, "Faith Associations");
    else if (slot.eligible?.length === 0)
      waiting.set(
        slot,
        slot.id.startsWith("archetype.")
          ? "Heroic Archetype"
          : "Class and Subclass",
      );
    else if (slot.kind === "Battle spell" && !slot.anyTradition && !groups.size)
      waiting.set(slot, "Magic Traditions");
  }
  // Earlier version 1 saves could spend a class starting slot on a second
  // tier 0 spell. Keep that purchase in its own slot while its source exists.
  // This exception never participates in offers or new learning.
  const legacyStarts = spells.filter((a) => {
    if (!a.magicSlot || tiers[a.contentId] !== 0) return false;
    const slot = slots.find((s) => s.id === a.magicSlot);
    return (
      slot?.startingClassFeature &&
      slot.startingClassFeature !== "class.arcanist.arcanist-magic" &&
      accepts({ ...slot, exact: false }, a.contentId)
    );
  });
  const legacyWarnings = legacyStarts.map(
    (a) =>
      displayName(a.contentId) +
      " · Saved tier 0 starting spell. New choices require tier 1. Keep this spell or remove it in Magic to choose a replacement.",
  );
  return {
    legacyStarts,
    legacyWarnings,
    tier,
    slots,
    groups,
    traditions,
    spells,
    known,
    offer,
    accepts,
    outstanding,
    alternatives,
    labelFor,
    train,
    faith,
    faithCount,
    faithRemaining,
    waiting,
    remaining: outstanding.length - waiting.size + faithRemaining,
  };
}
type Plan = ReturnType<typeof magicPlan>;
function save(
  draft: HeroDraft,
  sources: FeatureSource[],
  abilities: LearnedAbility[],
): HeroDraft {
  return draft.sheet
    ? { ...draft, sources, sheet: { ...draft.sheet, abilities } }
    : { ...draft, sources, spells: abilities };
}
export function learnMagic(
  draft: HeroDraft,
  plan: Plan,
  id: string,
  mode: "selection" | "train" | "gm" | "study" = "selection",
) {
  const spell = id.startsWith("spell.");
  const ritual = id.startsWith("ritual.");
  const slot = plan.offer(id);
  const magicSlot =
    mode === "selection"
      ? slot?.id
      : mode === "train" && !spell
        ? plan.train && "train:" + plan.train.key
        : mode;
  if (
    !magicSlot ||
    plan.known.has(id) ||
    (plan.groups.has(id) && mode !== "selection") ||
    (spell ? tiers[id] === undefined : !ritual && !zeroes.has(id)) ||
    (mode === "train" &&
      (ritual ||
        (spell &&
          (!plan.groups.has(traditionOf(id)) || tiers[id] > plan.tier)))) ||
    (mode === "study" &&
      (!ritual || plan.tier < 3 || !acquiredExperiences(draft).length))
  )
    throw new Error("Unavailable magic");
  const sources = [...draft.sources];
  const instance = crypto.randomUUID();
  if (!spell && !ritual) {
    sources.push({
      id: instance,
      kind: "Magic Tradition",
      name: displayName(id),
      contentId: id,
      magicSlot,
    });
    return { ...draft, sources };
  }
  const abilities = [...(draft.sheet?.abilities ?? draft.spells ?? [])];
  const parents = plan.groups.get(traditionOf(id));
  const parent =
    parents?.find(
      (t) =>
        "zero:" + t.id === magicSlot ||
        (mode === "selection" && t.id === slot?.traditionSource),
    ) ?? parents?.[0];
  const independent =
    mode === "gm" || ritual || (mode === "selection" && slot?.anyTradition);
  const sourceId = independent ? "magic:" + magicSlot : parent?.id;
  if (!sourceId) throw new Error("Missing tradition");
  if (independent && !sources.some((s) => s.id === sourceId))
    sources.push({
      id: sourceId,
      kind: ritual ? "Rituals" : "Custom",
      name: special.get(magicSlot) ?? slot?.label,
    });
  abilities.push({
    id: instance,
    contentId: id as OfficialAbilityId,
    sourceId,
    magicSlot,
  });
  return save(draft, sources, abilities);
}
export function reconcileMagic(draft: HeroDraft, d?: Details, remove?: string) {
  const plan = magicPlan(draft, d);
  const removed = new Set<string>();
  const lost: string[] = [];
  function drop(a: LearnedAbility | FeatureSource, id: string) {
    removed.add(a.id);
    lost.push(
      displayName(id) +
        (draft.state.expended.includes(a.id) ? " · Expended" : ""),
    );
  }
  for (const t of plan.traditions) {
    const key = t.magicSlot;
    if (!key || (key === "gm" && remove !== t.id)) continue;
    if (
      t.id === remove ||
      !(
        key === "train:" + plan.train?.key ||
        plan.slots.some((s) => s.id === key && plan.accepts(s, t.contentId))
      )
    )
      drop(t, t.contentId);
  }
  const sources = draft.sources.filter((s) => !removed.has(s.id));
  if (!removed.size && !plan.spells.some((a) => a.magicSlot))
    return { updated: draft, lost };
  const next = removed.size ? magicPlan({ ...draft, sources }, d) : plan;
  // If an equivalent fixed grant remains, it can still support the same
  // tier 0 choice. Never spend an unrelated spell or flexible pick.
  const occupied = new Set(
    next.spells.map(
      (a) =>
        a.magicSlot ??
        (tiers[a.contentId] === 0 ? "zero:" + a.sourceId : undefined),
    ),
  );
  const abilities = (draft.sheet?.abilities ?? draft.spells ?? []).flatMap(
    (a): LearnedAbility[] => {
      const key = a.magicSlot;
      if (!key || !("contentId" in a)) return [a];
      const id = a.contentId;
      const parents = next.groups.get(traditionOf(id));
      const parent = parents?.find((t) => t.id === a.sourceId) ?? parents?.[0];
      const slot = next.slots.find((s) => s.id === key);
      // An unavailable spell has no tier to compare. Keep its original
      // allocation while the source and opportunity still exist.
      if (
        a.id !== remove &&
        id.startsWith("spell.") &&
        tiers[id] === undefined &&
        (slot || key === "train" || key === "gm") &&
        sources.some((s) => s.id === a.sourceId)
      )
        return [a];
      if (
        !slot &&
        key.startsWith("zero:") &&
        tiers[id] === 0 &&
        a.id !== remove
      ) {
        const replacement = next.groups
          .get(traditionOf(id))
          ?.find((t) => !occupied.has("zero:" + t.id));
        if (replacement) {
          const magicSlot = "zero:" + replacement.id;
          occupied.add(magicSlot);
          return [{ ...a, sourceId: replacement.id, magicSlot }];
        }
      }
      const valid =
        next.legacyStarts.includes(a) ||
        key === "gm" ||
        (key === "study"
          ? next.tier === 3
          : key === "train"
            ? parent && tiers[id] <= next.tier
            : slot && next.accepts(slot, id));
      if (!valid || a.id === remove) {
        drop(a, id);
        return [];
      }
      return parent &&
        a.sourceId !== parent.id &&
        !a.sourceId.startsWith("magic:")
        ? [{ ...a, sourceId: parent.id }]
        : [a];
    },
  );
  if (
    !removed.size &&
    abilities.every(
      (a, i) => a === (draft.sheet?.abilities ?? draft.spells)?.[i],
    )
  )
    return { updated: draft, lost };
  // Restore a conditional fixed spell if the independent copy was removed.
  const roots = selections(sources);
  if (roots.length && removed.size) {
    const projected = save(draft, sources, abilities);
    const fixed = pathGrants(projected, roots, draft.level);
    const conditional = paths(roots, draft.level).flatMap((p) =>
      p.features.flatMap((f) =>
        f.ifSpellKnown ? (f.spellGrants?.map((g) => g.contentId) ?? []) : [],
      ),
    );
    for (const a of fixed.abilities)
      if (
        "contentId" in a &&
        conditional.some((id) => id === a.contentId) &&
        !abilities.some((b) => b.id === a.id)
      )
        abilities.push(a);
  }
  const updated = save(
    draft,
    sources.filter(
      (s) =>
        !plan.spells.some(
          (a) => a.magicSlot && s.id === "magic:" + a.magicSlot,
        ) || abilities.some((a) => a.sourceId === s.id),
    ),
    abilities,
  );
  return {
    updated: {
      ...updated,
      state: {
        ...draft.state,
        expended: draft.state.expended.filter((id) => !removed.has(id)),
      },
    },
    lost,
  };
}
