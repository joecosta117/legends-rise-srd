import type { HeroDraft } from "./drafts";
import { damageTypes } from "../content/damageTypes";
import {
  mythicalTalents,
  type MythicalTalentId,
} from "../content/mythicalTalents";
import type { OfficialAbilityId } from "./abilities";
import type { BattleSpell } from "../content/spells/types";
import { mythicalTalentCount } from "./progression";

export const minimumMythicalMana =
  mythicalTalents.find((t) => t.id === "mythical.mana")?.minimumMana ??
  Infinity;
type Resistance = Exclude<(typeof damageTypes)[number], "Physical">;
export type MythicalSelection = { slot: `mythical:${number}` } & (
  | {
      contentId: "mythical.magic";
      spellId?: Extract<OfficialAbilityId, BattleSpell["id"]>;
    }
  | {
      contentId: "mythical.resistance";
      damageTypes?: [] | [Resistance] | [Resistance, Resistance];
    }
  // Mythical Hero's dependent purchase belongs to the existing talent slot.
  | {
      contentId: Exclude<
        MythicalTalentId,
        "mythical.magic" | "mythical.resistance"
      >;
    }
);

export function availableMythicalTalents(draft: HeroDraft) {
  return (
    mythicalTalentCount(draft.level) - (draft.mythicalTalents?.length ?? 0)
  );
}

export function mythicalSlot(level: number): MythicalSelection["slot"] {
  return `mythical:${level}`;
}

export function slotLevel(slot: string) {
  return Number(slot.slice("mythical:".length));
}

const allowedDamage = new Set<string>(
  damageTypes.filter((t) => t !== "Physical"),
);

// Validate ownership and choice shape here. An unavailable spell remains
// recoverable and is reported by the normal reference check.
export function validMythicalSelections(
  value: unknown,
  level: number,
  saved = false,
): value is HeroDraft["mythicalTalents"] {
  if (value === undefined) return true;
  if (!Array.isArray(value) || value.length > mythicalTalentCount(level))
    return false;
  const slots = new Set<string>();
  const unique = new Set<string>();
  for (const pick of value) {
    if (!pick || typeof pick !== "object" || typeof pick.slot !== "string")
      return false;
    const at = slotLevel(pick.slot);
    if (
      !Number.isSafeInteger(at) ||
      !mythicalTalentCount(at) ||
      at > level ||
      pick.slot !== mythicalSlot(at) ||
      slots.has(pick.slot)
    )
      return false;
    slots.add(pick.slot);
    const talent = mythicalTalents.find((t) => t.id === pick.contentId);
    if (
      typeof pick.contentId !== "string" ||
      !/^mythical\.[a-z0-9-]+$/.test(pick.contentId) ||
      (!saved && !talent) ||
      unique.has(pick.contentId)
    )
      return false;
    if (talent && !("repeatable" in talent && talent.repeatable))
      unique.add(pick.contentId);
    for (const key of Object.keys(pick)) {
      if (key === "slot" || key === "contentId") continue;
      if (pick.contentId === "mythical.magic" && key === "spellId") {
        if (
          typeof pick.spellId !== "string" ||
          !/^spell\.[a-z0-9-]+\.[a-z0-9-]+$/.test(pick.spellId)
        )
          return false;
      } else if (
        pick.contentId === "mythical.resistance" &&
        key === "damageTypes"
      ) {
        const types: unknown = pick.damageTypes;
        if (
          !Array.isArray(types) ||
          types.length > 2 ||
          new Set(types).size !== types.length ||
          !types.every((type) => allowedDamage.has(type))
        )
          return false;
      } else return false;
    }
  }
  return true;
}

export function levelFields(draft: HeroDraft, level: number, lost: string[]) {
  if (!draft.mythicalTalents || level >= draft.level) return { level };
  const retained = draft.mythicalTalents.filter((pick) => {
    const at = slotLevel(pick.slot);
    if (at <= level) return true;
    const talent = mythicalTalents.find((t) => t.id === pick.contentId);
    lost.push((talent?.name ?? pick.contentId) + " · Level " + at);
    return false;
  });
  return { level, mythicalTalents: retained };
}

export function hasMythical(
  picks: HeroDraft["mythicalTalents"],
  id: MythicalTalentId,
) {
  return (
    !!picks?.some((p) => p.contentId === id) &&
    mythicalTalents.some((t) => t.id === id)
  );
}

export function mythicalProficiency(picks: HeroDraft["mythicalTalents"]) {
  return Number(hasMythical(picks, "mythical.proficiency"));
}

export function heroSlots(picks: HeroDraft["mythicalTalents"], level: number) {
  if (!hasMythical(picks, "mythical.hero")) return [];
  return (picks ?? []).flatMap((pick) => {
    const at = slotLevel(pick.slot);
    return pick.contentId === "mythical.hero" && at <= level
      ? [{ key: pick.slot, level: at }]
      : [];
  });
}

export function reconcileMythicalMana(
  draft: HeroDraft,
  eligible: boolean,
  lost?: string[],
) {
  if (eligible || !hasMythical(draft.mythicalTalents, "mythical.mana"))
    return draft;
  lost?.push("Mythical Mana · Requires maximum mana of 1 or higher");
  return {
    ...draft,
    mythicalTalents: draft.mythicalTalents?.filter(
      (p) => p.contentId !== "mythical.mana",
    ),
  };
}

export function reconcileMythicalUses(
  before: HeroDraft,
  after: HeroDraft,
  lost: string[],
) {
  const old = before.mythicalTalents?.find(
    (p) => p.contentId === "mythical.magic",
  );
  if (!old?.spellId || !before.state.expended.includes(old.slot + ":power"))
    return after;
  if (
    after.mythicalTalents?.some(
      (p) =>
        p.slot === old.slot &&
        p.contentId === "mythical.magic" &&
        p.spellId === old.spellId,
    )
  )
    return after;
  lost.push("Expended use · Mythical Magic");
  return {
    ...after,
    state: {
      ...after.state,
      expended: after.state.expended.filter((id) => id !== old.slot + ":power"),
    },
  };
}
