declare module "virtual:search-index" {
  const entries: import("./model").SearchEntry[];
  export default entries;
}

declare module "virtual:search-classes" {
  const entries: import("./model").SearchEntry[];
  export default entries;
}

declare module "virtual:search-options" {
  const entries: import("./model").SearchEntry[];
  export default entries;
}

declare module "virtual:search-rules" {
  const entries: import("./model").SearchEntry[];
  export default entries;
}

declare module "virtual:spell-tiers" {
  const tiers: Readonly<Record<string, number>>;
  export default tiers;
}

declare module "virtual:tradition-descriptions" {
  const descriptions: Readonly<Record<string, string>>;
  export default descriptions;
}
