import { paths } from "./archetypes";
import type { Weapon, WeaponGroup, Relic } from "../content/equipment/types";
import {
  normalizeStrikeOverrides,
  type Attack,
  type CharacterConfig,
  type Item,
  type StrikeOverrides,
} from "./model";

export const equipmentSources = {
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
  ReturnType<(typeof equipmentSources)[keyof typeof equipmentSources]>
>[number];
export function isRelicDefinition(
  entry: Definition,
): entry is Extract<Definition, { id: `item.relic${string}` }> {
  return entry.id.startsWith("item.relic");
}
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
  const loader = Object.entries(equipmentSources).find(
    ([name]) => name === key,
  )?.[1];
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

export type Equipment = CharacterConfig["equipment"];
export type StrikeConfig = Pick<
  CharacterConfig,
  "equipment" | "attacks" | "progression" | "strikeDamageAdjustment"
> & {
  sources?: CharacterConfig["sources"];
  statistics?: CharacterConfig["statistics"];
};
export type ConfiguredAttack = Attack & {
  card: Attack["card"] & { descriptor?: string; defense?: string };
  damage?: ReturnType<typeof weaponDamage>;
  range?: string;
  attackBonus?: number;
  training?: string;
  criticalEffect?: string | React.ReactElement;
};

export function itemFlavor(item?: Item) {
  return item?.flavorText?.trim() ? item.flavorText : undefined;
}

function isTrained(type: Weapon, training?: string[]) {
  if (type.id === "item.weapons.natural-melee") return true;
  return training?.some((value) =>
    [
      "weapons",
      "all weapons",
      type.name.toLowerCase() + " weapons",
      type.range === "engaged" ? "all melee weapons" : "all ranged weapons",
    ].includes(value.toLowerCase()),
  );
}

function trainingLabel(trained?: boolean) {
  if (trained === undefined) return "Check training";
  return trained ? "Trained" : "Untrained · No PB on the attack roll";
}

export function weaponTraining(type: Weapon, training?: string[]) {
  return trainingLabel(isTrained(type, training));
}

function weaponDamage(
  type: Weapon,
  group: WeaponGroup | undefined,
  tier: number,
  proficiency: number,
  adjustment: number,
  overrides?: StrikeOverrides,
  benefit?: Relic["benefit"],
  attunement?: string,
) {
  const base = (type.damage + (benefit?.damagePerTier ?? 0)) * tier;
  const hit = Math.max(
    0,
    base + (overrides?.damageAdjustment ?? 0) + adjustment,
  );
  const extra = benefit?.criticalPerTier
    ? benefit.criticalPerTier * tier
    : proficiency;
  const blade =
    !overrides?.criticalEffect && group && "damagePerTier" in group
      ? group.damagePerTier * tier
      : 0;
  const damage =
    benefit?.damageType === "attuned"
      ? attunement || "attuned"
      : (benefit?.damageType ?? "physical");
  return {
    type: overrides?.damageType ?? damage,
    failure: Math.floor(hit / 2),
    success: hit,
    critical: Math.max(0, hit + extra + blade),
    criticalNote: blade ? "including the blade critical effect" : "",
  };
}

function damageText(values: ReturnType<typeof weaponDamage>) {
  const suffix = " " + values.type + " damage";
  return {
    failure: values.failure + suffix,
    success: values.success + suffix,
    critical:
      values.critical +
      suffix +
      (values.criticalNote ? " " + values.criticalNote : ""),
  };
}

async function configure(
  hero: StrikeConfig,
  attack: Attack,
): Promise<ConfiguredAttack> {
  const item = hero.equipment.weapons.find((w) => w.id === attack.weaponId);
  const shield = hero.equipment.armor.find((w) => w.id === attack.weaponId);
  const owner = item ?? shield;
  if (!owner) return attack;
  const typeId = shield ? "item.weapons.standard-melee" : item?.weaponType;
  if (!typeId) return withFlavor(attack, owner);
  const [type, group, armor, relic] = await Promise.all([
    loadEquipment(typeId),
    item?.weaponGroup && loadEquipment(item.weaponGroup),
    shield && loadEquipment("item.armor.shield"),
    item?.active && item.contentId ? loadEquipment(item.contentId) : undefined,
  ]);
  if (
    !("hands" in type) ||
    (group && !("examples" in group && !("hands" in group)))
  )
    return withFlavor(attack, owner);
  return resolveStrike(
    hero,
    owner,
    type,
    group,
    relic && "benefit" in relic ? relic.benefit : undefined,
    armor && "strikeDamage" in armor ? armor.strikeDamage : undefined,
    attack,
  );
}

function withFlavor(attack: Attack, item: Item) {
  const descriptor = itemFlavor(item);
  return descriptor
    ? { ...attack, card: { ...attack.card, descriptor } }
    : attack;
}

export function resolveStrike(
  hero: Omit<StrikeConfig, "equipment" | "attacks">,
  item: Item,
  type: Weapon,
  group?: WeaponGroup,
  relicBenefit?: Relic["benefit"],
  shieldDamage?: number,
  attack: Attack = generatedAttack(item),
): ConfiguredAttack {
  const { card } = withFlavor(attack, item);
  const overrides = normalizeStrikeOverrides(item.strikeOverrides);
  let profile: Weapon =
    shieldDamage === undefined ? type : { ...type, damage: shieldDamage };
  for (const p of paths(hero.sources ?? [], hero.progression.level))
    for (const { weapon } of p.benefits) {
      if (weapon?.id === type.id)
        profile = {
          ...profile,
          damage: (weapon.base ?? profile.damage) + (weapon.extra ?? 0),
          range: weapon.range ?? profile.range,
        };
    }
  const { tier, proficiencyBonus } = hero.progression;
  const hands =
    type.hands === "—"
      ? ""
      : " · " + type.hands + (type.hands === 1 ? " hand" : " hands");
  const properties =
    type.name[0] +
    type.name.slice(1).toLowerCase() +
    (group ? " " + group.name.toLowerCase().replace(/s$/, "") : "") +
    hands;
  const damage = weaponDamage(
    profile,
    group,
    tier,
    proficiencyBonus,
    hero.strikeDamageAdjustment ?? 0,
    overrides,
    item.active ? relicBenefit : undefined,
    item.attunement,
  );
  const trained = isTrained(type, hero.statistics?.weaponTraining);
  // Keep authored outcome overrides intact instead of summarizing them as base damage.
  const custom = ["failure", "success", "critical"].some(
    (key) => key in attack.card,
  );
  return {
    ...attack,
    range: profile.range,
    damage: custom ? undefined : damage,
    properties: attack.properties ?? properties,
    training: trainingLabel(trained),
    attackBonus:
      trained === undefined ? undefined : trained ? proficiencyBonus : 0,
    criticalEffect:
      "critical" in attack.card
        ? undefined
        : (overrides?.criticalEffect ??
          (group && "critical" in group ? group.critical : undefined)),
    card: {
      keywords:
        overrides?.keywords ??
        (type.range === "engaged" ? "Weapon, Melee" : "Weapon, Range"),
      target:
        overrides?.target ??
        (type.range === "engaged"
          ? "1 engaged creature"
          : "1 creature · " + profile.range),
      ...(overrides?.defense && { defense: overrides.defense }),
      ...damageText(damage),
      ...card,
      ...(overrides?.additionalEffect && {
        effect: [card.effect, overrides.additionalEffect]
          .filter(Boolean)
          .join(" "),
      }),
    },
  };
}
export function isShield(item: Item) {
  return (item.armorType ?? item.contentId) === "item.armor.shield";
}
export function strikeItems(gear: Equipment) {
  return [...gear.weapons, ...gear.armor.filter(isShield)];
}
function generatedAttack(item: Item): Attack {
  return { id: "strike:" + item.id, weaponId: item.id, card: {} };
}
const attacks = new WeakMap<StrikeConfig, Promise<ConfiguredAttack[]>>();
export function loadAttacks(hero: StrikeConfig) {
  let pending = attacks.get(hero);
  if (!pending) {
    const generated = strikeItems(hero.equipment)
      .filter((item) => !hero.attacks.some((a) => a.weaponId === item.id))
      .map(generatedAttack);
    pending = Promise.all(
      [...hero.attacks, ...generated].map((attack) => configure(hero, attack)),
    );
    attacks.set(hero, pending);
  }
  return pending;
}

const labels = new WeakMap<Item, Promise<string>>();
export function itemLabel(item: Item) {
  let pending = labels.get(item);
  if (!pending) {
    pending = resolveLabel(item).catch(() => item.contentId ?? item.id);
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
