import { prerequisiteLabel } from "./classStats";
import type { ClassTalent, PublishedClass } from "./classes/types";

type Owner = Pick<PublishedClass, "features"> & {
  members?: readonly PublishedClass[];
};

// A dual package may omit the very feature that needs explaining.
export function requiredFeatureName(owner: Owner, talent: ClassTalent) {
  const id = talent.requiresFeature;
  if (!id) return;
  const source =
    owner.members?.find((member) => id.startsWith(member.id + ".")) ?? owner;
  const feature = source.features.find((entry) => entry.id === id);
  if (feature) return "card" in feature ? feature.card.name : feature.name;
}

export function talentPrerequisite(owner: Owner, talent: ClassTalent) {
  return prerequisiteLabel(
    talent.prerequisite,
    requiredFeatureName(owner, talent),
  );
}
