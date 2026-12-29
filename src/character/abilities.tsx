import { mythicalTalents } from "../content/mythicalTalents";
import type {
  HeroicArchetype,
  LegendaryArchetype,
} from "../content/archetypes/types";
import type { FightingStyle } from "../content/styles/types";
import { isValidElement } from "react";
import { GrantContext } from "../components/ClassHeader/grantContext";
import { loadItemAbility, type ItemAbilityId } from "./equipment";
import { ClassFeatureBody } from "../components/ClassHeader/ClassFeatureBody";
import type {
  ClassFeature,
  Upgrade,
  PublishedClass,
} from "../content/classes/types";
import { AncestryTraitBody } from "../components/AncestryTraitBody";
import type { Ancestry, AncestryTrait } from "../content/ancestries/types";
import type {
  AbilityContent,
  AttackEffect,
  CardFeature,
  SceneUse,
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

function classLoader<T extends PublishedClass>(
  load: () => Promise<T>,
): (() => Promise<ReturnType<typeof classFeatures<T>>>) & {
  classOwner: () => Promise<T>;
};
function classLoader<T extends PublishedClass, U>(
  load: () => Promise<T>,
  features: (owner: T) => U,
): (() => Promise<U>) & { classOwner: () => Promise<T> };
function classLoader<T extends PublishedClass>(
  load: () => Promise<T>,
  features: (owner: T) => unknown = classFeatures,
) {
  let pending: Promise<T> | undefined;
  const classOwner = () => (pending ??= load());
  return Object.assign(async () => features(await classOwner()), {
    classOwner,
  });
}

export function classIds() {
  return Object.keys(sources).filter((key) => key.startsWith("class."));
}

export function loadClass(id: string): Promise<PublishedClass> {
  const loader = Object.entries(sources).find(([key]) => key === id)?.[1];
  if (!loader || !("classOwner" in loader))
    throw new Error("Unknown class " + id);
  return loader.classOwner();
}

function ancestryLoader<T extends Ancestry>(owner: () => Promise<T>) {
  type Trait = T["traits"][number];
  type Choice = Extract<
    Trait,
    { choices: readonly unknown[] }
  >["choices"][number];
  return Object.assign(
    async () => {
      const { traits } = await owner();
      return [
        ...traits,
        ...traits.flatMap((t) => ("choices" in t ? (t.choices ?? []) : [])),
      ] as (Trait | Choice)[];
    },
    { owner },
  );
}

export async function loadAncestry(id: string): Promise<Ancestry> {
  const loader = Object.entries(sources).find(([key]) => key === id)?.[1];
  if (!loader || !("owner" in loader))
    throw new Error("Unknown ancestry " + id);
  return loader.owner();
}

function styleLoader<T extends FightingStyle>(load: () => Promise<T>) {
  let pending: Promise<T> | undefined;
  const style = () => (pending ??= load());
  return Object.assign(
    async (): Promise<T["techniques"]> => (await style()).techniques,
    { style },
  );
}

export function loadStyle(id: string): Promise<FightingStyle> | undefined {
  const loader = Object.entries(sources).find(
    ([key]) => key === id.replace(/^style\./, "technique."),
  )?.[1];
  if (loader && "style" in loader) return loader.style();
}

export function loadStyles() {
  return Promise.all(
    Object.values(sources).flatMap((loader) =>
      "style" in loader ? [loader.style()] : [],
    ),
  );
}

// Keep each source behind its own import. A character's selections determine
// which modules load, independent of the tabs or groups showing the powers.
type Archetype = HeroicArchetype | LegendaryArchetype;
function archetypeLoader<T extends Archetype, U = T["features"]>(
  archetypeOwner: () => Promise<T>,
  entries?: (owner: T) => U,
) {
  return Object.assign(
    async () => {
      const owner = await archetypeOwner();
      return entries ? entries(owner) : (owner.features as T["features"]);
    },
    { archetypeOwner },
  );
}
export function loadArchetype(id: string): Promise<Archetype> | undefined {
  const loader = Object.entries(sources).find(([key]) => key === id)?.[1];
  if (loader && "archetypeOwner" in loader) return loader.archetypeOwner();
}
const sources = {
  combat: async () => Object.values(await import("../content/combat/basic")),
  death: async () => Object.values(await import("../content/combat/death")),
  "technique.archery": styleLoader(
    async () => (await import("../content/styles/archery")).archery,
  ),
  "technique.bastion": styleLoader(
    async () => (await import("../content/styles/bastion")).bastion,
  ),
  "technique.brawling": styleLoader(
    async () => (await import("../content/styles/brawling")).brawling,
  ),
  "technique.dueling": styleLoader(
    async () => (await import("../content/styles/dueling")).dueling,
  ),
  "technique.dirty": styleLoader(
    async () => (await import("../content/styles/dirty")).dirty,
  ),
  "technique.great-weapon": styleLoader(
    async () => (await import("../content/styles/great-weapon")).greatWeapon,
  ),
  "technique.lurking": styleLoader(
    async () => (await import("../content/styles/lurking")).lurking,
  ),
  "technique.medic": styleLoader(
    async () => (await import("../content/styles/medic")).medic,
  ),
  "technique.protective": styleLoader(
    async () => (await import("../content/styles/protective")).protective,
  ),
  "technique.skirmish": styleLoader(
    async () => (await import("../content/styles/skirmish")).skirmish,
  ),
  "technique.throwing": styleLoader(
    async () => (await import("../content/styles/throwing")).throwing,
  ),
  "technique.two-weapons": styleLoader(
    async () => (await import("../content/styles/two-weapons")).twoWeapons,
  ),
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
  "ancestry.beastkin": ancestryLoader(
    async () => (await import("../content/ancestries/beastkin")).beastkin,
  ),
  "ancestry.cambion": ancestryLoader(
    async () => (await import("../content/ancestries/cambion")).cambion,
  ),
  "ancestry.dhampir": ancestryLoader(
    async () => (await import("../content/ancestries/dhampir")).dhampir,
  ),
  "ancestry.drakkin": ancestryLoader(
    async () => (await import("../content/ancestries/drakkin")).drakkin,
  ),
  "ancestry.dwarf": ancestryLoader(
    async () => (await import("../content/ancestries/dwarf")).dwarf,
  ),
  "ancestry.elementalkin": ancestryLoader(
    async () =>
      (await import("../content/ancestries/elementalkin")).elementalkin,
  ),
  "ancestry.elf": ancestryLoader(
    async () => (await import("../content/ancestries/elf")).elf,
  ),
  "ancestry.forgeborn": ancestryLoader(
    async () => (await import("../content/ancestries/forgeborn")).forgeborn,
  ),
  "ancestry.giantkin": ancestryLoader(
    async () => (await import("../content/ancestries/giantkin")).giantkin,
  ),
  "ancestry.gnome": ancestryLoader(
    async () => (await import("../content/ancestries/gnome")).gnome,
  ),
  "ancestry.goblin": ancestryLoader(
    async () => (await import("../content/ancestries/goblin")).goblin,
  ),
  "ancestry.halfling": ancestryLoader(
    async () => (await import("../content/ancestries/halfling")).halfling,
  ),
  "ancestry.human": ancestryLoader(
    async () => (await import("../content/ancestries/human")).human,
  ),
  "ancestry.kobold": ancestryLoader(
    async () => (await import("../content/ancestries/kobold")).kobold,
  ),
  "ancestry.lycanblood": ancestryLoader(
    async () => (await import("../content/ancestries/lycanblood")).lycanblood,
  ),
  "ancestry.nephilim": ancestryLoader(
    async () => (await import("../content/ancestries/nephilim")).nephilim,
  ),
  "ancestry.orc": ancestryLoader(
    async () => (await import("../content/ancestries/orc")).orc,
  ),
  "ancestry.silvan": ancestryLoader(
    async () => (await import("../content/ancestries/silvan")).silvan,
  ),
  "ancestry.umbraling": ancestryLoader(
    async () => (await import("../content/ancestries/umbraling")).umbraling,
  ),
  "ancestry.wight": ancestryLoader(
    async () => (await import("../content/ancestries/wight")).wight,
  ),
  "class.arcanist": classLoader(
    async () => (await import("../content/classes/arcanist")).arcanist,
  ),
  "class.bard": classLoader(
    async () => (await import("../content/classes/bard")).bard,
    (bard) => [...classFeatures(bard), ...bard.reference.performances],
  ),
  "class.cleric": classLoader(
    async () => (await import("../content/classes/cleric")).cleric,
  ),
  "class.commander": classLoader(
    async () => (await import("../content/classes/commander")).commander,
  ),
  "class.druid": classLoader(
    async () => (await import("../content/classes/druid")).druid,
  ),
  "class.furyspawn": classLoader(
    async () => (await import("../content/classes/furyspawn")).furyspawn,
  ),
  "class.magesmith": classLoader(
    async () => (await import("../content/classes/magesmith")).magesmith,
    (magesmith) => {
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
  ),
  "class.occultist": classLoader(
    async () => (await import("../content/classes/occultist")).occultist,
  ),
  "class.paladin": classLoader(
    async () => (await import("../content/classes/paladin")).paladin,
  ),
  "class.ranger": classLoader(
    async () => (await import("../content/classes/ranger")).ranger,
  ),
  "class.rogue": classLoader(
    async () => (await import("../content/classes/rogue")).rogue,
  ),
  "class.seeker": classLoader(
    async () => (await import("../content/classes/seeker")).seeker,
  ),
  "class.summoner": classLoader(
    async () => (await import("../content/classes/summoner")).summoner,
  ),
  "class.swordmage": classLoader(
    async () => (await import("../content/classes/swordmage")).swordmage,
  ),
  "class.warrior": classLoader(
    async () => (await import("../content/classes/warrior")).warrior,
  ),
  "archetype.ambusher": archetypeLoader(
    async () => (await import("../content/archetypes/ambusher")).ambusher,
  ),
  "archetype.arcanist-multiclass": archetypeLoader(
    async () =>
      (await import("../content/archetypes/arcanist-multiclass"))
        .arcanistMulticlass,
  ),
  "archetype.archer": archetypeLoader(
    async () => (await import("../content/archetypes/archer")).archer,
  ),
  "archetype.bard-multiclass": archetypeLoader(
    async () =>
      (await import("../content/archetypes/bard-multiclass")).bardMulticlass,
  ),
  "archetype.brawler": archetypeLoader(
    async () => (await import("../content/archetypes/brawler")).brawler,
  ),
  "archetype.chronomancer": archetypeLoader(
    async () =>
      (await import("../content/archetypes/chronomancer")).chronomancer,
  ),
  "archetype.cleric-multiclass": archetypeLoader(
    async () =>
      (await import("../content/archetypes/cleric-multiclass"))
        .clericMulticlass,
  ),
  "archetype.combat-medic": archetypeLoader(
    async () =>
      (await import("../content/archetypes/combat-medic")).combatMedic,
  ),
  "archetype.commander-multiclass": archetypeLoader(
    async () =>
      (await import("../content/archetypes/commander-multiclass"))
        .commanderMulticlass,
  ),
  "archetype.cryomancer": archetypeLoader(
    async () => (await import("../content/archetypes/cryomancer")).cryomancer,
  ),
  "archetype.demonologist": archetypeLoader(
    async () =>
      (await import("../content/archetypes/demonologist")).demonologist,
  ),
  "archetype.draconic-scion": archetypeLoader(
    async () =>
      (await import("../content/archetypes/draconic-scion")).draconicScion,
  ),
  "archetype.dreadnought": archetypeLoader(
    async () => (await import("../content/archetypes/dreadnought")).dreadnought,
  ),
  "archetype.druid-multiclass": archetypeLoader(
    async () =>
      (await import("../content/archetypes/druid-multiclass")).druidMulticlass,
  ),
  "archetype.dual-wielder": archetypeLoader(
    async () =>
      (await import("../content/archetypes/dual-wielder")).dualWielder,
  ),
  "archetype.duelist": archetypeLoader(
    async () => (await import("../content/archetypes/duelist")).duelist,
  ),
  "archetype.enchanter": archetypeLoader(
    async () => (await import("../content/archetypes/enchanter")).enchanter,
  ),
  "archetype.geomancer": archetypeLoader(
    async () => (await import("../content/archetypes/geomancer")).geomancer,
  ),
  "archetype.graviturgist": archetypeLoader(
    async () =>
      (await import("../content/archetypes/graviturgist")).graviturgist,
  ),
  "archetype.hydromancer": archetypeLoader(
    async () => (await import("../content/archetypes/hydromancer")).hydromancer,
  ),
  "archetype.illusionist": archetypeLoader(
    async () => (await import("../content/archetypes/illusionist")).illusionist,
  ),
  "archetype.jumper": archetypeLoader(
    async () => (await import("../content/archetypes/jumper")).jumper,
  ),
  "archetype.knave": archetypeLoader(
    async () => (await import("../content/archetypes/knave")).knave,
  ),
  "archetype.lifeweaver": archetypeLoader(
    async () => (await import("../content/archetypes/lifeweaver")).lifeweaver,
  ),
  "archetype.magesmith-multiclass": archetypeLoader(
    async () =>
      (await import("../content/archetypes/magesmith-multiclass"))
        .magesmithMulticlass,
  ),
  "archetype.mage-knight": archetypeLoader(
    async () => (await import("../content/archetypes/mage-knight")).mageKnight,
  ),
  "archetype.necromancer": archetypeLoader(
    async () => (await import("../content/archetypes/necromancer")).necromancer,
  ),
  "archetype.occultist-multiclass": archetypeLoader(
    async () =>
      (await import("../content/archetypes/occultist-multiclass"))
        .occultistMulticlass,
  ),
  "archetype.paladin-multiclass": archetypeLoader(
    async () =>
      (await import("../content/archetypes/paladin-multiclass"))
        .paladinMulticlass,
  ),
  "archetype.poisoner": archetypeLoader(
    async () => (await import("../content/archetypes/poisoner")).poisoner,
  ),
  "archetype.protector": archetypeLoader(
    async () => (await import("../content/archetypes/protector")).protector,
  ),
  "archetype.psychic": archetypeLoader(
    async () => (await import("../content/archetypes/psychic")).psychic,
  ),
  "archetype.pyromancer": archetypeLoader(
    async () => (await import("../content/archetypes/pyromancer")).pyromancer,
  ),
  "archetype.ranger-multiclass": archetypeLoader(
    async () =>
      (await import("../content/archetypes/ranger-multiclass"))
        .rangerMulticlass,
  ),
  "archetype.rogue-multiclass": archetypeLoader(
    async () =>
      (await import("../content/archetypes/rogue-multiclass")).rogueMulticlass,
  ),
  "archetype.seeker-multiclass": archetypeLoader(
    async () =>
      (await import("../content/archetypes/seeker-multiclass"))
        .seekerMulticlass,
  ),
  "archetype.seraph": archetypeLoader(
    async () => (await import("../content/archetypes/seraph")).seraph,
  ),
  "archetype.shadowmancer": archetypeLoader(
    async () =>
      (await import("../content/archetypes/shadowmancer")).shadowmancer,
  ),
  "archetype.skirmisher": archetypeLoader(
    async () => (await import("../content/archetypes/skirmisher")).skirmisher,
  ),
  "archetype.solarian": archetypeLoader(
    async () => (await import("../content/archetypes/solarian")).solarian,
  ),
  "archetype.stormancer": archetypeLoader(
    async () => (await import("../content/archetypes/stormancer")).stormancer,
  ),
  "archetype.summoner-multiclass": archetypeLoader(
    async () =>
      (await import("../content/archetypes/summoner-multiclass"))
        .summonerMulticlass,
  ),
  "archetype.swordmage-multiclass": archetypeLoader(
    async () =>
      (await import("../content/archetypes/swordmage-multiclass"))
        .swordmageMulticlass,
  ),
  "archetype.thrower": archetypeLoader(
    async () => (await import("../content/archetypes/thrower")).thrower,
  ),
  "archetype.furyspawn-multiclass": archetypeLoader(
    async () =>
      (await import("../content/archetypes/furyspawn-multiclass"))
        .furyspawnMulticlass,
  ),
  "archetype.warder": archetypeLoader(
    async () => (await import("../content/archetypes/warder")).warder,
  ),
  "archetype.warrior-multiclass": archetypeLoader(
    async () =>
      (await import("../content/archetypes/warrior-multiclass"))
        .warriorMulticlass,
  ),
  "archetype.wrecker": archetypeLoader(
    async () => (await import("../content/archetypes/wrecker")).wrecker,
  ),
  "archetype.archangel": archetypeLoader(
    async () => (await import("../content/archetypes/archangel")).archangel,
  ),
  "archetype.archmage": archetypeLoader(
    async () => (await import("../content/archetypes/archmage")).archmage,
  ),
  "archetype.avatar-of-war": archetypeLoader(
    async () =>
      (await import("../content/archetypes/avatar-of-war")).avatarOfWar,
  ),
  "archetype.demigod": archetypeLoader(
    async () => (await import("../content/archetypes/demigod")).demigod,
  ),
  "archetype.demon-lord": archetypeLoader(
    async () => (await import("../content/archetypes/demon-lord")).demonLord,
  ),
  "archetype.dragon-ascendant": archetypeLoader(
    async () =>
      (await import("../content/archetypes/dragon-ascendant")).dragonAscendant,
  ),
  "archetype.emergent-primordial": archetypeLoader(
    async () =>
      (await import("../content/archetypes/emergent-primordial"))
        .emergentPrimordial,
  ),
  "archetype.eternal-trickster": archetypeLoader(
    async () =>
      (await import("../content/archetypes/eternal-trickster"))
        .eternalTrickster,
  ),
  "archetype.faerie-lord": archetypeLoader(
    async () => (await import("../content/archetypes/faerie-lord")).faerieLord,
  ),
  "archetype.forged-eternal": archetypeLoader(
    async () =>
      (await import("../content/archetypes/forged-eternal")).forgedEternal,
  ),
  "archetype.godslayer": archetypeLoader(
    async () => (await import("../content/archetypes/godslayer")).godslayer,
  ),
  "archetype.infinite-wanderer": archetypeLoader(
    async () =>
      (await import("../content/archetypes/infinite-wanderer"))
        .infiniteWanderer,
  ),
  "archetype.legendary-hero": archetypeLoader(
    async () =>
      (await import("../content/archetypes/legendary-hero")).legendaryHero,
    (owner) => [...owner.features, ...owner.features[0].choices],
  ),
  "archetype.legendary-sovereign": archetypeLoader(
    async () =>
      (await import("../content/archetypes/legendary-sovereign"))
        .legendarySovereign,
  ),
  "archetype.lich": archetypeLoader(
    async () => (await import("../content/archetypes/lich")).lich,
  ),
  "archetype.nameless-one": archetypeLoader(
    async () =>
      (await import("../content/archetypes/nameless-one")).namelessOne,
  ),
  "archetype.primal-aspect": archetypeLoader(
    async () =>
      (await import("../content/archetypes/primal-aspect")).primalAspect,
  ),
  "archetype.saint": archetypeLoader(
    async () => (await import("../content/archetypes/saint")).saint,
  ),
  "archetype.timeless-oracle": archetypeLoader(
    async () =>
      (await import("../content/archetypes/timeless-oracle")).timelessOracle,
  ),
  "archetype.warden-of-the-veil": archetypeLoader(
    async () =>
      (await import("../content/archetypes/warden-of-the-veil"))
        .wardenOfTheVeil,
  ),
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
export type OfficialAbilityId =
  | "mythical.magic"
  | "mythical.sight"
  | ItemAbilityId
  | Awaited<ReturnType<(typeof sources)[keyof typeof sources]>>[number]["id"];

// A single contextual body for the accordion, clipboard and chat. Keep the
// complete feature and its independent controls on the standalone entry.
export type AbilityUpgrade = Pick<TextFeature, "id" | "name" | "body"> & {
  detail?: string;
};

export type SheetAbility = Omit<AbilityDefinition, "body"> &
  AttackEffect &
  SceneUse & {
    upgrades?: readonly AbilityUpgrade[];
    // Conditional item powers are for combat reference only. They never
    // become learned spells or change the wielder's permanent statistics.
    wielder?: SheetAbility;
    // The granting feature owns the use. Link only its actual spell instance
    // (e.g. the selected elemental soul), never another source's copy.
    freeSpellId?: string;
    body: string | AbilityContent | React.ReactElement;
    supplement?: React.ReactElement;
  };

export function requiresAttack({ body, attackRoll }: SheetAbility) {
  return !!(
    attackRoll ||
    (typeof body !== "string" && !isValidElement(body) && body.defense?.trim())
  );
}

type PublishedAbility =
  | CardFeature
  | TextFeature
  | BattleSpell
  | AncestryTrait
  | ClassFeature
  | Upgrade
  | ThemeTalent;

function present(feature: PublishedAbility): SheetAbility {
  return {
    ...presentation(feature),
    attackRoll: feature.attackRoll,
    ...("frequency" in feature && { frequency: feature.frequency }),
  };
}

function presentation(feature: PublishedAbility): SheetAbility {
  if ("actionType" in feature)
    return {
      name: feature.name,
      type: feature.actionType,
      detail: "Base " + feature.tier + " mana",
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
  if (feature.id.startsWith("archetype."))
    return { name: feature.name, body: feature.body };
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

type UpgradeSource = {
  feature: TextFeature;
  collection: string;
  order: number;
};

async function resolve(
  entry: LearnedAbility,
  entries: LearnedAbility[],
  features?: readonly ClassFeature[],
  upgrades?: Map<string, UpgradeSource>,
): Promise<SheetAbility> {
  if ("custom" in entry) return entry.custom;
  if (
    entry.contentId === "mythical.magic" ||
    entry.contentId === "mythical.sight"
  ) {
    const { name, body } = mythicalTalents.find(
      (t) => t.id === entry.contentId,
    )!;
    return {
      name,
      body,
      ...(entry.contentId === "mythical.magic" && {
        frequency: "Once per scene",
        freeSpellId: entry.sourceId + ":spell",
      }),
    };
  }
  if (entry.contentId.startsWith("item."))
    return present(await loadItemAbility(entry.contentId));
  const [kind, owner] = entry.contentId.split(".");
  const prefix =
    kind === "subclass"
      ? "class." + owner
      : entry.contentId.slice(0, entry.contentId.lastIndexOf("."));
  const loader = Object.entries(sources).find(([key]) => key === prefix)?.[1];
  // Only automatic grants inherit the effective class package. Independent
  // copies of the same content retain their own published rules.
  const effective =
    entry.id === "grant:" + entry.contentId
      ? features?.find((f) => f.id === entry.contentId)
      : undefined;
  const collection = await loader?.();
  const order =
    collection?.findIndex((item) => item.id === entry.contentId) ?? -1;
  const feature = collection?.[order];
  if (!feature) throw new Error("Unknown official ability " + entry.contentId);
  if (
    upgrades &&
    "upgradesAbilityIds" in feature &&
    feature.upgradesAbilityIds
  ) {
    upgrades.set(feature.id, { feature, collection: prefix, order });
  }
  const choices =
    "experienceChoices" in feature &&
    typeof feature.experienceChoices === "number"
      ? { experienceChoices: feature.experienceChoices }
      : {};
  // The selected suit has its own learned action. Keep its armor rules here.
  if ("suits" in feature && entry.id === "grant:" + entry.contentId) {
    const suit = feature.suits.find((s) =>
      entries.some(
        (a) =>
          a.sourceId === entry.sourceId && a.id === "grant:" + s.ability.id,
      ),
    );
    return {
      ...choices,
      name: feature.name,
      body: (
        <>
          {feature.body}
          {suit && (
            <GrantContext.Provider value={suit.ability.card.name}>
              <ul>{suit.description}</ul>
            </GrantContext.Provider>
          )}
        </>
      ),
    };
  }
  const result = {
    ...(effective ? present(effective) : present(feature)),
    ...choices,
  };
  if ("wielderAbility" in feature && feature.wielderAbility)
    return { ...result, wielder: present(feature.wielderAbility) };
  if ("spellGrants" in feature) {
    for (const grant of feature.spellGrants ?? []) {
      if (!("wielderCast" in grant) || !grant.wielderCast) {
        // Distort Reality grants an unlimited free cast. Time Dilation
        // changes action timing only and has no casting permission to track.
        if (
          result.frequency ||
          feature.id === "archetype.nameless-one.distort-reality"
        ) {
          const spell = entries.find(
            (a) =>
              a.sourceId === entry.sourceId &&
              "contentId" in a &&
              a.contentId === grant.contentId &&
              !a.magicSlot,
          );
          if (spell) return { ...result, freeSpellId: spell.id };
        }
        continue;
      }
      const spell = await resolve(
        { ...entry, contentId: grant.contentId as OfficialAbilityId },
        entries,
      );
      return {
        ...result,
        wielder: {
          ...spell,
          detail: grant.wielderCast,
          frequency: result.frequency,
        },
      };
    }
  }
  if ("level" in feature && "body" in feature) {
    const grant = collection?.find(
      (item) =>
        "grantedBy" in item &&
        item.grantedBy === feature.id &&
        entries.some(
          (a) =>
            a.sourceId === entry.sourceId &&
            "contentId" in a &&
            a.contentId === item.id,
        ),
    );
    if (
      grant &&
      "card" in grant &&
      "name" in grant.card &&
      isValidElement(result.body)
    )
      return {
        ...result,
        body: (
          <GrantContext.Provider value={grant.card.name}>
            {result.body}
          </GrantContext.Provider>
        ),
      };
  }
  return result;
}

// Use published order within each collection regardless of purchase or load
// order. Only learned roots contribute, never nested grants resolved for display.
function attachUpgrades(
  entries: LearnedAbility[],
  definitions: SheetAbility[],
  sources: Map<string, UpgradeSource>,
) {
  if (!sources.size) return definitions;
  const byTarget = new Map<string, AbilityUpgrade[]>();
  const ordered = [...sources.values()].sort(
    (a, b) =>
      a.collection.localeCompare(b.collection, "en") || a.order - b.order,
  );
  for (const { feature } of ordered) {
    const upgrade = {
      id: feature.id,
      name: feature.name,
      body: feature.upgradeBody ?? feature.body,
    };
    for (const id of feature.upgradesAbilityIds ?? []) {
      const list = byTarget.get(id) ?? [];
      list.push(upgrade);
      byTarget.set(id, list);
    }
  }
  return definitions.map((definition, i) => {
    const entry = entries[i];
    const upgrades = "contentId" in entry && byTarget.get(entry.contentId);
    return upgrades ? { ...definition, upgrades } : definition;
  });
}

// Both views suspend on the same promise. Replacing the learned list reloads
// its definitions, while encounter updates reuse the existing selection.
const selections = new WeakMap<LearnedAbility[], Promise<SheetAbility[]>>();
const effectiveSelections = new WeakMap<
  readonly ClassFeature[],
  typeof selections
>();
export function loadAbilities(
  entries: LearnedAbility[],
  features?: readonly ClassFeature[],
) {
  let cache = selections;
  if (features) {
    cache = effectiveSelections.get(features) ?? new WeakMap();
    effectiveSelections.set(features, cache);
  }
  let pending = cache.get(entries);
  if (!pending) {
    const upgrades = new Map<string, UpgradeSource>();
    pending = Promise.all(
      entries.map((entry) => resolve(entry, entries, features, upgrades)),
    ).then((definitions) => attachUpgrades(entries, definitions, upgrades));
    cache.set(entries, pending);
  }
  return pending;
}
