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

test("auth seam: email/password sign-up + sign-in works for A and B with distinct sessions", async () => {
  const jarA = new CookieJar();
  const jarB = new CookieJar();
  const userA = await harness.authenticate(jarA, { name: "User A", email: emailA });
  const userB = await harness.authenticate(jarB, { name: "User B", email: emailB });
  assert.notEqual(userA.id, userB.id, `A and B got the same user id ${userA.id}`);
  assert.equal(userA.email, emailA);
  assert.equal(userB.email, emailB);

  const sessionA = await harness.requestText("/api/auth/get-session", { jar: jarA });
  expectStatus(sessionA.response, 200, "A get-session", sessionA.text);
  const parsed = parseJson(sessionA.text, "A get-session");
  assert.equal(parsed?.user?.id, userA.id);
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
    "worker/wrangler.jsonc must keep ENABLE_TEST_AUTH set to \"0\" in production",
  );
});

test("auth boundary: unauthenticated owner routes return identical 401 before any sheet id is validated", async () => {
  const ids = ["x", "bad$id", "00000000-0000-4000-8000-000000000000", "A".repeat(64)];
  const body = JSON.stringify({ id: "x", name: "Sheet", version: 1 });
  const accessBody = JSON.stringify({ public: true });
  const cases = [
    ["GET /api/sheets", "/api/sheets", { method: "GET" }],
    ["GET /api/sheets/shared", "/api/sheets/shared", { method: "GET" }],
  ];
  for (const id of ids) {
    cases.push(
      [`GET /api/sheets/${id}`, `/api/sheets/${id}`, { method: "GET" }],
      [
        `PUT /api/sheets/${id}`,
        `/api/sheets/${id}`,
        { method: "PUT", headers: { "Content-Type": "application/json" }, body },
      ],
      [`DELETE /api/sheets/${id}`, `/api/sheets/${id}`, { method: "DELETE" }],
      [`GET /api/sheets/${id}/access`, `/api/sheets/${id}/access`, { method: "GET" }],
      [
        `PUT /api/sheets/${id}/access`,
        `/api/sheets/${id}/access`,
        { method: "PUT", headers: { "Content-Type": "application/json" }, body: accessBody },
      ],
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
