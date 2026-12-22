import type { Character } from "./model";

export const vesper: Character = {
  config: {
    id: "vesper-vale",
    name: "Vesper Vale",
    progression: { level: 1, tier: 1, proficiencyBonus: 2 },
    statistics: {
      guard: 12,
      spirit: 11,
      size: "Medium",
      vision: "Normal",
      movement: [{ type: "Land", speed: 1 }],
      resistances: ["Unholy"],
      weaknesses: [],
      weaponTraining: ["All weapons"],
      armorTraining: ["Light armor", "Mystic robes"],
    },
    resources: { maxHP: 12, recoveries: 7, mana: 1 },
    experiences: ["Knight", "Historian"],
    sources: [
      {
        id: "ancestry",
        kind: "Ancestry",
        contentId: "ancestry.cambion",
        name: "Cambion",
      },
      {
        id: "class",
        kind: "Class",
        contentId: "class.swordmage",
        name: "Swordmage",
        features: ["Fighting Style", "Swordmage Magic"],
      },
      {
        id: "subclass",
        kind: "Subclass",
        contentId: "subclass.swordmage.chaos-knight",
        sourceId: "class",
        name: "Chaos Knight",
      },
      {
        id: "theme-arcane",
        kind: "Theme",
        contentId: "theme.arcane",
        sourceId: "class",
        name: "Arcane",
      },
      {
        id: "style-skirmish",
        kind: "Fighting Style",
        contentId: "style.skirmish",
        sourceId: "class",
        name: "Skirmish",
      },
      {
        id: "tradition-air",
        kind: "Magic Tradition",
        contentId: "air",
        sourceId: "class",
        name: "Air",
      },
    ],
    abilities: [
      {
        id: "double-charge",
        sourceId: "style-skirmish",
        contentId: "technique.skirmish.double-charge",
      },
      {
        id: "gust",
        sourceId: "tradition-air",
        contentId: "spell.air.gust",
      },
      {
        id: "lightning-bolt",
        magicSlot: "class.swordmage.swordmage-magic:start:0:spell:0",
        sourceId: "tradition-air",
        contentId: "spell.air.lightning-bolt",
      },
      {
        id: "enspell-weapon",
        sourceId: "class",
        contentId: "class.swordmage.enspell-weapon",
      },
      {
        id: "fiend-form",
        sourceId: "ancestry",
        contentId: "ancestry.cambion.fiend-form",
      },
      {
        id: "destructive-enspell",
        sourceId: "subclass",
        contentId: "subclass.swordmage.chaos-knight.destructive-enspell",
      },
      {
        id: "arcane-weapon",
        sourceId: "class",
        contentId: "class.swordmage.arcane-weapon",
      },
      {
        id: "infernal-heart",
        sourceId: "ancestry",
        contentId: "ancestry.cambion.infernal-heart",
      },
    ],
    attacks: [
      {
        id: "strike-scimitar",
        weaponId: "scimitar",
        card: {},
      },
    ],
    equipment: {
      equippedIds: ["scimitar", "light"],
      weapons: [
        {
          id: "scimitar",
          name: "Scimitar",
          weaponType: "item.weapons.standard-melee",
          weaponGroup: "item.groups.blades",
          description: "arcane weapon and implement",
        },
        {
          id: "bow",
          name: "Long Ranged Bow",
          weaponType: "item.weapons.long-ranged",
          weaponGroup: "item.groups.bows",
        },
      ],
      armor: [
        {
          id: "light",
          contentId: "item.armor.light-armor",
        },
      ],
      items: [],
      alignmentCapacity: 1,
    },
  },
  state: {
    hp: 12,
    temporaryHP: 0,
    recoveries: 7,
    mana: 1,
    heroPoints: 1,
    extras: {},
    gold: 12,
    miscellaneousGear: "Rope, lantern, journal",
    aligned: [],
    backstory: "",
    campaignNotes: "",
    expended: [],
  },
};
