import type { Plugin } from "vite";
import ts from "typescript";
import { generateIndex } from "./extract";

const modules = ["virtual:search-index", "virtual:search-classes"];

export function searchIndex(): Plugin {
  const inputs = new Set<string>();
  let entries: ReturnType<typeof generateIndex> | undefined;
  return {
    name: "legends-rise-search",
    resolveId(id) {
      if (modules.includes(id)) return "\0" + id;
    },
    load(id) {
      if (!modules.some((name) => id === "\0" + name)) return;
      entries ??= generateIndex((path) => {
        const absolute = ts.sys.resolvePath(path);
        inputs.add(absolute);
        return ts.sys.readFile(absolute);
      });
      for (const file of inputs) this.addWatchFile(file);
      const classes = id === "\0virtual:search-classes";
      return (
        "export default " +
        JSON.stringify(
          entries.filter((e) => e.href.startsWith("/classes/") === classes),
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
