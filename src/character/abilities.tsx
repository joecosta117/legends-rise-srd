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
  "archetype.ambusher": async () =>
    (await import("../content/archetypes/ambusher")).ambusher.features,
  "archetype.arcanist-multiclass": async () =>
    (await import("../content/archetypes/arcanist-multiclass"))
      .arcanistMulticlass.features,
  "archetype.archer": async () =>
    (await import("../content/archetypes/archer")).archer.features,
  "archetype.bard-multiclass": async () =>
    (await import("../content/archetypes/bard-multiclass")).bardMulticlass
      .features,
  "archetype.brawler": async () =>
    (await import("../content/archetypes/brawler")).brawler.features,
  "archetype.chronomancer": async () =>
    (await import("../content/archetypes/chronomancer")).chronomancer.features,
  "archetype.cleric-multiclass": async () =>
    (await import("../content/archetypes/cleric-multiclass")).clericMulticlass
      .features,
  "archetype.combat-medic": async () =>
    (await import("../content/archetypes/combat-medic")).combatMedic.features,
  "archetype.commander-multiclass": async () =>
    (await import("../content/archetypes/commander-multiclass"))
      .commanderMulticlass.features,
  "archetype.cryomancer": async () =>
    (await import("../content/archetypes/cryomancer")).cryomancer.features,
  "archetype.demonologist": async () =>
    (await import("../content/archetypes/demonologist")).demonologist.features,
  "archetype.draconic-scion": async () =>
    (await import("../content/archetypes/draconic-scion")).draconicScion
      .features,
  "archetype.dreadnought": async () =>
    (await import("../content/archetypes/dreadnought")).dreadnought.features,
  "archetype.druid-multiclass": async () =>
    (await import("../content/archetypes/druid-multiclass")).druidMulticlass
      .features,
  "archetype.dual-wielder": async () =>
    (await import("../content/archetypes/dual-wielder")).dualWielder.features,
  "archetype.duelist": async () =>
    (await import("../content/archetypes/duelist")).duelist.features,
  "archetype.enchanter": async () =>
    (await import("../content/archetypes/enchanter")).enchanter.features,
  "archetype.geomancer": async () =>
    (await import("../content/archetypes/geomancer")).geomancer.features,
  "archetype.graviturgist": async () =>
    (await import("../content/archetypes/graviturgist")).graviturgist.features,
  "archetype.hydromancer": async () =>
    (await import("../content/archetypes/hydromancer")).hydromancer.features,
  "archetype.illusionist": async () =>
    (await import("../content/archetypes/illusionist")).illusionist.features,
  "archetype.jumper": async () =>
    (await import("../content/archetypes/jumper")).jumper.features,
  "archetype.knave": async () =>
    (await import("../content/archetypes/knave")).knave.features,
  "archetype.lifeweaver": async () =>
    (await import("../content/archetypes/lifeweaver")).lifeweaver.features,
  "archetype.magesmith-multiclass": async () =>
    (await import("../content/archetypes/magesmith-multiclass"))
      .magesmithMulticlass.features,
  "archetype.mage-knight": async () =>
    (await import("../content/archetypes/mage-knight")).mageKnight.features,
  "archetype.necromancer": async () =>
    (await import("../content/archetypes/necromancer")).necromancer.features,
  "archetype.occultist-multiclass": async () =>
    (await import("../content/archetypes/occultist-multiclass"))
      .occultistMulticlass.features,
  "archetype.paladin-multiclass": async () =>
    (await import("../content/archetypes/paladin-multiclass")).paladinMulticlass
      .features,
  "archetype.poisoner": async () =>
    (await import("../content/archetypes/poisoner")).poisoner.features,
  "archetype.protector": async () =>
    (await import("../content/archetypes/protector")).protector.features,
  "archetype.psychic": async () =>
    (await import("../content/archetypes/psychic")).psychic.features,
  "archetype.pyromancer": async () =>
    (await import("../content/archetypes/pyromancer")).pyromancer.features,
  "archetype.ranger-multiclass": async () =>
    (await import("../content/archetypes/ranger-multiclass")).rangerMulticlass
      .features,
  "archetype.rogue-multiclass": async () =>
    (await import("../content/archetypes/rogue-multiclass")).rogueMulticlass
      .features,
  "archetype.seeker-multiclass": async () =>
    (await import("../content/archetypes/seeker-multiclass")).seekerMulticlass
      .features,
  "archetype.seraph": async () =>
    (await import("../content/archetypes/seraph")).seraph.features,
  "archetype.shadowmancer": async () =>
    (await import("../content/archetypes/shadowmancer")).shadowmancer.features,
  "archetype.skirmisher": async () =>
    (await import("../content/archetypes/skirmisher")).skirmisher.features,
  "archetype.solarian": async () =>
    (await import("../content/archetypes/solarian")).solarian.features,
  "archetype.stormancer": async () =>
    (await import("../content/archetypes/stormancer")).stormancer.features,
  "archetype.summoner-multiclass": async () =>
    (await import("../content/archetypes/summoner-multiclass"))
      .summonerMulticlass.features,
  "archetype.swordmage-multiclass": async () =>
    (await import("../content/archetypes/swordmage-multiclass"))
      .swordmageMulticlass.features,
  "archetype.thrower": async () =>
    (await import("../content/archetypes/thrower")).thrower.features,
  "archetype.furyspawn-multiclass": async () =>
    (await import("../content/archetypes/furyspawn-multiclass"))
      .furyspawnMulticlass.features,
  "archetype.warder": async () =>
    (await import("../content/archetypes/warder")).warder.features,
  "archetype.warrior-multiclass": async () =>
    (await import("../content/archetypes/warrior-multiclass")).warriorMulticlass
      .features,
  "archetype.wrecker": async () =>
    (await import("../content/archetypes/wrecker")).wrecker.features,
  "archetype.archangel": async () =>
    (await import("../content/archetypes/archangel")).archangel.features,
  "archetype.archmage": async () =>
    (await import("../content/archetypes/archmage")).archmage.features,
  "archetype.avatar-of-war": async () =>
    (await import("../content/archetypes/avatar-of-war")).avatarOfWar.features,
  "archetype.demigod": async () =>
    (await import("../content/archetypes/demigod")).demigod.features,
  "archetype.demon-lord": async () =>
    (await import("../content/archetypes/demon-lord")).demonLord.features,
  "archetype.dragon-ascendant": async () =>
    (await import("../content/archetypes/dragon-ascendant")).dragonAscendant
      .features,
  "archetype.emergent-primordial": async () =>
    (await import("../content/archetypes/emergent-primordial"))
      .emergentPrimordial.features,
  "archetype.eternal-trickster": async () =>
    (await import("../content/archetypes/eternal-trickster")).eternalTrickster
      .features,
  "archetype.faerie-lord": async () =>
    (await import("../content/archetypes/faerie-lord")).faerieLord.features,
  "archetype.forged-eternal": async () =>
    (await import("../content/archetypes/forged-eternal")).forgedEternal
      .features,
  "archetype.godslayer": async () =>
    (await import("../content/archetypes/godslayer")).godslayer.features,
  "archetype.infinite-wanderer": async () =>
    (await import("../content/archetypes/infinite-wanderer")).infiniteWanderer
      .features,
  "archetype.legendary-hero": async () => {
    const { legendaryHero } = await import(
      "../content/archetypes/legendary-hero"
    );
    return [...legendaryHero.features, ...legendaryHero.features[0].choices];
  },
  "archetype.legendary-sovereign": async () =>
    (await import("../content/archetypes/legendary-sovereign"))
      .legendarySovereign.features,
  "archetype.lich": async () =>
    (await import("../content/archetypes/lich")).lich.features,
  "archetype.nameless-one": async () =>
    (await import("../content/archetypes/nameless-one")).namelessOne.features,
  "archetype.primal-aspect": async () =>
    (await import("../content/archetypes/primal-aspect")).primalAspect.features,
  "archetype.saint": async () =>
    (await import("../content/archetypes/saint")).saint.features,
  "archetype.timeless-oracle": async () =>
    (await import("../content/archetypes/timeless-oracle")).timelessOracle
      .features,
  "archetype.warden-of-the-veil": async () =>
    (await import("../content/archetypes/warden-of-the-veil")).wardenOfTheVeil
      .features,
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
  | ItemAbilityId
  | Awaited<ReturnType<(typeof sources)[keyof typeof sources]>>[number]["id"];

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

async function resolve(
  entry: LearnedAbility,
  entries: LearnedAbility[],
): Promise<SheetAbility> {
  if ("custom" in entry) return entry.custom;
  if (entry.contentId.startsWith("item."))
    return present(await loadItemAbility(entry.contentId));
  const [kind, owner] = entry.contentId.split(".");
  const prefix =
    kind === "subclass"
      ? "class." + owner
      : entry.contentId.slice(0, entry.contentId.lastIndexOf("."));
  const loader = Object.entries(sources).find(([key]) => key === prefix)?.[1];
  const collection = await loader?.();
  const feature = collection?.find((item) => item.id === entry.contentId);
  if (!feature) throw new Error("Unknown official ability " + entry.contentId);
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
  const result = { ...present(feature), ...choices };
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

// Both views suspend on the same promise. Replacing the learned list reloads
// its definitions, while encounter updates reuse the existing selection.
const selections = new WeakMap<LearnedAbility[], Promise<SheetAbility[]>>();
export function loadAbilities(entries: LearnedAbility[]) {
  let pending = selections.get(entries);
  if (!pending) {
    pending = Promise.all(entries.map((entry) => resolve(entry, entries)));
    selections.set(entries, pending);
  }
  return pending;
}
