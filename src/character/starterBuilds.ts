import type { OfficialAbilityId } from "./abilities";
import type { GroupId, NamedItemId, WeaponId } from "./equipment";

type Weapon = {
  name: string;
  weaponType: WeaponId;
  weaponGroup: GroupId;
  implement?: true;
};

// Include only purchases here. Class features supply fixed traditions and powers.
export type StartingChoices = {
  classId: `class.${string}`;
  subclassId: `subclass.${string}.${string}`;
  picks?: Readonly<Record<string, readonly string[]>>;
  armor: Exclude<
    Extract<NamedItemId, `item.armor.${string}`>,
    "item.armor.shield"
  >;
  shield?: true | "implement";
  // A separate Magic Implement. Dual-purpose items carry their own flag.
  implement?: string;
  weapons?: readonly Weapon[];
  arcaneWeaponIndex?: number;
  talent?: {
    slotId: Extract<
      OfficialAbilityId,
      `class.${string}` | "ancestry.human.ambitious"
    >;
    learn: Extract<OfficialAbilityId, `class.${string}` | `theme.${string}`>;
  };
  traditions?: readonly string[];
  spells?: readonly Extract<OfficialAbilityId, `spell.${string}`>[];
  training?: readonly [
    `style.${string}`,
    Extract<OfficialAbilityId, `technique.${string}`>,
  ];
  upgrades?: readonly Extract<
    OfficialAbilityId,
    `class.magesmith.${string}-upgrade`
  >[];
};

// Each subclass has at most one starter. Its published ID identifies the build.
export type StarterBuild = StartingChoices & {
  title: string;
  description: string;
  experience: string;
};

const sword: Weapon = {
  name: "Sword",
  weaponType: "item.weapons.standard-melee",
  weaponGroup: "item.groups.blades",
};
const greatsword: Weapon = {
  name: "Greatsword",
  weaponType: "item.weapons.heavy-melee",
  weaponGroup: "item.groups.blades",
};
const bow: Weapon = {
  name: "Bow",
  weaponType: "item.weapons.long-ranged",
  weaponGroup: "item.groups.bows",
};
const longbow = { ...bow, name: "Longbow" };
const crossbow: Weapon = {
  name: "Crossbow",
  weaponType: "item.weapons.long-ranged",
  weaponGroup: "item.groups.reloaders",
};
const mace: Weapon = {
  name: "Mace",
  weaponType: "item.weapons.standard-melee",
  weaponGroup: "item.groups.clubs",
};
const spear: Weapon = {
  name: "Spear",
  weaponType: "item.weapons.heavy-melee",
  weaponGroup: "item.groups.polearms",
};

export const starterBuilds: readonly StarterBuild[] = [
  {
    classId: "class.arcanist",
    subclassId: "subclass.arcanist.wizard",
    title: "Scholar of the Arcane",
    description:
      "Study foes as you cast spells, then protect allies with wards or blast a crowded zone.",
    experience: "Arcane Scholar",
    armor: "item.armor.mystic-robes",
    implement: "Staff",
    traditions: ["protection"],
    spells: [
      "spell.arcane.arcane-dart",
      "spell.arcane.chaos-burst",
      "spell.protection.quick-ward",
      "spell.protection.greater-ward",
    ],
  },
  {
    classId: "class.arcanist",
    subclassId: "subclass.arcanist.warmage",
    title: "Arcane Battlemage",
    description:
      "Strike at a distance with arcane darts or catch a whole group in a fireball.",
    experience: "Battlefield Mage",
    armor: "item.armor.mystic-robes",
    implement: "Wand",
    traditions: ["fire"],
    spells: [
      "spell.arcane.arcane-dart",
      "spell.arcane.arcane-barrage",
      "spell.fire.fire-burst",
      "spell.fire.fireball",
    ],
  },
  {
    classId: "class.bard",
    subclassId: "subclass.bard.muse-of-lore",
    title: "Keeper of Legends",
    description:
      "Study enemies as you perform, bolster allies and summon a dragon spirit to fight beside you.",
    experience: "Loremaster",
    picks: {
      "class.bard.bardic-performance": [
        "class.bard.performance-of-restoration",
      ],
    },
    armor: "item.armor.light-armor",
    implement: "Flute",
    weapons: [{ ...mace, name: "Quarterstaff" }],
    traditions: ["arcane"],
    spells: ["spell.arcane.arcane-dart", "spell.arcane.summon-dragon-spirit"],
  },
  {
    classId: "class.bard",
    subclassId: "subclass.bard.muse-of-valor",
    title: "Battle Skald",
    description:
      "Fight behind a shield and hinder nearby enemies with a fearsome performance.",
    experience: "War Chronicler",
    picks: {
      "class.bard.bardic-performance": ["class.bard.performance-of-dread"],
    },
    armor: "item.armor.light-armor",
    shield: "implement",
    weapons: [mace],
    traditions: ["enchantment"],
    spells: [
      "spell.enchantment.confound-thoughts",
      "spell.enchantment.terrify",
    ],
  },
  {
    classId: "class.cleric",
    subclassId: "subclass.cleric.champion",
    title: "Sacred Warrior",
    description:
      "Raise a battle banner, wield a holy weapon and heal allies on the front line.",
    experience: "Holy Crusader",
    picks: { faith: ["war", "protection", "life"] },
    armor: "item.armor.light-armor",
    shield: true,
    weapons: [mace],
    traditions: ["holy", "war"],
    spells: [
      "spell.holy.blessed-aegis",
      "spell.holy.holy-weapon",
      "spell.war.spectral-weapon",
      "spell.war.battle-banner",
    ],
  },
  {
    classId: "class.cleric",
    subclassId: "subclass.cleric.shepherd",
    title: "Keeper of the Faithful",
    description:
      "Keep allies standing with blessings and healing spells, or turn sacred fire on a foe.",
    experience: "Spiritual Guide",
    picks: { faith: ["life", "protection", "light"] },
    armor: "item.armor.mystic-robes",
    implement: "Staff",
    traditions: ["holy", "life"],
    spells: [
      "spell.holy.sacred-fire",
      "spell.holy.boon",
      "spell.life.stabilize",
      "spell.life.mass-heal",
    ],
  },
  {
    classId: "class.commander",
    subclassId: "subclass.commander.warlord",
    title: "Harbinger of Dread",
    description:
      "Wade into the fray with a greataxe and give allies openings to attack.",
    experience: "Military Veteran",
    armor: "item.armor.heavy-armor",
    weapons: [
      {
        name: "Greataxe",
        weaponType: "item.weapons.heavy-melee",
        weaponGroup: "item.groups.axes",
      },
      crossbow,
    ],
    training: ["style.great-weapon", "technique.great-weapon.cleave"],
  },
  {
    classId: "class.commander",
    subclassId: "subclass.commander.inspirer",
    title: "Beacon of Courage",
    description:
      "Lead from the front, help allies rally and direct their next strike.",
    experience: "Inspiring Leader",
    armor: "item.armor.heavy-armor",
    shield: true,
    weapons: [sword],
    training: ["style.medic", "technique.medic.doctors-visit"],
  },
  {
    classId: "class.druid",
    subclassId: "subclass.druid.shaman",
    title: "Caller of Wild Spirits",
    description:
      "Call animal spirits to aid your group, shelter allies under a tree and heal wounds.",
    experience: "Spirit Speaker",
    armor: "item.armor.mystic-robes",
    implement: "Staff",
    traditions: ["life"],
    spells: [
      "spell.nature.vine-whip",
      "spell.nature.shielding-tree",
      "spell.life.stabilize",
      "spell.life.quick-heal",
    ],
  },
  {
    classId: "class.druid",
    subclassId: "subclass.druid.elementalist",
    title: "Master of the Elements",
    description:
      "Snare enemies with vines and use your attunement to Ice to deal extra cold damage.",
    experience: "Natural Philosopher",
    picks: { "subclass.druid.elementalist.elemental-attunement": ["ice"] },
    armor: "item.armor.mystic-robes",
    implement: "Staff",
    traditions: ["ice"],
    spells: [
      "spell.nature.vine-whip",
      "spell.nature.entangle",
      "spell.ice.snowball",
      "spell.ice.wintry-blast",
    ],
  },
  {
    classId: "class.furyspawn",
    subclassId: "subclass.furyspawn.calamity",
    title: "Living Catastrophe",
    description:
      "Weather attacks in monstrous form and keep your guard up as you swing a maul.",
    experience: "Wilderness Survivor",
    picks: { "subclass.furyspawn.calamity.chosen-calamity": ["blizzard"] },
    armor: "item.armor.heavy-armor",
    weapons: [
      {
        name: "Maul",
        weaponType: "item.weapons.heavy-melee",
        weaponGroup: "item.groups.hammers",
      },
      crossbow,
    ],
    training: ["style.bastion", "technique.bastion.guard-attack"],
  },
  {
    classId: "class.furyspawn",
    subclassId: "subclass.furyspawn.beast",
    title: "Savage Predator",
    description:
      "Take monstrous form, close the distance and seize prey with your natural melee weapons.",
    experience: "Wild Hunter",
    picks: { "subclass.furyspawn.beast.strength-of-the-hunter": ["land"] },
    armor: "item.armor.heavy-armor",
    weapons: [bow, sword],
    training: ["style.brawling", "technique.brawling.grappling-attack"],
  },
  {
    classId: "class.magesmith",
    subclassId: "subclass.magesmith.magemech",
    title: "Armored Artificer",
    description:
      "Challenge foes from your Vanguard suit and deflect attacks with protective magic.",
    experience: "Master Armorer",
    picks: {
      "subclass.magesmith.magemech.mech-suit": [
        "subclass.magesmith.magemech.vanguard",
      ],
    },
    armor: "item.armor.light-armor",
    // The shield fills the weapon choice. The hammer is the implement.
    shield: true,
    weapons: [
      {
        name: "Hammer",
        weaponType: "item.weapons.standard-melee",
        weaponGroup: "item.groups.hammers",
        implement: true,
      },
    ],
    traditions: ["protection"],
    spells: [
      "spell.protection.quick-ward",
      "spell.protection.deflecting-mirror",
    ],
    upgrades: [
      "class.magesmith.dimensional-upgrade",
      "class.magesmith.elemental-upgrade",
      "class.magesmith.shield-upgrade",
      "class.magesmith.sight-upgrade",
    ],
  },
  {
    classId: "class.magesmith",
    subclassId: "subclass.magesmith.machinist",
    title: "Arcane Inventor",
    description:
      "Deploy a turret, upgrade your gear and blast groups of enemies with chaotic magic.",
    experience: "Arcane Engineer",
    armor: "item.armor.light-armor",
    weapons: [crossbow],
    implement: "Wand",
    traditions: ["arcane"],
    spells: ["spell.arcane.chaos-spray", "spell.arcane.chaos-burst"],
    upgrades: [
      "class.magesmith.shield-upgrade",
      "class.magesmith.explosive-upgrade",
      "class.magesmith.climb-upgrade",
      "class.magesmith.dimensional-upgrade",
    ],
  },
  {
    classId: "class.occultist",
    subclassId: "subclass.occultist.curseblade",
    title: "Wielder of Cursed Steel",
    description:
      "Teleport into reach, curse your foe and drain their life in close combat.",
    experience: "Occult Warrior",
    armor: "item.armor.light-armor",
    shield: true,
    weapons: [{ ...sword, name: "Longsword", implement: true }],
    traditions: ["teleportation", "death"],
    spells: [
      "spell.teleportation.dimensional-shutter",
      "spell.teleportation.dimensional-step",
      "spell.death.minor-drain",
      "spell.death.vampiric-drain",
    ],
  },
  {
    classId: "class.occultist",
    subclassId: "subclass.occultist.warlock",
    title: "Seeker of Forbidden Knowledge",
    description:
      "Turn gravity against enemies and trap them in a mass of eldritch tentacles.",
    experience: "Occult Scholar",
    armor: "item.armor.mystic-robes",
    implement: "Wand",
    traditions: ["eldritch", "gravity"],
    spells: [
      "spell.eldritch.visions-of-the-void",
      "spell.eldritch.eldritch-tentacles",
      "spell.gravity.astral-pressure",
      "spell.gravity.graviton-shift",
    ],
  },
  {
    classId: "class.paladin",
    subclassId: "subclass.paladin.guardian",
    title: "Divine Protector",
    description:
      "Taunt enemies with a swing of your flail and ward allies from harm.",
    experience: "Sworn Protector",
    armor: "item.armor.heavy-armor",
    shield: true,
    weapons: [
      {
        name: "Flail",
        weaponType: "item.weapons.standard-melee",
        weaponGroup: "item.groups.flails",
      },
    ],
    training: ["style.protective", "technique.protective.challenging-attack"],
  },
  {
    classId: "class.paladin",
    subclassId: "subclass.paladin.avenger",
    title: "Zealous Hunter",
    description:
      "Swear vengeance on a foe and lunge with your spear to reach them across your zone.",
    experience: "Heretic Hunter",
    armor: "item.armor.heavy-armor",
    weapons: [spear, bow],
    training: ["style.great-weapon", "technique.great-weapon.lunge-attack"],
  },
  {
    classId: "class.ranger",
    subclassId: "subclass.ranger.warden",
    title: "Protector of the Wilds",
    description:
      "Mark prey to draw its attention, bring it into reach and protect allies from environmental hazards.",
    experience: "Wilderness Guardian",
    picks: { "class.ranger.monster-bestiary": ["beast", "monstrosity"] },
    talent: {
      slotId: "class.ranger.survivalist",
      learn: "theme.nature.extreme-survivalist",
    },
    armor: "item.armor.heavy-armor",
    shield: true,
    weapons: [{ ...mace, name: "Club" }],
    training: ["style.protective", "technique.protective.come-and-get-it"],
  },
  {
    classId: "class.ranger",
    subclassId: "subclass.ranger.hunter",
    title: "Monster Slayer",
    description:
      "Hunt dragons and undead, then bring both blades to bear on your marked prey.",
    experience: "Monster Hunter",
    picks: { "class.ranger.monster-bestiary": ["dragon", "undead"] },
    talent: {
      slotId: "class.ranger.survivalist",
      learn: "theme.nature.apothecary",
    },
    armor: "item.armor.light-armor",
    weapons: [sword, sword],
    training: ["style.two-weapons", "technique.two-weapons.dual-attack"],
  },
  {
    classId: "class.rogue",
    subclassId: "subclass.rogue.shadow",
    title: "Walker in Shadow",
    description:
      "Leap through shadows to land a bleeding strike or pick off distant foes with a bow.",
    experience: "Shadowy Infiltrator",
    talent: {
      slotId: "class.rogue.expertise",
      learn: "theme.cunning.chameleon",
    },
    armor: "item.armor.light-armor",
    weapons: [sword, bow],
    training: ["style.skirmish", "technique.skirmish.knifes-edge"],
  },
  {
    classId: "class.rogue",
    subclassId: "subclass.rogue.investigator",
    title: "Master of Deduction",
    description:
      "Study a foe for an opening, then strike with a crossbow or a dagger that returns to your hand.",
    experience: "Private Investigator",
    talent: {
      slotId: "class.rogue.expertise",
      learn: "theme.cunning.right-tool-for-the-job",
    },
    armor: "item.armor.light-armor",
    weapons: [
      crossbow,
      {
        name: "Dagger",
        weaponType: "item.weapons.thrown-ranged",
        weaponGroup: "item.groups.blades",
      },
    ],
    training: ["style.throwing", "technique.throwing.ricochet-throw"],
  },
  {
    classId: "class.seeker",
    subclassId: "subclass.seeker.sentinel",
    title: "Guardian of the Balance",
    description:
      "Challenge foes with your greatsword and deflect attacks aimed at nearby allies.",
    experience: "Temple Guardian",
    armor: "item.armor.light-armor",
    weapons: [greatsword, bow],
    training: ["style.protective", "technique.protective.challenging-attack"],
  },
  {
    classId: "class.seeker",
    subclassId: "subclass.seeker.sage",
    title: "Master of Inner Essence",
    description:
      "Sustain allies with temporary hit points and hurry to their side to help them rally.",
    experience: "Mystic Healer",
    armor: "item.armor.light-armor",
    weapons: [bow, sword],
    training: ["style.medic", "technique.medic.doctors-visit"],
  },
  {
    classId: "class.summoner",
    subclassId: "subclass.summoner.shadows",
    title: "Caller of the Restless Dead",
    description:
      "Command undead summons to attack from afar and blanket a zone in necrotic energy.",
    experience: "Keeper of Graves",
    talent: {
      slotId: "class.summoner.summons-adaptation",
      learn: "class.summoner.ranged-combatant",
    },
    armor: "item.armor.mystic-robes",
    implement: "Bone Staff",
    traditions: ["death"],
    spells: ["spell.death.wither", "spell.death.necrosis-field"],
  },
  {
    classId: "class.summoner",
    subclassId: "subclass.summoner.elementals",
    title: "Herald of Primal Chaos",
    description:
      "Direct air elementals to strike from a distance while you hurl lightning.",
    experience: "Elemental Scholar",
    picks: { "subclass.summoner.elementals.elemental-alignment": ["air"] },
    talent: {
      slotId: "class.summoner.summons-adaptation",
      learn: "class.summoner.ranged-combatant",
    },
    armor: "item.armor.mystic-robes",
    implement: "Staff",
    spells: ["spell.air.zap", "spell.air.lightning-bolt"],
  },
  {
    classId: "class.swordmage",
    subclassId: "subclass.swordmage.aegis",
    title: "Arcane Protector",
    description:
      "Challenge enemies with your blade and deflect attacks against allies with a magical shield.",
    experience: "Arcane Sentinel",
    armor: "item.armor.light-armor",
    weapons: [{ ...sword, implement: true }, longbow],
    arcaneWeaponIndex: 0,
    traditions: ["war"],
    spells: ["spell.war.spectral-weapon", "spell.war.steel-arc"],
    training: ["style.protective", "technique.protective.challenging-attack"],
  },
  {
    classId: "class.swordmage",
    subclassId: "subclass.swordmage.chaos-knight",
    title: "Wielder of Destructive Magic",
    description:
      "Knock enemies prone with your spear and imprison dangerous foes in ice.",
    experience: "Mage Duelist",
    armor: "item.armor.light-armor",
    weapons: [{ ...spear, implement: true }, longbow],
    arcaneWeaponIndex: 0,
    traditions: ["ice"],
    spells: ["spell.ice.snowball", "spell.ice.frozen-prison"],
    training: ["style.great-weapon", "technique.great-weapon.knockdown-attack"],
  },
  {
    classId: "class.warrior",
    subclassId: "subclass.warrior.juggernaut",
    title: "Unstoppable Force",
    description:
      "Stand your ground in heavy armor and knock foes prone with a greatsword.",
    experience: "Seasoned Mercenary",
    armor: "item.armor.heavy-armor",
    weapons: [greatsword, bow],
    training: ["style.great-weapon", "technique.great-weapon.knockdown-attack"],
  },
  {
    classId: "class.warrior",
    subclassId: "subclass.warrior.slayer",
    title: "Relentless Destroyer",
    description:
      "Set up an ally’s next attack with your bow and punish exposed targets with powerful critical hits.",
    experience: "Veteran Archer",
    armor: "item.armor.light-armor",
    weapons: [bow, sword],
    training: ["style.archery", "technique.archery.assisting-shot"],
  },
];
