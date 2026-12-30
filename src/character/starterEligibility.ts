import { ordinaryExperiences, type HeroDraft } from "./drafts";
import { allItems, inventory } from "./inventory";

export type CreationScope = { heroId: string; classId?: string };

// A talent bought with an ancestry choice can itself fund a purchase.
// Follow the actual talent instance and any style or tradition it granted.
export function ancestrySlot(draft: HeroDraft, slot: string) {
  if (slot.startsWith("ancestry.") || slot.startsWith("zero:origin:"))
    return true;
  const talents = draft.sheet?.abilities.filter((a) =>
    a.talentSlot?.startsWith("ancestry."),
  );
  if (!talents?.length) return false;
  const funded = (key?: string) =>
    talents.some(
      (a) =>
        key === "talent:" + a.id || key?.startsWith("talent:" + a.id + ":"),
    );
  return (
    funded(slot) ||
    draft.sources.some(
      (s) =>
        (slot === "style:" + s.id && funded(s.trainingSlot)) ||
        (slot === "zero:" + s.id &&
          (funded(s.magicSlot) ||
            talents.some((a) => a.sourceId === s.sourceId))),
    )
  );
}

// Personal gear and experiences can precede Class during creation. On a fresh
// visit, resume only a classless draft or an unconfigured class-only sheet.
export function canStartBuild(draft: HeroDraft, session?: CreationScope) {
  const choice = draft.classChoice;
  if (
    draft.level !== 1 ||
    draft.dualSetup ||
    choice?.dual ||
    choice?.subclassId ||
    Object.keys(choice?.picks ?? {}).length ||
    (!choice &&
      (draft.sheet || draft.sources.some((s) => s.kind === "Class"))) ||
    (session && (session.heroId !== draft.id || session.classId !== choice?.id))
  )
    return false;
  if (
    !session &&
    draft.sheet &&
    (allItems(inventory(draft)).length ||
      ordinaryExperiences(draft).some((entry) => entry.trim()))
  )
    return false;

  const abilities = draft.sheet?.abilities ?? [
    ...(draft.spells ?? []),
    ...(draft.techniques ?? []),
  ];
  const purchased = (slot?: string) => slot && !ancestrySlot(draft, slot);
  return (
    !draft.sources.some(
      (s) => purchased(s.trainingSlot) || purchased(s.magicSlot),
    ) &&
    !abilities.some(
      (a) =>
        purchased(a.talentSlot) ||
        purchased(a.upgradeSlot) ||
        purchased(a.trainingSlot) ||
        purchased(a.magicSlot),
    )
  );
}

export function offerBuilds(draft: HeroDraft, session?: CreationScope) {
  return !!draft.classChoice && canStartBuild(draft, session);
}
