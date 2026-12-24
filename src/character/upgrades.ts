import { normalProgressionLevel } from "./progression";
import type {
  ClassFeature,
  PublishedClass,
  Upgrade,
} from "../content/classes/types";
import type { OfficialAbilityId } from "./abilities";
import { tierForLevel, type HeroDraft } from "./drafts";
import { gmTalent, type FeatureSource, type LearnedAbility } from "./model";
import {
  ambitious,
  talentSlots,
  talentName,
  type acquiredTalents,
} from "./talents";

type Slot = {
  id: string;
  sourceId: string;
  parentId: string;
  label: string;
  optional: boolean;
  tier: number;
};

// Each talent copy owns its choices. A later copy must never inherit the
// earlier one's selections when the earlier copy is removed.
export function upgradePlan(
  owner: Pick<PublishedClass, "id" | "reference">,
  features: readonly ClassFeature[],
  talents: ReturnType<typeof acquiredTalents>,
  learned: readonly LearnedAbility[],
  sources: readonly FeatureSource[],
  level: number,
) {
  level = normalProgressionLevel(level);
  const catalog: readonly Upgrade[] =
    owner.reference && "upgrades" in owner.reference
      ? owner.reference.upgrades
      : [];
  const slots: Slot[] = [];
  const root =
    sources.find((s) => s.kind === "Class" && s.contentId === owner.id)?.id ??
    "grant:" + owner.id;
  for (const feature of features) {
    if (!feature.upgradesLearned) continue;
    for (const [at, count] of Object.entries(feature.upgradesLearned)) {
      if (Number(at) > level) continue;
      for (let i = 0; i < count; i++)
        slots.push({
          id: feature.id + ":" + at + ":" + i,
          sourceId: feature.id,
          parentId: root,
          label:
            ("card" in feature ? feature.card.name : feature.name) +
            " · Level " +
            at,
          optional: false,
          tier: tierForLevel(Number(at)),
        });
    }
  }
  const grants = talents.some((t) => t.talent.learnUpgrades)
    ? talentSlots({ level, sources: [...sources] }, features)
    : [];
  for (const { talent, entry, key } of talents) {
    if (!talent.learnUpgrades) continue;
    const grant = sources.find((s) => s.id === entry.sourceId);
    for (let i = 0; i < talent.learnUpgrades; i++)
      slots.push({
        id: key + ":" + i,
        sourceId: key,
        parentId: entry.sourceId,
        label: [talentName(talent), grant?.name].filter(Boolean).join(" · "),
        optional: entry.talentSlot === gmTalent,
        tier:
          entry.talentSlot === ambitious
            ? 1
            : (grants.find((g) => g.id === entry.talentSlot)?.tier ??
              entry.upgradeGrantTier ??
              tierForLevel(level)),
      });
  }
  const acquired = learned.flatMap((entry) => {
    const upgrade = catalog.find(
      (u) => "contentId" in entry && u.id === entry.contentId,
    );
    return upgrade
      ? [
          {
            entry,
            upgrade,
            slot: slots.find((s) => s.id === entry.upgradeSlot),
          },
        ]
      : [];
  });
  const remaining = slots.filter(
    (slot) => !learned.some((a) => a.upgradeSlot === slot.id),
  );
  // Spend required choices first and preserve higher tiers for restricted upgrades.
  remaining.sort(
    (a, b) => Number(a.optional) - Number(b.optional) || a.tier - b.tier,
  );
  const eligible = (u: Upgrade, slot: Slot) =>
    slot.tier >= (u.minimumTier ?? 1);
  function offer(upgrade: Upgrade) {
    if (
      !catalog.includes(upgrade) ||
      acquired.some((a) => a.upgrade === upgrade)
    )
      return;
    return remaining.find((s) => eligible(upgrade, s));
  }
  return { catalog, slots, acquired, remaining, eligible, offer };
}

export type UpgradePlan = ReturnType<typeof upgradePlan>;

export function learnUpgrade(
  draft: HeroDraft,
  plan: UpgradePlan,
  upgrade: Upgrade,
): HeroDraft {
  const slot = plan.offer(upgrade);
  if (!draft.sheet || !slot) throw new Error("Unavailable upgrade");
  const entry: LearnedAbility = {
    id: crypto.randomUUID(),
    sourceId: slot.parentId,
    upgradeSlot: slot.id,
    contentId: upgrade.id as OfficialAbilityId,
  };
  return {
    ...draft,
    sheet: { ...draft.sheet, abilities: [...draft.sheet.abilities, entry] },
  };
}

export function removeUpgrade(
  draft: HeroDraft,
  entry: LearnedAbility,
): HeroDraft {
  if (
    !draft.sheet ||
    !entry.upgradeSlot ||
    !draft.sheet.abilities.includes(entry)
  )
    throw new Error("Unknown upgrade");
  return {
    ...draft,
    sheet: {
      ...draft.sheet,
      abilities: draft.sheet.abilities.filter((a) => a !== entry),
    },
    state: {
      ...draft.state,
      expended: draft.state.expended.filter((id) => id !== entry.id),
    },
  };
}
