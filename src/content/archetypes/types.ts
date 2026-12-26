import type { CardFeature, TextFeature } from "../abilities";
import type { ClassFeature, ClassMagic, ClassTalent } from "../classes/types";

type Magic = Pick<
  ClassMagic,
  | "fixedTradition"
  | "traditions"
  | "startingTraditions"
  | "startingSpellsFromTradition"
> & {
  traditionsFrom?: `class.${string}.${string}`;
  withoutMana: {
    mana: Readonly<Partial<Record<5 | 8, number>>>;
    spellTiers: Readonly<Partial<Record<5 | 8 | 9, readonly number[]>>>;
  };
};

type Benefits = Pick<
  ClassFeature,
  "training" | "spellGrants" | "learnPerformances"
> &
  Pick<ClassTalent, "spellFromAnyTradition"> & {
    benefit?: ClassTalent["benefit"] & {
      proficiency?: number;
      extraMana?: number;
      weapon?: { id: string; base?: number; extra?: number; range?: string };
      guardUnarmored?: number;
      resistances?: readonly string[];
      creatureType?: string;
      fly?: 1 | "land";
      swim?: "land";
    };
    magic?: Magic;
    style?: `style.${string}`;
    ifStyleKnown?: ClassFeature["training"];
    insteadOfClassTalent?:
      | ClassFeature["training"]
      | { spellOrTradition: true };
    techniqueGrant?: `technique.${string}.${string}`;
    ifSpellKnown?: { tier: 0; tradition: string };
    ifTechniqueKnown?: {
      contentId: `technique.${string}.${string}`;
      style: `style.${string}`;
    };
    ritualGrant?: `ritual.${string}`;
    classGrants?: readonly `class.${string}.${string}`[];
    // The archetype limits what transfers from the class.
    excludedBestiaryLevels?: readonly (5 | 8)[];
    subclassFeatureLevel?: 1 | 3;
    excludeSubclassTheme?: true;
    upgrades?: { initial: number; perClassTalent: number };
    talents?: { class: number; theme: number };
    energyTypes?: readonly string[];
    realms?: readonly {
      id: string;
      benefit: NonNullable<Benefits["benefit"]>;
    }[];
    mutations?: readonly string[];
  };
type ChampionChoice = TextFeature & Benefits & { level: 8; hitPoints: 10 | 14 };
export type ArchetypeFeature = (TextFeature | CardFeature) &
  Benefits & {
    level: 5 | 7 | 8 | 10;
    choose?: 1;
    choices?: readonly ChampionChoice[];
  };

type Owner = {
  id: `archetype.${string}`;
  title: string;
  description: React.ReactElement;
  hitPoints?: 10 | 12 | 14;
  introduction?: React.ReactElement;
};
export type HeroicArchetype = Owner & {
  classification: "Heroic";
  level: 5;
  features: readonly (ArchetypeFeature & { level: 5 | 7 })[];
} & (
    | { category: "Combat Style" | "Mystical" }
    | { category: "Multiclass"; secondClass: `class.${string}` }
  );
export type LegendaryArchetype = Owner & {
  classification: "Legendary";
  level: 8;
  features: readonly (ArchetypeFeature & { level: 8 | 10 })[];
};
