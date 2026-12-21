import type { Plugin } from "vite";
import ts from "typescript";
import { generateIndex } from "./extract";

const modules = [
  "virtual:search-index",
  "virtual:search-classes",
  "virtual:search-options",
  "virtual:search-rules",
  "virtual:spell-tiers",
  "virtual:tradition-descriptions",
];

export function searchIndex(): Plugin {
  const introductions = new Map<string, string>();
  const tiers = new Map<string, number>();
  const inputs = new Set<string>();
  let entries: ReturnType<typeof generateIndex> | undefined;
  return {
    name: "legends-rise-search",
    resolveId(id) {
      if (modules.includes(id)) return "\0" + id;
    },
    load(id) {
      if (!modules.some((name) => id === "\0" + name)) return;
      if (!entries) {
        tiers.clear();
        introductions.clear();
      }
      entries ??= generateIndex(
        (path) => {
          const absolute = ts.sys.resolvePath(path);
          inputs.add(absolute);
          return ts.sys.readFile(absolute);
        },
        tiers,
        introductions,
      );
      for (const file of inputs) this.addWatchFile(file);
      if (id === "\0virtual:spell-tiers")
        return "export default " + JSON.stringify(Object.fromEntries(tiers));
      if (id === "\0virtual:tradition-descriptions")
        return (
          "export default " + JSON.stringify(Object.fromEntries(introductions))
        );
      const chunk = modules.indexOf(id.slice(1));
      return (
        "export default " +
        JSON.stringify(
          entries.filter((e) => {
            if (
              [
                "rule",
                "gmRule",
                "condition",
                "keyword",
                "generalAction",
              ].includes(e.category)
            )
              return chunk === 3;
            if (e.href.startsWith("/classes/")) return chunk === 1;
            if (["spell", "ancestry", "monster"].includes(e.category))
              return chunk === 0;
            return chunk === 2;
          }),
        )
      );
    },
    watchChange(file) {
      if (inputs.has(file)) entries = undefined;
    },
    handleHotUpdate({ file, server }) {
      if (!inputs.has(file)) return;
      entries = undefined;
      for (const name of modules) {
        const mod = server.moduleGraph.getModuleById("\0" + name);
        if (mod) server.moduleGraph.invalidateModule(mod);
      }
      // Drop the browser's cached search instance along with the old records.
      server.ws.send({ type: "full-reload" });
      return [];
    },
  };
}
