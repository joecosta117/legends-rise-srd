import { ClassFeatureBody } from "../components/ClassHeader/ClassFeatureBody";
import type {
  ClassFeature,
  Upgrade,
  PublishedClass,
} from "../content/classes/types";
import { AncestryTraitBody } from "../components/AncestryTraitBody";
import type { AncestryTrait } from "../content/ancestries/types";
import type {
  AbilityContent,
  CardFeature,
  TextFeature,
} from "../content/abilities";
import type { ThemeTalent } from "../content/themes/types";
import type { BattleSpell } from "../content/spells/types";
import type { AbilityDefinition, LearnedAbility } from "./model";

function classFeatures<T extends PublishedClass>(owner: T) {
  type Entry =
    | T["features"][number]
    | T["talents"][number]
    | T["subclasses"][number]["features"][number];
  const entries: Entry[] = [...owner.features, ...owner.talents];
  for (const sub of owner.subclasses) entries.push(...sub.features);
  return entries;
}

// Keep each source behind its own import. A character's selections determine
// which modules load, independent of the tabs or groups showing the powers.
const sources = {
  combat: async () => Object.values(await import("../content/combat/basic")),
  death: async () => Object.values(await import("../content/combat/death")),
  "technique.archery": async () =>
    (await import("../content/styles/archery")).archery.techniques,
  "technique.bastion": async () =>
    (await import("../content/styles/bastion")).bastion.techniques,
  "technique.brawling": async () =>
    (await import("../content/styles/brawling")).brawling.techniques,
  "technique.dueling": async () =>
    (await import("../content/styles/dueling")).dueling.techniques,
  "technique.dirty": async () =>
    (await import("../content/styles/dirty")).dirty.techniques,
  "technique.great-weapon": async () =>
    (await import("../content/styles/great-weapon")).greatWeapon.techniques,
  "technique.lurking": async () =>
    (await import("../content/styles/lurking")).lurking.techniques,
  "technique.medic": async () =>
    (await import("../content/styles/medic")).medic.techniques,
  "technique.protective": async () =>
    (await import("../content/styles/protective")).protective.techniques,
  "technique.skirmish": async () =>
    (await import("../content/styles/skirmish")).skirmish.techniques,
  "technique.throwing": async () =>
    (await import("../content/styles/throwing")).throwing.techniques,
  "technique.two-weapons": async () =>
    (await import("../content/styles/two-weapons")).twoWeapons.techniques,
  "theme.arcane": async () =>
    (await import("../content/themes/arcane")).arcane.talents,
  "theme.cunning": async () =>
    (await import("../content/themes/cunning")).cunning.talents,
  "theme.divine": async () =>
    (await import("../content/themes/divine")).divine.talents,
  "theme.martial": async () =>
    (await import("../content/themes/martial")).martial.talents,
  "theme.nature": async () =>
    (await import("../content/themes/nature")).nature.talents,
  "ancestry.beastkin": async () => {
    const { beastkin } = await import("../content/ancestries/beastkin");
    return [
      ...beastkin.traits,
      ...beastkin.traits.flatMap((trait) =>
        "choices" in trait ? trait.choices : [],
      ),
    ];
  },
  "ancestry.cambion": async () =>
    (await import("../content/ancestries/cambion")).cambion.traits,
  "ancestry.dhampir": async () =>
    (await import("../content/ancestries/dhampir")).dhampir.traits,
  "ancestry.drakkin": async () =>
    (await import("../content/ancestries/drakkin")).drakkin.traits,
  "ancestry.dwarf": async () =>
    (await import("../content/ancestries/dwarf")).dwarf.traits,
  "ancestry.elementalkin": async () =>
    (await import("../content/ancestries/elementalkin")).elementalkin.traits,
  "ancestry.elf": async () =>
    (await import("../content/ancestries/elf")).elf.traits,
  "ancestry.forgeborn": async () =>
    (await import("../content/ancestries/forgeborn")).forgeborn.traits,
  "ancestry.giantkin": async () =>
    (await import("../content/ancestries/giantkin")).giantkin.traits,
  "ancestry.gnome": async () =>
    (await import("../content/ancestries/gnome")).gnome.traits,
  "ancestry.goblin": async () =>
    (await import("../content/ancestries/goblin")).goblin.traits,
  "ancestry.halfling": async () =>
    (await import("../content/ancestries/halfling")).halfling.traits,
  "ancestry.human": async () =>
    (await import("../content/ancestries/human")).human.traits,
  "ancestry.kobold": async () =>
    (await import("../content/ancestries/kobold")).kobold.traits,
  "ancestry.lycanblood": async () =>
    (await import("../content/ancestries/lycanblood")).lycanblood.traits,
  "ancestry.nephilim": async () =>
    (await import("../content/ancestries/nephilim")).nephilim.traits,
  "ancestry.orc": async () =>
    (await import("../content/ancestries/orc")).orc.traits,
  "ancestry.silvan": async () =>
    (await import("../content/ancestries/silvan")).silvan.traits,
  "ancestry.umbraling": async () =>
    (await import("../content/ancestries/umbraling")).umbraling.traits,
  "ancestry.wight": async () =>
    (await import("../content/ancestries/wight")).wight.traits,
  "class.arcanist": async () =>
    classFeatures((await import("../content/classes/arcanist")).arcanist),
  "class.bard": async () => {
    const { bard } = await import("../content/classes/bard");
    return [...classFeatures(bard), ...bard.reference.performances];
  },
  "class.cleric": async () =>
    classFeatures((await import("../content/classes/cleric")).cleric),
  "class.commander": async () =>
    classFeatures((await import("../content/classes/commander")).commander),
  "class.druid": async () =>
    classFeatures((await import("../content/classes/druid")).druid),
  "class.furyspawn": async () =>
    classFeatures((await import("../content/classes/furyspawn")).furyspawn),
  "class.magesmith": async () => {
    const { magesmith } = await import("../content/classes/magesmith");
    const upgrades = magesmith.reference.upgrades;
    return [
      ...classFeatures(magesmith),
      ...upgrades,
      ...upgrades.flatMap((u) =>
        "wielderAbility" in u ? [u.wielderAbility] : [],
      ),
      ...magesmith.subclasses
        .map((s) => s.features)
        .flat()
        .flatMap((f) => ("suits" in f ? f.suits.map((s) => s.ability) : [])),
    ];
  },
  "class.occultist": async () =>
    classFeatures((await import("../content/classes/occultist")).occultist),
  "class.paladin": async () =>
    classFeatures((await import("../content/classes/paladin")).paladin),
  "class.ranger": async () =>
    classFeatures((await import("../content/classes/ranger")).ranger),
  "class.rogue": async () =>
    classFeatures((await import("../content/classes/rogue")).rogue),
  "class.seeker": async () =>
    classFeatures((await import("../content/classes/seeker")).seeker),
  "class.summoner": async () =>
    classFeatures((await import("../content/classes/summoner")).summoner),
  "class.swordmage": async () =>
    classFeatures((await import("../content/classes/swordmage")).swordmage),
  "class.warrior": async () =>
    classFeatures((await import("../content/classes/warrior")).warrior),
  ritual: async () => (await import("../content/spells/rituals")).rituals,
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
  feature:
    | CardFeature
    | TextFeature
    | BattleSpell
    | AncestryTrait
    | ClassFeature
    | Upgrade
    | ThemeTalent,
): SheetAbility {
  if ("actionType" in feature)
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
      type: actType === "Free" ? "Free Action" : actType,
      supplement: "creature" in feature ? feature.creature : undefined,
      encounter: body.frequency === "Encounter",
      body,
    };
  }
  if (/^(class|subclass)\./.test(feature.id) && !feature.grant)
    return {
      name: feature.name,
      body:
        "creature" in feature ||
        "supplement" in feature ||
        "suits" in feature ||
        "wielderAbility" in feature ? (
          <ClassFeatureBody entry={feature} />
        ) : (
          feature.body
        ),
    };
  if ("slot" in feature)
    return { name: feature.name, body: <AncestryTraitBody trait={feature} /> };
  return {
    name: feature.name,
    type: "actType" in feature ? feature.actType : feature.grant?.actType,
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
  const [kind, owner] = entry.contentId.split(".");
  const prefix =
    kind === "subclass"
      ? "class." + owner
      : entry.contentId.slice(0, entry.contentId.lastIndexOf("."));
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
