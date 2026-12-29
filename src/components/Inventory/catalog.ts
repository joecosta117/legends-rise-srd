import {
  equipmentSources as sources,
  isShield,
  resolveStrike,
  type GroupId,
  type WeaponId,
} from "../../character/equipment";
import { type HeroDraft, tierForLevel } from "../../character/drafts";
import type { Relic } from "../../content/equipment/types";
import type { Item } from "../../character/model";

export const catalog = Promise.all([
  sources.weapons(),
  sources.groups(),
  sources.armor(),
  sources.goods(),
  sources.relicarmor(),
  sources.relicimplements(),
  sources.relicweapons(),
  sources.relicother(),
]).then(
  ([weapons, groups, armor, goods, body, implementsList, arms, other]) => ({
    weapons,
    groups,
    armor,
    implement: goods.find((g) => g.id === "item.goods.magic-implement")!,
    relics: [...body, ...implementsList, ...arms, ...other],
  }),
);
export type Catalog = Awaited<typeof catalog>;
export function relicFor(book: Catalog, item: Item) {
  return book.relics.find((r) => r.id === item.contentId);
}
export function armorFor(book: Catalog, item: Item) {
  return book.armor.find((a) => a.id === (item.armorType ?? item.contentId));
}
// Suggestions based on the published examples. All groups remain selectable.
export function recommended(type: WeaponId, group: GroupId) {
  if (type === "item.weapons.natural-melee")
    return group === "item.groups.unarmed";
  if (type === "item.weapons.thrown-ranged")
    return [
      "item.groups.axes",
      "item.groups.blades",
      "item.groups.hammers",
      "item.groups.polearms",
      "item.groups.bombs",
    ].includes(group);
  if (
    type === "item.weapons.short-ranged" ||
    type === "item.weapons.long-ranged"
  )
    return [
      "item.groups.reloaders",
      "item.groups.repeaters",
      type === "item.weapons.long-ranged"
        ? "item.groups.bows"
        : "item.groups.bombs",
    ].includes(group);
  return [
    "item.groups.axes",
    "item.groups.blades",
    "item.groups.clubs",
    "item.groups.hammers",
    "item.groups.flails",
    "item.groups.polearms",
  ].includes(group);
}

// Use the already loaded catalog for both saved rows and unsaved form values.
export function previewStrike(
  book: Catalog,
  draft: HeroDraft,
  proficiencyBonus: number,
  item: Item,
) {
  const shield = isShield(item);
  const typeId = shield ? "item.weapons.standard-melee" : item.weaponType;
  const type = book.weapons.find((w) => w.id === typeId);
  if (!type) return;
  const relic: Relic | undefined = relicFor(book, item);
  const base = shield ? armorFor(book, item) : undefined;
  return resolveStrike(
    {
      progression: {
        level: draft.level,
        tier: draft.sheet?.tier ?? tierForLevel(draft.level),
        proficiencyBonus,
      },
      sources: draft.sources,
      statistics: draft.sheet?.statistics,
      strikeDamageAdjustment: draft.adjustments?.strikeDamage,
    },
    item,
    type,
    shield ? undefined : book.groups.find((g) => g.id === item.weaponGroup),
    shield ? undefined : relic?.benefit,
    base && "strikeDamage" in base ? base.strikeDamage : undefined,
    draft.sheet?.attacks.find((a) => a.weaponId === item.id),
  );
}
