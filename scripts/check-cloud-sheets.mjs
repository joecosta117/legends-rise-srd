// Compact mocked cloud browser smoke.
// Usage: node scripts/check-cloud-sheets.mjs "$BUILD_DIR"
// Real API contracts are covered in tests/integration; this checks the UI flow:
// manual Save/no autosave, opt-in local copy with retention, portrait staging,
// signed-out data-URL handling, and a read-only shared view.

import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { createHash, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { preview } from "vite";

const OUT_DIR = process.argv[2] || "dist";
const STAMP = Date.now().toString(36);
const PNG = await readFile("src/assets/fortune-icon-v2.png");
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({ channel: "chrome" });
const site = await preview({
  build: { outDir: OUT_DIR },
  preview: { host: "127.0.0.1", port: 4519 },
});
const base = site.resolvedUrls.local[0].replace(/\/$/, "");
const origin = new URL(base).origin;
const contexts = [];

const accountA = { id: `a-${STAMP}`, name: "User A", email: `a+${STAMP}@test.local` };
const accountB = { id: `b-${STAMP}`, name: "User B", email: `b+${STAMP}@test.local` };
const accounts = new Map([[accountA.id, accountA], [accountB.id, accountB]]);
const sheets = new Map();
const arts = new Map();
const requests = [];
const violations = [];
const external = [];

const json = (status, value) => ({ status, headers: { "Content-Type": "application/json" }, body: JSON.stringify(value) });
const notFound = () => json(404, { error: "not_found" });
const portraitOf = (draft) => (draft.sheet !== undefined ? draft.sheet?.portrait : draft.portrait);
const newShareId = () => randomBytes(9).toString("base64url");
const findShare = (id) => [...sheets.values()].find((s) => s.shareId === id);
const accessView = (r) => ({
  shareId: r.shareId, public: r.public, invites: [...r.invites],
  grants: [...r.grants].map(([userId, email]) => ({ userId, email })),
});
const allowed = (r, account) =>
  r.public || (!!account && (r.ownerId === account.id || r.grants.has(account.id) || r.invites.has(account.email.toLowerCase())));
function claim(r, account) {
  const email = account?.email.toLowerCase();
  if (email && r.invites.has(email)) {
    r.invites.delete(email);
    r.grants.set(account.id, email);
  }
}
function parseDraft(raw, id) {
  let draft = null;
  try { draft = JSON.parse(raw); } catch {}
  if (!draft || typeof draft !== "object" || Array.isArray(draft) || draft.id !== id || draft.version !== 1) {
    violations.push(`plain draft body required for ${id}`);
    return null;
  }
  if (String(portraitOf(draft) || "").startsWith("data:"))
    violations.push(`cloud draft stored a data URL portrait for ${id}`);
  return draft;
}
async function handle(request, url, auth) {
  const method = request.method();
  const path = url.pathname;
  const headers = request.headers();
  const buffer = request.postDataBuffer();
  const text = buffer ? buffer.toString("utf8") : "";
  const entry = { method, path, headers, text, accountId: auth.accountId };
  requests.push(entry);
  if (path === "/api/auth/get-session")
    return json(200, auth.accountId ? { user: accounts.get(auth.accountId) } : null);
  const account = auth.accountId ? accounts.get(auth.accountId) : null;
  const mutation = (method === "POST" || method === "PUT" || method === "DELETE") && path.startsWith("/api/sheets");
  if (mutation && headers["x-account-id"] !== auth.accountId) {
    violations.push(`missing X-Account-Id on ${method} ${path}`);
    return json(401, { error: "unauthorized" });
  }
  const body = () => { try { return JSON.parse(text); } catch { return {}; } };
  if (path === "/api/sheets" && method === "GET") {
    if (!account) return json(401, { error: "unauthorized" });
    return json(200, { sheets: [...sheets.values()].filter((s) => s.ownerId === account.id).map((s) => ({
      id: s.id, title: s.draft.name.trim() || "Unnamed Hero", updatedAt: s.draft.modifiedAt || s.updatedAt, public: s.public, shareId: s.shareId,
    })) });
  }
  if (path === "/api/sheets/shared" && method === "GET") {
    if (!account) return json(401, { error: "unauthorized" });
    const rows = [];
    for (const r of sheets.values()) {
      if (r.ownerId === account.id) continue;
      claim(r, account);
      if (r.grants.has(account.id)) rows.push({ shareId: r.shareId, title: r.draft.name, updatedAt: r.updatedAt });
    }
    return json(200, { sheets: rows });
  }
  const shareArt = /^\/api\/share\/([^/]+)\/art\/([^/]+)$/.exec(path);
  if (shareArt && method === "GET") {
    const r = findShare(shareArt[1]);
    if (r) claim(r, account);
    if (!r || !allowed(r, account)) return notFound();
    const version = decodeURIComponent(shareArt[2]);
    if (portraitOf(r.draft) !== `art:${version}`) return notFound();
    const item = arts.get(`${r.ownerId}/${r.id}/${version}`);
    return item ? { status: 200, headers: { "Content-Type": item.type }, body: item.bytes } : notFound();
  }
  const share = /^\/api\/share\/([^/]+)$/.exec(path);
  if (share && method === "GET") {
    const r = findShare(share[1]);
    if (r) claim(r, account);
    if (!r || !allowed(r, account)) return notFound();
    return json(200, { shareId: r.shareId, title: r.draft.name, canEdit: false, sheet: r.draft });
  }
  const invites = /^\/api\/sheets\/([^/]+)\/access\/invites$/.exec(path);
  if (invites && (method === "POST" || method === "DELETE")) {
    const r = sheets.get(invites[1]);
    if (!r || r.ownerId !== account?.id) return notFound();
    const email = String(body().email || "").trim().toLowerCase();
    if (!email) return json(400, { error: "bad_request" });
    if (method === "POST") r.invites.add(email);
    else {
      r.invites.delete(email);
      for (const [id, granted] of r.grants) if (granted === email) r.grants.delete(id);
    }
    return json(200, accessView(r));
  }
  const access = /^\/api\/sheets\/([^/]+)\/access$/.exec(path);
  if (access) {
    const r = sheets.get(access[1]);
    if (!r || r.ownerId !== account?.id) return notFound();
    if (method === "GET") return json(200, accessView(r));
    if (method === "PUT") {
      const patch = body();
      if (typeof patch.public === "boolean") r.public = patch.public;
      if (patch.rotateShareLink === true) r.shareId = newShareId();
      return json(200, accessView(r));
    }
  }
  const art = /^\/api\/sheets\/([^/]+)\/art(?:\/([^/]+))?$/.exec(path);
  if (art) {
    if (!account) return json(401, { error: "unauthorized" });
    const r = sheets.get(art[1]);
    if (r && r.ownerId !== account.id) return notFound();
    if (method === "POST" && !art[2]) {
      const type = (headers["content-type"] || "").split(";")[0];
      if (!/^image\/(webp|jpeg|png|gif)$/.test(type) || !buffer?.length) {
        violations.push(`invalid art upload for ${art[1]}`);
        return json(400, { error: "bad_request" });
      }
      const ext = type === "image/jpeg" ? "jpg" : type.split("/")[1];
      const version = `${createHash("sha256").update(buffer).digest("hex").slice(0, 8)}.${ext}`;
      arts.set(`${account.id}/${art[1]}/${version}`, { bytes: buffer, type });
      return json(200, { portrait: `art:${version}` });
    }
    if (method === "GET") {
      const version = decodeURIComponent(art[2] || url.searchParams.get("version") || "");
      const item = arts.get(`${account.id}/${art[1]}/${version}`);
      return item ? { status: 200, headers: { "Content-Type": item.type }, body: item.bytes } : notFound();
    }
  }
  const sheet = /^\/api\/sheets\/([^/]+)$/.exec(path);
  if (sheet) {
    const id = decodeURIComponent(sheet[1]);
    const r = sheets.get(id);
    if (method === "GET") {
      if (!account) return json(401, { error: "unauthorized" });
      return r && r.ownerId === account.id ? json(200, r.draft) : notFound();
    }
    if (!account) return json(401, { error: "unauthorized" });
    if (r && r.ownerId !== account.id) return notFound();
    if (method === "POST" || method === "PUT") {
      if (method === "POST" && r) return json(200, { id, shareId: r.shareId });
      if (method === "PUT" && !r) return notFound();
      const draft = parseDraft(text, id);
      if (!draft) return json(400, { error: "bad_request" });
      const record = r || {
        id,
        ownerId: account.id,
        shareId: newShareId(),
        public: false,
        invites: new Set(),
        grants: new Map(),
      };
      record.draft = draft;
      record.updatedAt = new Date().toISOString();
      sheets.set(id, record);
      return json(200, { id, shareId: record.shareId });
    }
    if (method === "DELETE") {
      if (!r) return notFound();
      sheets.delete(id);
      return json(200, { ok: true });
    }
  }
  return notFound();
}

async function newContext(account = null, seed) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  contexts.push(context);
  if (seed) {
    await context.addInitScript(({ key, value }) => {
      if (!sessionStorage.getItem("seeded")) {
        sessionStorage.setItem("seeded", "1");
        localStorage.setItem(key, value);
      }
    }, seed);
  }
  const auth = { accountId: account?.id ?? null };
  await context.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin) {
      external.push(request.url());
      return route.abort();
    }
    if (!url.pathname.startsWith("/api/")) return route.continue();
    return route.fulfill(await handle(request, url, auth));
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on("pageerror", (error) => violations.push(error.message));
  return { context, page };
}
const mutations = () =>
  requests.filter((r) => ["POST", "PUT", "DELETE"].includes(r.method) && r.path.startsWith("/api/"));

let failed = false;
try {
  // Account A with one unchanged local hero: signing in leaves it local.
  const localName = `Local Copy ${STAMP}`;
  const localId = crypto.randomUUID();
  const localDraft = {
    version: 1, id: localId, name: localName, level: 1, notes: {}, sources: [], overrides: {}, modifiedAt: new Date().toISOString(),
    state: { hp: 0, temporaryHP: 0, recoveries: 0, heroPoints: 0, extras: {}, gold: 0, aligned: [], backstory: "", campaignNotes: "", miscellaneousGear: "", expended: [] },
  };
  const localKey = `legends-rise:hero:${localId}`;
  const localSeed = JSON.stringify(localDraft);
  const { page } = await newContext(accountA, { key: localKey, value: localSeed });
  await page.goto(`${base}/hero-editor`);
  await page.getByLabel("Hero Name").waitFor();
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), localKey), localSeed);
  assert.equal(mutations().length, 0, "signing in must not auto-upload local heroes");

  // Manual cloud Save: no request while editing, POST create, Saved! after ack.
  const heroName = `Cloud Hero ${STAMP}`;
  await page.getByLabel("Hero Name").fill(heroName);
  assert.equal(mutations().length, 0, "editing must not autosave to the network");
  const created = page.waitForResponse(
    (r) => r.request().method() === "POST" && /^\/api\/sheets\/[0-9a-f-]+$/.test(new URL(r.url()).pathname),
  );
  await page.getByRole("button", { name: "Save Hero", exact: true }).click();
  assert.equal((await created).status(), 200);
  await page.getByRole("button", { name: "Saved!", exact: true }).waitFor();
  const create = requests.findLast((r) => r.method === "POST" && /^\/api\/sheets\/[0-9a-f-]+$/.test(r.path));
  const sheetId = decodeURIComponent(create.path.split("/").pop());
  assert.equal(create.headers["x-account-id"], accountA.id);
  assert.equal(JSON.parse(create.text).id, sheetId);
  assert.equal(JSON.parse(create.text).name, heroName);
  await page.waitForURL((url) => url.searchParams.get("hero") === sheetId);
  assert.equal(
    await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("legends-rise:hero:")).length),
    1,
    "cloud save must not add browser hero keys",
  );

  // Portrait: Use Portrait posts binary art; Save Hero stores the art token.
  const artUpload = page.waitForResponse(
    (r) => r.request().method() === "POST" && new URL(r.url()).pathname === `/api/sheets/${sheetId}/art`,
  );
  await page.locator('.portrait-editor input[type="file"]').setInputFiles({ name: "portrait.png", mimeType: "image/png", buffer: PNG });
  const adjust = page.getByRole("dialog", { name: "Adjust Portrait" });
  await adjust.waitFor();
  await adjust.getByRole("button", { name: "Use Portrait", exact: true }).click();
  assert.equal((await artUpload).status(), 200);
  await page.waitForFunction(() => { const img = document.querySelector("img.portrait"); return img && img.naturalWidth > 0 && img.getAttribute("src"); });
  assert.equal(sheets.get(sheetId).draft.portrait, undefined, "draft saves only on Save Hero");
  const artEntry = requests.findLast((r) => r.method === "POST" && r.path.endsWith("/art"));
  assert.equal(artEntry.headers["x-account-id"], accountA.id);
  const artKey = [...arts.keys()].find((k) => k.startsWith(`${accountA.id}/${sheetId}/`));
  const token = artKey.split("/").pop();
  assert.ok(arts.get(artKey).bytes.length > 0, "art upload body was empty");
  assert.match(token, /^[a-f0-9]{8}\.(webp|png|jpg|gif)$/);
  const put = page.waitForResponse(
    (r) => r.request().method() === "PUT" && new URL(r.url()).pathname === `/api/sheets/${sheetId}`,
  );
  await page.getByRole("button", { name: "Save Hero", exact: true }).click();
  assert.equal((await put).status(), 200);
  await page.getByRole("button", { name: "Saved!", exact: true }).waitFor();
  assert.equal(sheets.get(sheetId).draft.portrait, `art:${token}`);
  assert(
    requests.some((r) => r.method === "GET" && r.path === `/api/sheets/${sheetId}/art/${token}`),
    "owner art must be fetched by version",
  );

  // Opt-in local copy: destination/retention copy, original stays in browser.
  await page.getByRole("button", { name: "Manage Heroes", exact: true }).click();
  const manage = page.getByRole("dialog", { name: "Manage Heroes" });
  await manage.getByRole("heading", { name: "Local Heroes" }).waitFor();
  const noteText = await manage.locator(".local-copy-offers p").innerText();
  assert.match(noteText, /Destination account:/);
  assert.ok(noteText.includes(accountA.email), `copy destination missing account: ${noteText}`);
  assert.match(noteText, /stay here/i);
  const copyPost = page.waitForResponse(
    (r) => r.request().method() === "POST" && /^\/api\/sheets\/[0-9a-f-]+$/.test(new URL(r.url()).pathname),
  );
  await manage.getByRole("group", { name: localName, exact: true }).getByRole("button", { name: "Copy", exact: true }).click();
  assert.equal((await copyPost).status(), 200);
  await manage.getByText(new RegExp(`Copied .* to ${accountA.email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`)).waitFor();
  assert(
    [...sheets.values()].some((s) => s.ownerId === accountA.id && s.draft.name === localName),
    "opted-in copy missing from account",
  );
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), localKey), localSeed);
  await manage.getByRole("button", { name: "Close", exact: true }).click();
  await manage.waitFor({ state: "hidden" });

  // Share UI + public read-only viewer with share art.
  await page.getByRole("button", { name: "Manage Heroes", exact: true }).click();
  const manage2 = page.getByRole("dialog", { name: "Manage Heroes" });
  await manage2.getByRole("group", { name: heroName, exact: true }).getByRole("button", { name: "Share", exact: true }).click();
  const share = page.getByRole("dialog", { name: "Share Hero" });
  await share.waitFor();
  const link = share.getByRole("textbox", { name: "Share link" });
  await page.waitForFunction(() => /\/share\/[A-Za-z0-9_-]{12}$/.test(document.querySelector('dialog input[aria-label="Share link"]')?.value || ""));
  const publicShareId = (await link.inputValue()).match(/\/share\/([A-Za-z0-9_-]{12})$/)[1];
  const publicPut = page.waitForResponse((r) => r.request().method() === "PUT" && r.url().endsWith(`/api/sheets/${sheetId}/access`));
  await share.getByRole("checkbox", { name: "Anyone with the link can view" }).click();
  assert.equal((await publicPut).status(), 200);
  await share.getByLabel("Invite Email").fill(accountB.email);
  const invitePost = page.waitForResponse((r) => r.request().method() === "POST" && r.url().endsWith(`/api/sheets/${sheetId}/access/invites`));
  await share.getByRole("button", { name: "Invite", exact: true }).click();
  assert.equal((await invitePost).status(), 200);
  assert.deepEqual(JSON.parse(requests.findLast((r) => r.path.endsWith("/access/invites")).text), { email: accountB.email });

  const viewer = await newContext();
  const shareArt = viewer.page.waitForResponse(
    (r) => r.request().method() === "GET" && new URL(r.url()).pathname === `/api/share/${publicShareId}/art/${token}`,
  );
  await viewer.page.goto(`${base}/share/${publicShareId}`);
  assert.equal((await shareArt).status(), 200);
  await viewer.page.getByRole("heading", { level: 1, name: heroName }).waitFor();
  await viewer.page.waitForFunction(() => { const img = document.querySelector("main.sheet img.portrait"); return img && img.naturalWidth > 0; });
  assert.equal(await viewer.page.locator('main[data-readonly="true"]').count(), 1);
  for (const label of ["Edit Hero", "Save Hero", "Export JSON"])
    assert.equal(await viewer.page.getByText(label, { exact: true }).count(), 0);
  assert.equal(
    await viewer.page.evaluate(() => [...document.querySelectorAll("main input, main textarea, main select")].filter((el) => !el.readOnly && !el.disabled).length),
    0,
  );

  // Signed-out legacy data URLs are ignored in editor and play sheet; export keeps exact bytes.
  const legacyId = crypto.randomUUID();
  const dataUrl = `data:image/png;base64,${PNG.toString("base64")}`;
  const legacyKey = `legends-rise:hero:${legacyId}`;
  const legacySeed = JSON.stringify({ ...localDraft, id: legacyId, name: `Legacy ${STAMP}`, portrait: dataUrl });
  const legacy = await newContext(null, { key: legacyKey, value: legacySeed });
  await legacy.page.goto(`${base}/hero-editor?hero=${legacyId}`);
  await legacy.page.getByLabel("Hero Name").waitFor();
  const editor = legacy.page.locator(".portrait-editor");
  await editor.getByText("Sign in to add a portrait to your hero.", { exact: true }).waitFor();
  await editor.locator("svg.portrait").waitFor();
  assert.equal(await editor.locator("img.portrait").count(), 0);
  assert.equal(await editor.locator('input[type="file"]').count(), 0);
  const [download] = await Promise.all([
    legacy.page.waitForEvent("download"),
    legacy.page.getByRole("button", { name: "Export JSON", exact: true }).click(),
  ]);
  assert.equal(JSON.parse(await readFile(await download.path(), "utf8")).portrait, dataUrl);
  await legacy.page.getByRole("link", { name: "Open Sheet", exact: true }).click();
  await legacy.page.locator(".sheet").waitFor();
  assert.equal(await legacy.page.locator(".sheet img.portrait").count(), 0);
  await legacy.page.locator(".sheet svg.portrait").waitFor();
  assert.equal(await legacy.page.evaluate((k) => localStorage.getItem(k), legacyKey), legacySeed);
  assert.deepEqual(external, []);
  assert.deepEqual(violations, []);
  console.log("cloud browser smoke passed");
} catch (error) {
  failed = true;
  console.error(error instanceof Error ? error.stack || error.message : error);
} finally {
  for (const context of contexts) await context.close().catch(() => {});
  await browser.close().catch(() => {});
  await site.close().catch(() => {});
}
process.exit(failed ? 1 : 0);
