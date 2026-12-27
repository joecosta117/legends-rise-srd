import type { ClassStats } from "../classStats";
import type { ClassName } from "../../components/ClassComplexity";
import type { BattleSpell } from "../spells/types";
import type { CardFeature, TextFeature } from "../abilities";

type Training = { choose: number; from: readonly ("style" | "technique")[] };

// Starting spell counts are per tradition and additional to the general
// tier 0 spell. Mana is a total at each breakpoint, not a gain.
export interface ClassMagic {
  mana?: Readonly<Record<1 | 5 | 8, number>>;
  traditions?: readonly string[];
  fixedTradition?: string;
  excludedTraditions?: readonly string[];
  firstTraditions?: readonly string[];
  fromSubclass?: true;
  fromFaith?: true;
  startingSpellTier: 1;
  startingTraditions: number;
  startingSpellsFromTradition: number;
  spellOrTraditionLevels: readonly number[];
}

export type ChoiceBenefit = {
  resistance?: string;
  movement?: { type: "Climb" | "Swim" | "Fly"; speed: 1 | "land" };
  movementNote?: string;
  nightOrBlindVision?: true;
};

export type ClassFeature = (CardFeature | TextFeature) & {
  level: 1 | 3;
  benefit?: Partial<Omit<ClassStats, "themes" | "linkTheme">> & {
    speed?: number;
    extraAlignment?: number;
    nightVision?: true;
    guardInRobes?: number;
    counter?: string;
    extraHeroPoints?: number;
  };
  // Origin options describe the subclass. Its talents unlock magic and theme picks.
  origin?: { theme: `theme.${string}` } & (
    | { tradition: string; forms?: readonly string[] }
    | { byForm: Readonly<Record<string, string>> }
  );
  creature?: React.ReactElement;
  companionTraits?: readonly {
    only?: string;
    name: string;
    description: string | React.ReactElement;
  }[];
  minionCaps?: readonly number[];
  temporaryHPOnStrike?: "ally" | "major";
  elementChoice?: true;
  summonAlignment?: true;
  companionTypes?: readonly string[];
  bestiary?: {
    picks: Readonly<Record<1 | 5 | 8, number>>;
    types: readonly string[];
  };
  choiceBenefits?: Readonly<Record<string, ChoiceBenefit>>;
  environments?: readonly string[];
  learnPerformances?: number;
  extraTalentTier?: 1;
  // Keep the published title hierarchy and the boundaries of search excerpts.
  heading?: string;
  separateHeading?: true;
  levelHeading?: React.ReactElement;
  information?: true;
  headingStyle?: React.CSSProperties;
  supplement?: React.ReactElement;
  faithTraditions?: number;
  attunements?: readonly string[];
  spellGrants?: readonly { contentId: BattleSpell["id"] }[];
  talentGrant?: `class.${string}.${string}`;
  grantedBy?: string;
  themeTalentChoice?: `theme.${string}`;
  themeGrant?: `theme.${string}.${string}`;
  upgradesLearned?: Readonly<Record<1 | 5 | 8, number>>;
  choose?: 1;
  suits?: readonly {
    id: string;
    description: React.ReactElement;
    ability: CardFeature;
  }[];
  magic?: ClassMagic;
  training?: Training;
};
export type SummonBenefit = {
  type?: string;
  guard?: number;
  guardAndSpirit?: number;
  resistance?: string;
  weakness?: string;
  strike?: string;
  critical?: "ongoing" | "seized";
  majorHpPerPB?: number;
  majorDamagePerTier?: number;
  fly?: number | "land";
  swim?: number;
  climb?: number;
  land?: number;
  underwaterBreathing?: true;
  nightVision?: true;
  farStrikeRange?: number;
  hugeAtLevel?: number;
  largeMisfortune?: string;
  allyOvercomeFortune?: string;
  enhancementCondition?: "taunted" | "hindered";
  coverMisfortune?: string;
  explosion?: { damageType: string; perTier: number; majorMultiplier: number };
};

export type ClassTalent = (CardFeature | TextFeature) & {
  anchor?: `talents/${string}`;
  tier: 1 | 2 | 3;
  prerequisite?: string;
  // A named enhancement may rely on a feature omitted by a dual package.
  requiresFeature?: `class.${string}.${string}`;
  requiresSubclass?: `subclass.${string}.${string}`;
  repeatable?: true;
  benefit?: ClassFeature["benefit"] & {
    hpPerProficiency?: number;
    extraRecoveries?: number;
    alignmentByProficiency?: true;
  };
  elementBenefits?: Readonly<
    Record<
      string,
      ChoiceBenefit & { hpPerProficiency?: number; guardUnarmored?: number }
    >
  >;
  learnUpgrades?: number;
  originMagic?: true;
  originThemeTalent?: true;
  additionalCalamity?: true;
  chooseAuraDamageType?: true;
  greaterFamiliar?: typeof import("./shared").greaterFamiliar;
  adaptations?: Readonly<Record<string, SummonBenefit>>;
  summonBenefit?: SummonBenefit;
  chooseDeityDamageType?: true;
  attunementCount?: number;
  additionalChoices?: Record<
    "environments" | "creatureTypes",
    {
      feature: `class.${string}.${string}`;
      count: number;
    }
  >;
  learnPerformances?: number;
  spellFromAnyTradition?: true;
  chooseKnownPerformance?: true;
  knownTraditionSpells?: number;
  traditionChoice?: readonly string[];
  spellOrTradition?: true;
  training?: Training;
};

export interface Upgrade extends TextFeature {
  prerequisite?: string;
  minimumTier?: 2;
  weaponOnly?: true;
  wielderAbility?: CardFeature;
  spellGrants?: readonly {
    contentId: BattleSpell["id"];
    wielderCast?: string;
  }[];
}

export interface PublishedClass {
  id: `class.${string}`;
  name: ClassName;
  description: React.ReactElement;
  stats: ClassStats;
  origins?: React.ReactElement;
  equipment: React.ReactElement;
  features: readonly ClassFeature[];
  subclassLevel: 1;
  subclassIntro: React.ReactElement;
  subclasses: readonly {
    id: `subclass.${string}.${string}`;
    name: string;
    subtitle: string;
    equipmentOption?: React.ReactElement;
    alignment?: {
      summons?: SummonBenefit;
      elements?: Readonly<Record<string, SummonBenefit>>;
      theme: `theme.${string}`;
      traditions: readonly string[];
    };
    description: React.ReactElement;
    features: readonly ClassFeature[];
  }[];
  talents: readonly ClassTalent[];
  reference?: {
    name: string;
    intro: React.ReactElement;
  } & (
    | { upgrades: readonly Upgrade[] }
    | { performances: readonly CardFeature[] }
  );
}

// Both class and theme talent selections use this schedule.
export const talentLevels = [2, 4, 6, 9] as const;
