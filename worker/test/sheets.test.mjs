import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import {
  CookieJar,
  CONFLICT_BODY,
  NOT_FOUND_BODY,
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
const trackedIds = new Set();

const jsonHeaders = { "Content-Type": "application/json" };

async function createSheet(uuid, body) {
  trackedIds.add(uuid);
  const put = await harness.requestText(`/api/sheets/${uuid}`, {
    jar: jarA,
    method: "PUT",
    headers: jsonHeaders,
    body,
  });
  if (put.response.status !== 200) {
    throw new Error(`seed PUT sheet ${uuid} failed: ${put.response.status} ${put.text}`);
  }
  return { response: put.response, text: put.text, json: parseJson(put.text, "seed PUT sheet") };
}

function sheetBody(id, name = "Sheet One", extra = {}) {
  return JSON.stringify({ id, name, version: 1, ...extra });
}

before(async () => {
  harness = await startHarness();
  jarA = new CookieJar();
  jarB = new CookieJar();
  await harness.authenticate(jarA, { name: "User A", email: harness.email("a") });
  await harness.authenticate(jarB, { name: "User B", email: harness.email("b") });
});

after(async () => {
  if (harness) {
    for (const id of trackedIds) {
      await harness
        .requestText(`/api/sheets/${id}`, { jar: jarA, method: "DELETE" })
        .catch(() => {});
    }
  }
  await harness?.stop();
});

test("sheets CRUD: A PUT creates draft with ETag header/body and 12-char shareId; list and raw GET agree", async () => {
  const uuid1 = crypto.randomUUID();
  const body1 = sheetBody(uuid1);
  const created = await createSheet(uuid1, body1);

  assert.equal(typeof created.json.etag, "string");
  assert.ok(created.json.etag.length > 0, "PUT sheet: missing etag");
  assert.equal(
    created.response.headers.get("etag"),
    created.json.etag,
    "PUT sheet: ETag header differs from body etag",
  );
  assert.match(created.json.shareId, /^[A-Za-z0-9_-]{12}$/, "PUT sheet: shareId should be 12 chars");
  assert.equal(created.json.title, "Sheet One");
  assert.equal(typeof created.json.updatedAt, "string");

  const list = await harness.requestText("/api/sheets", { jar: jarA });
  expectStatus(list.response, 200, "A GET /api/sheets", list.text);
  const listJson = parseJson(list.text, "A GET /api/sheets");
  assert.ok(Array.isArray(listJson.sheets), "GET /api/sheets: missing sheets array");
  const row = listJson.sheets.find((entry) => entry.id === uuid1);
  assert.ok(row, `GET /api/sheets: sheet ${uuid1} not listed`);
  assert.deepEqual(Object.keys(row).sort(), ["id", "public", "shareId", "title", "updatedAt"]);
  assert.equal(row.title, "Sheet One");
  assert.equal(row.public, false);
  assert.equal(row.shareId, created.json.shareId);
  assert.equal(row.updatedAt, created.json.updatedAt);

  const got = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(got.response, 200, "A GET sheet", got.text);
  assert.equal(got.text, body1, "GET sheet: raw body differs from saved JSON");
  assert.equal(got.response.headers.get("etag"), created.json.etag);
  assert.match(got.response.headers.get("content-type") || "", /^application\/json\b/);
  assert.equal(got.response.headers.get("cache-control"), "no-store");
});

test("sheets If-Match ETag: stale ETag -> 412 conflict; matching ETag -> 200 with new ETag", async () => {
  const uuid1 = crypto.randomUUID();
  const body1 = sheetBody(uuid1);
  await createSheet(uuid1, body1);

  const first = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(first.response, 200, "GET seeded sheet", first.text);
  const etag1 = first.response.headers.get("etag");
  assert.ok(etag1, "missing ETag from seeded sheet");

  const body2 = sheetBody(uuid1, "Sheet One", { notes: "revised" });
  const wrong = await harness.requestText(`/api/sheets/${uuid1}`, {
    jar: jarA,
    method: "PUT",
    headers: { ...jsonHeaders, "If-Match": '"wrong"' },
    body: body2,
  });
  expectOpaque(wrong.response, wrong.text, 412, CONFLICT_BODY, "PUT sheet wrong If-Match");

  const right = await harness.requestText(`/api/sheets/${uuid1}`, {
    jar: jarA,
    method: "PUT",
    headers: { ...jsonHeaders, "If-Match": etag1 },
    body: body2,
  });
  expectStatus(right.response, 200, "PUT sheet correct If-Match", right.text);
  const updated = parseJson(right.text, "PUT sheet correct If-Match");
  assert.equal(typeof updated.etag, "string");
  assert.notEqual(updated.etag, etag1, "If-Match update did not change ETag");
  assert.equal(right.response.headers.get("etag"), updated.etag);

  const list = await harness.requestText("/api/sheets", { jar: jarA });
  expectStatus(list.response, 200, "A GET /api/sheets after update", list.text);
  const rows = parseJson(list.text, "A GET /api/sheets after update").sheets.filter(
    (entry) => entry.id === uuid1,
  );
  assert.equal(rows.length, 1, "GET /api/sheets: expected 1 row for updated sheet");

  const got = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(got.response, 200, "GET sheet after update", got.text);
  assert.equal(got.text, body2);
  assert.equal(got.response.headers.get("etag"), updated.etag);
});

test("sheets create-or-replace: PUT without If-Match updates existing sheet and keeps shareId", async () => {
  const uuid1 = crypto.randomUUID();
  const seeded = await createSheet(uuid1, sheetBody(uuid1));

  const body3 = sheetBody(uuid1, "Sheet One Revised", { notes: "replaced" });
  const replace = await harness.requestText(`/api/sheets/${uuid1}`, {
    jar: jarA,
    method: "PUT",
    headers: jsonHeaders,
    body: body3,
  });
  expectStatus(replace.response, 200, "PUT replace without If-Match", replace.text);
  const replaced = parseJson(replace.text, "PUT replace without If-Match");
  assert.equal(replaced.shareId, seeded.json.shareId, "create-or-replace should keep shareId");
  assert.equal(replaced.title, "Sheet One Revised");
  assert.notEqual(replaced.etag, seeded.json.etag, "replace did not change ETag");

  const list = await harness.requestText("/api/sheets", { jar: jarA });
  expectStatus(list.response, 200, "A GET /api/sheets after replace", list.text);
  const rows = parseJson(list.text, "A GET /api/sheets after replace").sheets.filter(
    (entry) => entry.id === uuid1,
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0].title, "Sheet One Revised");
  assert.equal(rows[0].shareId, seeded.json.shareId);

  const got = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(got.response, 200, "GET sheet after replace", got.text);
  assert.equal(got.text, body3);
});

test("sheets If-Match: missing sheet -> 404 and never recreates", async () => {
  const missingId = crypto.randomUUID();
  const body = sheetBody(missingId, "Ghost");
  const put = await harness.requestText(`/api/sheets/${missingId}`, {
    jar: jarA,
    method: "PUT",
    headers: { ...jsonHeaders, "If-Match": '"anything"' },
    body,
  });
  expectOpaque(put.response, put.text, 404, NOT_FOUND_BODY, "PUT If-Match missing sheet");

  const got = await harness.requestText(`/api/sheets/${missingId}`, { jar: jarA });
  expectOpaque(got.response, got.text, 404, NOT_FOUND_BODY, "GET after If-Match missing sheet");
});

test("sheets DELETE: removes draft and list row; repeating DELETE is opaque 404", async () => {
  const uuid1 = crypto.randomUUID();
  await createSheet(uuid1, sheetBody(uuid1));

  const del = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA, method: "DELETE" });
  expectStatus(del.response, 200, "A DELETE sheet", del.text);
  expectJsonBody(del.text, { ok: true }, "A DELETE sheet");

  const got = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectOpaque(got.response, got.text, 404, NOT_FOUND_BODY, "A GET deleted sheet");

  const list = await harness.requestText("/api/sheets", { jar: jarA });
  expectStatus(list.response, 200, "A GET /api/sheets after delete", list.text);
  const rows = parseJson(list.text, "A GET /api/sheets after delete").sheets.filter(
    (entry) => entry.id === uuid1,
  );
  assert.deepEqual(rows, [], "deleted sheet row still listed");

  const again = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA, method: "DELETE" });
  expectOpaque(again.response, again.text, 404, NOT_FOUND_BODY, "A DELETE already deleted sheet");
});
