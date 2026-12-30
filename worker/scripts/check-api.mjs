#!/usr/bin/env node
// End-to-end HTTP contract check for the Legends Rise Worker API.
// Requires a locally running worker with ENABLE_TEST_AUTH=1 (BetterAuth email/password
// test seam) and a fresh/reset database.
//
// Usage:
//   node scripts/check-api.mjs
//   BASE_URL=http://127.0.0.1:8787 node scripts/check-api.mjs

const BASE_URL = (process.env.BASE_URL || "http://127.0.0.1:8787").replace(/\/+$/, "");
const TRUSTED_ORIGIN = "http://localhost:5173";
const PASSWORD = "test-password-123";
const NOT_FOUND_BODY = '{"error":"not_found"}';
const UNAUTHORIZED_BODY = '{"error":"unauthorized"}';
const CONFLICT_BODY = '{"error":"conflict"}';
const TOO_LARGE_BODY = '{"error":"too_large"}';

class CookieJar {
  constructor() {
    this.cookies = new Map();
  }

  store(res) {
    const headers = typeof res.headers.getSetCookie === "function"
      ? res.headers.getSetCookie()
      : (res.headers.get("set-cookie") ? [res.headers.get("set-cookie")] : []);
    for (const header of headers) {
      const [pair, ...attrs] = header.split(";");
      const eq = pair.indexOf("=");
      if (eq <= 0) continue;
      const name = pair.slice(0, eq).trim();
      const value = pair.slice(eq + 1).trim();
      const expired = attrs.some((a) => {
        const lower = a.trim().toLowerCase();
        if (lower === "max-age=0") return true;
        if (lower.startsWith("max-age=")) {
          const n = Number(lower.slice("max-age=".length));
          return Number.isFinite(n) && n <= 0;
        }
        return false;
      });
      if (value === "" || expired) this.cookies.delete(name);
      else this.cookies.set(name, value);
    }
  }

  header() {
    return [...this.cookies.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
  }
}

function preview(value, max = 220) {
  const s = String(value ?? "").replace(/\s+/g, " ").trim();
  return s.length > max ? `${s.slice(0, max)}...` : s;
}

function expect(cond, message) {
  if (!cond) throw new Error(message);
}

function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.keys(value).sort().map((k) => [k, stable(value[k])]));
  }
  return value;
}

function jsonEqual(a, b) {
  return JSON.stringify(stable(a)) === JSON.stringify(stable(b));
}

function parseJson(text, label) {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`${label}: expected JSON, got ${preview(text)}`);
  }
}

function expectBody(text, expected, label) {
  const parsed = parseJson(text, label);
  expect(jsonEqual(parsed, expected), `${label}: expected body ${preview(JSON.stringify(expected))}, got ${preview(text)}`);
}

function expectStatus(res, status, label, text) {
  if (res.status !== status) {
    throw new Error(`${label}: expected ${status}, got ${res.status} body=${preview(text)}`);
  }
}

async function request(path, { jar = null, method = "GET", headers = {}, body = null, origin = false } = {}) {
  const h = new Headers(headers);
  if (origin) h.set("Origin", TRUSTED_ORIGIN);
  if (jar) {
    const cookie = jar.header();
    if (cookie) h.set("Cookie", cookie);
  }
  const res = await fetch(`${BASE_URL}${path}`, { method, headers: h, body, redirect: "manual" });
  if (jar) jar.store(res);
  return res;
}

async function requestText(path, options = {}) {
  const res = await request(path, options);
  const text = await res.text();
  return { res, text };
}

const state = {
  jarA: new CookieJar(),
  jarB: new CookieJar(),
  userAId: null,
  userBId: null,
  uuid1: crypto.randomUUID(),
  unknownUuid: crypto.randomUUID(),
  body1: null,
  body2: null,
  etag1: null,
  etag2: null,
  shareId: null,
  newShareId: null,
  art: null,
  artVersion: null,
  artEtag: null,
};

state.body1 = JSON.stringify({ id: state.uuid1, name: "Sheet One", version: 1 });
state.body2 = JSON.stringify({ id: state.uuid1, name: "Sheet One", version: 1, notes: "revised" });
state.art = Buffer.concat([
  Buffer.from("RIFF"),
  Buffer.from([0x10, 0x00, 0x00, 0x00]),
  Buffer.from("WEBP"),
  Buffer.from("VP8L-fake-payload"),
]);

let passed = 0;
let failed = 0;

async function check(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`PASS ${name}`);
  } catch (error) {
    failed += 1;
    const cause = error && typeof error === "object" && error.cause ? ` (${error.cause.code || error.cause.message || error.cause})` : "";
    const detail = preview(error instanceof Error ? `${error.message}${cause}` : String(error), 400);
    console.log(`FAIL ${name}: ${detail}`);
  }
}

async function authenticate(jar, label, name, email) {
  const signUp = await request("/api/auth/sign-up/email", {
    jar,
    method: "POST",
    origin: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password: PASSWORD }),
  });
  await signUp.text();

  const signIn = await requestText("/api/auth/sign-in/email", {
    jar,
    method: "POST",
    origin: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: PASSWORD }),
  });
  expectStatus(signIn.res, 200, `${label} sign-in`, signIn.text);

  const session = await requestText("/api/auth/get-session", { jar });
  expectStatus(session.res, 200, `${label} get-session`, session.text);
  const parsed = parseJson(session.text, `${label} get-session`);
  const id = parsed?.user?.id;
  expect(typeof id === "string" && id.length > 0, `${label} get-session: missing user.id in ${preview(session.text)}`);
  return id;
}

function expectNotFound(res, text, label) {
  expectStatus(res, 404, label, text);
  expect(text === NOT_FOUND_BODY, `${label}: expected ${NOT_FOUND_BODY}, got ${preview(text)}`);
}

// a. Health
await check("a: GET /api/health -> 200 {ok:true}", async () => {
  const { res, text } = await requestText("/api/health");
  expectStatus(res, 200, "health", text);
  expectBody(text, { ok: true }, "health");
});

// b. Unauthenticated owner routes
await check("b: unauthenticated owner routes -> 401 identical body", async () => {
  const cases = [
    ["GET /api/sheets", "/api/sheets", { method: "GET" }],
    ["PUT /api/sheets/x", "/api/sheets/x", { method: "PUT", headers: { "Content-Type": "application/json" }, body: state.body1 }],
    ["DELETE /api/sheets/x", "/api/sheets/x", { method: "DELETE" }],
    ["GET /api/sheets/x", "/api/sheets/x", { method: "GET" }],
    ["GET /api/sheets/x/access", "/api/sheets/x/access", { method: "GET" }],
    ["PUT /api/sheets/x/art", "/api/sheets/x/art", { method: "PUT", headers: { "Content-Type": "image/webp" }, body: state.art }],
  ];
  const bodies = [];
  for (const [label, path, options] of cases) {
    const { res, text } = await requestText(path, options);
    expectStatus(res, 401, label, text);
    expect(text === UNAUTHORIZED_BODY, `${label}: expected ${UNAUTHORIZED_BODY}, got ${preview(text)}`);
    bodies.push(text);
  }
  expect(new Set(bodies).size === 1, `401 bodies differ: ${preview(JSON.stringify([...new Set(bodies)]))}`);
});

// c. Auth
await check("c: sign up + sign in A and B, get-session user ids", async () => {
  state.userAId = await authenticate(state.jarA, "A", "User A", "a@test.local");
  state.userBId = await authenticate(state.jarB, "B", "User B", "b@test.local");
  expect(state.userAId !== state.userBId, `A and B got the same user id ${state.userAId}`);
});

// d. Create sheet
await check("d: A PUT sheet -> etag/shareId, list, raw GET", async () => {
  const put = await requestText(`/api/sheets/${state.uuid1}`, {
    jar: state.jarA,
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: state.body1,
  });
  expectStatus(put.res, 200, "A PUT sheet", put.text);
  const created = parseJson(put.text, "A PUT sheet");
  expect(typeof created.etag === "string" && created.etag.length > 0, `PUT sheet: missing etag in ${preview(put.text)}`);
  expect(put.res.headers.get("etag") === created.etag, `PUT sheet: ETag header ${preview(put.res.headers.get("etag"))} != body etag ${preview(created.etag)}`);
  expect(typeof created.shareId === "string" && created.shareId.length === 12, `PUT sheet: shareId should be 12 chars, got ${preview(JSON.stringify(created.shareId))}`);
  state.etag1 = created.etag;

  const list = await requestText("/api/sheets", { jar: state.jarA });
  expectStatus(list.res, 200, "A GET /api/sheets", list.text);
  const listJson = parseJson(list.text, "A GET /api/sheets");
  expect(Array.isArray(listJson.sheets), `GET /api/sheets: missing sheets array in ${preview(list.text)}`);
  const row = listJson.sheets.find((s) => s && s.id === state.uuid1);
  expect(row, `GET /api/sheets: sheet ${state.uuid1} not listed in ${preview(list.text)}`);
  expect(row.title === "Sheet One", `GET /api/sheets: title expected "Sheet One", got ${preview(JSON.stringify(row.title))}`);
  expect(row.public === false, `GET /api/sheets: public expected false, got ${preview(JSON.stringify(row.public))}`);

  const got = await requestText(`/api/sheets/${state.uuid1}`, { jar: state.jarA });
  expectStatus(got.res, 200, "A GET sheet", got.text);
  expect(got.text === state.body1, `A GET sheet: raw body differs from saved JSON: ${preview(got.text)}`);
  expect(Boolean(got.res.headers.get("etag")), "A GET sheet: missing ETag header");
});

// e. If-Match
await check("e: If-Match wrong -> 412, correct -> 200 new etag, list still 1", async () => {
  expect(state.etag1, "missing etag from check d");
  const wrong = await requestText(`/api/sheets/${state.uuid1}`, {
    jar: state.jarA,
    method: "PUT",
    headers: { "Content-Type": "application/json", "If-Match": '"wrong"' },
    body: state.body2,
  });
  expectStatus(wrong.res, 412, "PUT sheet wrong If-Match", wrong.text);
  expect(wrong.text === CONFLICT_BODY, `PUT sheet wrong If-Match: expected ${CONFLICT_BODY}, got ${preview(wrong.text)}`);

  const right = await requestText(`/api/sheets/${state.uuid1}`, {
    jar: state.jarA,
    method: "PUT",
    headers: { "Content-Type": "application/json", "If-Match": state.etag1 },
    body: state.body2,
  });
  expectStatus(right.res, 200, "PUT sheet correct If-Match", right.text);
  const updated = parseJson(right.text, "PUT sheet correct If-Match");
  expect(typeof updated.etag === "string" && updated.etag.length > 0, `PUT sheet correct If-Match: missing etag in ${preview(right.text)}`);
  expect(updated.etag !== state.etag1, `PUT sheet correct If-Match: etag did not change (${preview(updated.etag)})`);
  state.etag2 = updated.etag;

  const list = await requestText("/api/sheets", { jar: state.jarA });
  expectStatus(list.res, 200, "A GET /api/sheets after update", list.text);
  const listJson = parseJson(list.text, "A GET /api/sheets after update");
  expect(Array.isArray(listJson.sheets) && listJson.sheets.length === 1, `GET /api/sheets: expected 1 row, got ${preview(list.text)}`);
});

// e2. Sheet size limit
await check("e2: ~1.5 MiB portrait sheet -> 200, >4 MiB sheet -> 413 too_large", async () => {
  expect(state.etag2, "missing etag from check e");
  const portrait = "data:image/webp;base64," + "A".repeat(1_500_000);
  const withPortrait = JSON.stringify({
    id: state.uuid1,
    name: "Sheet One",
    version: 1,
    notes: "revised",
    portrait,
  });
  const accepted = await requestText(`/api/sheets/${state.uuid1}`, {
    jar: state.jarA,
    method: "PUT",
    headers: { "Content-Type": "application/json", "If-Match": state.etag2 },
    body: withPortrait,
  });
  expectStatus(accepted.res, 200, "PUT sheet ~1.5 MiB portrait", accepted.text);
  const acceptedJson = parseJson(accepted.text, "PUT sheet ~1.5 MiB portrait");
  expect(typeof acceptedJson.etag === "string" && acceptedJson.etag.length > 0, `PUT sheet ~1.5 MiB portrait: missing etag in ${preview(accepted.text)}`);
  state.etag2 = acceptedJson.etag;

  const tooBigBody = JSON.stringify({
    id: state.uuid1,
    name: "Sheet One",
    version: 1,
    filler: "x".repeat(4 * 1024 * 1024 + 64 * 1024),
  });
  const tooBig = await requestText(`/api/sheets/${state.uuid1}`, {
    jar: state.jarA,
    method: "PUT",
    headers: { "Content-Type": "application/json", "If-Match": state.etag2 },
    body: tooBigBody,
  });
  expectStatus(tooBig.res, 413, "PUT sheet >4 MiB", tooBig.text);
  expect(tooBig.text === TOO_LARGE_BODY, `PUT sheet >4 MiB: expected ${TOO_LARGE_BODY}, got ${preview(tooBig.text)}`);
});

// f. Opaque 404
await check("f: opacity - non-owner, unknown, malformed ids all identical 404", async () => {
  const cases = [
    ["B GET sheet", `/api/sheets/${state.uuid1}`, { jar: state.jarB, method: "GET" }],
    ["B PUT sheet", `/api/sheets/${state.uuid1}`, { jar: state.jarB, method: "PUT", headers: { "Content-Type": "application/json" }, body: state.body2 }],
    ["B DELETE sheet", `/api/sheets/${state.uuid1}`, { jar: state.jarB, method: "DELETE" }],
    ["B GET access", `/api/sheets/${state.uuid1}/access`, { jar: state.jarB, method: "GET" }],
    ["A GET unknown uuid", `/api/sheets/${state.unknownUuid}`, { jar: state.jarA, method: "GET" }],
    ["A GET bad$id", "/api/sheets/bad$id", { jar: state.jarA, method: "GET" }],
  ];
  const bodies = [];
  for (const [label, path, options] of cases) {
    const { res, text } = await requestText(path, options);
    expectNotFound(res, text, label);
    bodies.push(text);
  }
  expect(new Set(bodies).size === 1, `404 bodies differ: ${preview(JSON.stringify([...new Set(bodies)]))}`);
});

// g. Share visibility
await check("g: public share visible anonymously, private share -> identical 404", async () => {
  const on = await requestText(`/api/sheets/${state.uuid1}/access`, {
    jar: state.jarA,
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ public: true }),
  });
  expectStatus(on.res, 200, "A PUT access public:true", on.text);
  const onJson = parseJson(on.text, "A PUT access public:true");
  expect(typeof onJson.shareId === "string" && onJson.shareId.length === 12, `access response: shareId should be 12 chars, got ${preview(JSON.stringify(onJson.shareId))}`);
  expect(onJson.public === true, `access response: public expected true, got ${preview(JSON.stringify(onJson.public))}`);
  expect(jsonEqual(onJson.invites, []), `access response: invites expected [], got ${preview(JSON.stringify(onJson.invites))}`);
  expect(jsonEqual(onJson.grants, []), `access response: grants expected [], got ${preview(JSON.stringify(onJson.grants))}`);
  state.shareId = onJson.shareId;

  const pub = await requestText(`/api/share/${state.shareId}`);
  expectStatus(pub.res, 200, "anonymous GET share", pub.text);
  const shared = parseJson(pub.text, "anonymous GET share");
  expect(shared.shareId === state.shareId, `share response: shareId mismatch in ${preview(pub.text)}`);
  expect(shared.title === "Sheet One", `share response: title expected "Sheet One", got ${preview(JSON.stringify(shared.title))}`);
  expect(shared.canEdit === false, `share response: canEdit expected false, got ${preview(JSON.stringify(shared.canEdit))}`);
  expect(shared.sheet && typeof shared.sheet === "object" && !Array.isArray(shared.sheet), `share response: missing sheet object in ${preview(pub.text)}`);
  expect(shared.sheet.id === state.uuid1, `share response: sheet.id mismatch in ${preview(pub.text)}`);

  const off = await requestText(`/api/sheets/${state.uuid1}/access`, {
    jar: state.jarA,
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ public: false }),
  });
  expectStatus(off.res, 200, "A PUT access public:false", off.text);

  const priv = await requestText(`/api/share/${state.shareId}`);
  expectNotFound(priv.res, priv.text, "anonymous GET private share");
  const unknown = await requestText("/api/share/AAAAAAAAAAAA");
  expectNotFound(unknown.res, unknown.text, "anonymous GET unknown share");
  expect(priv.text === unknown.text, `private vs unknown share bodies differ: ${preview(priv.text)} vs ${preview(unknown.text)}`);
});

// h. Grants, claim, revoke, rotate
await check("h: invite emails, claim, shared list, grants, revoke, rotate link", async () => {
  expect(state.shareId, "missing shareId from check g");
  expect(state.userBId, "missing user B id from check c");

  const invite = await requestText(`/api/sheets/${state.uuid1}/access`, {
    jar: state.jarA,
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ public: false, inviteEmails: ["B@Test.local ", "b@test.local", ""] }),
  });
  expectStatus(invite.res, 200, "A PUT access inviteEmails", invite.text);
  const inviteJson = parseJson(invite.text, "A PUT access inviteEmails");
  expect(jsonEqual(inviteJson.invites, ["b@test.local"]), `inviteEmails: expected ["b@test.local"], got ${preview(JSON.stringify(inviteJson.invites))}`);

  const view = await requestText(`/api/share/${state.shareId}`, { jar: state.jarB });
  expectStatus(view.res, 200, "B GET share after invite", view.text);
  const viewJson = parseJson(view.text, "B GET share after invite");
  expect(viewJson.canEdit === false, `B share view: canEdit expected false, got ${preview(JSON.stringify(viewJson.canEdit))}`);

  const sharedList = await requestText("/api/sheets/shared", { jar: state.jarB });
  expectStatus(sharedList.res, 200, "B GET /api/sheets/shared", sharedList.text);
  const sharedJson = parseJson(sharedList.text, "B GET /api/sheets/shared");
  expect(Array.isArray(sharedJson.sheets), `B shared list: missing sheets array in ${preview(sharedList.text)}`);
  const sharedRow = sharedJson.sheets.find((s) => s && s.shareId === state.shareId);
  expect(sharedRow, `B shared list: shareId ${state.shareId} missing in ${preview(sharedList.text)}`);
  expect(sharedRow.title === "Sheet One", `B shared list: title expected "Sheet One", got ${preview(JSON.stringify(sharedRow.title))}`);

  const access = await requestText(`/api/sheets/${state.uuid1}/access`, { jar: state.jarA });
  expectStatus(access.res, 200, "A GET access", access.text);
  const accessJson = parseJson(access.text, "A GET access");
  expect(Array.isArray(accessJson.grants) && accessJson.grants.length === 1, `A GET access: expected 1 grant, got ${preview(JSON.stringify(accessJson.grants))}`);
  const grant = accessJson.grants[0];
  expect(grant.userId === state.userBId, `A GET access: grant userId expected ${state.userBId}, got ${preview(JSON.stringify(grant.userId))}`);
  expect(grant.email === "b@test.local", `A GET access: grant email expected "b@test.local", got ${preview(JSON.stringify(grant.email))}`);
  expect(jsonEqual(accessJson.invites, []), `A GET access: invites expected [], got ${preview(JSON.stringify(accessJson.invites))}`);

  const revoke = await requestText(`/api/sheets/${state.uuid1}/access`, {
    jar: state.jarA,
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ revokeUserIds: [state.userBId] }),
  });
  expectStatus(revoke.res, 200, "A PUT access revokeUserIds", revoke.text);
  const revoked = await requestText(`/api/share/${state.shareId}`, { jar: state.jarB });
  expectNotFound(revoked.res, revoked.text, "B GET share after revoke");

  const rotate = await requestText(`/api/sheets/${state.uuid1}/access`, {
    jar: state.jarA,
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ public: true, rotateShareLink: true }),
  });
  expectStatus(rotate.res, 200, "A PUT access rotateShareLink", rotate.text);
  const rotateJson = parseJson(rotate.text, "A PUT access rotateShareLink");
  expect(typeof rotateJson.shareId === "string" && rotateJson.shareId.length === 12, `rotate: shareId should be 12 chars, got ${preview(JSON.stringify(rotateJson.shareId))}`);
  expect(rotateJson.shareId !== state.shareId, `rotate: shareId did not change (${preview(rotateJson.shareId)})`);
  state.newShareId = rotateJson.shareId;

  const oldShare = await requestText(`/api/share/${state.shareId}`);
  expectNotFound(oldShare.res, oldShare.text, "anonymous GET old share after rotate");
  const newShare = await requestText(`/api/share/${state.newShareId}`);
  expectStatus(newShare.res, 200, "anonymous GET new share after rotate", newShare.text);
});

// i. Art
await check("i: art upload, anonymous fetch, ETag/304, type/magic/size validation", async () => {
  expect(state.newShareId, "missing rotated shareId from check h");
  const upload = await requestText(`/api/sheets/${state.uuid1}/art`, {
    jar: state.jarA,
    method: "PUT",
    headers: { "Content-Type": "image/webp" },
    body: state.art,
  });
  expectStatus(upload.res, 200, "A PUT art", upload.text);
  const artJson = parseJson(upload.text, "A PUT art");
  expect(typeof artJson.version === "string" && /^[a-f0-9]{8}\.webp$/.test(artJson.version), `PUT art: version format invalid: ${preview(JSON.stringify(artJson.version))}`);
  expect(artJson.portrait === `art:${artJson.version}`, `PUT art: portrait expected art:${artJson.version}, got ${preview(JSON.stringify(artJson.portrait))}`);
  state.artVersion = artJson.version;

  const fetchArt = await request(`/api/share/${state.newShareId}/art/${state.artVersion}`);
  const bytes = Buffer.from(await fetchArt.arrayBuffer());
  expectStatus(fetchArt, 200, "anonymous GET art", `bytes=${bytes.length}`);
  expect(Buffer.compare(bytes, state.art) === 0, `anonymous GET art: bytes differ (got ${bytes.length} bytes)`);
  const etag = fetchArt.headers.get("etag");
  expect(Boolean(etag), "anonymous GET art: missing ETag header");
  state.artEtag = etag;

  const cached = await request(`/api/share/${state.newShareId}/art/${state.artVersion}`, {
    headers: { "If-None-Match": state.artEtag },
  });
  expectStatus(cached, 304, "anonymous GET art If-None-Match", "");
  await cached.arrayBuffer().catch(() => {});

  const png = await requestText(`/api/sheets/${state.uuid1}/art`, {
    jar: state.jarA,
    method: "PUT",
    headers: { "Content-Type": "image/png" },
    body: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  });
  expectStatus(png.res, 400, "A PUT art image/png", png.text);

  const badMagic = await requestText(`/api/sheets/${state.uuid1}/art`, {
    jar: state.jarA,
    method: "PUT",
    headers: { "Content-Type": "image/webp" },
    body: Buffer.from("not-a-webp-file"),
  });
  expectStatus(badMagic.res, 400, "A PUT art bad magic", badMagic.text);

  const bigBody = Buffer.alloc(512 * 1024 + 1);
  Buffer.from("RIFF").copy(bigBody, 0);
  Buffer.from("WEBP").copy(bigBody, 8);
  const tooBig = await requestText(`/api/sheets/${state.uuid1}/art`, {
    jar: state.jarA,
    method: "PUT",
    headers: { "Content-Type": "image/webp" },
    body: bigBody,
  });
  expectStatus(tooBig.res, 413, "A PUT art >512 KiB", tooBig.text);
});

// l. Malformed art version (checked while the share is public)
await check("l: malformed share art version -> opaque 404", async () => {
  expect(state.newShareId, "missing rotated shareId from check h");
  const { res, text } = await requestText(`/api/share/${state.newShareId}/art/not-a-version`);
  expectNotFound(res, text, "GET malformed art version");
});

// j. Delete
await check("j: A DELETE sheet removes sheet, share, art, and list row", async () => {
  const del = await requestText(`/api/sheets/${state.uuid1}`, { jar: state.jarA, method: "DELETE" });
  expectStatus(del.res, 200, "A DELETE sheet", del.text);
  expectBody(del.text, { ok: true }, "A DELETE sheet");

  const got = await requestText(`/api/sheets/${state.uuid1}`, { jar: state.jarA });
  expectNotFound(got.res, got.text, "A GET deleted sheet");

  const share = await requestText(`/api/share/${state.newShareId}`);
  expectNotFound(share.res, share.text, "anonymous GET deleted share");

  const art = await requestText(`/api/share/${state.newShareId}/art/${state.artVersion}`);
  expectNotFound(art.res, art.text, "anonymous GET deleted art");

  const list = await requestText("/api/sheets", { jar: state.jarA });
  expectStatus(list.res, 200, "A GET /api/sheets after delete", list.text);
  const listJson = parseJson(list.text, "A GET /api/sheets after delete");
  expect(Array.isArray(listJson.sheets) && listJson.sheets.length === 0, `A GET /api/sheets: expected empty list, got ${preview(list.text)}`);
});

// k. Empty shared list + unknown share
await check("k: B shared list empty, unknown share -> 404", async () => {
  const shared = await requestText("/api/sheets/shared", { jar: state.jarB });
  expectStatus(shared.res, 200, "B GET /api/sheets/shared empty", shared.text);
  expectBody(shared.text, { sheets: [] }, "B GET /api/sheets/shared empty");

  const unknown = await requestText("/api/share/AAAAAAAAAAAA");
  expectNotFound(unknown.res, unknown.text, "anonymous GET unknown share");
});

console.log(`RESULT: ${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
