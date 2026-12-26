import { mythicalTalents } from "../content/mythicalTalents";
import { displayName } from "../content/classStats";
import { slotLevel, type MythicalSelection } from "./mythicalTalents";
import type { FeatureSource, LearnedAbility } from "./model";

export function mythicalSummary(
  picks: MythicalSelection[] | undefined,
  sources: FeatureSource[],
  abilities: LearnedAbility[] = [],
) {
  return (picks ?? [])
    .map((pick) => {
      const talent = mythicalTalents.find((t) => t.id === pick.contentId) ?? {
        id: pick.contentId,
        name: "Unavailable · " + pick.contentId,
        body: "This selection is preserved. Review it before replacing or removing it.",
      };
      const level = slotLevel(pick.slot);
      let detail: string | undefined;
      if (pick.contentId === "mythical.resistance")
        detail = pick.damageTypes?.join(" · ");
      if (pick.contentId === "mythical.magic" && pick.spellId)
        detail = displayName(pick.spellId);
      if (pick.contentId === "mythical.hero") {
        const path = sources.find((s) => s.archetype?.picks[pick.slot]);
        const owns = (slot?: string) =>
          slot === pick.slot ||
          (!!path && slot === path.contentId + ":" + pick.slot);
        const purchase = abilities.find(
          (a) =>
            owns(a.talentSlot) ||
            owns(a.trainingSlot) ||
            owns(a.magicSlot) ||
            owns(a.upgradeSlot),
        );
        detail = purchase
          ? "contentId" in purchase
            ? displayName(purchase.contentId)
            : purchase.custom.name
          : (sources.find((s) => owns(s.trainingSlot) || owns(s.magicSlot))
              ?.name ?? path?.archetype?.picks[pick.slot]);
      }
      const label = ["Level " + level, detail].filter(Boolean).join(" · ");
      return { pick, talent, level, detail, label };
    })
    .sort((a, b) => a.level - b.level);
}
