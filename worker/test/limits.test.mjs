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
let userA;
let userB;
const trackedIds = new Set();

const sha256 = (text) => createHash("sha256").update(text).digest("hex");
const jsonHeaders = { "Content-Type": "application/json" };
const headersFor = (user, extra = {}) => ({
  ...jsonHeaders,
  "X-Account-Id": user.id,
  ...extra,
});

function exactCapBody(id, name = "Exact Cap") {
  const prefix = `{"id":${JSON.stringify(id)},"name":${JSON.stringify(name)},"version":1,"filler":"`;
  const suffix = '"}';
  const fillerLength = 1_048_576 - Buffer.byteLength(prefix) - Buffer.byteLength(suffix);
  const body = prefix + "A".repeat(fillerLength) + suffix;
  assert.equal(Buffer.byteLength(body), 1_048_576, "fixture must be exactly 1 MiB");
  return body;
}

async function createOwned(id, body, label, jar = jarA, user = userA) {
  trackedIds.add(id);
  const result = await harness.requestText(`/api/sheets/${id}`, {
    jar,
    method: "POST",
    headers: headersFor(user),
    body,
  });
  expectStatus(result.response, 200, label, result.text);
  return { ...result, json: parseJson(result.text, label) };
}

async function putOwned(id, body, label, extraHeaders = {}) {
  const result = await harness.requestText(`/api/sheets/${id}`, {
    jar: jarA,
    method: "PUT",
    headers: headersFor(userA, extraHeaders),
    body,
  });
  expectStatus(result.response, 200, label, result.text);
  return { ...result, json: parseJson(result.text, label) };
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

test("limits small: small draft under 1 MiB -> 200 and raw round-trip", async () => {
  const uuid1 = crypto.randomUUID();
  const body = JSON.stringify({ id: uuid1, name: "Small Sheet", version: 1 });
  assert.ok(Buffer.byteLength(body) < 1024, "small fixture should be tiny");
  const created = await createOwned(uuid1, body, "POST small sheet");
  assert.equal(created.json.id, uuid1);

  const got = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(got.response, 200, "GET small sheet", got.text);
  assert.equal(got.text, body);
});

test("limits portrait: inline 150 KiB portrait data URL (~205 KB sheet) is accepted with inline portrait stripped", async () => {
  const uuid1 = crypto.randomUUID();
  const portrait = "data:image/webp;base64," + "A".repeat(204800);
  const withPortrait = JSON.stringify({
    id: uuid1,
    name: "Sheet One",
    version: 1,
    notes: "revised",
    portrait,
    customValue: { nested: true },
  });
  assert.ok(Buffer.byteLength(withPortrait) > 204800, "portrait sheet unexpectedly small");

  const accepted = await createOwned(uuid1, withPortrait, "POST ~205 KB portrait sheet");
  assert.equal(accepted.json.id, uuid1);
  const got = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(got.response, 200, "GET stripped portrait sheet", got.text);
  const parsed = parseJson(got.text, "GET stripped portrait sheet");
  assert.equal("portrait" in parsed, false, "inline portrait survived storage");
  assert.equal(parsed.notes, "revised");
  assert.equal(parsed.customValue.nested, true);
});

test("limits cap: body exactly 1 MiB -> 200 and raw round-trip", async () => {
  const uuid1 = crypto.randomUUID();
  const exact = exactCapBody(uuid1);
  const created = await createOwned(uuid1, exact, "POST exact 1 MiB sheet");
  assert.equal(created.json.id, uuid1);

  const got = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(got.response, 200, "GET exact 1 MiB sheet", got.text);
  assert.equal(got.text.length, exact.length);
  assert.equal(sha256(got.text), sha256(exact), "exact 1 MiB round-trip differs");
});

test("limits over cap: 1 MiB + 1 and larger bodies -> 413 too_large without creating or changing sheets", async () => {
  const uuid1 = crypto.randomUUID();
  const exact = exactCapBody(uuid1, "Baseline");
  await createOwned(uuid1, exact, "POST baseline exact 1 MiB sheet");

  const before = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(before.response, 200, "GET sheet before oversize attempts", before.text);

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
      headers: headersFor(userA),
      body,
    });
    expectOpaque(rejected.response, rejected.text, 413, TOO_LARGE_BODY, label);
  }

  const after = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(after.response, 200, "GET sheet after oversize attempts", after.text);
  assert.equal(sha256(after.text), sha256(exact), "oversize PUT mutated stored sheet");

  const newId = crypto.randomUUID();
  const createOver = await harness.requestText(`/api/sheets/${newId}`, {
    jar: jarA,
    method: "POST",
    headers: headersFor(userA),
    body: overByOne,
  });
  expectOpaque(createOver.response, createOver.text, 413, TOO_LARGE_BODY, "POST 1 MiB + 1");
  const list = await harness.requestText("/api/sheets", { jar: jarA });
  expectStatus(list.response, 200, "GET list after oversize create", list.text);
  assert.equal(
    parseJson(list.text, "GET list after oversize create").sheets.some(
      (entry) => entry.id === newId,
    ),
    false,
    "oversize create became visible",
  );
});

test("limits body validation: owned malformed / non-object JSON -> 400 bad_request without mutation", async () => {
  const uuid1 = crypto.randomUUID();
  const baseline = JSON.stringify({ id: uuid1, name: "Validation Sheet", version: 1 });
  await createOwned(uuid1, baseline, "POST baseline validation sheet");

  const before = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(before.response, 200, "GET sheet before bad bodies", before.text);

  for (const [label, body] of [
    ["invalid JSON", "{"],
    ["array JSON", "[]"],
    ["null JSON", "null"],
    ["string JSON", '"text"'],
    ["number JSON", "1"],
    ["empty body", ""],
  ]) {
    const bad = await harness.requestText(`/api/sheets/${uuid1}`, {
      jar: jarA,
      method: "PUT",
      headers: headersFor(userA),
      body,
    });
    expectOpaque(bad.response, bad.text, 400, BAD_REQUEST_BODY, `PUT ${label}`);
  }

  const newId = crypto.randomUUID();
  const badCreate = await harness.requestText(`/api/sheets/${newId}`, {
    jar: jarA,
    method: "POST",
    headers: headersFor(userA),
    body: "[]",
  });
  expectOpaque(badCreate.response, badCreate.text, 400, BAD_REQUEST_BODY, "POST array JSON");
  const list = await harness.requestText("/api/sheets", { jar: jarA });
  expectStatus(list.response, 200, "GET list after malformed create", list.text);
  assert.equal(
    parseJson(list.text, "GET list after malformed create").sheets.some(
      (entry) => entry.id === newId,
    ),
    false,
  );

  const after = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(after.response, 200, "GET sheet after bad bodies", after.text);
  assert.equal(sha256(after.text), sha256(baseline), "bad PUT mutated stored sheet");
});

test("limits streaming: oversized body without content-length is rejected while reading", async () => {
  if (!harness.details) return;
  const uuid1 = crypto.randomUUID();
  await createOwned(uuid1, JSON.stringify({ id: uuid1, name: "Stream Base", version: 1 }), "POST stream base");
  const prefix = new TextEncoder().encode(
    `{"id":${JSON.stringify(uuid1)},"name":"Stream","version":1,"filler":"`,
  );
  const suffix = new TextEncoder().encode('"}');
  const chunk = new TextEncoder().encode("A".repeat(64 * 1024));
  let stage = 0;
  let remaining = 2_000_000;
  const body = new ReadableStream({
    pull(controller) {
      if (stage === 0) {
        stage = 1;
        controller.enqueue(prefix);
        return;
      }
      if (remaining > 0) {
        remaining -= chunk.byteLength;
        controller.enqueue(chunk);
        return;
      }
      if (stage === 1) {
        stage = 2;
        controller.enqueue(suffix);
      }
      controller.close();
    },
  });
  const response = await fetch(`${harness.baseUrl}/api/sheets/${uuid1}`, {
    method: "PUT",
    headers: { ...headersFor(userA), Cookie: jarA.header() },
    body,
    duplex: "half",
    redirect: "manual",
  });
  const text = await response.text();
  expectOpaque(response, text, 413, TOO_LARGE_BODY, "streaming oversize PUT without content-length");
  const got = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(got.response, 200, "GET after streaming oversize", got.text);
  assert.equal(got.text, JSON.stringify({ id: uuid1, name: "Stream Base", version: 1 }));
});

test("limits invites/access bodies are bounded to a small limit", async () => {
  const uuid1 = crypto.randomUUID();
  await createOwned(uuid1, JSON.stringify({ id: uuid1, name: "Bounded", version: 1 }), "POST bounded");
  const smallOver = JSON.stringify({ email: "a@test.local", filler: "A".repeat(4096) });
  const huge = JSON.stringify({ email: "a@test.local", filler: "A".repeat(1_048_576) });
  for (const [label, pathname, method, body] of [
    ["POST invite small over", `/api/sheets/${uuid1}/access/invites`, "POST", smallOver],
    ["DELETE invite small over", `/api/sheets/${uuid1}/access/invites`, "DELETE", smallOver],
    ["PUT access small over", `/api/sheets/${uuid1}/access`, "PUT", smallOver],
    ["POST invite huge", `/api/sheets/${uuid1}/access/invites`, "POST", huge],
    ["PUT access huge", `/api/sheets/${uuid1}/access`, "PUT", huge],
  ]) {
    const { response, text } = await harness.requestText(pathname, {
      jar: jarA,
      method,
      headers: headersFor(userA),
      body,
    });
    expectOpaque(response, text, 413, TOO_LARGE_BODY, label);
  }
});

test("limits opacity: unowned invalid/oversize bodies -> 404 not_found, never 400/413", async () => {
  const uuid1 = crypto.randomUUID();
  const exact = exactCapBody(uuid1, "Foreign Target");
  await createOwned(uuid1, exact, "POST baseline foreign opacity sheet");

  const before = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(before.response, 200, "GET sheet before foreign body errors", before.text);

  const oversized = exact + "A";
  const cases = [
    [
      "B POST invalid JSON onto A id",
      `/api/sheets/${uuid1}`,
      { method: "POST", headers: headersFor(userB), body: "{" },
    ],
    [
      "B PUT invalid JSON onto A sheet",
      `/api/sheets/${uuid1}`,
      { method: "PUT", headers: headersFor(userB), body: "{" },
    ],
    [
      "B PUT oversize onto A sheet",
      `/api/sheets/${uuid1}`,
      { method: "PUT", headers: headersFor(userB), body: oversized },
    ],
    [
      "B PUT invalid access body onto A sheet",
      `/api/sheets/${uuid1}/access`,
      { method: "PUT", headers: headersFor(userB), body: "{" },
    ],
    [
      "B POST oversize invite onto A sheet",
      `/api/sheets/${uuid1}/access/invites`,
      { method: "POST", headers: headersFor(userB), body: oversized },
    ],
    [
      "B DELETE invalid invite onto A sheet",
      `/api/sheets/${uuid1}/access/invites`,
      { method: "DELETE", headers: headersFor(userB), body: "{" },
    ],
  ];

  for (const [label, pathname, options] of cases) {
    const { response, text } = await harness.requestText(pathname, { ...options, jar: jarB });
    expectOpaque(response, text, 404, NOT_FOUND_BODY, label);
  }

  const after = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(after.response, 200, "GET sheet after foreign body errors", after.text);
  assert.equal(sha256(after.text), sha256(exact));
});
