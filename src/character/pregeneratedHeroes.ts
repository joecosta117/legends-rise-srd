import type { ancestries } from "../content/ancestries";
import type { OfficialAbilityId } from "./abilities";
import type { AncestryChoices } from "./model";
import type { StartingChoices } from "./starterBuilds";

export type PregeneratedHeroDefinition = {
  id: string;
  name: string;
  gender: string;
  title: string;
  personality: string;
  backstory: string;
  experiences: readonly [string, string];
  roleplaying: string;
  playstyle: string;
  ancestry: Pick<AncestryChoices, "size" | "talent" | "draconic" | "elven"> & {
    primary: (typeof ancestries)[number]["id"];
  };
  ancestrySpell?: Extract<OfficialAbilityId, `spell.${string}`>;
  build: StartingChoices;
};

const longbow = {
  name: "Longbow",
  weaponType: "item.weapons.long-ranged",
  weaponGroup: "item.groups.bows",
} as const;
const sword = {
  name: "Sword",
  weaponType: "item.weapons.standard-melee",
  weaponGroup: "item.groups.blades",
} as const;

// Keep the approved choices independent of changes to the starter suggestions.
export const pregeneratedHeroes = [
  {
    id: "garrick-ashford",
    name: "Garrick Ashford",
    gender: "Male",
    title: "The noble who chose the battlefield",
    personality:
      "Courageous, courteous and stubborn. Takes responsibility for others, even when nobody asks him to.",
    backstory:
      "Born into a minor noble family, Garrick was raised among swordmasters, military officers and courtly tutors. Rather than spend his life attending banquets and negotiating marriages, he left home to experience the world beyond his family's estate. He hopes to prove that honor is earned through deeds rather than inherited through blood.",
    experiences: ["Noble Scion", "Military Training"],
    roleplaying: "Be the first to volunteer when someone needs help.",
    playstyle:
      "Lead from the front, knock enemies down with your greatsword and withstand attacks that would overwhelm lesser warriors.",
    ancestry: {
      primary: "ancestry.human",
      size: "Medium",
      talent: "Class Talent",
    },
    build: {
      classId: "class.warrior",
      subclassId: "subclass.warrior.juggernaut",
      talent: {
        slotId: "ancestry.human.ambitious",
        learn: "class.warrior.tough",
      },
      armor: "item.armor.heavy-armor",
      weapons: [
        {
          name: "Greatsword",
          weaponType: "item.weapons.heavy-melee",
          weaponGroup: "item.groups.blades",
        },
        longbow,
      ],
      training: [
        "style.great-weapon",
        "technique.great-weapon.knockdown-attack",
      ],
    },
  },
  {
    id: "brenna-stoneheart",
    name: "Brenna Stoneheart",
    gender: "Female",
    title: "The steadfast champion of the forge",
    personality:
      "Practical, nurturing and quietly humorous. Believes that even the smallest acts of kindness matter.",
    backstory:
      "Brenna served as a tunnel scout beneath the mountains, guiding travelers through winding passages and forgotten caverns. After surviving a devastating cave-in, she devoted herself to Fornaxis, the Forge Dragon. Believing that hardship can forge people into something stronger, she now travels the world protecting those in danger, healing the wounded and helping communities rebuild.",
    experiences: ["Acolyte of the Forge Dragon", "Deep Tunnel Scout"],
    roleplaying:
      "Offer reassurance when others are frightened, and never leave someone behind.",
    playstyle:
      "Support your companions with healing and blessings, manipulate the battlefield with earth magic and fight with hammer and shield when needed.",
    ancestry: { primary: "ancestry.dwarf" },
    build: {
      classId: "class.cleric",
      subclassId: "subclass.cleric.champion",
      picks: {
        "class.cleric.divine-origin": ["Fornaxis, the Forge Dragon"],
        faith: ["earth", "fire", "life"],
      },
      armor: "item.armor.light-armor",
      weapons: [
        {
          name: "Hammer",
          weaponType: "item.weapons.standard-melee",
          weaponGroup: "item.groups.hammers",
        },
      ],
      shield: "implement",
      traditions: ["holy", "earth"],
      spells: [
        "spell.holy.blessed-aegis",
        "spell.holy.boon",
        "spell.earth.hurl-stone",
        "spell.earth.earthen-grasp",
      ],
    },
  },
  {
    id: "rhogar-dawnscale",
    name: "Rhogar Dawnscale",
    gender: "Male",
    title: "The shield of the innocent",
    personality:
      "Compassionate, disciplined and sincere. Sometimes takes himself a little too seriously.",
    backstory:
      "Rhogar trained among the templars of Solarin, the Sun Dragon, learning both the art of battle and the healing of wounds. He believes that true strength is measured not by the enemies one defeats, but by the lives one protects. Leaving the temple behind, he travels the world seeking opportunities to put his convictions into practice.",
    experiences: ["Templar of the Sun Dragon", "Trained Medic"],
    roleplaying: "Stand between danger and those who cannot defend themselves.",
    playstyle:
      "Protect your allies, challenge dangerous enemies and empower your attacks with divine energy.",
    ancestry: { primary: "ancestry.drakkin", draconic: "Fire" },
    build: {
      classId: "class.paladin",
      subclassId: "subclass.paladin.guardian",
      armor: "item.armor.heavy-armor",
      weapons: [
        {
          name: "Flail",
          weaponType: "item.weapons.standard-melee",
          weaponGroup: "item.groups.flails",
        },
      ],
      shield: true,
      training: ["style.protective", "technique.protective.challenging-attack"],
    },
  },
  {
    id: "pippa-thistlewick",
    name: "Pippa Thistlewick",
    gender: "Female",
    title: "The endlessly curious apprentice",
    personality:
      "Enthusiastic, inquisitive and easily distracted. Treats every strange discovery as an exciting opportunity.",
    backstory:
      "Raised in a secluded faerie forest, Pippa grew up surrounded by mischievous spirits and unpredictable magic. Fascinated by the mysteries of spellcraft, she set out to become an archmage of legendary renown. Armed with her wand and boundless curiosity, she eagerly explores ancient ruins, investigates magical phenomena and occasionally forgets that some mysteries are dangerous.",
    experiences: ["Denizen of Faerie Forest", "Aspiring Archmage"],
    roleplaying:
      "Ask questions, investigate strange things and delight in the unexpected.",
    playstyle:
      "Control enemies with enchantments, unleash arcane attacks and Study your foes to discover their secrets. Embrace the unpredictable effects of Chaotic Whimsy.",
    ancestry: { primary: "ancestry.gnome" },
    ancestrySpell: "spell.illusion.imaginary-rend",
    build: {
      classId: "class.arcanist",
      subclassId: "subclass.arcanist.wizard",
      armor: "item.armor.mystic-robes",
      implement: "Wand",
      traditions: ["enchantment"],
      spells: [
        "spell.arcane.arcane-dart",
        "spell.arcane.chaos-burst",
        "spell.enchantment.induced-aggression",
        "spell.enchantment.terrify",
      ],
    },
  },
  {
    id: "lucien-vex",
    name: "Lucien Vex",
    gender: "Male",
    title: "The charming performer with a devilish grin",
    personality:
      "Witty, mischievous and surprisingly kindhearted. Uses humor to defuse tense situations.",
    backstory:
      "Lucien spent much of his youth traveling with a circus, where he learned acrobatics, sleight of hand and the art of captivating an audience. Although strangers sometimes distrust his infernal heritage, he refuses to let their prejudices define him. Having traded the circus stage for a life of adventure, he now puts his talents to use helping others and finding excitement wherever he goes.",
    experiences: ["Hellspawn", "Circus Acrobat"],
    roleplaying:
      "Find unconventional solutions and never miss an opportunity for a clever remark.",
    playstyle:
      "Move through the shadows, exploit openings in enemy defenses and cripple dangerous foes with well-placed attacks.",
    ancestry: { primary: "ancestry.cambion", size: "Medium" },
    build: {
      classId: "class.rogue",
      subclassId: "subclass.rogue.shadow",
      armor: "item.armor.light-armor",
      weapons: [
        {
          name: "Crossbow",
          weaponType: "item.weapons.long-ranged",
          weaponGroup: "item.groups.reloaders",
        },
        sword,
      ],
      training: ["style.dirty", "technique.dirty.crippling-attack"],
      talent: {
        slotId: "class.rogue.expertise",
        learn: "theme.cunning.chameleon",
      },
    },
  },
  {
    id: "sylara-dawnleaf",
    name: "Sylara Dawnleaf",
    gender: "Female",
    title: "The watchful guardian of the wilderness",
    personality:
      "Patient, observant and independent. Speaks thoughtfully and possesses a dry sense of humor.",
    backstory:
      "Sylara spent years patrolling the wilderness, learning to track dangerous creatures and interpret the whispers of nature spirits. Her studies of dragons and the undead have taught her that not every monster can be defeated through strength alone. She now ventures beyond her woodland home, protecting isolated communities from threats they cannot face themselves.",
    experiences: ["Monster Slayer", "One with Nature"],
    roleplaying:
      "Observe your surroundings carefully and share what you discover with your companions.",
    playstyle:
      "Mark dangerous prey, attack from a distance, assist your companions with precise shots and use your knowledge of monsters to the party's advantage.",
    ancestry: { primary: "ancestry.elf", elven: "Light Elf" },
    build: {
      classId: "class.ranger",
      subclassId: "subclass.ranger.hunter",
      picks: { "class.ranger.monster-bestiary": ["undead", "dragon"] },
      armor: "item.armor.light-armor",
      weapons: [longbow, sword],
      training: ["style.archery", "technique.archery.assisting-shot"],
      talent: {
        slotId: "class.ranger.survivalist",
        learn: "theme.nature.consult-spirits",
      },
    },
  },
] as const satisfies readonly PregeneratedHeroDefinition[];

export type PregeneratedHeroId = (typeof pregeneratedHeroes)[number]["id"];
