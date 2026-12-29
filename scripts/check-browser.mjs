// Run sequentially. Several suites already open six viewports in parallel.
import { spawnSync } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { build } from "vite";

const smoke = [
  "concurrent-tabs",
  "rules-browser",
  "bestiary-browser",
  "contact-browser",
];
const full = [
  ...smoke,
  "sheet-recovery",
  "editor-navigation",
  "dual-editor",
  "learning-context",
  "mythic-editor",
  "character-import",
  "equipment-text",
  "strike-editor",
  "strike-output",
  "ability-copy",
  "ability-order",
  "ability-upgrades-browser",
  "companion-sheet",
  "sheet-dice",
  "gm-dice",
  "print-sheets",
  "encounter-calculator",
  "monster-generator",
  "starter-editor",
  "pregenerated-heroes-browser",
  "adventures-browser",
];
const [mode, existing] = process.argv.slice(2);
if (mode !== "smoke" && mode !== "full")
  throw new Error("Choose smoke or full");
const dir = existing
  ? resolve(existing)
  : await mkdtemp(join(tmpdir(), "rise-"));
// Vite sets NODE_ENV for production builds. Keep the original environment
// for suites that also load JSX fixtures through a development server.
const env = { ...process.env };
const failed = [];
try {
  if (!existing) await build({ build: { outDir: dir, emptyOutDir: true } });
  for (const suite of mode === "full" ? full : smoke) {
    console.log("\nRunning", suite);
    const result = spawnSync(
      process.execPath,
      ["scripts/check-" + suite + ".mjs", dir],
      { stdio: "inherit", env },
    );
    if (result.error) throw result.error;
    if (result.signal)
      throw new Error(suite + " interrupted by " + result.signal);
    if (result.status !== 0) failed.push(suite);
  }
  if (failed.length) {
    console.error("Failed suites:", failed.join(", "));
    process.exitCode = 1;
  }
} finally {
  if (!existing) await rm(dir, { recursive: true, force: true });
}
