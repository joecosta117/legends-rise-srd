// Only listed grants are inherited. The ordinary class modules stay lazy.
type FeatureId = `class.${string}.${string}`;
// The ordinary magic definition supplies eligible traditions and the exact
// starting spell tier. Tier 0 learning belongs to the tradition.
export const dualMagic = {
  minor: { startingTraditions: 1, startingSpellsFromTradition: 0 },
  full: { startingTraditions: 1, startingSpellsFromTradition: 1 },
  oneCaster: { mana: { 1: 1, 5: 3, 8: 5 }, spellOrTraditionLevels: [3, 6, 9] },
  twoCasters: {
    mana: { 1: 2, 5: 5, 8: 8 },
    spellOrTraditionLevels: [2, 4, 6, 8],
  },
} as const;

export interface DualGrant {
  id: FeatureId;
  text: string;
  magic?: "full" | "minor";
  performance?: FeatureId;
  upgradesLearned?: Readonly<Record<1 | 5 | 8, number>>;
}
export interface DualPackage {
  id: `class.${string}`;
  title: string;
  intro: string;
  grants: readonly DualGrant[];
  thirdLevelFeatureId: FeatureId;
  requires?: FeatureId;
  summonerConfiguration?: string;
  subclassIds?: readonly `subclass.summoner.${string}`[];
}

export const dualPackages: readonly DualPackage[] = [
  {
    id: "class.arcanist",
    title: "Arcanist Dual Class Features",
    intro:
      "If you choose arcanist as one of your two classes, then you gain the following features",
    grants: [
      {
        id: "class.arcanist.arcanist-magic",
        text: "You gain the arcanist’s Arcanist Magic feature, but your mana starts at 1, increasing to 3 at 5th level, and 5 at 8th level. For magic traditions, you only learn the arcane magic tradition. You also learn a tier 1 battle spell from that tradition. At levels 3, 6, and 9, you learn a battle spell or a magic tradition, except for eldritch, holy, nature, or unholy.",
        magic: "full",
      },
      {
        id: "class.arcanist.high-magic",
        text: "You gain the arcanist’s high magic feature.",
      },
    ],
    thirdLevelFeatureId: "class.arcanist.countermagic",
  },
  {
    id: "class.bard",
    title: "Bard Dual Class Features",
    intro:
      "If you choose bard as one of your two classes, then you gain the following features",
    grants: [
      {
        id: "class.bard.bardic-magic",
        text: "You gain the bard's bardic magic feature, but you don’t learn a tier 1 battle spell and you don't gain mana. At higher levels, you don’t learn magic traditions or battle spells from this feature.",
        magic: "minor",
      },
      {
        id: "class.bard.bardic-performance",
        text: "You gain the bard’s bardic performance feature but only learn performance of courage.",
        performance: "class.bard.performance-of-courage",
      },
    ],
    thirdLevelFeatureId: "class.bard.expanded-performances",
  },
  {
    id: "class.cleric",
    title: "Cleric Dual Class Features",
    intro:
      "If you choose cleric as one of your two classes, then you gain the following features",
    grants: [
      { id: "class.cleric.divine-origin", text: "Choose a divine origin." },
      {
        id: "class.cleric.cleric-magic",
        text: "You gain the cleric’s cleric magic feature, but your mana starts at 1, increasing to 3 at 5th level, and 5 at 8th level. For magic traditions, you only learn the holy or unholy magic tradition. You also learn a tier 1 battle spell from that tradition. At levels 3, 6, and 9, you learn a battle spell or a magic tradition associated with your deity.",
        magic: "full",
      },
      {
        id: "class.cleric.prayer-of-healing",
        text: "You gain the cleric’s prayer of healing feature.",
      },
    ],
    thirdLevelFeatureId: "class.cleric.opening-prayer",
  },
  {
    id: "class.commander",
    title: "Commander Dual Class Features",
    intro:
      "If you choose commander as one of your two classes, then you gain the following features",
    grants: [
      {
        id: "class.commander.commanding-attack",
        text: "You gain the commander’s commanding attack feature.",
      },
      {
        id: "class.commander.inspiring-attack",
        text: "You gain the commander’s inspiring attack feature.",
      },
      {
        id: "class.commander.commanding-presence",
        text: "You gain the commander’s commanding presence feature.",
      },
    ],
    thirdLevelFeatureId: "class.commander.strategic-start",
  },
  {
    id: "class.druid",
    title: "Druid Dual Class Features",
    intro:
      "If you choose druid as one of your two classes, then you gain the following features",
    grants: [
      {
        id: "class.druid.druid-magic",
        text: "You gain the druid’s druid magic feature, but your mana starts at 1, increasing to 3 at 5th level, and 5 at 8th level. For magic traditions, you only learn the nature magic tradition. You also learn a tier 1 battle spell from that tradition. At levels 3, 6, and 9, you learn a battle spell or a magic tradition from the druid tradition list.",
        magic: "full",
      },
      {
        id: "class.druid.shape-terrain",
        text: "You gain the druid’s shape terrain feature.",
      },
    ],
    thirdLevelFeatureId: "class.druid.natures-ally",
  },
  {
    id: "class.magesmith",
    title: "Magesmith Dual Class Features",
    intro:
      "If you choose magesmith as one of your two classes, then you gain the following features",
    grants: [
      {
        id: "class.magesmith.magesmith-magic",
        text: "You gain the magesmith’s magesmith magic feature, but you don’t learn a tier 1 battle spell and you don't gain mana. At higher levels, you don’t learn magic traditions or battle spells from this feature.",
        magic: "minor",
      },
      {
        id: "class.magesmith.talented-artificer",
        text: "You gain the magesmith’s talented artificer feature.",
      },
      {
        id: "class.magesmith.arcane-upgrades",
        text: "You gain the magesmith’s arcane upgrades feature, but you initially learn 2 upgrades. You learn one additional upgrade at 5th level and another at 8th level.",
        upgradesLearned: { 1: 2, 5: 1, 8: 1 },
      },
    ],
    thirdLevelFeatureId: "class.magesmith.expert-relic-user",
  },
  {
    id: "class.furyspawn",
    title: "Furyspawn Dual Class Features",
    intro:
      "If you choose furyspawn as one of your two classes, then you gain the following features",
    grants: [
      {
        id: "class.furyspawn.reckless-attack",
        text: "You gain the furyspawn’s reckless attack feature.",
      },
      {
        id: "class.furyspawn.monstrous-form",
        text: "You gain the furyspawn’s monstrous form feature.",
      },
    ],
    thirdLevelFeatureId: "class.furyspawn.monstrous-regeneration",
    requires: "class.furyspawn.fury",
  },
  {
    id: "class.occultist",
    title: "Occultist Dual Class Features",
    intro:
      "If you choose occultist as one of your two classes, then you gain the following features",
    grants: [
      {
        id: "class.occultist.occultist-magic",
        text: "You gain the occultist’s occultist magic feature, but your mana starts at 1, increasing to 3 at 5th level, and 5 at 8th level. You only learn one magic tradition. You also learn a tier 1 battle spell from that tradition. At levels 3, 6, and 9, you learn a battle spell or a magic tradition from the occultist tradition list.",
        magic: "full",
      },
      {
        id: "class.occultist.hex",
        text: "You gain the occultist’s hex feature.",
      },
    ],
    thirdLevelFeatureId: "class.occultist.weakening-curse",
  },
  {
    id: "class.paladin",
    title: "Paladin Dual Class Features",
    intro:
      "If you choose paladin as one of your two classes, then you gain the following features",
    grants: [
      {
        id: "class.paladin.protective-smite",
        text: "You gain the paladin’s protective smite feature.",
      },
      {
        id: "class.paladin.divine-smite",
        text: "You gain the paladin’s divine smite feature.",
      },
    ],
    thirdLevelFeatureId: "class.paladin.blessed-aura",
  },
  {
    id: "class.ranger",
    title: "Ranger Dual Class Features",
    intro:
      "If you choose ranger as one of your two classes, then you gain the following features",
    grants: [
      {
        id: "class.ranger.survivalist",
        text: "You gain the ranger’s survivalist feature.",
      },
      {
        id: "class.ranger.studied-attack",
        text: "You gain the ranger’s studied attack feature.",
      },
      {
        id: "class.ranger.mark-prey",
        text: "You gain the ranger’s mark prey feature.",
      },
    ],
    thirdLevelFeatureId: "class.ranger.favored-environment",
  },
  {
    id: "class.rogue",
    title: "Rogue Dual Class Features",
    intro:
      "If you choose rogue as one of your two classes, then you gain the following features",
    grants: [
      {
        id: "class.rogue.expertise",
        text: "You gain the rogue’s expertise feature.",
      },
      {
        id: "class.rogue.cunning-strike",
        text: "You gain the rogue’s cunning strike feature.",
      },
      {
        id: "class.rogue.cloak-and-dagger",
        text: "You gain the rogue’s cloak and dagger feature.",
      },
    ],
    thirdLevelFeatureId: "class.rogue.slippery",
  },
  {
    id: "class.seeker",
    title: "Seeker Dual Class Features",
    intro:
      "If you choose seeker as one of your two classes, then you gain the following features",
    grants: [
      {
        id: "class.seeker.spirit-strike",
        text: "You gain the seeker’s spirit strike feature.",
      },
      {
        id: "class.seeker.shatter-essence",
        text: "You gain the seeker’s shatter essence feature.",
      },
    ],
    thirdLevelFeatureId: "class.seeker.seeker-speed",
  },
  {
    id: "class.summoner",
    title: "Summoner Dual Class Features",
    intro:
      "If you choose summoner as one of your two classes, then you gain the following features",
    grants: [
      {
        id: "class.summoner.conjure-minions",
        text: "You gain the summoner’s conjure minions feature.",
      },
      {
        id: "class.summoner.conjure-summons",
        text: "You gain the summoner’s conjure summons feature.",
      },
    ],
    thirdLevelFeatureId: "class.summoner.summons-enhancement",
    subclassIds: [
      "subclass.summoner.elementals",
      "subclass.summoner.angels",
      "subclass.summoner.constructs",
      "subclass.summoner.fiends",
      "subclass.summoner.shadows",
    ],
    summonerConfiguration:
      "Choose a summoner subclass, but your choice only determines your theme and any modifications to your summons, and later your summons enhancement feature if you choose that feature at 3rd level.",
  },
  {
    id: "class.swordmage",
    title: "Swordmage Dual Class Features",
    intro:
      "If you choose swordmage as one of your two classes, then you gain the following features",
    grants: [
      {
        id: "class.swordmage.swordmage-magic",
        text: "You gain the swordmage’s swordmage magic feature, but you don’t learn a tier 1 battle spell and you don't gain mana. At higher levels, you don’t learn magic traditions or battle spells from this feature.",
        magic: "minor",
      },
      {
        id: "class.swordmage.arcane-weapon",
        text: "You gain the swordmage’s arcane weapon feature.",
      },
      {
        id: "class.swordmage.enspell-weapon",
        text: "You gain the swordmage’s enspell weapon feature.",
      },
    ],
    thirdLevelFeatureId: "class.swordmage.dimensional-enspell",
  },
  {
    id: "class.warrior",
    title: "Warrior Dual Class Features",
    intro:
      "If you choose warrior as one of your two classes, then you gain the following features",
    grants: [
      {
        id: "class.warrior.fighting-style",
        text: "You gain the warrior’s fighting style feature.",
      },
      {
        id: "class.warrior.comeback-attack",
        text: "You gain the warrior’s comeback attack feature.",
      },
    ],
    thirdLevelFeatureId: "class.warrior.indomitable",
  },
];

export function packageLines(row: DualPackage) {
  const lines = row.grants.map((g) => g.text);
  if (row.summonerConfiguration) lines.unshift(row.summonerConfiguration);
  return lines;
}
