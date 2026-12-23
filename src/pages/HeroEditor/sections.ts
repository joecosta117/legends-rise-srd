import {
  UserRound,
  Users,
  Swords,
  BookOpen,
  Backpack,
  Shield,
  Star,
  Sword,
  Sparkles,
  ChevronsUp,
  Crown,
  Orbit,
  Layers,
  ClipboardCheck,
  type LucideIcon,
} from "lucide-react";
import type { NoteSection } from "../../character/drafts";

type Section = {
  id: NoteSection | "review";
  title: string;
  icon: LucideIcon;
  guide?: string;
  links: [string, string][];
};

export const mythicRules = "/classes#rules/optional-rule-mythic-levels";
export const sections: Section[] = [
  {
    id: "identity",
    title: "Identity",
    icon: UserRound,
    guide:
      "Who will you bring to the table? Start with a name and the level your group will play.",
    links: [
      ["Hero Creation", "/hero-creation-steps"],
      ["Level Progression", "/classes#progression-table"],
    ],
  },
  {
    id: "ancestry",
    title: "Ancestry",
    icon: Users,
    guide: "Explore your hero’s people and the traits that shape them.",
    links: [["Ancestries", "/ancestries"]],
  },
  {
    id: "class",
    title: "Class and Subclass",
    icon: Swords,
    guide:
      "Find a class that fits your hero’s training, then explore its subclasses and starting benefits.",
    links: [["Classes", "/classes"]],
  },
  {
    id: "experiences",
    title: "Experiences",
    icon: BookOpen,
    guide:
      "What has your hero lived through? Think about their background, expertise and personality.",
    links: [
      ["Hero Creation", "/hero-creation-steps#rules/step-3-choose-experiences"],
      ["Skill Rules", "/rules/skills#rules/step-2-invoking-experiences"],
    ],
  },
  {
    id: "equipment",
    title: "Equipment",
    icon: Backpack,
    guide:
      "Use your class’s suggestions at creation. Track what you carry here or on the Gear tab during play.",
    links: [
      ["Armor", "/armor"],
      ["Weapons", "/weapons"],
      ["Other Goods", "/other-goods"],
      ["Relics", "/relics"],
    ],
  },
  {
    id: "defenses",
    title: "Defenses",
    icon: Shield,
    guide:
      "Attacks target Guard or Spirit. Both start at 8 plus your proficiency bonus.",
    links: [
      [
        "Calculating Defenses",
        "/hero-creation-steps#rules/calculating-defenses",
      ],
    ],
  },
  {
    id: "talents",
    title: "Class Talents",
    icon: Star,
    guide: "Browse talents for your hero’s class.",
    links: [["Classes", "/classes"]],
  },
  {
    id: "themes",
    title: "Themes and Theme Talents",
    icon: Layers,
    guide: "Explore the talents available through each of your hero’s themes.",
    links: [["Theme Talents", "/theme-talents"]],
  },
  {
    id: "styles",
    title: "Fighting Styles and Techniques",
    icon: Sword,
    guide:
      "Each fighting style includes one technique from that style. Additional techniques require a known style.",
    links: [
      ["Fighting Styles", "/fighting-styles"],
      ["Train", "/rules/skills#rules/train"],
    ],
  },
  {
    id: "magic",
    title: "Magic",
    icon: Sparkles,
    guide:
      "Each tradition includes a tier 0 spell. A spell or tradition choice can be spent once in either section.",
    links: [
      ["Magic Rules", "/rules/magic"],
      ["Battle Spells", "/battle-spells"],
      ["Rituals", "/rules/magic#ritual"],
      ["Train", "/rules/skills#rules/train"],
    ],
  },
  {
    id: "heroic",
    title: "Heroic Archetype",
    icon: ChevronsUp,
    guide: "Explore the heroic paths available at level 5.",
    links: [["Heroic Archetypes", "/heroic-archetypes"]],
  },
  {
    id: "legendary",
    title: "Legendary Archetype",
    icon: Crown,
    guide: "Explore the legendary paths available at level 8.",
    links: [["Legendary Archetypes", "/legendary-archetypes"]],
  },
  {
    id: "mythical",
    title: "Mythical Talents",
    icon: Orbit,
    links: [["Optional Rule: Mythic Levels", mythicRules]],
  },
  { id: "review", title: "Review", icon: ClipboardCheck, links: [] },
];
