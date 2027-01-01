import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { startHarness } from "./helpers/harness.mjs";
import { expectStatus, parseJson } from "./helpers/assertions.mjs";

let harness;

before(async () => {
  harness = await startHarness();
});

after(async () => {
  await harness?.stop();
});

test("health: harness starts isolated Turso + Wrangler, applies schema, and polls /api/health", async () => {
  const { response, text } = await harness.requestText("/api/health");
  expectStatus(response, 200, "GET /api/health", text);
  const body = parseJson(text, "GET /api/health");
  assert.deepEqual(body, { ok: true });
  assert.match(response.headers.get("content-type") || "", /^application\/json\b/);
  assert.equal(response.headers.get("cache-control"), "no-store");
});
