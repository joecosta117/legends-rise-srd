import { hasMythical, mythicalProficiency } from "./mythicalTalents";
import { type HeroDraft, tierForLevel } from "./drafts";
import { powerLimit } from "./model";
import type { CharacterConfig, Item, LearnedAbility } from "./model";
import {
  isShield,
  loadEquipment,
  isRelicDefinition,
  type Equipment,
} from "./equipment";
import type { Relic, Armor } from "../content/equipment/types";
import type { OfficialAbilityId } from "./abilities";

export function inventory(draft: HeroDraft): Equipment {
  return (
    draft.sheet?.equipment ??
    draft.equipment ?? {
      weapons: [],
      armor: [],
      items: [],
      alignmentCapacity: tierForLevel(draft.level),
    }
  );
}
export function allItems(gear: Equipment) {
  return [...gear.weapons, ...gear.armor, ...gear.items];
}
export function isRelic(item: Item) {
  return item.contentId?.startsWith("item.relic") || item.active !== undefined;
}
export function alignmentUsed(items: Item[], state: HeroDraft["state"]) {
  return items.filter((item) => item.active).length + state.aligned.length;
}
export function alignmentLimit(
  draft: HeroDraft,
  details: { alignmentByProficiency: boolean } | undefined,
  active: Active[] = [],
) {
  const extra = hasMythical(draft.mythicalTalents, "mythical.relic-user")
    ? draft.mythicalTalents!.filter(
        (p) => p.contentId === "mythical.relic-user",
      ).length
    : 0;
  // Keep stored capacity for legacy sheets and fixed allowances.
  const base =
    draft.sheet && details?.alignmentByProficiency
      ? effectiveProficiency(draft, active)
      : (draft.sheet?.equipment.alignmentCapacity ?? tierForLevel(draft.level));
  return base + extra;
}
function trainedArmor(armor: Armor, training: string[]) {
  const name = armor.name === "Shield" ? "Shields" : armor.name;
  return training.some(
    (t) => t === "All armor" || t.toLowerCase() === name.toLowerCase(),
  );
}
export function armorTraining(armor: Armor, training?: string[]) {
  if (!training) return "Check training";
  return trainedArmor(armor, training)
    ? "Trained"
    : "Untrained · No defense bonus";
}
// Equipment edits replace the previous item in each slot. Older imports
// can list more than one, so resolve only the last selection in each slot.
export function wornArmor(
  gear: Equipment,
  definitions: readonly Armor[],
  training: string[],
) {
  const slots = new Map<boolean, Item>();
  for (const id of gear.equippedIds ?? []) {
    const item = gear.armor.find((a) => a.id === id);
    if (item) slots.set(isShield(item), item);
  }
  return [...slots.values()].map((item) => {
    const base = definitions.find(
      (a) => a.id === (item.armorType ?? item.contentId),
    );
    const trained = base && trainedArmor(base, training);
    return {
      item,
      base,
      trained,
      guard: trained ? (base.guard ?? 0) : 0,
      spirit: trained ? (base.spirit ?? 0) : 0,
    };
  });
}
export function equip(gear: Equipment, item: Item) {
  const current = gear.equippedIds ?? [];
  const equippedIds = current.includes(item.id)
    ? current.filter((id) => id !== item.id)
    : [
        ...current.filter(
          (id) =>
            !gear.armor.some(
              (a) => a.id === id && isShield(a) === isShield(item),
            ),
        ),
        item.id,
      ];
  return { ...gear, equippedIds };
}
export function withEquipment(
  draft: HeroDraft,
  equipment: Equipment,
): HeroDraft {
  return draft.sheet
    ? { ...draft, sheet: { ...draft.sheet, equipment } }
    : { ...draft, equipment };
}
const arcane = "class.swordmage.arcane-weapon";
export function changeItem(
  draft: HeroDraft,
  id: string,
  section: "weapons" | "armor" | "items",
  item?: Item,
): HeroDraft {
  const gear = inventory(draft);
  if (item && id !== item.id) throw new Error("Equipment ID changed");
  const old = allItems(gear).find((i) => i.id === id);
  function replace<T extends Item>(items: T[], replacement?: T) {
    if (!replacement) return items.filter((i) => i.id !== id);
    return items.some((i) => i.id === id)
      ? items.map((i) => (i.id === id ? replacement : i))
      : [...items, replacement];
  }
  const equipment = { ...gear };
  // An older generic relic can acquire its base weapon or armor on edit.
  if (section !== "items" && gear.items.some((i) => i.id === id))
    equipment.items = gear.items.filter((i) => i.id !== id);
  if (section === "weapons") {
    if (item && !item.name) throw new Error("Missing weapon name");
    equipment.weapons = replace(
      gear.weapons,
      item?.name ? { ...item, name: item.name } : undefined,
    );
  } else equipment[section] = replace(gear[section], item);
  if (!item || (old && isShield(old) !== isShield(item)))
    equipment.equippedIds = gear.equippedIds?.filter((key) => key !== id);
  if (!item && old?.customRelic) {
    equipment.removedRelics = [
      ...(gear.removedRelics ?? []),
      { ...old, active: false },
    ];
  }
  const next = withEquipment(draft, equipment);
  if (old && draft.classChoice?.picks[arcane]?.includes(id)) {
    const picks = { ...draft.classChoice.picks };
    if (!item) delete picks[arcane];
    next.classChoice = { ...draft.classChoice, picks };
    next.sources = draft.sources.map((s) =>
      s.contentId === "class.swordmage"
        ? {
            ...s,
            features: s.features?.flatMap((label) =>
              label === "Arcane Weapon · " + old.name
                ? item
                  ? ["Arcane Weapon · " + item.name]
                  : []
                : [label],
            ),
          }
        : s,
    );
  }
  if (old)
    next.sources = next.sources.map((s) => {
      if (!s.archetype || s.archetype.picks[arcane] !== id) return s;
      const picks = { ...s.archetype.picks };
      if (!item) delete picks[arcane];
      return {
        ...s,
        archetype: { ...s.archetype, picks },
        features: s.features?.flatMap((label) =>
          label === "Arcane Weapon · " + old.name
            ? item
              ? ["Arcane Weapon · " + item.name]
              : []
            : [label],
        ),
      };
    });
  if (item && old?.customRelic) {
    const lost = old.customRelic.grants.filter(
      (g) =>
        !item.customRelic?.grants.some(
          (next) => next.id === g.id && powerLimit(next.custom),
        ),
    );
    next.state = {
      ...next.state,
      expended: next.state.expended.filter(
        (key) => !lost.some((g) => key === grantKey(id, g.id)),
      ),
    };
  }
  if (!item) {
    const removed =
      next.sheet?.abilities.filter((a) => a.sourceId === id) ?? [];
    if (next.sheet) {
      next.sheet.attacks = next.sheet.attacks.filter((a) => a.weaponId !== id);
      next.sheet.abilities = next.sheet.abilities.filter(
        (a) => a.sourceId !== id,
      );
    }
    const state = {
      ...draft.state,
      expended: draft.state.expended.filter(
        (key) =>
          key !== "passive:" + id &&
          !key.startsWith("relic:" + id + ":") &&
          !removed.some((a) => a.id === key),
      ),
    };
    if (state.quantities) {
      state.quantities = { ...state.quantities };
      delete state.quantities[id];
    }
    next.state = state;
  }
  return next;
}

export function restoreRelic(draft: HeroDraft, id: string) {
  const gear = inventory(draft);
  const item = gear.removedRelics?.find((i) => i.id === id);
  if (!item?.customRelic) return draft;
  const { category } = item.customRelic;
  const section =
    category === "Weapons"
      ? "weapons"
      : category === "Armor"
        ? "armor"
        : "items";
  const next = withEquipment(draft, {
    ...gear,
    removedRelics: gear.removedRelics?.filter((i) => i.id !== id),
  });
  return changeItem(next, id, section, item);
}

export type Active = { item: Item; relic: Relic };
const cache = new WeakMap<Equipment, Promise<Active[]>>();
export function activeRelics(gear: Equipment) {
  let result = cache.get(gear);
  if (!result) {
    result = Promise.all(
      allItems(gear).flatMap((item) => {
        const id = item.contentId;
        if (!item.active || !id?.startsWith("item.relic")) return [];
        return [
          loadEquipment(id)
            .then((relic): Active[] =>
              isRelicDefinition(relic) ? [{ item, relic }] : [],
            )
            .catch(() => []),
        ];
      }),
    ).then((lists) => lists.flat());
    cache.set(gear, result);
  }
  return result;
}

function grantKey(itemId: string, id: string) {
  return "relic:" + itemId + ":" + id;
}
export function alignedCustomRelics(gear: Equipment) {
  return allItems(gear).flatMap((item) =>
    item.active &&
    item.customRelic &&
    (item.customRelic.category !== "Armor" ||
      gear.equippedIds?.includes(item.id))
      ? [{ item, relic: item.customRelic }]
      : [],
  );
}

export function relicPowers(
  gear: Equipment,
  active: Active[],
  abilities: LearnedAbility[],
) {
  const inactive = new Set(
    allItems(gear)
      .filter((i) => isRelic(i) && !i.active)
      .map((i) => i.id),
  );
  const custom = alignedCustomRelics(gear);
  if (!inactive.size && !active.length && !custom.length) return abilities;
  const learned = abilities.filter((a) => !inactive.has(a.sourceId));
  for (const { item, relic } of custom)
    for (const grant of relic.grants)
      learned.push({
        id: grantKey(item.id, grant.id),
        sourceId: item.id,
        custom: grant.custom,
      });
  for (const { item, relic } of active) {
    for (const contentId of [relic.ability?.id, ...(relic.grants ?? [])]) {
      if (
        !contentId ||
        learned.some(
          (a) =>
            a.sourceId === item.id &&
            "contentId" in a &&
            a.contentId === contentId,
        )
      )
        continue;
      learned.push({
        id: "relic:" + item.id + ":" + contentId,
        sourceId: item.id,
        contentId: contentId as OfficialAbilityId,
      });
    }
  }
  return learned;
}

// Multiple copies of the same published effect do not stack.
export function distinctRelics(active: Active[]) {
  return [...new Map(active.map((entry) => [entry.relic.id, entry])).values()];
}
export function proficiencyBonusFromRelics(active: Active[]) {
  return distinctRelics(active).reduce(
    (total, { relic }) => total + (relic.benefit?.proficiency ?? 0),
    0,
  );
}

export function proficiencyAdjustment(
  active: Active[],
  picks: HeroDraft["mythicalTalents"],
  manual = 0,
) {
  return (
    mythicalProficiency(picks) + proficiencyBonusFromRelics(active) + manual
  );
}

export function effectiveProficiency(draft: HeroDraft, active: Active[]) {
  return (
    (draft.sheet?.proficiencyBonus ?? tierForLevel(draft.level) * 2) +
    proficiencyAdjustment(
      active,
      draft.mythicalTalents,
      draft.adjustments?.proficiencyBonus,
    )
  );
}

export function relicResources(
  base: CharacterConfig["resources"],
  active: Active[],
  proficiency: number,
) {
  const resources = { ...base };
  for (const { relic } of distinctRelics(active)) {
    const benefit = relic.benefit;
    if (!benefit) continue;
    resources.maxHP += (benefit.hpPerProficiency ?? 0) * proficiency;
    resources.recoveries += benefit.recoveries ?? 0;
    if (benefit.mana) resources.mana = (resources.mana ?? 0) + benefit.mana;
  }
  return resources;
}

export function grantSpeed(
  statistics: CharacterConfig["statistics"],
  type: string,
  speed: number | "land",
) {
  const value =
    speed === "land"
      ? (statistics.movement.find((m) => m.type === "Land")?.speed ?? 1)
      : speed;
  const old = statistics.movement.find((m) => m.type === type);
  if (!old)
    statistics.movement = [...statistics.movement, { type, speed: value }];
  else if (old.speed < value)
    statistics.movement = statistics.movement.map((m) =>
      m === old ? { type, speed: value } : m,
    );
}

export function applyRelics(
  hero: CharacterConfig,
  active: Active[],
  overrides: HeroDraft["overrides"],
  resolvedResources?: CharacterConfig["resources"],
): CharacterConfig {
  const bonuses = distinctRelics(active).flatMap(({ relic }) =>
    relic.benefit ? [relic.benefit] : [],
  );
  const proficiency = proficiencyBonusFromRelics(active);
  const progression = {
    ...hero.progression,
    proficiencyBonus: hero.progression.proficiencyBonus + proficiency,
  };
  const statistics = { ...hero.statistics };
  const resources =
    resolvedResources ??
    relicResources(hero.resources, active, progression.proficiencyBonus);
  const speed = bonuses.reduce((n, b) => n + (b.speed ?? 0), 0);
  statistics.movement = statistics.movement.map((m) =>
    m.type === "Land" ? { ...m, speed: m.speed + speed } : m,
  );

  for (const { item, relic } of active) {
    const benefit = relic.benefit;
    if (!benefit) continue;
    if (
      benefit.vision &&
      (statistics.vision === "Normal" || benefit.vision === "True Sight")
    )
      statistics.vision = benefit.vision;
    const resistance =
      benefit.resistance === "attuned" ? item.attunement : benefit.resistance;
    if (resistance && !statistics.resistances.includes(resistance))
      statistics.resistances = [...statistics.resistances, resistance];
    if (benefit.movement) grantSpeed(statistics, benefit.movement, "land");
  }
  return {
    ...hero,
    progression,
    statistics: { ...statistics, ...overrides },
    resources,
    abilities: relicPowers(hero.equipment, active, hero.abilities),
  };
}
