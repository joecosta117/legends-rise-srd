#!/usr/bin/env node
// Compatibility wrapper for the Worker API contract suite.
//
// Default (no env):
//   Starts an isolated file-backed Turso dev server and local Wrangler on
//   ephemeral ports, applies worker/schema.sql, polls /api/health, and runs the
//   node:test suite in worker/test/. Existing server processes, secrets,
//   worker/.dev.vars, and persistence state are never touched.
//
// Legacy local-only live-target caller:
//   BASE_URL=http://127.0.0.1:8787 node scripts/check-api.mjs
//   Runs the same contract suite against an already-running local worker that
//   has ENABLE_TEST_AUTH=1. Test data uses per-run random accounts/sheet ids;
//   no server processes are started or stopped and no state files are touched.
//   Only loopback URLs are accepted so local tests cannot target a remote
//   deployment. Optional WORKER_TEST_EXTERNAL_ORIGIN overrides the trusted
//   Origin sent on auth requests (default: http://localhost:5173).
//
// Existing callers had no CLI flags; unknown CLI flags are reported instead of
// silently ignored.

import { spawn } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WORKER_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEST_DIR = path.join(WORKER_DIR, "test");

const usage = `Usage:
  node scripts/check-api.mjs
  BASE_URL=http://127.0.0.1:8787 node scripts/check-api.mjs

Options:
  -h, --help    Show this help.

Environment:
  BASE_URL                     Test an already-running local worker (loopback only; requires
                               ENABLE_TEST_AUTH=1) instead of isolated Turso + Wrangler.
  WORKER_TEST_EXTERNAL_ORIGIN  Trusted Origin for BASE_URL mode (default http://localhost:5173).

Requires Node >= 22.19 (Node 24) and the turso CLI for isolated mode.`;

const args = process.argv.slice(2);
if (args.includes("-h") || args.includes("--help")) {
  console.log(usage);
  process.exit(0);
}
if (args.length > 0) {
  console.error(`check-api: unsupported argument(s): ${args.join(" ")}\n`);
  console.error(usage);
  process.exit(2);
}

const testFiles = readdirSync(TEST_DIR)
  .filter((name) => name.endsWith(".test.mjs"))
  .sort()
  .map((name) => path.join(TEST_DIR, name));

if (testFiles.length === 0) {
  console.error(`check-api: no *.test.mjs files found in ${TEST_DIR}`);
  process.exit(1);
}

const env = { ...process.env };
const externalBase = (env.BASE_URL || "").trim().replace(/\/+$/, "");
if (externalBase) {
  let host;
  try {
    host = new URL(externalBase).hostname;
  } catch {
    console.error(`check-api: invalid BASE_URL: ${externalBase}`);
    process.exit(2);
  }
  if (!["127.0.0.1", "localhost", "::1", "[::1]"].includes(host)) {
    console.error(
      `check-api: local tests must not point at a remote Worker: ${externalBase}`,
    );
    process.exit(2);
  }
  env.WORKER_TEST_EXTERNAL_BASE_URL = externalBase;
} else {
  delete env.WORKER_TEST_EXTERNAL_BASE_URL;
}

const child = spawn(
  process.execPath,
  ["--test", "--test-concurrency=1", ...testFiles],
  { cwd: WORKER_DIR, env, stdio: "inherit" },
);

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    try {
      child.kill(signal);
    } catch {
      // Child already gone.
    }
  });
}

child.once("error", (error) => {
  console.error(`check-api: failed to start test runner: ${error.message}`);
  process.exit(1);
});

child.once("exit", (code, signal) => {
  if (signal) process.exit(1);
  process.exitCode = code ?? 1;
});
