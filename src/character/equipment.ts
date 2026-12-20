import type { Attack, CharacterConfig, Item } from "./model";

const sources = {
  weapons: async () => (await import("../content/equipment/weapons")).weapons,
  groups: async () => (await import("../content/equipment/groups")).groups,
  armor: async () => (await import("../content/equipment/armor")).armor,
  goods: async () => (await import("../content/equipment/goods")).goods,
  mountcosts: async () =>
    (await import("../content/equipment/mountCosts")).mountCosts,
  mounts: async () => (await import("../content/equipment/mounts")).mounts,
  consumables: async () =>
    (await import("../content/equipment/consumables")).consumables,
  relicarmor: async () =>
    (await import("../content/equipment/relicArmor")).relicArmor,
  relicweapons: async () =>
    (await import("../content/equipment/relicWeapons")).relicWeapons,
  relicimplements: async () =>
    (await import("../content/equipment/relicImplements")).relicImplements,
  relicother: async () =>
    (await import("../content/equipment/relicOther")).relicOther,
};
type Definition = Awaited<
  ReturnType<(typeof sources)[keyof typeof sources]>
>[number];
export type WeaponId = Extract<Definition, { hands: unknown }>["id"];
export type GroupId = Extract<
  Definition,
  { examples: string; hands?: never }
>["id"];
export type OfficialItemId = Exclude<Definition["id"], WeaponId | GroupId>;
export type NamedItemId = Exclude<
  Extract<Definition, { name: string }>["id"],
  WeaponId | GroupId
>;
export type ItemAbilityId = Extract<
  Definition,
  { ability: unknown }
>["ability"]["id"];

export async function loadEquipment(id: Definition["id"]): Promise<Definition> {
  const key = id.split(".")[1];
  const loader = Object.entries(sources).find(([name]) => name === key)?.[1];
  const item = (await loader?.())?.find((entry) => entry.id === id);
  if (!item) throw new Error("Unknown official equipment " + id);
  return item;
}
export async function loadItemAbility(id: string) {
  const owner = await loadEquipment(
    id.slice(0, id.lastIndexOf(".")) as OfficialItemId,
  );
  if ("ability" in owner && owner.ability.id === id) return owner.ability;
  throw new Error("Unknown official ability " + id);
}

// Fill in the published melee blade profile. Other configurations retain
// their own outcomes, including custom and explicitly overridden attacks.
async function configure(
  hero: CharacterConfig,
  attack: Attack,
): Promise<Attack> {
  const item = hero.equipment.weapons.find((w) => w.id === attack.weaponId);
  if (!item?.weaponType || !item.weaponGroup) return attack;
  const [type, group] = await Promise.all([
    loadEquipment(item.weaponType),
    loadEquipment(item.weaponGroup),
  ]);
  if (
    !("hands" in type) ||
    !("damagePerTier" in group) ||
    type.range !== "engaged"
  )
    return attack;
  const { tier, proficiencyBonus } = hero.progression;
  const hit = type.damage * tier;
  const critical = hit + proficiencyBonus + group.damagePerTier * tier;
  const blade = group.name.toLowerCase().replace(/s$/, "");
  const properties =
    type.name[0] +
    type.name.slice(1).toLowerCase() +
    " " +
    blade +
    " · " +
    type.hands +
    (type.hands === 1 ? " hand" : " hands");
  return {
    ...attack,
    properties: attack.properties ?? properties,
    card: {
      keywords: "Weapon, Melee",
      target: "1 " + type.range + " creature",
      failure: Math.floor(hit / 2) + " physical damage",
      success: hit + " physical damage",
      critical:
        critical +
        " physical damage including the " +
        blade +
        " critical effect",
      ...attack.card,
    },
  };
}
const attacks = new WeakMap<CharacterConfig, Promise<Attack[]>>();
export function loadAttacks(hero: CharacterConfig) {
  let pending = attacks.get(hero);
  if (!pending) {
    pending = Promise.all(
      hero.attacks.map((attack) => configure(hero, attack)),
    );
    attacks.set(hero, pending);
  }
  return pending;
}

const labels = new WeakMap<Item, Promise<string>>();
export function itemLabel(item: Item) {
  let pending = labels.get(item);
  if (!pending) {
    pending = resolveLabel(item);
    labels.set(item, pending);
  }
  return pending;
}
async function resolveLabel(item: Item) {
  if (item.name !== undefined) return item.name;
  const entry = await loadEquipment(item.contentId);
  if (!("name" in entry)) throw new Error("Missing equipment label " + item.id);
  return "defense" in entry
    ? entry.name[0] + entry.name.slice(1).toLowerCase()
    : entry.name;
}
