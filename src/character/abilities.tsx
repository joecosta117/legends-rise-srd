import type {
  AbilityContent,
  CardFeature,
  TextFeature,
} from "../content/abilities";
import type { BattleSpell } from "../content/spells/types";
import type { AbilityDefinition, LearnedAbility } from "./model";

// Keep each source behind its own import. A character's selections determine
// which modules load, independent of the tabs or groups showing the powers.
const sources = {
  "technique.skirmish": async () =>
    Object.values(await import("../content/styles/skirmish")),
  "ancestry.cambion": async () =>
    Object.values(await import("../content/ancestries/cambion")),
  "class.swordmage": async () =>
    Object.values(await import("../content/classes/swordmage")),
  "subclass.swordmage.chaos-knight": async () =>
    Object.values(await import("../content/classes/swordmage")),
  "spell.air": async () => (await import("../content/spells/air")).airSpells,
  "spell.arcane": async () =>
    (await import("../content/spells/arcane")).arcaneSpells,
  "spell.death": async () =>
    (await import("../content/spells/death")).deathSpells,
  "spell.earth": async () =>
    (await import("../content/spells/earth")).earthSpells,
  "spell.eldritch": async () =>
    (await import("../content/spells/eldritch")).eldritchSpells,
  "spell.enchantment": async () =>
    (await import("../content/spells/enchantment")).enchantmentSpells,
  "spell.fire": async () => (await import("../content/spells/fire")).fireSpells,
  "spell.gravity": async () =>
    (await import("../content/spells/gravity")).gravitySpells,
  "spell.holy": async () => (await import("../content/spells/holy")).holySpells,
  "spell.ice": async () => (await import("../content/spells/ice")).iceSpells,
  "spell.illusion": async () =>
    (await import("../content/spells/illusion")).illusionSpells,
  "spell.life": async () => (await import("../content/spells/life")).lifeSpells,
  "spell.light": async () =>
    (await import("../content/spells/light")).lightSpells,
  "spell.nature": async () =>
    (await import("../content/spells/nature")).natureSpells,
  "spell.protection": async () =>
    (await import("../content/spells/protection")).protectionSpells,
  "spell.shadow": async () =>
    (await import("../content/spells/shadow")).shadowSpells,
  "spell.teleportation": async () =>
    (await import("../content/spells/teleportation")).teleportationSpells,
  "spell.time": async () => (await import("../content/spells/time")).timeSpells,
  "spell.toxic": async () =>
    (await import("../content/spells/toxic")).toxicSpells,
  "spell.unholy": async () =>
    (await import("../content/spells/unholy")).unholySpells,
  "spell.war": async () => (await import("../content/spells/war")).warSpells,
  "spell.water": async () =>
    (await import("../content/spells/water")).waterSpells,
};
export type OfficialAbilityId = Awaited<
  ReturnType<(typeof sources)[keyof typeof sources]>
>[number]["id"];

export type SheetAbility = Omit<AbilityDefinition, "body"> & {
  body: string | AbilityContent | React.ReactElement;
  supplement?: React.ReactElement;
};

function present(
  feature: CardFeature | TextFeature | BattleSpell,
): SheetAbility {
  if ("tier" in feature)
    return {
      name: feature.name,
      type: feature.actionType,
      detail: feature.tier + " mana",
      body: feature.card,
      supplement: feature.supplement,
    };
  if ("card" in feature) {
    const { name, actType, ...body } = feature.card;
    return {
      name,
      type: actType,
      encounter: body.frequency === "Encounter",
      body,
    };
  }
  return {
    name: feature.name,
    type: feature.grant?.actType,
    body: (
      <p>
        {feature.body}
        {feature.grant && <> {feature.grant.body}</>}
      </p>
    ),
  };
}

async function resolve(entry: LearnedAbility): Promise<SheetAbility> {
  if ("custom" in entry) return entry.custom;
  const prefix = entry.contentId.slice(0, entry.contentId.lastIndexOf("."));
  const loader = Object.entries(sources).find(([key]) => key === prefix)?.[1];
  const feature = (await loader?.())?.find(
    (item) => item.id === entry.contentId,
  );
  if (!feature) throw new Error("Unknown official ability " + entry.contentId);
  return present(feature);
}

// Both views suspend on the same promise. Replacing the learned list reloads
// its definitions, while encounter updates reuse the existing selection.
const selections = new WeakMap<LearnedAbility[], Promise<SheetAbility[]>>();
export function loadAbilities(entries: LearnedAbility[]) {
  let pending = selections.get(entries);
  if (!pending) {
    pending = Promise.all(entries.map(resolve));
    selections.set(entries, pending);
  }
  return pending;
}
