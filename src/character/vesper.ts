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
      { id: "ancestry", kind: "Ancestry", name: "Cambion" },
      {
        id: "class",
        kind: "Class",
        name: "Swordmage",
        features: ["Fighting Style", "Swordmage Magic"],
      },
      { id: "subclass", kind: "Subclass", name: "Chaos Knight" },
      { id: "theme-arcane", kind: "Theme", name: "Arcane" },
      { id: "style-skirmish", kind: "Fighting Style", name: "Skirmish" },
      { id: "tradition-air", kind: "Magic Tradition", name: "Air" },
    ],
    abilities: [
      {
        id: "double-charge",
        sourceId: "style-skirmish",
        href: "/fighting-styles#skirmish/double-charge",
      },
      {
        id: "gust",
        sourceId: "tradition-air",
        href: "/battle-spells#air-gust",
      },
      {
        id: "enspell-weapon",
        sourceId: "class",
        href: "/classes/swordmage#details/enspell-weapon",
      },
      {
        id: "fiend-form",
        sourceId: "ancestry",
        href: "/ancestries#cambion/fiend-form",
      },
      {
        id: "destructive-enspell",
        sourceId: "subclass",
        href: "/classes/swordmage#details/chaos-knight/destructive-enspell",
      },
      {
        id: "arcane-weapon",
        sourceId: "class",
        href: "/classes/swordmage#details/arcane-weapon",
      },
      {
        id: "infernal-heart",
        sourceId: "ancestry",
        href: "/ancestries#cambion/infernal-heart",
      },
    ],
    attacks: [
      {
        id: "strike-scimitar",
        name: "Strike",
        weaponId: "scimitar",
        properties: "Standard melee blade · 1 hand",
        card: {
          descriptor: "You attack with a weapon.",
          frequency: "At-will",
          keywords: "Weapon, Melee",
          target: "1 engaged creature",
          defense: "Guard",
          failure: "1 physical damage",
          success: "3 physical damage",
          critical: "6 physical damage including the blade critical effect",
        },
      },
    ],
    equipment: {
      weapons: [
        {
          id: "scimitar",
          name: "Scimitar",
          description: "arcane weapon and implement",
        },
        { id: "bow", name: "long ranged bow" },
      ],
      armor: [{ id: "light", name: "Light armor" }],
      items: [
        { id: "rope", name: "Rope" },
        { id: "lantern", name: "lantern" },
        { id: "journal", name: "journal" },
      ],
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
    aligned: [],
    backstory: "",
    campaignNotes: "",
    expended: [],
  },
};
