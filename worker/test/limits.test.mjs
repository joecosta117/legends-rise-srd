import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  BAD_REQUEST_BODY,
  CookieJar,
  NOT_FOUND_BODY,
  TOO_LARGE_BODY,
  startHarness,
} from "./helpers/harness.mjs";
import {
  expectOpaque,
  expectStatus,
  parseJson,
} from "./helpers/assertions.mjs";

let harness;
let jarA;
let jarB;
const trackedIds = new Set();

const sha256 = (text) => createHash("sha256").update(text).digest("hex");
const jsonHeaders = { "Content-Type": "application/json" };

function exactCapBody(id, name = "Exact Cap") {
  const prefix = `{"id":${JSON.stringify(id)},"name":${JSON.stringify(name)},"version":1,"filler":"`;
  const suffix = '"}';
  const fillerLength = 1_048_576 - Buffer.byteLength(prefix) - Buffer.byteLength(suffix);
  const body = prefix + "A".repeat(fillerLength) + suffix;
  assert.equal(Buffer.byteLength(body), 1_048_576, "fixture must be exactly 1 MiB");
  return body;
}

async function putOwned(id, body, label) {
  trackedIds.add(id);
  const result = await harness.requestText(`/api/sheets/${id}`, {
    jar: jarA,
    method: "PUT",
    headers: jsonHeaders,
    body,
  });
  expectStatus(result.response, 200, label, result.text);
  return { ...result, json: parseJson(result.text, label) };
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

test("limits small: small draft under 1 MiB -> 200 and raw round-trip", async () => {
  const uuid1 = crypto.randomUUID();
  const body = JSON.stringify({ id: uuid1, name: "Small Sheet", version: 1 });
  assert.ok(Buffer.byteLength(body) < 1024, "small fixture should be tiny");
  const put = await putOwned(uuid1, body, "PUT small sheet");
  assert.equal(put.json.title, "Small Sheet");

  const got = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(got.response, 200, "GET small sheet", got.text);
  assert.equal(got.text, body);
});

test("limits portrait: inline 150 KiB portrait data URL (~205 KB sheet) -> 200 and round-trip", async () => {
  const uuid1 = crypto.randomUUID();
  const portrait = "data:image/webp;base64," + "A".repeat(204800);
  const withPortrait = JSON.stringify({
    id: uuid1,
    name: "Sheet One",
    version: 1,
    notes: "revised",
    portrait,
  });
  assert.ok(Buffer.byteLength(withPortrait) > 204800, "portrait sheet unexpectedly small");

  const accepted = await putOwned(uuid1, withPortrait, "PUT ~205 KB portrait sheet");
  assert.equal(typeof accepted.json.etag, "string");
  assert.ok(accepted.json.etag.length > 0, "missing etag for portrait sheet");

  const got = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(got.response, 200, "GET ~205 KB portrait sheet", got.text);
  assert.equal(got.text, withPortrait, "portrait round-trip body differs");
});

test("limits cap: body exactly 1 MiB -> 200 and round-trip", async () => {
  const uuid1 = crypto.randomUUID();
  const exact = exactCapBody(uuid1);
  const created = await putOwned(uuid1, exact, "PUT exact 1 MiB sheet");
  assert.equal(created.json.title, "Exact Cap");

  const got = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(got.response, 200, "GET exact 1 MiB sheet", got.text);
  assert.equal(got.text.length, exact.length);
  assert.equal(sha256(got.text), sha256(exact), "exact 1 MiB round-trip differs");
  assert.equal(got.response.headers.get("etag"), created.json.etag);
});

test("limits over cap: 1 MiB + 1 and larger bodies -> 413 too_large without changing stored sheet", async () => {
  const uuid1 = crypto.randomUUID();
  const exact = exactCapBody(uuid1);
  await putOwned(uuid1, exact, "PUT baseline exact 1 MiB sheet");

  const before = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(before.response, 200, "GET sheet before oversize attempts", before.text);
  const etagBefore = before.response.headers.get("etag");

  const overByOne = exact + "A";
  assert.equal(Buffer.byteLength(overByOne), 1_048_577);
  const tooBigOldStyle = JSON.stringify({
    id: uuid1,
    name: "Sheet One",
    version: 1,
    filler: "A".repeat(1_100_000),
  });
  assert.ok(Buffer.byteLength(tooBigOldStyle) > 1_048_576);

  for (const [label, body] of [
    ["PUT 1 MiB + 1", overByOne],
    ["PUT ~1.1 MiB", tooBigOldStyle],
  ]) {
    const rejected = await harness.requestText(`/api/sheets/${uuid1}`, {
      jar: jarA,
      method: "PUT",
      headers: jsonHeaders,
      body,
    });
    expectOpaque(rejected.response, rejected.text, 413, TOO_LARGE_BODY, label);
  }

  const after = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(after.response, 200, "GET sheet after oversize attempts", after.text);
  assert.equal(after.response.headers.get("etag"), etagBefore);
  assert.equal(sha256(after.text), sha256(exact), "oversize PUT mutated stored sheet");
});

test("limits body validation: owned malformed / non-object JSON -> 400 bad_request without mutation", async () => {
  const uuid1 = crypto.randomUUID();
  const baseline = JSON.stringify({ id: uuid1, name: "Validation Sheet", version: 1 });
  await putOwned(uuid1, baseline, "PUT baseline validation sheet");

  const before = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(before.response, 200, "GET sheet before bad bodies", before.text);
  const etagBefore = before.response.headers.get("etag");

  for (const [label, body] of [
    ["invalid JSON", "{"],
    ["array JSON", "[]"],
    ["null JSON", "null"],
    ["string JSON", '"text"'],
  ]) {
    const bad = await harness.requestText(`/api/sheets/${uuid1}`, {
      jar: jarA,
      method: "PUT",
      headers: jsonHeaders,
      body,
    });
    expectOpaque(bad.response, bad.text, 400, BAD_REQUEST_BODY, `PUT ${label}`);
  }

  const after = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(after.response, 200, "GET sheet after bad bodies", after.text);
  assert.equal(after.response.headers.get("etag"), etagBefore);
  assert.equal(sha256(after.text), sha256(baseline), "bad PUT mutated stored sheet");
});

test("limits opacity: unowned invalid/oversize bodies -> 404 not_found, never 400/413", async () => {
  const uuid1 = crypto.randomUUID();
  const exact = exactCapBody(uuid1, "Foreign Target");
  await putOwned(uuid1, exact, "PUT baseline foreign opacity sheet");

  const before = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(before.response, 200, "GET sheet before foreign body errors", before.text);
  const etagBefore = before.response.headers.get("etag");

  const oversized = exact + "A";
  const cases = [
    [
      "B PUT invalid JSON onto A sheet",
      `/api/sheets/${uuid1}`,
      { method: "PUT", headers: jsonHeaders, body: "{" },
    ],
    [
      "B PUT oversize onto A sheet",
      `/api/sheets/${uuid1}`,
      { method: "PUT", headers: jsonHeaders, body: oversized },
    ],
    [
      "B PUT invalid access body onto A sheet",
      `/api/sheets/${uuid1}/access`,
      { method: "PUT", headers: jsonHeaders, body: "{" },
    ],
  ];

  for (const [label, pathname, options] of cases) {
    const { response, text } = await harness.requestText(pathname, { ...options, jar: jarB });
    expectOpaque(response, text, 404, NOT_FOUND_BODY, label);
  }

  const after = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(after.response, 200, "GET sheet after foreign body errors", after.text);
  assert.equal(after.response.headers.get("etag"), etagBefore);
  assert.equal(sha256(after.text), sha256(exact));
});
