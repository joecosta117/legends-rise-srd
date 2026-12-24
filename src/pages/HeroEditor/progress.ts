import { normalLevelLimit } from "../../character/progression";
import {
  availableMythicalTalents,
  slotLevel,
} from "../../character/mythicalTalents";
import { sections } from "./sections";
import { use } from "react";
import type { HeroDraft, NoteSection } from "../../character/drafts";
import { paths, eligiblePath, kindOf } from "../../character/archetypes";
import { magicPlan } from "../../character/magic";
import { trainingPlan } from "../../character/training";
import { remainingSlots, talentAlternatives } from "../../character/talents";
import { checkAncestry } from "../../character/references";
import { useExperiences } from "./useExperiences";

export function mythicAllowance(n: number) {
  return n === 1 ? "1 mythical talent" : n + " mythical talents";
}

// Keep class code off the initial blank draft. Suspense needs a stable
// promise across edits, while the actual picks and level can change.
async function loadSummaryOwner(id: string, draft?: HeroDraft) {
  const [classes, abilities] = await Promise.all([
    import("../../character/classes"),
    import("../../character/abilities"),
  ]);
  if (!abilities.classIds().includes(id)) return;
  const owner = draft?.classChoice?.dual
    ? await classes.loadClassInput(draft.classChoice, draft.level, draft)
    : await abilities.loadClass(id);
  return { classes, owner };
}
const summaryOwners = new Map<string, ReturnType<typeof loadSummaryOwner>>();
const dualOwners = new WeakMap<
  HeroDraft,
  ReturnType<typeof loadSummaryOwner>
>();
export function useTalentSummary(draft: HeroDraft, enabled = true) {
  if (!enabled) return;
  const id =
    draft.classChoice?.id ??
    draft.sources.find((s) => s.kind === "Class")?.contentId;
  if (!id) return;
  const dual = draft.classChoice?.dual;
  let pending = dual ? dualOwners.get(draft) : summaryOwners.get(id);
  if (!pending) {
    pending = loadSummaryOwner(id, dual ? draft : undefined).catch(
      () => undefined,
    );
    if (dual) dualOwners.set(draft, pending);
    else summaryOwners.set(id, pending);
  }
  const loaded = use(pending);
  const choice = loaded?.classes.currentClass(draft);
  if (!loaded || !choice) return;
  return classSummary(draft, loaded, choice);
}
export function classSummary(
  draft: HeroDraft,
  loaded: NonNullable<Awaited<ReturnType<typeof loadSummaryOwner>>>,
  choice: NonNullable<HeroDraft["classChoice"]>,
) {
  const { classes, owner } = loaded;
  const details = classes.classDetails(
    owner,
    choice,
    draft.level,
    draft.sheet?.abilities,
    draft.sources,
    draft.mythicalTalents,
  );
  return {
    details,
    choice,
    picks: classes
      .classPicks(details, choice, draft.level, draft.sheet?.equipment.weapons)
      .map((p) => ({ ...p, label: classes.featureName(p.feature) })),
    slots: classes.selectionSlots(draft, details),
  };
}

// Each entry represents one selection. An absent section has no completion
// test. Shared talent choices are listed once, with both destinations.
export function sectionProgress(
  draft: HeroDraft,
  summary: ReturnType<typeof useTalentSummary>,
  ancestry: string[] | undefined,
  experiences: number,
  preferredSlot?: string,
) {
  const { sources, level } = draft;
  const details = summary?.details;
  const learned = draft.sheet?.abilities ?? [];
  const active = paths(sources, level, draft.mythicalTalents);
  const magic = magicPlan(draft, details, preferredSlot);
  const training = trainingPlan(draft, details, preferredSlot);
  const classChoices: string[] = [];
  const pending: Partial<Record<NoteSection, string[]>> = {
    identity: draft.name.trim() ? [] : ["Hero name"],
    ancestry:
      ancestry ??
      (sources.some((s) => s.kind === "Ancestry") && !draft.ancestry
        ? []
        : ["Ancestry"]),
    class: classChoices,
    experiences: Array<string>(experiences).fill("Experience"),
  };
  // Optional grants can also unlock follow-up choices. Leave those in
  // their editors without adding them to the advancement checklist.
  const optional = new Set<string>();
  for (const p of active)
    if (p.source.archetype.gm) {
      optional.add(p.source.id);
      optional.add(p.owner.id);
      for (const f of p.features) optional.add(f.id);
    }
  for (const a of learned)
    if (a.talentSlot === "gm") {
      optional.add("talent:" + a.id);
      optional.add(a.sourceId);
    }
  const required = (id: string) => {
    for (const key of optional)
      if (id === key || id.startsWith(key + ":")) return false;
    return true;
  };
  for (const s of sources) {
    const slot = s.trainingSlot ?? s.magicSlot;
    if (
      slot === "gm" ||
      slot?.startsWith("train:") ||
      (slot && !required(slot)) ||
      optional.has(s.sourceId ?? "")
    )
      optional.add(s.id);
  }
  const dual = draft.classChoice?.dual;
  if (draft.dualSetup) {
    if (!draft.dualSetup[0]) classChoices.push("Class A");
    if (!draft.dualSetup[1]) classChoices.push("Class B");
  } else if (!summary) classChoices.push("Class");
  else {
    if (dual && !dual.defenseClassId) classChoices.push("Defense package");
    if (dual && !dual.equipmentClassId) classChoices.push("Starting equipment");
    if (summary.details.needsSubclass)
      classChoices.push(
        draft.classChoice?.dual ? "Summoner subclass" : "Subclass",
      );
    if (summary.details.thirdLevel && !summary.details.thirdLevel.selected)
      classChoices.push("Third-level feature");
    for (const pick of summary.picks)
      for (let i = 0; i < pick.remaining; i++) classChoices.push(pick.label);
    for (const slot of summary.details.upgrades.remaining)
      if (required(slot.sourceId)) classChoices.push("Magesmith upgrade");
    for (const slot of summary.details.performanceSlots)
      if (!slot.selected && required(slot.key))
        classChoices.push("Bardic performance");
    for (const p of [
      ...summary.details.pathfinders,
      ...summary.details.damageChoices,
      ...summary.details.summonChoices,
    ])
      if (!p.value && required(p.key)) classChoices.push(p.name);
  }
  for (const id of ["heroic", "legendary"] as const) {
    if (level < (id === "heroic" ? 5 : 8)) continue;
    const path = active.find(
      (p) => p.source.kind === kindOf(id) && !p.source.archetype.gm,
    );
    if (!path) {
      pending[id] = [kindOf(id)];
      continue;
    }
    pending[id] = path.options
      .filter((o) => !path.picks[o.key])
      .map((o) => o.label);
    for (const p of active)
      if (
        p.source.kind === kindOf(id) &&
        !eligiblePath(p.owner, summary?.choice ?? draft.classChoice)
      )
        pending[id].push("Replace " + p.owner.title);
    for (const o of path.classOptions)
      if (!path.picks[o.key]) classChoices.push(o.label);
  }
  const available = availableMythicalTalents(draft);
  if (level > normalLevelLimit) {
    const choices: string[] = [];
    pending.mythical = choices;
    for (const pick of draft.mythicalTalents ?? []) {
      const label = "Level " + slotLevel(pick.slot) + " · ";
      if (pick.contentId === "mythical.magic" && !pick.spellId)
        choices.push(label + "Battle spell");
      if (pick.contentId === "mythical.resistance")
        for (let i = pick.damageTypes?.length ?? 0; i < 2; i++)
          choices.push(label + "Resistance " + (i + 1));
      if (!summary && pick.contentId === "mythical.hero")
        choices.push(label + "Choose a class for Mythical Hero");
    }
  }
  const slots = summary?.slots.filter((s) => required(s.id)) ?? [];
  const unspent = remainingSlots(slots, learned);
  const shared = unspent.filter((s) => s.kind === "Shared");
  for (const id of ["talents", "themes"] as const) {
    const kind = id === "talents" ? "Class" : "Theme";
    if (
      slots.some(
        (s) => s.kind === kind || (s.kind === "Shared" && !shared.length),
      )
    )
      pending[id] = unspent
        .filter((s) => s.kind === kind)
        .map((s) =>
          [
            s.label,
            "Tier " + s.tier,
            s.alternatives && "Also usable in " + talentAlternatives(s),
          ]
            .filter(Boolean)
            .join(" · "),
        );
  }
  const styles = training.outstanding.filter(
    (s) => required(s.id) && required(s.sourceId),
  );
  if (styles.length || training.styles.length || training.techniques.length)
    pending.styles = styles.map((s) => s.kind + " · " + s.label);
  const isRequired = (s: (typeof magic.outstanding)[number]) =>
    required(s.id) && (!s.id.startsWith("zero:") || required(s.id.slice(5)));
  const spells = magic.outstanding.filter(
    (s) => isRequired(s) && !magic.waiting.has(s),
  );
  const optionalMagic = magic.outstanding.filter(
    (s) => !isRequired(s) && !magic.waiting.has(s),
  );
  const waitingMagic = [...magic.waiting].map(([slot, prerequisite]) => ({
    slot,
    prerequisite,
    optional: !isRequired(slot),
  }));
  const prerequisites = [
    ...new Set(
      waitingMagic.filter((s) => !s.optional).map((s) => s.prerequisite),
    ),
  ];
  if (
    spells.length ||
    magic.faithRemaining ||
    magic.groups.size ||
    magic.known.size
  )
    pending.magic = [
      ...Array<string>(magic.faithRemaining).fill("Faith association"),
      ...spells.map(
        (s) =>
          s.kind +
          (s.kind === "Battle spell"
            ? (s.exact ? " (tier " : " (up to tier ") + s.tier + ")"
            : "") +
          " · " +
          s.label,
      ),
    ];
  return {
    available,
    pending,
    shared,
    training,
    magic,
    active,
    details,
    prerequisites,
    waitingMagic,
    optionalMagic,
    requiredMagic: spells,
  };
}

export function useProgress(draft: HeroDraft, preferredSlot?: string) {
  const summary = useTalentSummary(draft);
  const ancestry = draft.ancestry && use(checkAncestry(draft.ancestry));
  const experiences = useExperiences(draft);
  return {
    ...sectionProgress(
      draft,
      summary,
      ancestry?.pending,
      experiences.outstanding,
      preferredSlot,
    ),
    overLimit:
      summary?.picks.filter((p) => p.remaining < 0).map((p) => p.label) ?? [],
    excess: experiences.count - experiences.limit,
  };
}

type Progress = ReturnType<typeof sectionProgress>;

export function guidedSection(id: NoteSection | "review", progress: Progress) {
  const { pending, training, magic, shared, details } = progress;
  switch (id) {
    case "talents":
      return !!(pending.talents || shared.length || details?.acquired.length);
    case "themes":
      return !!(
        pending.themes ||
        shared.length ||
        details?.themeAcquired.length
      );
    case "styles":
      return !!(
        pending.styles ||
        training.outstanding.length ||
        training.alternatives.length
      );
    case "magic":
      return !!(
        pending.magic ||
        magic.outstanding.length ||
        magic.alternatives.length
      );
    case "heroic":
    case "legendary":
    case "mythical":
      return !!pending[id];
    default:
      return true;
  }
}

// Repeated labels represent separate slots. Match each old choice only once.
export function added(before: string[], after: string[]) {
  const unmatched = [...before];
  return after.filter((label) => {
    const i = unmatched.indexOf(label);
    if (i < 0) return true;
    unmatched.splice(i, 1);
    return false;
  });
}

// Only selection labels and the unspent mythic count travel in router state. Drafts retain no wizard state.
export function outstanding({ pending, shared, available }: Progress) {
  return {
    ...pending,
    available,
    talents: [
      ...(pending.talents ?? []),
      ...shared.map((s) => s.label + " · Class or theme talent"),
    ],
  };
}
export type Advancement = {
  level: number;
  baseline: ReturnType<typeof outstanding>;
  steps: NoteSection[];
};

export function newChoices(
  baseline: Advancement["baseline"],
  progress: Progress,
) {
  const current = outstanding(progress);
  return sections.flatMap(({ id, title }) => {
    if (id === "review") return [];
    const labels = added(baseline[id] ?? [], current[id] ?? []);
    if (id === "mythical" && current.available > baseline.available)
      labels.unshift(mythicAllowance(current.available - baseline.available));
    return labels.length ? [{ id, title, labels }] : [];
  });
}
