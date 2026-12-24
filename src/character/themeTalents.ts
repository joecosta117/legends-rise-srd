import { themes as published } from "../content/themes";
import type { Theme, ThemeTalent } from "../content/themes/types";
import { displayName } from "../content/classStats";
import type { OfficialAbilityId } from "./abilities";
import type { classDetails } from "./classes";
import type { HeroDraft } from "./drafts";
import { gmTalent, type FeatureSource, type LearnedAbility } from "./model";
import {
  gmLabel,
  talentOffer,
  talentSlots,
  talentName,
  type TalentSlot,
  type TalentEdit,
} from "./talents";

export const themes: readonly Theme[] = published;
export const themeOptions = themes.flatMap((theme) =>
  theme.talents.map((talent) => ({ theme, talent })),
);
const definitions = new Map<string, (typeof themeOptions)[number]>(
  themeOptions.map((o) => [o.talent.id, o]),
);
type Details = ReturnType<typeof classDetails>;

export function themeSelections(learned: readonly LearnedAbility[]) {
  return learned.flatMap((entry) => {
    const option = "contentId" in entry && definitions.get(entry.contentId);
    return option ? [{ ...option, entry, key: "talent:" + entry.id }] : [];
  });
}

export function themeGroups(
  sources: readonly FeatureSource[],
  acquired: Details["acquired"] = [],
) {
  return themes.flatMap((theme) => {
    const grants = sources
      .filter((s) => s.kind === "Theme" && s.contentId === theme.id)
      .map((s) => {
        const parent = sources.find((p) => p.id === s.sourceId);
        const origin = acquired.find(
          (a) => a.entry.sourceId === s.sourceId && a.talent.originThemeTalent,
        );
        const gm = s.id === "gm:" + theme.id;
        return {
          id: s.id,
          gm,
          label: gm
            ? gmLabel
            : origin
              ? talentName(origin.talent)
              : (parent?.name ??
                parent?.kind ??
                s.features?.join(", ") ??
                "Saved theme"),
        };
      });
    return grants.length ? [{ theme, grants }] : [];
  });
}

export function editTheme(draft: HeroDraft, id: string, remove = false) {
  const theme = themes.find((t) => t.id === id);
  if (!theme) throw new Error("Unknown theme");
  const key = "gm:" + id;
  const sources = draft.sources.filter((s) => s.id !== key);
  // Keep a local parent for independently saved children of a retired grant.
  if (
    remove &&
    (sources.some((s) => s.sourceId === key) ||
      draft.sheet?.abilities.some((a) => a.sourceId === key))
  ) {
    sources.push({
      kind: "Custom",
      id: key,
      name: theme.name + " (previous source)",
    });
  }
  if (!remove)
    sources.push({ kind: "Theme", id: key, name: theme.name, contentId: id });
  return { ...draft, sources };
}

export function selectionSlots(draft: HeroDraft, d: Details) {
  const slots = talentSlots(draft, d.features);
  for (const { talent, key, entry } of [...d.acquired, ...d.themeAcquired]) {
    const parent = slots.find((s) => s.id === entry.talentSlot);
    const tier = parent?.tier ?? d.tier;
    if ("originThemeTalent" in talent && talent.originThemeTalent && d.origin)
      slots.push({
        id: key,
        label: talentName(talent),
        tier,
        kind: "Theme",
        themes: [d.origin.theme],
      });
    if (
      "otherThemeBelowTier" in talent &&
      talent.otherThemeBelowTier &&
      tier > 1
    )
      slots.push({
        id: key,
        label: talentName(talent),
        tier: tier - 1,
        kind: "Theme",
        themes: themes
          .filter((t) => !t.talents.includes(talent))
          .map((t) => t.id),
      });
  }
  return slots;
}

export function themeOffer(
  t: ThemeTalent,
  slots: TalentSlot[],
  learned: readonly LearnedAbility[],
  sources: readonly FeatureSource[],
) {
  const theme = definitions.get(t.id)!.theme;
  const owned = sources.some(
    (s) => s.kind === "Theme" && s.contentId === theme.id,
  );
  const duplicate =
    !!t.sharedTalent &&
    learned.some(
      (a) =>
        "contentId" in a &&
        definitions.get(a.contentId)?.talent.sharedTalent === t.sharedTalent,
    );
  const offer = talentOffer(t, undefined, slots, learned, {
    id: theme.id,
    owned,
    duplicate,
  });
  const values =
    t.distinctChoice === "knownTradition"
      ? sources.flatMap((s) =>
          s.kind === "Magic Tradition" && s.contentId ? [s.contentId] : [],
        )
      : t.distinctChoice;
  const choices =
    values &&
    [...new Set(values)].filter(
      (value) =>
        !learned.some(
          (a) =>
            "contentId" in a &&
            a.contentId === t.id &&
            a.talentChoice === value,
        ),
    );
  if (choices && !choices.length)
    return {
      choices,
      slot: undefined,
      reason:
        t.distinctChoice === "knownTradition"
          ? "Requires another known tradition"
          : "All options acquired",
    };
  return { ...offer, choices };
}

// Validate parent selections before the extra selections they unlock, even
// when a backup stores the learned instances in a different order.
export function reconcileThemes(
  draft: HeroDraft,
  d: Details,
  sources: FeatureSource[],
  learned: LearnedAbility[],
  edit?: TalentEdit,
) {
  const slots = selectionSlots(draft, d);
  const removed: LearnedAbility[] = [];
  const fixed = d.features.flatMap((f) => (f.themeGrant ? [f.themeGrant] : []));
  const managed = d.themeAcquired.filter((a) => a.entry.talentSlot);
  const kept = learned.filter((a) => !managed.some((m) => m.entry === a));
  function valid(t: ThemeTalent, slot: string, choice?: string) {
    const offer = themeOffer(
      t,
      slots.filter((s) => s.id === slot),
      kept,
      sources,
    );
    return (
      !fixed.includes(t.id) &&
      offer.reason !== "Acquired" &&
      (slot === gmTalent || offer.slot) &&
      (offer.choices
        ? !!choice && offer.choices.includes(choice)
        : choice === undefined)
    );
  }
  for (const { entry, talent, key } of managed.sort(
    (a, b) =>
      Number(!!b.talent.otherThemeBelowTier) -
      Number(!!a.talent.otherThemeBelowTier),
  )) {
    if (
      (edit && "remove" in edit && entry.id === edit.remove) ||
      !valid(talent, entry.talentSlot!, entry.talentChoice)
    ) {
      removed.push(entry);
      const dependent = slots.findIndex((s) => s.id === key);
      if (dependent >= 0) slots.splice(dependent, 1);
    } else kept.push(entry);
  }
  if (edit && "learn" in edit && edit.learn.startsWith("theme.")) {
    const t = definitions.get(edit.learn)?.talent;
    if (!t) throw new Error("Unknown talent");
    const talentSlot = edit.exception
      ? gmTalent
      : (edit.slotId ?? themeOffer(t, slots, kept, sources).slot?.id);
    if (!talentSlot || !valid(t, talentSlot, edit.choice))
      throw new Error("Unavailable theme talent");
    const id = crypto.randomUUID();
    kept.push({
      id,
      sourceId: "grant:theme-talents:" + id,
      contentId: t.id as OfficialAbilityId,
      talentSlot,
      talentChoice: edit.choice,
    });
  }
  return { kept, removed, slots };
}

export function themeTalentSources(
  d: Details,
  slots: TalentSlot[],
  root: string,
): FeatureSource[] {
  return d.themeAcquired.flatMap(({ entry, theme }) => {
    if (!entry.talentSlot) return [];
    const label =
      slots.find((s) => s.id === entry.talentSlot)?.label ?? gmLabel;
    const feature = d.features.find((f) => f.id === entry.talentSlot);
    return [
      {
        id: entry.sourceId,
        kind: "Theme Talents" as const,
        sourceId: feature ? "grant:" + d.featureOwner(feature).id : root,
        name: [
          theme.name,
          label,
          entry.talentChoice && displayName(entry.talentChoice),
        ]
          .filter(Boolean)
          .join(" · "),
      },
    ];
  });
}
