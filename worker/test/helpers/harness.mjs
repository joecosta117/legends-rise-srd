// Isolated HTTP contract-test harness for the Legends Rise Worker API.
//
// Default mode starts:
//   - `turso dev` backed by a throwaway DB file in a fresh temp directory
//   - `wrangler dev` with a temp config + temp .dev.vars, local R2 persistence,
//     and OS-assigned ephemeral ports
// It applies worker/schema.sql, polls /api/health, and terminates only the
// child process groups it started. Existing worker/.dev.vars, .wrangler state,
// live/local servers, and secrets are never read, modified, or killed.
//
// External compatibility mode (`WORKER_TEST_EXTERNAL_BASE_URL`, set by
// scripts/check-api.mjs when BASE_URL is provided) talks to an already-running
// worker with the email/password test seam enabled and skips process startup.

import { spawn, spawnSync } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const WORKER_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);
const SCHEMA_PATH = path.join(WORKER_DIR, "schema.sql");
const WRANGLER_BIN = path.join(WORKER_DIR, "node_modules", "wrangler", "bin", "wrangler.js");

export const PASSWORD = "test-password-123";
export const NOT_FOUND_BODY = '{"error":"not_found"}';
export const UNAUTHORIZED_BODY = '{"error":"unauthorized"}';
export const BAD_REQUEST_BODY = '{"error":"bad_request"}';
export const CONFLICT_BODY = '{"error":"conflict"}';
export const TOO_LARGE_BODY = '{"error":"too_large"}';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function assertNodeVersion() {
  const [major, minor] = process.versions.node.split(".").map(Number);
  if (major < 22 || (major === 22 && minor < 19)) {
    throw new Error(
      `Node >= 22.19 is required (wrangler 4.177 requirement); current ${process.version}. ` +
        'Run with Node 24, e.g. `nvm use 24` / PATH with Node 24.',
    );
  }
}

async function reservePorts(count) {
  const servers = await Promise.all(
    Array.from({ length: count }, () =>
      new Promise((resolve, reject) => {
        const server = net.createServer();
        server.unref();
        server.once("error", reject);
        server.listen(0, "127.0.0.1", () => resolve(server));
      }),
    ),
  );
  const ports = servers.map((server) => server.address().port);
  await Promise.all(
    servers.map(
      (server) =>
        new Promise((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
        }),
    ),
  );
  return ports;
}

function spawnChildGroup(command, args, { cwd, env }) {
  const child = spawn(command, args, {
    cwd,
    env,
    detached: true,
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.exited = false;
  child.exitInfo = null;
  child.once("exit", (code, signal) => {
    child.exited = true;
    child.exitInfo = { code, signal };
  });
  return child;
}

function captureOutput(child, onChunk) {
  const record = (chunk) => onChunk(String(chunk));
  child.stdout?.on("data", record);
  child.stderr?.on("data", record);
}

async function stopChildGroup(child) {
  if (!child || child.pid === undefined || child.stopped) return;
  child.stopped = true;
  const pid = child.pid;
  const signalGroup = (signal) => {
    try {
      process.kill(-pid, signal);
    } catch {
      try {
        child.kill(signal);
      } catch {
        // Already gone.
      }
    }
  };
  signalGroup("SIGTERM");
  for (let i = 0; i < 40 && !child.exited; i += 1) await sleep(100);
  if (!child.exited) {
    signalGroup("SIGKILL");
    for (let i = 0; i < 20 && !child.exited; i += 1) await sleep(100);
  }
}

function tail(text, max = 4000) {
  return text.length > max ? `...${text.slice(-max)}` : text;
}

async function waitForTurso(url, child, getLog, timeoutMs = 30000) {
  const started = Date.now();
  let lastError;
  while (Date.now() - started < timeoutMs) {
    if (child.exited) {
      throw new Error(
        `turso dev exited before becoming ready (${JSON.stringify(child.exitInfo)}):\n${tail(getLog())}`,
      );
    }
    try {
      const response = await fetch(url);
      await response.body?.cancel().catch(() => {});
      return;
    } catch (error) {
      lastError = error;
    }
    await sleep(150);
  }
  throw new Error(
    `Timed out after ${timeoutMs}ms waiting for turso dev at ${url}` +
      `${lastError ? `: ${lastError.message}` : ""}\n${tail(getLog())}`,
  );
}

async function waitForWorkerHealth(baseUrl, child, getLog, timeoutMs = 60000) {
  const started = Date.now();
  let lastError;
  while (Date.now() - started < timeoutMs) {
    if (child.exited) {
      throw new Error(
        `wrangler dev exited before /api/health was ready (${JSON.stringify(child.exitInfo)}):\n${tail(getLog())}`,
      );
    }
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      const text = await response.text().catch(() => "");
      if (response.status === 200) {
        try {
          const body = JSON.parse(text);
          if (body && body.ok === true) return;
        } catch {
          // Not ready yet.
        }
      }
    } catch (error) {
      lastError = error;
    }
    await sleep(200);
  }
  throw new Error(
    `Timed out after ${timeoutMs}ms waiting for ${baseUrl}/api/health` +
      `${lastError ? `: ${lastError.message}` : ""}\n${tail(getLog())}`,
  );
}

async function waitForExternalHealth(baseUrl, timeoutMs = 10000) {
  const started = Date.now();
  let lastError;
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      const text = await response.text().catch(() => "");
      if (response.status === 200 && text.trim() === '{"ok":true}') return;
      lastError = new Error(`health returned ${response.status}: ${tail(text, 200)}`);
    } catch (error) {
      lastError = error;
    }
    await sleep(150);
  }
  throw new Error(
    `Cannot reach external BASE_URL ${baseUrl}/api/health${lastError ? `: ${lastError.message}` : ""}`,
  );
}

export class CookieJar {
  constructor() {
    this.cookies = new Map();
  }

  store(response) {
    const headers =
      typeof response.headers.getSetCookie === "function"
        ? response.headers.getSetCookie()
        : response.headers.get("set-cookie")
          ? [response.headers.get("set-cookie")]
          : [];
    for (const header of headers) {
      const [pair, ...attrs] = header.split(";");
      const eq = pair.indexOf("=");
      if (eq <= 0) continue;
      const name = pair.slice(0, eq).trim();
      const value = pair.slice(eq + 1).trim();
      const expired = attrs.some((attr) => {
        const lower = attr.trim().toLowerCase();
        if (lower === "max-age=0") return true;
        if (lower.startsWith("max-age=")) {
          const maxAge = Number(lower.slice("max-age=".length));
          return Number.isFinite(maxAge) && maxAge <= 0;
        }
        return false;
      });
      if (value === "" || expired) this.cookies.delete(name);
      else this.cookies.set(name, value);
    }
  }

  header() {
    return [...this.cookies.entries()].map(([name, value]) => `${name}=${value}`).join("; ");
  }
}

export async function startHarness() {
  const runId = randomUUID().slice(0, 8);
  const email = (label) => `${label}+${runId}@test.local`;
  const externalBase = (process.env.WORKER_TEST_EXTERNAL_BASE_URL || "").trim().replace(/\/+$/, "");

  if (externalBase) {
    const externalHost = new URL(externalBase).hostname;
    if (!["127.0.0.1", "localhost", "::1", "[::1]"].includes(externalHost)) {
      throw new Error(
        `Local tests must not point at a remote Worker: ${externalBase}`,
      );
    }
    await waitForExternalHealth(externalBase);
    const trustedOrigin = (process.env.WORKER_TEST_EXTERNAL_ORIGIN || "http://localhost:5173").replace(
      /\/+$/,
      "",
    );
    const harness = buildHarness({
      baseUrl: externalBase,
      trustedOrigin,
      email,
      stop: async () => {},
      cleanupSync: () => {},
      sql: async () => {
        throw new Error("SQL helper is unavailable in external BASE_URL mode");
      },
    });
    return harness;
  }

  assertNodeVersion();
  if (!existsSync(WRANGLER_BIN)) {
    throw new Error(
      `wrangler is not installed at ${WRANGLER_BIN}. Run \`npm --prefix worker install\` first.`,
    );
  }

  const tempDir = await mkdtemp(path.join(os.tmpdir(), "opencode-legends-rise-api-test-"));
  const dbFile = path.join(tempDir, "test.db");
  const persistDir = path.join(tempDir, "state");
  const [tursoPort, workerPort, inspectorPort] = await reservePorts(3);
  const tursoUrl = `http://127.0.0.1:${tursoPort}`;
  const baseUrl = `http://127.0.0.1:${workerPort}`;

  const childEnv = { ...process.env, NO_COLOR: "1", CI: "1", WRANGLER_SEND_METRICS: "false" };
  // Never let a local test accidentally pick up Cloudflare production creds.
  delete childEnv.CLOUDFLARE_API_TOKEN;
  delete childEnv.CLOUDFLARE_ACCOUNT_ID;
  delete childEnv.WORKER_TEST_EXTERNAL_BASE_URL;
  delete childEnv.WORKER_TEST_EXTERNAL_ORIGIN;

  let turso = null;
  let wrangler = null;
  let tursoLog = "";
  let wranglerLog = "";
  let stopped = false;

  const cleanupSync = () => {
    for (const child of [wrangler, turso]) {
      if (!child || child.pid === undefined || child.stopped) continue;
      try {
        process.kill(-child.pid, "SIGKILL");
      } catch {
        // Already gone.
      }
    }
  };

  const stop = async () => {
    if (stopped) return;
    stopped = true;
    process.removeListener("exit", cleanupSync);
    await stopChildGroup(wrangler);
    await stopChildGroup(turso);
    await rm(tempDir, { recursive: true, force: true }).catch(() => {});
  };

  process.once("exit", cleanupSync);

  try {
    const config = {
      name: "legends-rise-api-test",
      main: path.join(WORKER_DIR, "src", "index.ts"),
      compatibility_date: "2026-12-01",
      compatibility_flags: ["nodejs_compat"],
      observability: { enabled: false },
      r2_buckets: [{ binding: "BUCKET", bucket_name: "legends-rise-sheets" }],
      vars: {
        BETTER_AUTH_URL: baseUrl,
        APP_ORIGIN: baseUrl,
        ENABLE_TEST_AUTH: "1",
      },
    };
    const configPath = path.join(tempDir, "wrangler.jsonc");
    await writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`, "utf8");
    await writeFile(
      path.join(tempDir, ".dev.vars"),
      [
        `BETTER_AUTH_SECRET=${randomBytes(32).toString("hex")}`,
        "GOOGLE_CLIENT_ID=test-google-client-id.apps.googleusercontent.com",
        "GOOGLE_CLIENT_SECRET=test-google-client-secret",
        `TURSO_DATABASE_URL=${tursoUrl}`,
        "TURSO_AUTH_TOKEN=",
        "",
      ].join("\n"),
      "utf8",
    );

    const tursoBin = process.env.TURSO_BIN || "turso";
    turso = spawnChildGroup(tursoBin, ["dev", "--db-file", dbFile, "--port", String(tursoPort)], {
      cwd: tempDir,
      env: childEnv,
    });
    captureOutput(turso, (chunk) => {
      tursoLog = (tursoLog + chunk).slice(-16000);
    });
    await waitForTurso(tursoUrl, turso, () => tursoLog);

    const schema = await readFile(SCHEMA_PATH, "utf8");
    const applied = spawnSync(tursoBin, ["db", "shell", tursoUrl], {
      cwd: tempDir,
      env: childEnv,
      input: schema,
      encoding: "utf8",
      timeout: 30000,
    });
    if (applied.error || applied.status !== 0) {
      throw new Error(
        `Failed to apply worker/schema.sql to ${tursoUrl}: ` +
          `${applied.error?.message || applied.stderr || applied.stdout}`,
      );
    }

    wrangler = spawnChildGroup(
      process.execPath,
      [
        WRANGLER_BIN,
        "dev",
        "--config",
        configPath,
        "--ip",
        "127.0.0.1",
        "--port",
        String(workerPort),
        "--inspector-port",
        String(inspectorPort),
        "--local",
        "--persist-to",
        persistDir,
        "--show-interactive-dev-session=false",
        "--log-level",
        "warn",
      ],
      { cwd: tempDir, env: childEnv },
    );
    captureOutput(wrangler, (chunk) => {
      wranglerLog = (wranglerLog + chunk).slice(-16000);
    });
    await waitForWorkerHealth(baseUrl, wrangler, () => wranglerLog);

    return buildHarness({
      baseUrl,
      trustedOrigin: baseUrl,
      email,
      stop,
      cleanupSync,
      details: () => ({ tursoUrl, workerPort, tursoPort, tempDir }),
      sql: async (statement) => {
        const result = spawnSync(tursoBin, ["db", "shell", tursoUrl], {
          cwd: tempDir,
          env: childEnv,
          input: statement,
          encoding: "utf8",
          timeout: 30000,
        });
        if (result.error || result.status !== 0) {
          throw new Error(
            `turso db shell failed: ${result.error?.message || result.stderr || result.stdout}`,
          );
        }
      },
    });
  } catch (error) {
    await stop();
    throw error;
  }
}

function buildHarness({ baseUrl, trustedOrigin, email, stop, cleanupSync, details, sql }) {
  // Each test file runs in its own process; keep auth rate-limit buckets per file
  // so isolated/external runs and concurrent files cannot trip each other's 10s
  // sign-in/sign-up limits (production Cloudflare supplies this header itself).
  const clientIp = `198.18.${(process.pid >> 8) & 255}.${process.pid & 255}`;
  let authRequestCount = 0;
  const nextAuthIp = () => {
    authRequestCount += 1;
    return `198.19.${process.pid & 255}.${(authRequestCount * 37) & 255}`;
  };

  const request = async (
    pathname,
    { jar = null, method = "GET", headers = {}, body = null, origin = false } = {},
  ) => {
    const requestHeaders = new Headers(headers);
    if (!requestHeaders.has("cf-connecting-ip")) requestHeaders.set("cf-connecting-ip", clientIp);
    if (origin) requestHeaders.set("Origin", trustedOrigin);
    if (jar) {
      const cookie = jar.header();
      if (cookie) requestHeaders.set("Cookie", cookie);
    }
    const response = await fetch(`${baseUrl}${pathname}`, {
      method,
      headers: requestHeaders,
      body,
      redirect: "manual",
    });
    if (jar) jar.store(response);
    return response;
  };

  const requestText = async (pathname, options = {}) => {
    const response = await request(pathname, options);
    const text = await response.text();
    return { response, text };
  };

  const authenticate = async (jar, { name, email: userEmail }) => {
    const password = PASSWORD;
    const authHeaders = { "Content-Type": "application/json", "cf-connecting-ip": nextAuthIp() };
    const signUp = await requestText("/api/auth/sign-up/email", {
      jar,
      method: "POST",
      origin: true,
      headers: authHeaders,
      body: JSON.stringify({ name, email: userEmail, password }),
    });
    if (signUp.response.status !== 200 && signUp.response.status !== 201) {
      throw new Error(
        `sign-up for ${userEmail} failed: ${signUp.response.status} ${signUp.text} ` +
          "(is ENABLE_TEST_AUTH=1 set on the worker?)",
      );
    }

    const signIn = await requestText("/api/auth/sign-in/email", {
      jar,
      method: "POST",
      origin: true,
      headers: { ...authHeaders, "cf-connecting-ip": nextAuthIp() },
      body: JSON.stringify({ email: userEmail, password }),
    });
    if (signIn.response.status !== 200) {
      throw new Error(
        `sign-in for ${userEmail} failed: ${signIn.response.status} ${signIn.text} ` +
          "(is ENABLE_TEST_AUTH=1 set on the worker?)",
      );
    }

    const session = await requestText("/api/auth/get-session", {
      jar,
      headers: { "cf-connecting-ip": nextAuthIp() },
    });
    if (session.response.status !== 200) {
      throw new Error(`get-session for ${userEmail} failed: ${session.response.status} ${session.text}`);
    }
    let parsed;
    try {
      parsed = JSON.parse(session.text);
    } catch {
      throw new Error(`get-session for ${userEmail}: expected JSON, got ${session.text.slice(0, 200)}`);
    }
    const user = parsed?.user;
    if (!user || typeof user.id !== "string" || user.id.length === 0) {
      throw new Error(`get-session for ${userEmail}: missing user.id in ${session.text.slice(0, 200)}`);
    }
    return { id: user.id, email: user.email, name: user.name };
  };

  return {
    baseUrl,
    trustedOrigin,
    email,
    password: PASSWORD,
    request,
    requestText,
    authenticate,
    sql,
    stop,
    cleanupSync,
    details: details ? details() : null,
  };
}
