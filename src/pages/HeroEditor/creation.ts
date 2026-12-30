import { ordinaryExperiences, type HeroDraft } from "../../character/drafts";
import { allItems, changeItem, inventory } from "../../character/inventory";
import { itemLabel } from "../../character/equipment";
import { reconcileMagic } from "../../character/magic";
import {
  ancestrySlot,
  canStartBuild,
  offerBuilds,
  type CreationScope,
} from "../../character/starterEligibility";
import { sections } from "./sections";
import { newChoices, type sectionProgress } from "./progress";

type Step = (typeof sections)[number]["id"];

// The current editor history entry owns the creation session. Remember only
// which items and suggestion a starter supplied, never a build to replay.
export type Creation = CreationScope & {
  selection?: string;
  // An empty string opens the picker with no starter selected.
  reconsider?: string;
  applied?: { items: string[]; experience?: string };
  steps: Step[];
};

// Undefined is a new editor entry. Null explicitly ends creation on this
// entry, even if the player later returns to level 1 or a single class.
export function currentCreation(
  draft: HeroDraft,
  session?: Creation | null,
): Creation | undefined {
  if (session === undefined)
    return canStartBuild(draft)
      ? { heroId: draft.id, classId: draft.classChoice?.id, steps: [] }
      : undefined;
  if (
    !session ||
    session.heroId !== draft.id ||
    session.classId !== draft.classChoice?.id ||
    draft.level !== 1 ||
    draft.dualSetup ||
    draft.classChoice?.dual
  )
    return;
  if (!draft.classChoice) return session;
  if (session.applied) {
    if (!draft.classChoice.subclassId) return;
    const { experience } = session.applied;
    if (experience && !ordinaryExperiences(draft).includes(experience))
      return {
        ...session,
        applied: { ...session.applied, experience: undefined },
      };
    return session;
  }
  if (session.selection === "custom") return session;
  if (draft.classChoice.subclassId) return;
  if (session.selection && !offerBuilds(draft, session))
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
  const personal = ordinaryExperiences(before);
  return {
    heroId: after.id,
    classId: after.classChoice.id,
    steps: throughExperiences,
    applied: {
      // Include the supplied contents so a later sheet edit is detectable
      // even after the editor is unmounted and the item is read from storage.
      items: allItems(inventory(after))
        .filter((item) => !carried.has(item.id))
        .map((item) => JSON.stringify(item)),
      experience: ordinaryExperiences(after).find(
        (value, i) => value.trim() && !personal[i]?.trim(),
      ),
    },
  };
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
  if (!prior || !next || next.subclassId || next.dual || !updated.sheet)
    throw new Error("Expected an unconfigured class");
  if (applied) {
    const slot = applied.experience
      ? updated.sheet.experiences.indexOf(applied.experience)
      : -1;
    // If the player has since entered the same text twice, keep both.
    if (
      applied.experience &&
      slot >= 0 &&
      slot === updated.sheet.experiences.lastIndexOf(applied.experience)
    ) {
      lost.push("Suggested experience · " + applied.experience);
      const experiences = [...updated.sheet.experiences];
      experiences[slot] = "";
      updated = { ...updated, sheet: { ...updated.sheet, experiences } };
    }
    for (const section of ["armor", "weapons", "items"] as const) {
      for (const item of inventory(updated)[section]) {
        if (!applied.items.includes(JSON.stringify(item))) continue;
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
      ancestrySlot(updated, spell.magicSlot) ||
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
    steps: ["class"],
  };
  return { updated, lost, session };
}

// Both sides of the transition are proposals. Only the final hero goes
// through confirmation and the editor's usual saved-value preview.
export async function replaceStarter(draft: HeroDraft, session: Creation) {
  const current = currentCreation(draft, session);
  if (
    !current?.reconsider ||
    !draft.classChoice?.subclassId ||
    (!current.applied && current.selection !== "custom")
  )
    throw new Error("No active build change");
  const { releaseClassChoices, applyStarterBuild } = await import(
    "../../character/applyStarterBuild"
  );
  const cleared = await releaseClassChoices(draft);
  const change = await changeCreationClass(
    draft,
    cleared.updated,
    current.applied,
  );
  let updated = await applyStarterBuild(
    change.updated,
    current.reconsider,
    change.session,
  );
  const lost = [...cleared.lost, ...change.lost];
  const affected = [...cleared.affected];
  // Keep the player's Divine Origin and any options owned by surviving
  // talents. Recheck them with the new subclass before committing.
  const retained = Object.entries(cleared.retained).filter(
    ([key]) =>
      !key.startsWith("talent:") ||
      updated.sheet?.abilities.some((a) => "talent:" + a.id === key),
  );
  if (retained.length && updated.classChoice) {
    const picks = { ...updated.classChoice.picks };
    // An extra performance can already supply the new starter's selection.
    // Leave the core slot open instead of allocating the same power twice.
    for (const { key } of cleared.performanceSlots) {
      if (
        picks[key]?.some((id) =>
          retained.some(([, values]) => values.includes(id)),
        )
      )
        delete picks[key];
    }
    const { changeClass } = await import("../../character/classes");
    const restored = await changeClass(updated, {
      ...updated.classChoice,
      picks: { ...picks, ...Object.fromEntries(retained) },
    });
    updated = restored.updated;
    lost.push(...restored.lost);
    affected.push(...restored.affected);
  }
  return {
    updated,
    lost,
    affected,
    session: appliedStarter(change.updated, updated),
  };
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
