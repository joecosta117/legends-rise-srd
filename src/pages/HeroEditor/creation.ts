import type { HeroDraft } from "../../character/drafts";
import { allItems, changeItem, inventory } from "../../character/inventory";
import { itemLabel } from "../../character/equipment";
import { reconcileMagic } from "../../character/magic";
import { offerBuilds } from "../../character/starterEligibility";
import { sections } from "./sections";
import { newChoices, type sectionProgress } from "./progress";

type Step = (typeof sections)[number]["id"];

// The current editor history entry owns the creation session. Remember only
// which items and suggestion a starter supplied, never a build to replay.
export type Creation = {
  heroId: string;
  classId: string;
  selection?: string;
  previousClassId?: string;
  applied?: { items: string[]; experience?: string };
  steps: Step[];
};

export function currentCreation(draft: HeroDraft, session?: Creation) {
  if (
    !session ||
    session.heroId !== draft.id ||
    session.classId !== draft.classChoice?.id ||
    draft.level !== 1 ||
    draft.dualSetup ||
    draft.classChoice.dual
  )
    return;
  if (session.applied)
    return draft.classChoice.subclassId ? session : undefined;
  if (session.selection === "custom") return session;
  if (draft.classChoice.subclassId) return;
  if (session.selection && !offerBuilds(draft, session.previousClassId))
    return { ...session, selection: undefined };
  return session;
}

export const throughExperiences: Step[] = [
  "identity",
  "ancestry",
  "class",
  "experiences",
];

export function appliedStarter(before: HeroDraft, after: HeroDraft): Creation {
  if (!after.classChoice?.subclassId)
    throw new Error("Missing starter subclass");
  const carried = new Set(allItems(inventory(before)).map((i) => i.id));
  return {
    heroId: after.id,
    classId: after.classChoice.id,
    steps: throughExperiences,
    applied: {
      items: allItems(inventory(after))
        .map((i) => i.id)
        .filter((id) => !carried.has(id)),
      experience: before.sheet?.experiences[0]?.trim()
        ? undefined
        : after.sheet?.experiences[0],
    },
  };
}

// An item edited in Inventory belongs to the player from then on. Inventory
// replaces the edited entry and keeps the other item instances intact.
export function keepEditedItems(
  before: HeroDraft,
  after: HeroDraft,
  session?: Creation,
) {
  const applied = session?.applied;
  if (!applied || inventory(before) === inventory(after)) return session;
  const unchanged = new Set(allItems(inventory(before)));
  const items = allItems(inventory(after))
    .filter((i) => unchanged.has(i) && applied.items.includes(i.id))
    .map((i) => i.id);
  if (items.length === applied.items.length) return session;
  return { ...session, applied: { ...applied, items } };
}

// Extend the normal class-change proposal before its confirmation. No changes
// reach the open draft or storage until the player accepts the entire preview.
export async function changeCreationClass(
  before: HeroDraft,
  updated: HeroDraft,
  applied?: Creation["applied"],
) {
  const lost: string[] = [];
  const prior = before.classChoice;
  const next = updated.classChoice;
  if (!prior || !next || prior.id === next.id || !updated.sheet)
    throw new Error("Expected a different class");
  if (applied) {
    if (
      applied.experience &&
      updated.sheet.experiences[0] === applied.experience
    ) {
      lost.push("Suggested experience · " + applied.experience);
      const experiences = [...updated.sheet.experiences];
      experiences[0] = "";
      updated = { ...updated, sheet: { ...updated.sheet, experiences } };
    }
    for (const section of ["armor", "weapons", "items"] as const) {
      for (const item of inventory(updated)[section]) {
        if (!applied.items.includes(item.id)) continue;
        lost.push("Starter equipment · " + (await itemLabel(item)));
        updated = changeItem(updated, item.id, section);
      }
    }
  }
  // A matching fixed tradition can inherit the old class's tier-zero spell.
  // Free only that transferred slot, never an ancestry or independent choice.
  for (const spell of updated.sheet?.abilities ?? []) {
    if (
      !spell.magicSlot?.startsWith("zero:grant:" + next.id + ":") ||
      !before.sheet?.abilities.some(
        (a) =>
          a.id === spell.id &&
          a.magicSlot?.startsWith("zero:") &&
          !a.magicSlot.startsWith("zero:origin:"),
      )
    )
      continue;
    const { resolveHero } = await import("../../character/resolve");
    const { defense } = await resolveHero(updated);
    const removal = reconcileMagic(updated, defense.classDetails, spell.id);
    updated = removal.updated;
    lost.push(...removal.lost);
  }
  const session: Creation = {
    heroId: before.id,
    classId: next.id,
    previousClassId: prior.id,
    steps: ["class"],
  };
  return { updated, lost, session };
}

// Sidebar visits start a fresh pass. Keep the actual path for Back, even if
// the player has since completed a choice. Class can recur after Experiences.
export function visit(step: Step): Step[] {
  const index = throughExperiences.indexOf(step);
  return index >= 0 && step !== "class"
    ? throughExperiences.slice(0, index + 1)
    : [...throughExperiences, step];
}

export function nextCreationStep(
  steps: Step[],
  progress: ReturnType<typeof sectionProgress>,
): Step {
  const next = throughExperiences[steps.length];
  if (next) return next;
  // Offer each unfinished section once per pass. Skipping an answer leaves it
  // visible in Review instead of forcing an endless loop.
  const visited = steps.slice(throughExperiences.length - 1);
  return (
    newChoices({ available: 0, talents: [] }, progress).find(
      (s) => !visited.includes(s.id),
    )?.id ?? "review"
  );
}
