import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  CookieJar,
  UNAUTHORIZED_BODY,
  WORKER_DIR,
  startHarness,
} from "./helpers/harness.mjs";
import { expectOpaque, expectStatus, parseJson, preview } from "./helpers/assertions.mjs";

let harness;
let emailA;
let emailB;

before(async () => {
  harness = await startHarness();
  emailA = harness.email("a");
  emailB = harness.email("b");
});

after(async () => {
  await harness?.stop();
});

const jsonHeaders = { "Content-Type": "application/json" };

test("auth seam: email/password sign-up + sign-in works for A and B with distinct sessions", async () => {
  const jarA = new CookieJar();
  const jarB = new CookieJar();
  const a = await harness.authenticate(jarA, { name: "User A", email: emailA });
  const b = await harness.authenticate(jarB, { name: "User B", email: emailB });
  assert.notEqual(a.id, b.id, `A and B got the same user id ${a.id}`);
  assert.equal(a.email, emailA);
  assert.equal(b.email, emailB);

  const sessionA = await harness.requestText("/api/auth/get-session", { jar: jarA });
  expectStatus(sessionA.response, 200, "A get-session", sessionA.text);
  const parsed = parseJson(sessionA.text, "A get-session");
  assert.equal(parsed?.user?.id, a.id);
  assert.equal(parsed?.user?.email, emailA);
});

test("auth: invalid credentials do not create a session", async () => {
  const jar = new CookieJar();
  const failed = await harness.requestText("/api/auth/sign-in/email", {
    jar,
    method: "POST",
    origin: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: harness.email("missing"), password: "wrong-password-123" }),
  });
  assert.notEqual(
    failed.response.status,
    200,
    `wrong password unexpectedly succeeded: ${preview(failed.text)}`,
  );

  const sheets = await harness.requestText("/api/sheets", { jar });
  expectOpaque(sheets.response, sheets.text, 401, UNAUTHORIZED_BODY, "GET /api/sheets after failed login");
});

test("auth: production wrangler.jsonc keeps ENABLE_TEST_AUTH disabled", async () => {
  const config = await readFile(path.join(WORKER_DIR, "wrangler.jsonc"), "utf8");
  assert.match(
    config,
    /"ENABLE_TEST_AUTH"\s*:\s*"0"/,
    'worker/wrangler.jsonc must keep ENABLE_TEST_AUTH set to "0" in production',
  );
});

test("auth boundary: unauthenticated owner routes return identical 401 before any sheet id is validated", async () => {
  const ids = ["x", "bad$id", "00000000-0000-4000-8000-000000000000", "A".repeat(64)];
  const body = JSON.stringify({ id: "x", name: "Sheet", version: 1 });
  const accessBody = JSON.stringify({ public: true });
  const inviteBody = JSON.stringify({ email: "someone@test.local" });
  const artBody = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
  const cases = [
    ["GET /api/sheets", "/api/sheets", { method: "GET" }],
    ["GET /api/sheets/shared", "/api/sheets/shared", { method: "GET" }],
  ];
  for (const id of ids) {
    cases.push(
      ["GET /api/sheets/:id", `/api/sheets/${id}`, { method: "GET" }],
      [
        "POST /api/sheets/:id",
        `/api/sheets/${id}`,
        { method: "POST", headers: jsonHeaders, body },
      ],
      [
        "PUT /api/sheets/:id",
        `/api/sheets/${id}`,
        { method: "PUT", headers: jsonHeaders, body },
      ],
      ["DELETE /api/sheets/:id", `/api/sheets/${id}`, { method: "DELETE" }],
      ["GET /api/sheets/:id/access", `/api/sheets/${id}/access`, { method: "GET" }],
      [
        "PUT /api/sheets/:id/access",
        `/api/sheets/${id}/access`,
        { method: "PUT", headers: jsonHeaders, body: accessBody },
      ],
      [
        "POST /api/sheets/:id/access/invites",
        `/api/sheets/${id}/access/invites`,
        { method: "POST", headers: jsonHeaders, body: inviteBody },
      ],
      [
        "DELETE /api/sheets/:id/access/invites",
        `/api/sheets/${id}/access/invites`,
        { method: "DELETE", headers: jsonHeaders, body: inviteBody },
      ],
      [
        "POST /api/sheets/:id/art",
        `/api/sheets/${id}/art`,
        { method: "POST", headers: { "Content-Type": "image/webp" }, body: artBody },
      ],
      ["GET /api/sheets/:id/art/:version", `/api/sheets/${id}/art/deadbeef.webp`, { method: "GET" }],
    );
  }

  const bodies = [];
  for (const [label, pathname, options] of cases) {
    const { response, text } = await harness.requestText(pathname, options);
    expectOpaque(response, text, 401, UNAUTHORIZED_BODY, label);
    bodies.push(text);
  }
  assert.equal(new Set(bodies).size, 1, "401 bodies differ across unauthenticated routes/ids");
});

test("mutation guard: X-Account-Id is required and must match the session user before any id validation", async () => {
  const jarA = new CookieJar();
  const jarB = new CookieJar();
  const a = await harness.authenticate(jarA, { name: "Mutation A", email: harness.email("ma") });
  const b = await harness.authenticate(jarB, { name: "Mutation B", email: harness.email("mb") });
  const id = crypto.randomUUID();
  const body = JSON.stringify({ id, name: "Guard", version: 1 });
  const artBody = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);

  const cases = [
    [
      "POST missing header",
      `/api/sheets/${id}`,
      { method: "POST", headers: jsonHeaders, body },
    ],
    [
      "POST wrong header",
      `/api/sheets/${id}`,
      { method: "POST", headers: { ...jsonHeaders, "X-Account-Id": b.id }, body },
    ],
    [
      "POST malformed id missing header",
      "/api/sheets/bad$id",
      { method: "POST", headers: jsonHeaders, body },
    ],
    [
      "PUT missing header",
      `/api/sheets/${id}`,
      { method: "PUT", headers: jsonHeaders, body },
    ],
    ["DELETE missing header", `/api/sheets/${id}`, { method: "DELETE" }],
    [
      "PUT access wrong header",
      `/api/sheets/${id}/access`,
      {
        method: "PUT",
        headers: { ...jsonHeaders, "X-Account-Id": b.id },
        body: JSON.stringify({ public: true }),
      },
    ],
    [
      "POST invite empty header",
      `/api/sheets/${id}/access/invites`,
      {
        method: "POST",
        headers: { ...jsonHeaders, "X-Account-Id": "" },
        body: JSON.stringify({ email: "x@test.local" }),
      },
    ],
    [
      "DELETE invite missing header",
      `/api/sheets/${id}/access/invites`,
      { method: "DELETE", headers: jsonHeaders, body: JSON.stringify({ email: "x@test.local" }) },
    ],
    [
      "POST art missing header",
      `/api/sheets/${id}/art`,
      { method: "POST", headers: { "Content-Type": "image/webp" }, body: artBody },
    ],
  ];

  for (const [label, pathname, options] of cases) {
    const { response, text } = await harness.requestText(pathname, { ...options, jar: jarA });
    expectOpaque(response, text, 401, UNAUTHORIZED_BODY, label);
  }

  const list = await harness.requestText("/api/sheets", { jar: jarA });
  expectStatus(list.response, 200, "GET own list needs no mutation header", list.text);
  assert.deepEqual(parseJson(list.text, "GET own list").sheets, []);

  const created = await harness.requestText(`/api/sheets/${id}`, {
    jar: jarA,
    method: "POST",
    headers: { ...jsonHeaders, "X-Account-Id": a.id },
    body,
  });
  expectStatus(created.response, 200, "POST with matching header", created.text);
  const createdJson = parseJson(created.text, "POST with matching header");
  assert.equal(createdJson.id, id);
  assert.equal(typeof createdJson.shareId, "string");

  const rowsB = await harness.requestText("/api/sheets", { jar: jarB });
  expectStatus(rowsB.response, 200, "B list", rowsB.text);
  assert.deepEqual(parseJson(rowsB.text, "B list").sheets, []);
});
