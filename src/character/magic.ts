import {
  paths,
  pathMagic,
  pathName,
  pathGrants,
  selections,
} from "./archetypes";
import tiers from "virtual:spell-tiers";
import type { classDetails, Opportunity } from "./classes";
import { acquiredExperiences, tierForLevel, type HeroDraft } from "./drafts";
import type { FeatureSource, LearnedAbility } from "./model";
import type { OfficialAbilityId } from "./abilities";
import { displayName } from "../content/classStats";
import { talentSlots, talentName, gmLabel } from "./talents";

type Details = ReturnType<typeof classDetails>;
type Slot = Opportunity & {
  id: string;
  label: string;
  kind: "Tradition" | "Battle spell" | "Spell or tradition";
  tier: number;
  exact?: boolean;
  anyTradition?: boolean;
};
type Tradition = FeatureSource & { contentId: string };
const traditionOf = (id: string) => id.split(".")[1];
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
export function magicPlan(
  draft: Pick<
    HeroDraft,
    "level" | "ancestry" | "sources" | "classChoice" | "spells"
  > & { sheet?: { abilities: LearnedAbility[] } },
  d?: Details,
) {
  const tier = tierForLevel(draft.level);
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
  const feature = d?.features.find((f) => f.magic);
  const magic = feature?.magic;
  const pool =
    d?.elementFeature && !d.element
      ? []
      : magic?.fromFaith
        ? faith
        : magic?.fromSubclass
          ? (d?.sub?.alignment?.traditions ?? [])
          : magic?.traditions;
  const restrictions = { eligible: pool, excluded: magic?.excludedTraditions };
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
    exact = false,
  ) {
    for (let n = 0; n < count; n++)
      add(
        key + ":spell:" + n,
        label + " · " + displayName(tradition),
        "Battle spell",
        max,
        { eligible: [tradition], exact },
      );
  }
  if (feature && magic && d) {
    const name = "card" in feature ? feature.card.name : feature.name;
    const fixed = magic.fixedTradition ?? d.element;
    if (fixed)
      starting(
        feature.id,
        name,
        fixed,
        magic.startingSpellsFromTradition,
        1,
        !!magic.startingSpellTier,
      );
    else if (d.elementFeature)
      add(
        feature.id,
        name + " · Choose your element in Class and Subclass",
        "Tradition",
        1,
        { eligible: [] },
      );
    for (
      let i = Number(!!magic.fixedTradition || !!d.elementFeature);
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
        ...(first ? { eligible: first } : restrictions),
      });
      const picked = traditions.find(
        (s) =>
          s.magicSlot === id ||
          (!s.magicSlot &&
            !s.id.startsWith("grant:") &&
            source(s.sourceId)?.kind === "Class" &&
            i === 0),
      );
      if (picked) {
        used.add(id);
        starting(
          id,
          name,
          picked.contentId,
          magic.startingSpellsFromTradition,
          1,
          !!magic.startingSpellTier,
        );
      }
    }
    for (const level of magic.spellOrTraditionLevels)
      if (level <= draft.level)
        add(
          feature.id + ":" + level,
          name + " · Level " + level,
          "Spell or tradition",
          tierForLevel(level),
          { ...restrictions, sourceId: feature.id },
        );
  }
  for (const { talent, key, entry } of d?.acquired ?? []) {
    const label = talentName(talent);
    const max =
      talentPicks.find((s) => s.id === entry.talentSlot)?.tier ?? tier;
    if (talent.spellOrTradition && magic)
      add(key, label, "Spell or tradition", max, restrictions);
    if (talent.traditionChoice && talent.traditionChoice.length > 1)
      add(key, label, "Tradition", max, { eligible: talent.traditionChoice });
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
  const active = paths(draft.sources, draft.level);
  const firstMagic = pathMagic(active, d?.baseMana);
  for (const p of active) {
    for (const f of p.features) {
      const name = p.owner.title + " · " + pathName(f);
      if (f.magic) {
        const key = f.id + ":start";
        const id =
          p.fixed ?? traditions.find((t) => t.magicSlot === key)?.contentId;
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
          );
        if (f === firstMagic)
          for (const [at, tiers] of Object.entries(
            f.magic.withoutMana.spellTiers,
          )) {
            if (Number(at) > Math.max(draft.level, f.level)) continue;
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
  const available = new Map<string, number>();
  for (const t of traditions) {
    const id = t.contentId;
    groups.set(id, [...(groups.get(id) ?? []), t]);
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
    if (!used.has(key)) {
      if (!left) continue;
      available.set(id, left - 1);
    }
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
  const outstanding = slots
    .filter((s) => !used.has(s.id))
    .sort(
      (a, b) =>
        Number(a.kind === "Spell or tradition") -
          Number(b.kind === "Spell or tradition") ||
        a.tier - b.tier ||
        Number(!!b.exact) - Number(!!a.exact) ||
        Number(!a.eligible) - Number(!b.eligible),
    );
  function accepts(s: Slot, id: string) {
    const spell = id.startsWith("spell.");
    const tradition = spell ? traditionOf(id) : id;
    if (
      (s.eligible && !s.eligible.includes(tradition)) ||
      s.excluded?.includes(tradition)
    )
      return false;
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
      groups.has(id) ||
      (!zeroes.has(id) && !Object.prototype.hasOwnProperty.call(tiers, id))
    )
      return;
    return outstanding.find((s) => accepts(s, id));
  }
  const faithRemaining = Math.max(0, faithCount - faith.length);
  return {
    tier,
    slots,
    groups,
    traditions,
    spells,
    known,
    offer,
    accepts,
    outstanding,
    labelFor,
    train,
    faith,
    faithCount,
    faithRemaining,
    remaining: outstanding.length + faithRemaining,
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
    plan.groups.has(id) ||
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
    parents?.find((t) => "zero:" + t.id === magicSlot) ?? parents?.[0];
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
