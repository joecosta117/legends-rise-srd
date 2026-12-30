import type { SheetData } from "./drafts";
import {
  gmTalent,
  strikeTextFields,
  validCounter,
  type CharacterConfig,
  type FeatureSource,
  type GameplayState,
} from "./model";

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function strings(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}
function numbers(value: unknown) {
  return (
    record(value) && Object.values(value).every((n) => typeof n === "number")
  );
}
function optionalText(value: unknown) {
  return value === undefined || typeof value === "string";
}
function validStrikeOverrides(value: unknown) {
  return (
    record(value) &&
    Object.entries(value).every(([key, field]) => {
      if (key === "damageAdjustment") return Number.isSafeInteger(field);
      if (typeof field !== "string") return false;
      if (key === "defense")
        return !field.trim() || field === "Guard" || field === "Spirit";
      return strikeTextFields.some((name) => name === key);
    })
  );
}
function optionalNumber(value: unknown) {
  return value === undefined || Number.isFinite(value);
}
function entries(
  value: unknown,
): value is (Record<string, unknown> & { id: string })[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) => record(item) && typeof item.id === "string" && item.id.trim(),
    ) &&
    new Set(value.map((item) => item.id)).size === value.length
  );
}

function validCompanions(value: unknown) {
  return (
    value === undefined ||
    (record(value) &&
      Object.entries(value).every(([key, health]) =>
        key === "doubleConjuringUsed"
          ? typeof health === "boolean"
          : ["major", "secondMajor", "beast", "empowered"].includes(key) &&
            record(health) &&
            Object.keys(health).every(
              (k) => k === "hp" || k === "temporaryHP",
            ) &&
            typeof health.hp === "number" &&
            (health.temporaryHP === undefined ||
              typeof health.temporaryHP === "number"),
      ))
  );
}

// Keep structural validation separate so an otherwise readable record can
// be offered for recovery without letting it enter play or be resaved.
export function validStateShape(value: unknown): value is GameplayState {
  return (
    record(value) &&
    validCompanions(value.companions) &&
    [
      value.hp,
      value.temporaryHP,
      value.recoveries,
      value.heroPoints,
      value.gold,
    ].every((n) => typeof n === "number") &&
    (value.mana === undefined || typeof value.mana === "number") &&
    numbers(value.extras) &&
    (value.quantities === undefined || numbers(value.quantities)) &&
    Array.isArray(value.aligned) &&
    value.aligned.every((n) => typeof n === "number") &&
    typeof value.backstory === "string" &&
    typeof value.campaignNotes === "string" &&
    optionalText(value.miscellaneousGear) &&
    strings(value.expended)
  );
}

export function counterIssue(state: GameplayState) {
  function issue(field: string) {
    return (
      "Set state." + field + " to a whole number from 0 to 9007199254740991."
    );
  }
  for (const key of [
    "hp",
    "temporaryHP",
    "recoveries",
    "heroPoints",
    "mana",
  ] as const) {
    const value = state[key];
    if (value !== undefined && !validCounter(value)) return issue(key);
  }
  for (const key of ["extras", "quantities", "aligned"] as const) {
    for (const [id, value] of Object.entries(state[key] ?? {})) {
      if (!validCounter(value)) return issue(key + "." + id);
    }
  }
  for (const [slot, health] of Object.entries(state.companions ?? {})) {
    if (typeof health === "boolean") continue;
    for (const key of ["hp", "temporaryHP"] as const) {
      if (health[key] !== undefined && !validCounter(health[key]))
        return issue("companions." + slot + "." + key);
    }
  }
  // The inventory editor allows fractional gold.
  if (!Number.isFinite(state.gold) || state.gold < 0)
    return "Set state.gold to a finite number of zero or more.";
}

function card(value: unknown) {
  return (
    record(value) &&
    !["ref", "key", "name", "actType", "accordion", "featureHeading"].some(
      (key) => key in value,
    ) &&
    Object.entries(value).every(([key, field]) =>
      key === "effectTiers"
        ? typeof field === "boolean"
        : typeof field === "string",
    )
  );
}
function custom(value: unknown) {
  return (
    record(value) &&
    typeof value.name === "string" &&
    (value.experienceChoices === undefined ||
      (typeof value.experienceChoices === "number" &&
        Number.isSafeInteger(value.experienceChoices) &&
        value.experienceChoices >= 0)) &&
    (value.type === undefined ||
      ["Action", "Maneuver", "Reaction", "Free Action", "Ritual"].some(
        (type) => type === value.type,
      )) &&
    optionalText(value.detail) &&
    (value.encounter === undefined || typeof value.encounter === "boolean") &&
    (typeof value.body === "string" ||
      (card(value.body) &&
        record(value.body) &&
        typeof value.body.descriptor === "string"))
  );
}

export function validFeatures(value: unknown) {
  return (
    entries(value) &&
    value.every((f) => f.id.startsWith("custom:") && custom(f.custom))
  );
}

function stats(value: unknown) {
  return (
    record(value) &&
    optionalNumber(value.classSpeedBonus) &&
    Number.isFinite(value.guard) &&
    Number.isFinite(value.spirit) &&
    typeof value.size === "string" &&
    optionalText(value.creatureType) &&
    typeof value.vision === "string" &&
    [
      value.resistances,
      value.weaknesses,
      value.weaponTraining,
      value.armorTraining,
    ].every(strings) &&
    (value.movementNotes === undefined || strings(value.movementNotes)) &&
    Array.isArray(value.movement) &&
    value.movement.every(
      (row) =>
        record(row) &&
        typeof row.type === "string" &&
        Number.isFinite(row.speed),
    )
  );
}

export function validSheet(
  value: unknown,
  sources: FeatureSource[],
): value is SheetData {
  if (
    !record(value) ||
    value.mythicalTalents !== undefined ||
    value.strikeDamageAdjustment !== undefined ||
    !Number.isFinite(value.tier) ||
    !Number.isFinite(value.proficiencyBonus) ||
    !optionalText(value.portrait) ||
    !strings(value.experiences) ||
    !stats(value.statistics)
  )
    return false;
  const { resources, equipment, abilities, attacks } = value;
  if (
    !record(resources) ||
    !Number.isFinite(resources.maxHP) ||
    !Number.isFinite(resources.recoveries) ||
    !optionalNumber(resources.startingHeroPoints) ||
    !optionalNumber(resources.mana) ||
    (resources.extras !== undefined &&
      (!entries(resources.extras) ||
        !resources.extras.every(
          (extra) =>
            typeof extra.label === "string" && optionalNumber(extra.max),
        )))
  )
    return false;

  if (!validEquipment(equipment) || !entries(abilities)) return false;
  // Projected mythical abilities are never additional purchased records.
  if (
    abilities.some(
      (a) =>
        typeof a.contentId === "string" && a.contentId.startsWith("mythical."),
    )
  )
    return false;
  const upgrades = abilities.filter((a) => a.upgradeSlot !== undefined);
  if (
    upgrades.some(
      (a) =>
        typeof a.upgradeSlot !== "string" ||
        !a.upgradeSlot.trim() ||
        typeof a.contentId !== "string" ||
        !/^class\.magesmith\.[a-z0-9-]+-upgrade$/.test(a.contentId) ||
        a.magicSlot !== undefined ||
        a.trainingSlot !== undefined ||
        a.talentSlot !== undefined,
    ) ||
    new Set(upgrades.map((a) => a.upgradeSlot)).size !== upgrades.length ||
    new Set(upgrades.map((a) => a.contentId)).size !== upgrades.length
  )
    return false;
  const spent = abilities.flatMap((a) =>
    a.talentSlot !== undefined && a.talentSlot !== gmTalent
      ? [a.talentSlot]
      : [],
  );
  // Magic and training can spend the same class opportunity as a talent.
  for (const entry of [...sources, ...abilities])
    for (const key of [entry.magicSlot, entry.trainingSlot])
      if (
        typeof key === "string" &&
        /^(?:Class:\d+|archetype\..+:Class:\d+)$/.test(key)
      )
        spent.push(key);
  if (new Set(spent).size !== spent.length) return false;
  const items = [...equipment.weapons, ...equipment.armor, ...equipment.items];
  const itemIds = new Set(items.map((item) => item.id));
  const weaponIds = new Set(equipment.weapons.map((item) => item.id));
  const sourceIds = new Set([
    ...sources.map((source) => source.id),
    ...itemIds,
  ]);
  return (
    entries(attacks) &&
    entries([...abilities, ...attacks]) &&
    abilities.every(
      (entry) =>
        (entry.upgradeGrantTier === undefined ||
          (entry.talentSlot === gmTalent &&
            (entry.upgradeGrantTier === 1 ||
              entry.upgradeGrantTier === 2 ||
              entry.upgradeGrantTier === 3))) &&
        (entry.talentChoice === undefined ||
          (typeof entry.talentChoice === "string" &&
            !!entry.talentChoice.trim() &&
            entry.talentSlot !== undefined)) &&
        (entry.talentSlot === undefined ||
          (typeof entry.talentSlot === "string" &&
            !!entry.talentSlot.trim() &&
            typeof entry.contentId === "string")) &&
        typeof entry.sourceId === "string" &&
        sourceIds.has(entry.sourceId) &&
        (entry.contentId === undefined
          ? custom(entry.custom)
          : entry.custom === undefined &&
            typeof entry.contentId === "string" &&
            !!entry.contentId.trim()),
    ) &&
    attacks.every(
      (attack) =>
        optionalText(attack.properties) &&
        card(attack.card) &&
        (attack.weaponId === undefined ||
          (typeof attack.weaponId === "string" &&
            weaponIds.has(attack.weaponId))),
    )
  );
}

export function validEquipment(
  equipment: unknown,
): equipment is CharacterConfig["equipment"] {
  if (
    !record(equipment) ||
    !entries(equipment.weapons) ||
    !entries(equipment.armor) ||
    !entries(equipment.items) ||
    typeof equipment.alignmentCapacity !== "number" ||
    !Number.isSafeInteger(equipment.alignmentCapacity) ||
    equipment.alignmentCapacity < 0 ||
    equipment.alignmentCapacity > 1000
  )
    return false;
  const removed = equipment.removedRelics ?? [];
  if (
    !entries(removed) ||
    removed.some((item) => item.active !== false || !record(item.customRelic))
  )
    return false;
  const items = [...equipment.weapons, ...equipment.armor, ...equipment.items];
  if (!entries([...items, ...removed])) return false;
  const itemIds = new Set(items.map((item) => item.id));

  const { weapons, armor } = equipment;
  if (
    !equipment.weapons.every((item) => typeof item.name === "string") ||
    ![...items, ...removed].every(
      (item) =>
        (item.active === undefined || typeof item.active === "boolean") &&
        (item.implement === undefined || typeof item.implement === "boolean") &&
        (item.customRelic === undefined ||
          (record(item.customRelic) &&
            typeof item.active === "boolean" &&
            typeof item.name === "string" &&
            item.contentId === undefined &&
            typeof item.customRelic.tier === "number" &&
            [1, 2, 3].includes(item.customRelic.tier) &&
            typeof item.customRelic.properties === "string" &&
            validFeatures(item.customRelic.grants) &&
            (item.customRelic.category === "Weapons"
              ? (removed.includes(item) || weapons.includes(item)) &&
                !!item.weaponType &&
                !!item.weaponGroup
              : item.customRelic.category === "Armor"
                ? (removed.includes(item) || armor.includes(item)) &&
                  !!item.armorType
                : !weapons.includes(item) &&
                  !armor.includes(item) &&
                  (item.customRelic.category === "Other" ||
                    item.customRelic.category === "Implements")))) &&
        (item.strikeOverrides === undefined ||
          validStrikeOverrides(item.strikeOverrides)) &&
        optionalText(item.attunement) &&
        optionalText(item.armorType) &&
        optionalText(item.name) &&
        optionalText(item.description) &&
        optionalText(item.flavorText) &&
        optionalText(item.contentId) &&
        optionalText(item.weaponType) &&
        optionalText(item.weaponGroup) &&
        (item.name !== undefined || item.contentId !== undefined),
    ) ||
    (equipment.equippedIds !== undefined &&
      (!strings(equipment.equippedIds) ||
        !equipment.equippedIds.every((id) => itemIds.has(id))))
  )
    return false;

  return true;
}

// A style and a directly learned technique can spend the same kind of slot.
function fixedPathGrant(
  a: Record<string, unknown>,
  sources: FeatureSource[],
  pattern: RegExp,
) {
  return (
    typeof a.contentId === "string" &&
    pattern.test(a.contentId) &&
    a.id === "path:" + a.sourceId + ":" + a.contentId &&
    sources.some((s) => s.archetype && s.id === a.sourceId) &&
    a.custom === undefined
  );
}
export function validTraining(
  sources: FeatureSource[],
  pending: unknown,
  sheet: unknown,
) {
  const abilities = record(sheet)
    ? sheet.abilities
    : pending === undefined
      ? []
      : pending;
  if (!entries(abilities)) return false;
  const styles = sources.filter((s) => s.trainingSlot !== undefined);
  if (
    styles.some(
      (s) =>
        !s.contentId?.startsWith("style.") ||
        s.trainingSlot === "train" ||
        s.trainingSlot?.startsWith("style:"),
    ) ||
    new Set(styles.map((s) => s.contentId)).size !== styles.length
  )
    return false;
  const used = new Set<string>();
  for (const entry of [...sources, ...abilities]) {
    const slot = entry.trainingSlot;
    if (slot === undefined) continue;
    if (
      typeof slot !== "string" ||
      !slot.trim() ||
      (!sheet && slot.startsWith("mythical:"))
    )
      return false;
    if (slot === "gm" || slot === "train" || slot.startsWith("train:"))
      continue;
    if (used.has(slot)) return false;
    used.add(slot);
  }
  return abilities.every((a) => {
    if (a.trainingSlot === undefined)
      return (
        pending === undefined || fixedPathGrant(a, sources, /^technique\./)
      );
    if (
      a.talentChoice !== undefined ||
      a.custom !== undefined ||
      a.talentSlot !== undefined ||
      typeof a.contentId !== "string" ||
      !a.contentId.startsWith("technique.")
    )
      return false;
    const source = sources.find((s) => s.id === a.sourceId);
    if (a.trainingSlot === "gm") return source?.id === "gm:techniques";
    return (
      source?.kind === "Fighting Style" &&
      source.contentId?.startsWith("style.") &&
      a.contentId.startsWith("technique." + source.contentId.slice(6) + ".") &&
      (!String(a.trainingSlot).startsWith("style:") ||
        a.trainingSlot === "style:" + source.id)
    );
  });
}

export function validMagic(
  sources: FeatureSource[],
  pending: unknown,
  sheet: unknown,
) {
  if (pending !== undefined && sheet !== undefined) return false;
  const abilities = record(sheet)
    ? sheet.abilities
    : pending === undefined
      ? []
      : pending;
  if (!entries(abilities)) return false;
  const used = new Set<string>();
  function valid(slot: unknown) {
    if (
      typeof slot !== "string" ||
      !slot.trim() ||
      (!sheet && slot.startsWith("mythical:")) ||
      used.has(slot)
    )
      return false;
    if (!["gm", "train", "study"].includes(slot) && !slot.startsWith("train:"))
      used.add(slot);
    return true;
  }
  return (
    sources.every(
      (s) =>
        s.magicSlot === undefined ||
        (s.kind === "Magic Tradition" &&
          !!s.contentId &&
          s.magicSlot !== "study" &&
          s.magicSlot !== "train" &&
          valid(s.magicSlot)),
    ) &&
    abilities.every((a) =>
      a.magicSlot === undefined
        ? pending === undefined ||
          fixedPathGrant(a, sources, /^(spell|ritual)\./)
        : valid(a.magicSlot) &&
          a.trainingSlot === undefined &&
          a.talentSlot === undefined &&
          a.custom === undefined &&
          typeof a.contentId === "string" &&
          (a.contentId.startsWith("spell.")
            ? a.magicSlot !== "study"
            : a.contentId.startsWith("ritual.") &&
              (a.magicSlot === "gm" || a.magicSlot === "study")) &&
          a.talentChoice === undefined &&
          sources.some((s) => s.id === a.sourceId),
    )
  );
}
