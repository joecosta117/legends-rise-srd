import { ordinaryExperiences, type HeroDraft } from "./drafts";
import { allItems, inventory } from "./inventory";

function unconfigured(draft: HeroDraft) {
  const choice = draft.classChoice;
  return (
    draft.level === 1 &&
    !draft.dualSetup &&
    !choice?.dual &&
    !choice?.subclassId &&
    !Object.keys(choice?.picks ?? {}).length
  );
}

// A restored class-only draft is just as eligible as a newly selected class.
// Never infer eligibility from level alone or from a legacy sheet.
export function canStartBuild(draft: HeroDraft) {
  const choice = draft.classChoice;
  return (
    unconfigured(draft) &&
    (choice ||
      (!draft.sheet && !draft.sources.some((s) => s.kind === "Class"))) &&
    !allItems(inventory(draft)).length &&
    !ordinaryExperiences(draft).some((entry) => entry.trim())
  );
}

// Only a reconciled change to a different class during creation can carry
// personal gear and experiences into a new starter. Never replace purchases.
export function offerBuilds(draft: HeroDraft, previousClassId?: string) {
  const purchased = (slot?: string) =>
    slot && !slot.startsWith("ancestry.") && !slot.startsWith("zero:origin:");
  return (
    !!draft.classChoice &&
    (previousClassId
      ? previousClassId !== draft.classChoice.id &&
        !!draft.sheet &&
        unconfigured(draft)
      : canStartBuild(draft)) &&
    !draft.sources.some((s) => purchased(s.trainingSlot ?? s.magicSlot)) &&
    !draft.sheet?.abilities.some((a) =>
      purchased(a.talentSlot ?? a.upgradeSlot ?? a.trainingSlot ?? a.magicSlot),
    )
  );
}
