export const routes = {
  adventure: "/adventures",
  pregeneratedHero: "/pregenerated-heroes",
  rule: "/rules",
  condition: "/conditions",
  keyword: "/abilities-and-keywords",
  generalAction: "/combat-abilities",
  gmRule: "/gm-advice",
  ancestry: "/ancestries",
  spell: "/battle-spells",
  ancestryTrait: "/ancestries",
  style: "/fighting-styles",
  technique: "/fighting-styles",
  archetype: "/heroic-archetypes",
  archetypeFeature: "/heroic-archetypes",
  themeTalent: "/theme-talents",
  tradition: "/battle-spells",
  ritual: "/rules/magic",
  equipment: "/armor",
  property: "/weapons",
  magicItem: "/relics",
  hazard: "/hazards",
  monster: "/monsters",
  class: "/classes",
  subclass: "/classes",
  classFeature: "/classes",
  classTalent: "/classes",
} as const;

export type SearchCategory = keyof typeof routes;

export interface SearchEntry {
  id: string;
  category: SearchCategory;
  name: string;
  normalizedName: string;
  fullName?: string;
  href: string;
  description: string;
  className?: string;
  subclass?: string;
  kind?: string;
  classification?: string;
  level?: number;
  cast?: string;
  parent?: string;
  theme?: string;
  reference?: string;
  traits?: string[];
  mechanics?: string;
  aliases?: string[];
  keywords?: string[];
  tier?: number;
  tradition?: string;
  actionType?: string;
  creatureType?: string;
  role?: string;
  threat?: string;
}

export type SearchResult = SearchEntry & { excerpt?: string };

export function normalize(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\p{M}'’]/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}
