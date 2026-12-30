#!/usr/bin/env node
// Signed-in cloud character-sheet browser regression check.
// Standalone: starts a fresh local Turso DB, wrangler dev, and the Vite dev
// server (so the /api proxy applies), then drives Chrome via Playwright using
// the dev email/password test seam (no Google account needed).
//
// Requirements: Node 24 PATH, turso CLI, Chrome + Playwright (PLAYWRIGHT_MODULE
// may point to an existing Playwright index.mjs outside the repo).
//
// Usage:
//   node scripts/check-cloud-sheets.mjs

import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { readFile, rm } from "node:fs/promises";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createLogger, createServer } from "vite";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = "http://localhost:5173";
const WORKER = "http://127.0.0.1:8787";
const TURSO = "http://127.0.0.1:8080";
const DB_FILE = path.join(ROOT, ".dev", "browser-test.db");
const PASSWORD = "test-password-123";
const STAMP = Date.now().toString(36);
const EMAIL_A = `a+${STAMP}@test.local`;
const EMAIL_B = `b+${STAMP}@test.local`;
const EMAIL_C = `c+${STAMP}@test.local`;
const HERO_NAME = `Aria Cloud ${STAMP}`;

let passed = 0;
let failed = 0;
let browser;
let vite;
let turso;
let wrangler;
const contexts = [];
let tursoLog = "";
let wranglerLog = "";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function poll(fn, { timeout = 10000, interval = 100, label = "condition" } = {}) {
  const start = Date.now();
  let lastError;
  while (Date.now() - start < timeout) {
    try {
      const value = await fn();
      if (value) return value;
    } catch (error) {
      lastError = error;
    }
    await sleep(interval);
  }
  throw new Error(
    `Timed out after ${timeout}ms waiting for ${label}${lastError ? `: ${lastError.message}` : ""}`,
  );
}

function portBusy(port, host) {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host });
    const done = (busy) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(busy);
    };
    socket.setTimeout(400);
    socket.once("connect", () => done(true));
    socket.once("timeout", () => done(false));
    socket.once("error", () => done(false));
  });
}

async function assertPortFree(port) {
  const busy = (await portBusy(port, "127.0.0.1")) || (await portBusy(port, "::1"));
  if (busy) {
    throw new Error(
      `Port ${port} is already in use. Stop the process listening on it before running this check.`,
    );
  }
}

function spawnGroup(command, args, options) {
  const child = spawn(command, args, {
    ...options,
    detached: true,
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.exited = false;
  child.once("exit", () => {
    child.exited = true;
  });
  return child;
}

async function stopGroup(child) {
  if (!child || child.pid === undefined) return;
  try {
    process.kill(-child.pid, "SIGTERM");
  } catch {
    try {
      child.kill("SIGTERM");
    } catch {
      // Already gone.
    }
  }
  for (let i = 0; i < 30 && !child.exited; i++) await sleep(100);
  if (!child.exited) {
    try {
      process.kill(-child.pid, "SIGKILL");
    } catch {
      try {
        child.kill("SIGKILL");
      } catch {
        // Already gone.
      }
    }
  }
  await sleep(200);
}

function killPort(port) {
  const result = spawnSync("lsof", ["-ti", `tcp:${port}`], { encoding: "utf8" });
  if (result.status !== 0 || !result.stdout.trim()) return;
  for (const pid of result.stdout.trim().split(/\s+/)) {
    try {
      process.kill(Number(pid), "SIGKILL");
    } catch {
      // Already gone.
    }
  }
}

async function waitForHttp(url, child, getLog, label) {
  await poll(
    async () => {
      if (child && child.exited) {
        throw new Error(`${label} exited before becoming ready:\n${getLog().slice(-2000)}`);
      }
      try {
        const response = await fetch(url);
        await response.body?.cancel().catch(() => {});
        return response.status < 500 || response.status === 404 ? response : false;
      } catch {
        return false;
      }
    },
    { timeout: 30000, interval: 250, label },
  );
}

async function startServers() {
  for (const port of [8080, 8787, 5173]) await assertPortFree(port);
  await rm(DB_FILE, { force: true });
  await rm(`${DB_FILE}-shm`, { force: true });
  await rm(`${DB_FILE}-wal`, { force: true });

  turso = spawnGroup(
    "turso",
    ["dev", "--db-file", DB_FILE, "--port", "8080"],
    { cwd: ROOT },
  );
  turso.stdout.on("data", (chunk) => {
    tursoLog = (tursoLog + chunk).slice(-8000);
  });
  turso.stderr.on("data", (chunk) => {
    tursoLog = (tursoLog + chunk).slice(-8000);
  });

  await poll(
    async () => {
      if (turso.exited) throw new Error(`turso dev exited early:\n${tursoLog.slice(-2000)}`);
      try {
        const response = await fetch(TURSO);
        await response.body?.cancel().catch(() => {});
        return true;
      } catch {
        return false;
      }
    },
    { timeout: 20000, interval: 200, label: "turso dev" },
  );

  const schema = await readFile(path.join(ROOT, "worker", "schema.sql"), "utf8");
  const applied = spawnSync("turso", ["db", "shell", TURSO], {
    input: schema,
    encoding: "utf8",
    timeout: 30000,
  });
  if (applied.status !== 0) {
    throw new Error(
      `Failed to apply schema: ${applied.error?.message || applied.stderr || applied.stdout}`,
    );
  }

  wrangler = spawnGroup("npx", ["wrangler", "dev", "--port", "8787"], {
    cwd: path.join(ROOT, "worker"),
  });
  wrangler.stdout.on("data", (chunk) => {
    wranglerLog = (wranglerLog + chunk).slice(-8000);
  });
  wrangler.stderr.on("data", (chunk) => {
    wranglerLog = (wranglerLog + chunk).slice(-8000);
  });
  await waitForHttp(`${WORKER}/api/health`, wrangler, () => wranglerLog, "wrangler dev");

  const logger = createLogger("error");
  logger.warn = () => {};
  logger.warnOnce = () => {};
  logger.info = () => {};
  vite = await createServer({
    root: ROOT,
    server: { port: 5173, strictPort: true },
    logLevel: "error",
    customLogger: logger,
    css: {
      preprocessorOptions: {
        scss: { silenceDeprecations: ["import"], quietDeps: true },
      },
    },
  });
  await vite.listen();
}

async function stopServers() {
  for (const context of contexts) {
    await context.close().catch(() => {});
  }
  if (browser) await browser.close().catch(() => {});
  if (vite) {
    await vite.close().catch(() => {});
    killPort(5173);
  }
  if (wrangler) {
    await stopGroup(wrangler);
    killPort(8787);
  }
  if (turso) {
    await stopGroup(turso);
    killPort(8080);
  }
  for (const suffix of ["", "-shm", "-wal"]) {
    await rm(DB_FILE + suffix, { force: true });
  }
}

async function newContext(name, options = {}) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    ...options,
  });
  contexts.push(context);
  context.label = name;
  return context;
}

async function signIn(context, { name, email }) {
  const signUp = await context.request.post(`${BASE}/api/auth/sign-up/email`, {
    data: { name, email, password: PASSWORD },
    headers: { Origin: BASE },
  });
  const signUpText = await signUp.text().catch(() => "");
  const signInRes = await context.request.post(`${BASE}/api/auth/sign-in/email`, {
    data: { email, password: PASSWORD },
    headers: { Origin: BASE },
  });
  const signInText = await signInRes.text().catch(() => "");
  assert.equal(
    signInRes.status(),
    200,
    `sign-in for ${email} failed (sign-up ${signUp.status()}: ${signUpText}; sign-in ${signInRes.status()}: ${signInText})`,
  );
  const sessionRes = await context.request.get(`${BASE}/api/auth/get-session`);
  assert.equal(sessionRes.status(), 200, "get-session failed");
  const session = await sessionRes.json();
  assert.ok(
    session && session.user && typeof session.user.id === "string" && session.user.id,
    `get-session missing user id: ${JSON.stringify(session)}`,
  );
  assert.equal(session.user.email, email);
  return { id: session.user.id, name, email };
}

function watchErrors(page) {
  const watch = { pageErrors: [], consoleErrors: [] };
  page.on("pageerror", (error) => watch.pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    const text = message.text();
    // Vite dev server noise (HMR/CSS warnings) is not a product failure.
    if (/\[vite\]/i.test(text)) return;
    watch.consoleErrors.push(text);
  });
  return watch;
}

function assertCleanErrors(watch, label) {
  assert.deepEqual(watch.pageErrors, [], `${label}: page errors`);
  assert.deepEqual(watch.consoleErrors, [], `${label}: console errors`);
}

async function openManage(page) {
  await page.getByRole("button", { name: "Manage Heroes", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Manage Heroes" });
  await dialog.waitFor();
  return dialog;
}

async function openShareDialog(page, heroName) {
  const row = page.getByRole("group", { name: heroName, exact: true });
  await row.getByRole("button", { name: "Share", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Share Hero" });
  await dialog.waitFor();
  const linkInput = dialog.getByRole("textbox", { name: "Share link" });
  await linkInput.waitFor();
  await poll(
    async () => /\/share\/[A-Za-z0-9_-]{12}$/.test(await linkInput.inputValue()),
    { label: "share link value" },
  );
  return dialog;
}

function shareIdFromLink(link) {
  const match = link.match(/\/share\/([A-Za-z0-9_-]{12})$/);
  assert.ok(match, `Unexpected share link: ${link}`);
  return match[1];
}

async function apiJson(context, pathname, init) {
  const response = await context.request.fetch(`${BASE}${pathname}`, {
    ...init,
    headers: { Origin: BASE, ...(init?.headers ?? {}) },
  });
  const text = await response.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
  return { response, body, text };
}

let state = {};

async function check(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`PASS ${name}`);
  } catch (error) {
    failed += 1;
    const message = error instanceof Error ? error.message : String(error);
    console.log(`FAIL ${name}: ${message}`);
  }
}

let exitCode = 1;
try {
  await check("setup: start local Turso, wrangler dev, and Vite dev servers", async () => {
    await startServers();
    const health = await fetch(`${BASE}/api/health`);
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), { ok: true });
  });
  if (failed === 0) {
    const { chromium } = await import(
      process.env.PLAYWRIGHT_MODULE || "playwright"
    );
    browser = await chromium.launch({ channel: "chrome" });

await check("1: cloud editor saves a new hero to the account only", async () => {
  const context = await newContext("userA");
  const user = await signIn(context, { name: "User A", email: EMAIL_A });
  state.contextA = context;
  state.userA = user;

  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  await page.goto(`${BASE}/hero-editor`);
  await page.getByText(EMAIL_A, { exact: true }).first().waitFor();
  await page.getByLabel("Hero Name").waitFor();

  await page.getByRole("button", { name: "New Hero", exact: true }).click();
  const putPromise = page.waitForResponse(
    (response) =>
      response.request().method() === "PUT" &&
      /^\/api\/sheets\/[0-9a-f-]+$/.test(new URL(response.url()).pathname) &&
      response.status() === 200,
  );
  await page.getByLabel("Hero Name").fill(HERO_NAME);
  const put = await putPromise;
  const sheetId = decodeURIComponent(new URL(put.url()).pathname.split("/").pop());
  state.sheetId = sheetId;

  await poll(
    async () => new URL(page.url()).searchParams.get("hero") === sheetId,
    { label: "?hero=<id> after first save" },
  );
  const heroKeys = await page.evaluate(() =>
    Object.keys(localStorage).filter((key) => key.startsWith("legends-rise:hero:")),
  );
  assert.deepEqual(heroKeys, [], "signed-in editor must not write hero localStorage");

  await page.reload();
  await page.getByLabel("Hero Name").waitFor();
  await poll(
    async () => (await page.getByLabel("Hero Name").inputValue()) === HERO_NAME,
    { label: "hero name after reload" },
  );
  assert.equal(new URL(page.url()).searchParams.get("hero"), sheetId);
  assert.equal(await page.getByText(EMAIL_A, { exact: true }).count() > 0, true);

  const listed = await apiJson(context, "/api/sheets");
  assert.equal(listed.response.status(), 200);
  const row = listed.body.sheets.find((sheet) => sheet.id === sheetId);
  assert.ok(row, `GET /api/sheets missing ${sheetId}: ${listed.text}`);
  assert.equal(row.title, HERO_NAME);
});

await check("2: cloud character sheet loads by ?hero=<id>", async () => {
  const page = await state.contextA.newPage();
  page.setDefaultTimeout(10000);
  const watch = watchErrors(page);
  await page.goto(`${BASE}/character-sheet?hero=${state.sheetId}`);
  await page.getByRole("heading", { level: 1, name: HERO_NAME }).waitFor();
  assert.equal(await page.getByText("Loading sheet…").count(), 0);
  assertCleanErrors(watch, "cloud sheet page");
  await page.close();
});

await check("3: Manage Heroes lists the cloud sheet with Share/Open Sheet", async () => {
  const page = await state.contextA.newPage();
  page.setDefaultTimeout(10000);
  await page.goto(`${BASE}/hero-editor?hero=${state.sheetId}`);
  await page.getByLabel("Hero Name").waitFor();
  const dialog = await openManage(page);
  await dialog.getByRole("heading", { level: 3, name: HERO_NAME }).waitFor();
  const row = dialog.getByRole("group", { name: HERO_NAME, exact: true });
  await row.getByRole("button", { name: "Share", exact: true }).waitFor();
  const openSheet = row.getByRole("link", { name: /Open Sheet/ });
  assert.equal(await openSheet.count(), 1);
  assert.equal(
    await openSheet.getAttribute("href"),
    `/character-sheet?hero=${encodeURIComponent(state.sheetId)}`,
  );
  const time = dialog.locator(`li:has(h3:text-is("${HERO_NAME}")) time`);
  await time.first().waitFor();
  assert.match(await time.first().innerText(), /^Modified /);
  assert.equal(
    await dialog.getByRole("heading", { name: "Shared with me" }).count(),
    0,
    "Shared with me should be hidden when empty",
  );
  await page.close();
});

await check("4: owner sharing UI, public read-only viewer, owner Edit Hero link", async () => {
  const ownerPage = await state.contextA.newPage();
  ownerPage.setDefaultTimeout(10000);
  await ownerPage.goto(`${BASE}/hero-editor?hero=${state.sheetId}`);
  await ownerPage.getByLabel("Hero Name").waitFor();
  const manage = await openManage(ownerPage);
  const share = await openShareDialog(ownerPage, HERO_NAME);
  const link = await share.getByRole("textbox", { name: "Share link" }).inputValue();
  assert.ok(link.startsWith(`${BASE}/share/`), `share link origin: ${link}`);
  const shareId = shareIdFromLink(link);
  state.shareId = shareId;

  const checkbox = share.getByRole("checkbox", { name: "Anyone with the link can view" });
  assert.equal(await checkbox.isChecked(), false);
  const toggleResponse = ownerPage.waitForResponse(
    (response) =>
      response.request().method() === "PUT" &&
      new URL(response.url()).pathname.endsWith("/access") &&
      response.status() === 200,
  );
  await checkbox.click();
  await toggleResponse;
  await poll(async () => (await checkbox.isChecked()) === true, { label: "public toggle" });
  await share.getByText("Anyone with the link can view this hero.").waitFor();
  await share.getByRole("button", { name: "Close", exact: true }).click();
  await share.waitFor({ state: "hidden" });
  await manage.getByRole("button", { name: "Close", exact: true }).click();
  await manage.waitFor({ state: "hidden" });

  const signedOut = await newContext("signed-out-public");
  const viewer = await signedOut.newPage();
  viewer.setDefaultTimeout(10000);
  const watch = watchErrors(viewer);
  await viewer.goto(`${BASE}/share/${shareId}`);
  await viewer.getByRole("heading", { level: 1, name: HERO_NAME }).waitFor();
  assert.equal(await viewer.locator('main[data-readonly="true"]').count(), 1);
  for (const label of ["Save Hero", "Edit Hero", "Export JSON"]) {
    assert.equal(
      await viewer.getByText(label, { exact: true }).count(),
      0,
      `public viewer must not show ${label}`,
    );
  }
  const editable = await viewer.evaluate(
    () =>
      [...document.querySelectorAll("main textarea, main input, main select")]
        .filter((el) => !el.readOnly && !el.disabled).length,
  );
  assert.equal(editable, 0, "public viewer must not have editable fields");
  const viewerKeys = await viewer.evaluate(() =>
    Object.keys(localStorage).filter((key) => key.startsWith("legends-rise:hero:")),
  );
  assert.deepEqual(viewerKeys, [], "public viewer must not write hero localStorage");
  assertCleanErrors(watch, "public share viewer");
  state.signedOutContext = signedOut;

  const ownerShare = await state.contextA.newPage();
  ownerShare.setDefaultTimeout(10000);
  await ownerShare.goto(`${BASE}/share/${shareId}`);
  await ownerShare.getByRole("heading", { level: 1, name: HERO_NAME }).waitFor();
  const edit = ownerShare.getByRole("link", { name: "Edit Hero", exact: true });
  await edit.waitFor();
  assert.equal(
    await edit.getAttribute("href"),
    `/character-sheet?hero=${encodeURIComponent(state.sheetId)}`,
  );
  await ownerShare.close();
  await ownerPage.close();
});

await check("5: opaque 404 view for private/unknown/foreign links, never 403", async () => {
  const priv = await apiJson(state.contextA, `/api/sheets/${state.sheetId}/access`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    data: { public: false },
  });
  assert.equal(priv.response.status(), 200);
  const shareId = state.shareId;

  const viewer = await state.signedOutContext.newPage();
  viewer.setDefaultTimeout(10000);
  const statuses = [];
  viewer.on("response", (response) => statuses.push(response.status()));

  const readUnavailable = async () => {
    await viewer.getByRole("heading", { level: 1, name: "Sheet not available" }).waitFor();
    const heading = await viewer.getByRole("heading", { level: 1 }).innerText();
    const message = await viewer.locator("main.shared-sheet p").first().innerText();
    return { heading, message };
  };

  const mainSignIn = (page) =>
    page.locator("main.shared-sheet").getByRole("button", { name: "Sign In", exact: true });

  await viewer.goto(`${BASE}/share/${shareId}`);
  const privateView = await readUnavailable();
  await mainSignIn(viewer).waitFor();

  await viewer.goto(`${BASE}/share/AAAAAAAAAAAA`);
  const unknownView = await readUnavailable();
  await mainSignIn(viewer).waitFor();
  assert.equal(privateView.heading, unknownView.heading);
  assert.equal(privateView.message, unknownView.message);

  const contextB = await newContext("userB");
  const userB = await signIn(contextB, { name: "User B", email: EMAIL_B });
  state.contextB = contextB;
  state.userB = userB;
  const pageB = await contextB.newPage();
  pageB.setDefaultTimeout(10000);
  pageB.on("response", (response) => statuses.push(response.status()));
  await pageB.goto(`${BASE}/share/${shareId}`);
  await pageB.getByRole("heading", { level: 1, name: "Sheet not available" }).waitFor();
  const foreignView = {
    heading: await pageB.getByRole("heading", { level: 1 }).innerText(),
    message: await pageB.locator("main.shared-sheet p").first().innerText(),
  };
  assert.equal(foreignView.heading, privateView.heading);
  assert.equal(foreignView.message, privateView.message);
  assert.equal(
    await mainSignIn(pageB).count(),
    0,
    "signed-in non-granted viewer should not see Sign In",
  );
  assert.ok(!statuses.includes(403), `saw 403 response(s): ${statuses.join(",")}`);
  await viewer.close();
  await pageB.close();
});

await check("6: invite email claim, shared-with-me, read-only view, revoke", async () => {
  const shareId = state.shareId;
  const ownerPage = await state.contextA.newPage();
  ownerPage.setDefaultTimeout(10000);
  await ownerPage.goto(`${BASE}/hero-editor?hero=${state.sheetId}`);
  await ownerPage.getByLabel("Hero Name").waitFor();
  await openManage(ownerPage);
  const share = await openShareDialog(ownerPage, HERO_NAME);
  await share.getByLabel("Invite Emails").fill(EMAIL_B);
  const saveInvites = ownerPage.waitForResponse(
    (response) =>
      response.request().method() === "PUT" &&
      new URL(response.url()).pathname.endsWith("/access") &&
      response.status() === 200,
  );
  await share.getByRole("button", { name: "Save Invites", exact: true }).click();
  await saveInvites;
  await share.locator(".share-people li span", { hasText: EMAIL_B }).first().waitFor();
  await share.getByRole("button", { name: "Close", exact: true }).click();
  await share.waitFor({ state: "hidden" });
  await ownerPage.close();

  const pageB = await state.contextB.newPage();
  pageB.setDefaultTimeout(10000);
  const watchB = watchErrors(pageB);
  await pageB.goto(`${BASE}/share/${shareId}`);
  await pageB.getByRole("heading", { level: 1, name: HERO_NAME }).waitFor();
  assert.equal(await pageB.locator('main[data-readonly="true"]').count(), 1);
  assert.equal(await pageB.getByText("Edit Hero", { exact: true }).count(), 0);
  assert.equal(await pageB.getByText("Save Hero", { exact: true }).count(), 0);
  assert.equal(
    await pageB.evaluate(
      () =>
        [...document.querySelectorAll("main textarea, main input, main select")]
          .filter((el) => !el.readOnly && !el.disabled).length,
    ),
    0,
    "granted viewer must not have editable fields",
  );

  await pageB.goto(`${BASE}/hero-editor`);
  await pageB.getByLabel("Hero Name").waitFor();
  const manage = await openManage(pageB);
  const sharedHeading = manage.getByRole("heading", { name: "Shared with me" });
  await sharedHeading.waitFor();
  await manage.getByRole("heading", { level: 3, name: HERO_NAME }).waitFor();
  const viewLink = manage.getByRole("link", { name: "View Shared Sheet" }).first();
  assert.equal(await viewLink.getAttribute("href"), `/share/${shareId}`);
  await pageB.keyboard.press("Escape");
  await manage.waitFor({ state: "hidden" });
  assertCleanErrors(watchB, "granted viewer");
  await pageB.close();

  const revoke = await apiJson(state.contextA, `/api/sheets/${state.sheetId}/access`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    data: { revokeUserIds: [state.userB.id] },
  });
  assert.equal(revoke.response.status(), 200);
  assert.deepEqual(revoke.body.grants, []);

  const afterRevoke = await state.contextB.newPage();
  afterRevoke.setDefaultTimeout(10000);
  await afterRevoke.goto(`${BASE}/share/${shareId}`);
  await afterRevoke
    .getByRole("heading", { level: 1, name: "Sheet not available" })
    .waitFor();
  await afterRevoke.close();
});

await check("7: local hero auto-import on sign-in migrates to cloud", async () => {
  const raw = await state.contextA.request.get(`${BASE}/api/sheets/${state.sheetId}`);
  assert.equal(raw.status(), 200);
  const draft = JSON.parse(await raw.text());
  const migrationId = crypto.randomUUID();
  const migrationName = `Migrated Hero ${STAMP}`;
  draft.id = migrationId;
  draft.name = migrationName;
  draft.modifiedAt = new Date().toISOString();
  const key = `legends-rise:hero:${migrationId}`;
  const seed = JSON.stringify(draft);

  const context = await newContext("userC");
  await context.addInitScript(
    ({ seedKey, seedValue }) => {
      try {
        if (sessionStorage.getItem("cloud-check-seeded")) return;
        sessionStorage.setItem("cloud-check-seeded", "1");
        localStorage.setItem(seedKey, seedValue);
      } catch {
        // Storage unavailable.
      }
    },
    { seedKey: key, seedValue: seed },
  );
  await signIn(context, { name: "User C", email: EMAIL_C });
  state.contextC = context;
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  await page.goto(`${BASE}/hero-editor`);
  await page.getByLabel("Hero Name").waitFor();
  await poll(
    async () => (await page.evaluate((k) => localStorage.getItem(k), key)) === null,
    { label: "local hero key removed after upload" },
  );

  const manage = await openManage(page);
  await manage.getByRole("heading", { level: 3, name: migrationName }).waitFor();
  const listed = await apiJson(context, "/api/sheets");
  assert.equal(listed.response.status(), 200);
  const row = listed.body.sheets.find((sheet) => sheet.id === migrationId);
  assert.ok(row, `GET /api/sheets for C missing ${migrationId}: ${listed.text}`);
  assert.equal(row.title, migrationName);
  await page.close();
});

await check("8: signed-out editor regression uses localStorage unchanged", async () => {
  const raw = await state.contextA.request.get(`${BASE}/api/sheets/${state.sheetId}`);
  assert.equal(raw.status(), 200);
  const draft = JSON.parse(await raw.text());
  const localId = crypto.randomUUID();
  const initialName = `Local Seed ${STAMP}`;
  draft.id = localId;
  draft.name = initialName;
  draft.modifiedAt = new Date().toISOString();
  const key = `legends-rise:hero:${localId}`;
  const seed = JSON.stringify(draft);

  const context = await newContext("signed-out-regression");
  await context.addInitScript(
    ({ seedKey, seedValue }) => {
      try {
        if (sessionStorage.getItem("local-check-seeded")) return;
        sessionStorage.setItem("local-check-seeded", "1");
        localStorage.setItem(seedKey, seedValue);
      } catch {
        // Storage unavailable.
      }
    },
    { seedKey: key, seedValue: seed },
  );
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const watch = watchErrors(page);
  await page.goto(`${BASE}/hero-editor?hero=${localId}`);
  await page.getByLabel("Hero Name").waitFor();
  await poll(
    async () => (await page.getByLabel("Hero Name").inputValue()) === initialName,
    { label: "local hero loaded from localStorage" },
  );
  const editedName = `Local Edited ${STAMP}`;
  await page.getByLabel("Hero Name").fill(editedName);
  await poll(
    async () => {
      const stored = await page.evaluate((k) => localStorage.getItem(k), key);
      return stored && JSON.parse(stored).name === editedName;
    },
    { label: "local hero edit persisted" },
  );
  const manage = await openManage(page);
  await manage.getByText("Heroes saved in this browser.").waitFor();
  await manage.getByRole("heading", { level: 3, name: editedName }).waitFor();
  assertCleanErrors(watch, "signed-out editor");
  await page.close();
});

await check("9: viewports 320/375/1280 overflow, share dialog, Navigation account", async () => {
  const shareId = state.shareId;
  const pub = await apiJson(state.contextA, `/api/sheets/${state.sheetId}/access`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    data: { public: true },
  });
  assert.equal(pub.response.status(), 200);

  const editorPage = await state.contextA.newPage();
  editorPage.setDefaultTimeout(10000);
  const publicPage = await state.signedOutContext.newPage();
  publicPage.setDefaultTimeout(10000);

  for (const width of [320, 375, 1280]) {
    await editorPage.setViewportSize({ width, height: 900 });
    await editorPage.goto(`${BASE}/hero-editor?hero=${state.sheetId}`);
    await editorPage.getByLabel("Hero Name").waitFor();
    const editorOverflow = await editorPage.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    assert.ok(
      editorOverflow.scrollWidth <= editorOverflow.innerWidth + 1,
      `editor overflow at ${width}: ${JSON.stringify(editorOverflow)}`,
    );

    await publicPage.setViewportSize({ width, height: 900 });
    await publicPage.goto(`${BASE}/share/${shareId}`);
    await publicPage.getByRole("heading", { level: 1, name: HERO_NAME }).waitFor();
    const shareOverflow = await publicPage.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    assert.ok(
      shareOverflow.scrollWidth <= shareOverflow.innerWidth + 1,
      `public share overflow at ${width}: ${JSON.stringify(shareOverflow)}`,
    );
  }

  // Share dialog fits at 320.
  await editorPage.setViewportSize({ width: 320, height: 900 });
  await editorPage.goto(`${BASE}/hero-editor?hero=${state.sheetId}`);
  await editorPage.getByLabel("Hero Name").waitFor();
  await openManage(editorPage);
  const shareDialog = await openShareDialog(editorPage, HERO_NAME);
  const fit = await shareDialog.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return {
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
      left: rect.left,
      right: rect.right,
      innerWidth: window.innerWidth,
    };
  });
  assert.ok(
    fit.scrollWidth <= fit.clientWidth + 1,
    `share dialog horizontal overflow at 320: ${JSON.stringify(fit)}`,
  );
  assert.ok(
    fit.left >= -1 && fit.right <= fit.innerWidth + 1,
    `share dialog extends past viewport at 320: ${JSON.stringify(fit)}`,
  );
  await shareDialog.getByRole("button", { name: "Close", exact: true }).click();
  await editorPage.keyboard.press("Escape");

  // Navigation account control: mobile menu at 320, inline at 1280 (>= 1240px breakpoint).
  const navPage = await state.contextA.newPage();
  navPage.setDefaultTimeout(10000);
  await navPage.setViewportSize({ width: 320, height: 900 });
  await navPage.goto(`${BASE}/hero-editor?hero=${state.sheetId}`);
  await navPage.getByLabel("Hero Name").waitFor();
  const accountEmail = navPage.locator(".account-email");
  assert.equal(await accountEmail.isVisible(), false, "account hidden in closed mobile menu");
  await navPage.getByRole("button", { name: "Open menu" }).click();
  await accountEmail.waitFor({ state: "visible" });
  const signOut = navPage.getByRole("button", { name: "Sign Out", exact: true });
  await signOut.waitFor({ state: "visible" });
  assert.equal(await accountEmail.innerText(), EMAIL_A);
  const mobileBox = await signOut.boundingBox();
  assert.ok(mobileBox && mobileBox.x >= 0 && mobileBox.x + mobileBox.width <= 320 + 1);
  await navPage.getByRole("button", { name: "Close menu" }).click();

  await navPage.setViewportSize({ width: 1280, height: 900 });
  await navPage.goto(`${BASE}/hero-editor?hero=${state.sheetId}`);
  await navPage.getByLabel("Hero Name").waitFor();
  await accountEmail.waitFor({ state: "visible" });
  await signOut.waitFor({ state: "visible" });
  assert.equal(await accountEmail.innerText(), EMAIL_A);
  assert.equal(
    await navPage.locator(".menu-toggle").isVisible(),
    false,
    "desktop navigation (>= 1240px) should not show the mobile menu toggle",
  );
  const desktopBox = await signOut.boundingBox();
  assert.ok(desktopBox && desktopBox.x >= 0 && desktopBox.x + desktopBox.width <= 1280 + 1);
  const navOverflow = await navPage.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  assert.ok(
    navOverflow.scrollWidth <= navOverflow.innerWidth + 1,
    `desktop nav overflow: ${JSON.stringify(navOverflow)}`,
  );
  await navPage.close();
  await editorPage.close();
  await publicPage.close();
});

  }
  console.log(`RESULT: ${passed} passed, ${failed} failed`);
  exitCode = failed === 0 ? 0 : 1;
} catch (error) {
  failed += 1;
  console.log(`FAIL fatal: ${error instanceof Error ? error.stack || error.message : String(error)}`);
  console.log(`RESULT: ${passed} passed, ${failed} failed`);
  exitCode = 1;
} finally {
  await stopServers();
}
console.log(`exit ${exitCode}`);
process.exit(exitCode);
