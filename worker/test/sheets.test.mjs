import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import {
  BAD_REQUEST_BODY,
  CookieJar,
  NOT_FOUND_BODY,
  TOO_LARGE_BODY,
  startHarness,
} from "./helpers/harness.mjs";
import {
  expectJsonBody,
  expectOpaque,
  expectStatus,
  parseJson,
} from "./helpers/assertions.mjs";

let harness;
let jarA;
let jarB;
let userA;
let userB;
const trackedIds = new Set();

const jsonHeaders = { "Content-Type": "application/json" };
const headersFor = (user, extra = {}) => ({
  ...jsonHeaders,
  "X-Account-Id": user.id,
  ...extra,
});

async function createSheet(uuid, body, jar = jarA, user = userA) {
  trackedIds.add(uuid);
  const result = await harness.requestText(`/api/sheets/${uuid}`, {
    jar,
    method: "POST",
    headers: headersFor(user),
    body,
  });
  return {
    ...result,
    json: result.response.status === 200 ? parseJson(result.text, "create sheet") : null,
  };
}

async function updateSheet(uuid, body, jar = jarA, user = userA, extraHeaders = {}) {
  return harness.requestText(`/api/sheets/${uuid}`, {
    jar,
    method: "PUT",
    headers: headersFor(user, extraHeaders),
    body,
  });
}

function sheetBody(id, name = "Sheet One", extra = {}) {
  return JSON.stringify({ id, name, version: 1, ...extra });
}

before(async () => {
  harness = await startHarness();
  jarA = new CookieJar();
  jarB = new CookieJar();
  userA = await harness.authenticate(jarA, { name: "User A", email: harness.email("a") });
  userB = await harness.authenticate(jarB, { name: "User B", email: harness.email("b") });
});

after(async () => {
  if (harness) {
    for (const id of trackedIds) {
      await harness
        .requestText(`/api/sheets/${id}`, {
          jar: jarA,
          method: "DELETE",
          headers: { "X-Account-Id": userA.id },
        })
        .catch(() => {});
    }
  }
  await harness?.stop();
});

test("sheets create: POST fresh client UUID returns 200 {id,shareId}; GET raw JSON; list reads title from JSON and updatedAt from R2", async () => {
  const uuid1 = crypto.randomUUID();
  const body1 = JSON.stringify({
    id: uuid1,
    name: "  Sheet One  ",
    version: 1,
    arbitrary: { nested: [1, 2, "keep"] },
    customTop: "preserved",
  });
  const created = await createSheet(uuid1, body1);
  expectStatus(created.response, 200, "POST create sheet", created.text);
  expectJsonBody(created.text, { id: uuid1, shareId: created.json.shareId }, "POST create body");
  assert.deepEqual(Object.keys(created.json).sort(), ["id", "shareId"]);
  assert.match(created.json.shareId, /^[A-Za-z0-9_-]{12}$/, "shareId should be 12 chars");
  assert.equal(created.response.headers.get("etag"), null, "create must not return ETag");

  const got = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(got.response, 200, "GET own sheet", got.text);
  assert.equal(got.text, body1, "GET sheet must return stored raw JSON");
  assert.match(got.response.headers.get("content-type") || "", /^application\/json\b/);
  assert.equal(got.response.headers.get("cache-control"), "no-store");
  assert.equal(got.response.headers.get("etag"), null, "GET sheet must not return ETag");

  const list = await harness.requestText("/api/sheets", { jar: jarA });
  expectStatus(list.response, 200, "GET /api/sheets", list.text);
  const listJson = parseJson(list.text, "GET /api/sheets");
  assert.ok(Array.isArray(listJson.sheets), "GET /api/sheets: missing sheets array");
  const row = listJson.sheets.find((entry) => entry.id === uuid1);
  assert.ok(row, `GET /api/sheets: sheet ${uuid1} not listed`);
  assert.deepEqual(Object.keys(row).sort(), ["id", "public", "shareId", "title", "updatedAt"]);
  assert.equal(row.title, "Sheet One");
  assert.equal(row.public, false);
  assert.equal(row.shareId, created.json.shareId);
  assert.equal(typeof row.updatedAt, "string");
  assert.ok(!Number.isNaN(Date.parse(row.updatedAt)), "updatedAt should be an ISO timestamp");

  const missingName = crypto.randomUUID();
  const unnamed = JSON.stringify({ id: missingName, version: 1, custom: true });
  const createdUnnamed = await createSheet(missingName, unnamed);
  expectStatus(createdUnnamed.response, 200, "POST create unnamed sheet", createdUnnamed.text);
  const listAfter = await harness.requestText("/api/sheets", { jar: jarA });
  expectStatus(listAfter.response, 200, "GET /api/sheets after unnamed", listAfter.text);
  const unnamedRow = parseJson(listAfter.text, "GET /api/sheets after unnamed").sheets.find(
    (entry) => entry.id === missingName,
  );
  assert.equal(unnamedRow.title, "Unnamed Hero");
});

test("sheets create guard: POST is create-only, does not overwrite existing owner sheet, and rejects foreign ids opaquely", async () => {
  const uuid1 = crypto.randomUUID();
  const original = sheetBody(uuid1, "Original", { custom: "keep" });
  const created = await createSheet(uuid1, original);
  expectStatus(created.response, 200, "POST create original", created.text);
  const shareId = created.json.shareId;

  const duplicate = await createSheet(uuid1, sheetBody(uuid1, "Overwrite Attempt"));
  expectStatus(duplicate.response, 200, "POST retry existing id", duplicate.text);
  assert.deepEqual(parseJson(duplicate.text, "POST retry existing id"), {
    id: uuid1,
    shareId,
  });
  const got = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(got.response, 200, "GET after duplicate create", got.text);
  assert.equal(got.text, original, "POST existing id overwrote stored bytes");

  const foreign = await createSheet(uuid1, sheetBody(uuid1, "Hijack"), jarB, userB);
  expectOpaque(foreign.response, foreign.text, 404, NOT_FOUND_BODY, "B POST A id");
  const unchanged = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(unchanged.response, 200, "A GET after foreign create", unchanged.text);
  assert.equal(unchanged.text, original);

  const createdMalformed = await harness.requestText("/api/sheets/bad$id", {
    jar: jarA,
    method: "POST",
    headers: headersFor(userA),
    body: sheetBody("bad$id"),
  });
  expectOpaque(createdMalformed.response, createdMalformed.text, 404, NOT_FOUND_BODY, "POST malformed id");
});

test("sheets update: PUT existing only, returns 200 {id,shareId}, keeps shareId, ignores conditional headers", async () => {
  const uuid1 = crypto.randomUUID();
  const body1 = sheetBody(uuid1, "Sheet One");
  const created = await createSheet(uuid1, body1);
  expectStatus(created.response, 200, "seed POST", created.text);
  const shareId = created.json.shareId;

  const body2 = sheetBody(uuid1, "Sheet One Revised", { notes: "replaced" });
  const replaced = await updateSheet(uuid1, body2, jarA, userA, { "If-Match": '"stale-etag"' });
  expectStatus(replaced.response, 200, "PUT existing with stale If-Match", replaced.text);
  expectJsonBody(replaced.text, { id: uuid1, shareId }, "PUT update body");
  assert.equal(replaced.response.headers.get("etag"), null, "PUT must not return ETag");

  const got = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(got.response, 200, "GET after update", got.text);
  assert.equal(got.text, body2);

  const list = await harness.requestText("/api/sheets", { jar: jarA });
  expectStatus(list.response, 200, "GET list after update", list.text);
  const rows = parseJson(list.text, "GET list after update").sheets.filter((entry) => entry.id === uuid1);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].title, "Sheet One Revised");
  assert.equal(rows[0].shareId, shareId);

  const missingId = crypto.randomUUID();
  const missing = await updateSheet(missingId, sheetBody(missingId, "Ghost"));
  expectOpaque(missing.response, missing.text, 404, NOT_FOUND_BODY, "PUT missing sheet");

  const foreign = await updateSheet(uuid1, sheetBody(uuid1, "Hijack"), jarB, userB);
  expectOpaque(foreign.response, foreign.text, 404, NOT_FOUND_BODY, "PUT foreign sheet");
  const afterForeign = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(afterForeign.response, 200, "GET after foreign PUT", afterForeign.text);
  assert.equal(afterForeign.text, body2);
});

test("sheets portrait handling: inline data-URL portraits are stripped from root and sheet while arbitrary properties survive", async () => {
  const uuid1 = crypto.randomUUID();
  const inline = "data:image/webp;base64," + "A".repeat(20480);
  const body1 = JSON.stringify({
    id: uuid1,
    name: "Root Portrait",
    version: 1,
    portrait: inline,
    extra: { keep: true },
  });
  const created = await createSheet(uuid1, body1);
  expectStatus(created.response, 200, "POST inline root portrait", created.text);
  const gotRoot = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(gotRoot.response, 200, "GET stripped root portrait", gotRoot.text);
  const parsedRoot = parseJson(gotRoot.text, "GET stripped root portrait");
  assert.equal("portrait" in parsedRoot, false, "inline root portrait was stored");
  assert.deepEqual(parsedRoot.extra, { keep: true });
  assert.equal(parsedRoot.name, "Root Portrait");

  const uuid2 = crypto.randomUUID();
  const body2 = JSON.stringify({
    id: uuid2,
    name: "Sheet Portrait",
    version: 1,
    customTop: "yes",
    sheet: {
      portrait: inline,
      customSheet: { preserved: 42 },
    },
  });
  const created2 = await createSheet(uuid2, body2);
  expectStatus(created2.response, 200, "POST inline sheet portrait", created2.text);
  const gotSheet = await harness.requestText(`/api/sheets/${uuid2}`, { jar: jarA });
  expectStatus(gotSheet.response, 200, "GET stripped sheet portrait", gotSheet.text);
  const parsedSheet = parseJson(gotSheet.text, "GET stripped sheet portrait");
  assert.equal("portrait" in parsedSheet.sheet, false, "inline sheet portrait was stored");
  assert.deepEqual(parsedSheet.sheet.customSheet, { preserved: 42 });
  assert.equal(parsedSheet.customTop, "yes");

  const uuid3 = crypto.randomUUID();
  const ref = JSON.stringify({
    id: uuid3,
    name: "Art Ref",
    version: 1,
    portrait: "art:deadbeef.webp",
    sheet: { portrait: "art:feedface.webp", custom: 1 },
  });
  const refCreated = await createSheet(uuid3, ref);
  expectStatus(refCreated.response, 200, "POST art ref", refCreated.text);
  const refGot = await harness.requestText(`/api/sheets/${uuid3}`, { jar: jarA });
  expectStatus(refGot.response, 200, "GET art ref", refGot.text);
  assert.equal(refGot.text, ref, "art: references must be preserved");
});

test("sheets opacity: foreign, missing, and malformed owner routes share identical opaque 404 responses", async () => {
  const uuid1 = crypto.randomUUID();
  const body1 = sheetBody(uuid1, "Opaque");
  const created = await createSheet(uuid1, body1);
  expectStatus(created.response, 200, "seed sheet", created.text);
  const unknown = crypto.randomUUID();
  const responses = [];
  const cases = [
    ["B GET A", `/api/sheets/${uuid1}`, { jar: jarB, method: "GET" }],
    [
      "B PUT A",
      `/api/sheets/${uuid1}`,
      { jar: jarB, method: "PUT", headers: headersFor(userB), body: sheetBody(uuid1, "Hijack") },
    ],
    [
      "B DELETE A",
      `/api/sheets/${uuid1}`,
      { jar: jarB, method: "DELETE", headers: headersFor(userB) },
    ],
    ["B GET A access", `/api/sheets/${uuid1}/access`, { jar: jarB, method: "GET" }],
    [
      "B PUT A access",
      `/api/sheets/${uuid1}/access`,
      {
        jar: jarB,
        method: "PUT",
        headers: headersFor(userB),
        body: JSON.stringify({ public: true }),
      },
    ],
    [
      "B POST A invite",
      `/api/sheets/${uuid1}/access/invites`,
      {
        jar: jarB,
        method: "POST",
        headers: headersFor(userB),
        body: JSON.stringify({ email: "x@test.local" }),
      },
    ],
    [
      "B DELETE A invite",
      `/api/sheets/${uuid1}/access/invites`,
      {
        jar: jarB,
        method: "DELETE",
        headers: headersFor(userB),
        body: JSON.stringify({ email: "x@test.local" }),
      },
    ],
    ["A GET unknown", `/api/sheets/${unknown}`, { jar: jarA, method: "GET" }],
    [
      "A PUT unknown",
      `/api/sheets/${unknown}`,
      { jar: jarA, method: "PUT", headers: headersFor(userA), body: sheetBody(unknown) },
    ],
    ["A DELETE unknown", `/api/sheets/${unknown}`, { jar: jarA, method: "DELETE", headers: headersFor(userA) }],
    ["A GET access unknown", `/api/sheets/${unknown}/access`, { jar: jarA, method: "GET" }],
    ["A GET bad$id", "/api/sheets/bad$id", { jar: jarA, method: "GET" }],
    ["A GET bad$id access", "/api/sheets/bad$id/access", { jar: jarA, method: "GET" }],
  ];
  for (const [label, pathname, options] of cases) {
    const { response, text } = await harness.requestText(pathname, options);
    expectOpaque(response, text, 404, NOT_FOUND_BODY, label);
    responses.push(response);
  }
  for (const response of responses) {
    assert.match(response.headers.get("content-type") || "", /^application\/json\b/);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(response.headers.get("etag"), null);
  }
  const own = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(own.response, 200, "A GET own after foreign attempts", own.text);
  assert.equal(own.text, body1);
});

test("sheets delete: removes stored bytes and list row; repeating DELETE is opaque 404; same id can be recreated with a fresh shareId", async () => {
  const uuid1 = crypto.randomUUID();
  const body1 = sheetBody(uuid1, "Delete Me");
  const created = await createSheet(uuid1, body1);
  expectStatus(created.response, 200, "seed delete sheet", created.text);
  const oldShareId = created.json.shareId;

  const del = await harness.requestText(`/api/sheets/${uuid1}`, {
    jar: jarA,
    method: "DELETE",
    headers: { "X-Account-Id": userA.id },
  });
  expectStatus(del.response, 200, "A DELETE sheet", del.text);
  expectJsonBody(del.text, { ok: true }, "A DELETE sheet");

  const got = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectOpaque(got.response, got.text, 404, NOT_FOUND_BODY, "A GET deleted sheet");
  const list = await harness.requestText("/api/sheets", { jar: jarA });
  expectStatus(list.response, 200, "GET list after delete", list.text);
  assert.deepEqual(
    parseJson(list.text, "GET list after delete").sheets.filter((entry) => entry.id === uuid1),
    [],
  );
  const again = await harness.requestText(`/api/sheets/${uuid1}`, {
    jar: jarA,
    method: "DELETE",
    headers: { "X-Account-Id": userA.id },
  });
  expectOpaque(again.response, again.text, 404, NOT_FOUND_BODY, "A DELETE already deleted sheet");

  const recreated = await createSheet(uuid1, body1);
  expectStatus(recreated.response, 200, "recreate deleted UUID", recreated.text);
  assert.notEqual(recreated.json.shareId, oldShareId);
});
