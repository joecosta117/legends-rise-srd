import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const moduleUrl = pathToFileURL(
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "db-url.ts"),
).href;

const script = `
const { assertDatabaseUrlAllowed } = await import(${JSON.stringify(moduleUrl)});
const shouldThrow = (url, flag) => {
  try {
    assertDatabaseUrlAllowed(url, flag);
    return false;
  } catch {
    return true;
  }
};
const checks = [
  ["remote https rejected in test mode", shouldThrow("https://legends-rise.example.turso.io", "1"), true],
  ["remote http rejected in test mode", shouldThrow("http://10.0.0.5:8080", "1"), true],
  ["non-loopback file host still file scheme", shouldThrow("file:/tmp/test.db", "1"), false],
  ["loopback http allowed in test mode", shouldThrow("http://127.0.0.1:8080", "1"), false],
  ["localhost https allowed in test mode", shouldThrow("https://localhost:8443", "1"), false],
  ["ipv6 loopback allowed in test mode", shouldThrow("http://[::1]:8080", "1"), false],
  ["file url allowed in test mode", shouldThrow("file:///tmp/legends-rise-test.db", "1"), false],
  ["remote allowed outside test mode", shouldThrow("https://legends-rise.example.turso.io", "0"), false],
  ["remote allowed when test mode unset", shouldThrow("https://legends-rise.example.turso.io", undefined), false],
];
for (const [label, actual, expected] of checks) {
  if (actual !== expected) {
    throw new Error(label + ": expected " + expected + ", got " + actual);
  }
}
`;

test("db isolation: test mode fails closed for non-local TURSO_DATABASE_URL without touching production mode", () => {
  const result = spawnSync(
    process.execPath,
    ["--experimental-strip-types", "--input-type=module", "-e", script],
    { encoding: "utf8", timeout: 30000 },
  );
  assert.equal(
    result.status,
    0,
    `db-url isolation checks failed:\n${result.stdout}\n${result.stderr}`,
  );
});
