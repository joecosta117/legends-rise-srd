export const routes = {
  ancestry: "/ancestries",
  spell: "/battle-spells",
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
  href: string;
  description: string;
  className?: string;
  subclass?: string;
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
