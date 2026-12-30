// Two independent editor instances in one browser storage context.
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { readFile } from "node:fs/promises";
import { preview } from "vite";

const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const browser = await chromium.launch({ channel: "chrome" });
const site = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4499 },
});
const url = site.resolvedUrls.local[0] + "hero-editor";
const button = (page, name) => page.getByRole("button", { name, exact: true });
const name = (page) => page.getByLabel("Hero Name");
const id = (page) => new URL(page.url()).searchParams.get("hero");
const prefix = "legends-rise:hero:";
const stored = (page, key) =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k)), prefix + key);
const records = (page) =>
  page.evaluate(
    (p) =>
      Object.keys(localStorage)
        .filter((k) => k.startsWith(p))
        .map((k) => JSON.parse(localStorage.getItem(k))),
    prefix,
  );
async function remove(page) {
  await button(page, "Delete").click();
  await button(
    page.getByRole("dialog", { name: "Delete Hero?" }),
    "Confirm",
  ).click();
}
async function download(page) {
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    button(page, "Export JSON").click(),
  ]);
  return JSON.parse(await readFile(await file.path(), "utf8"));
}
async function check(width) {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
    reducedMotion: "reduce",
  });
  const a = await context.newPage(),
    b = await context.newPage();
  const errors = [];
  for (const page of [a, b])
    page.on("pageerror", (error) => errors.push(error.message));
  await a.goto(url);
  await name(a).fill("Original");
  await a.waitForURL((u) => u.searchParams.has("hero"));
  const key = id(a);
  const original = await stored(a, key);
  await b.goto(a.url());
  assert.equal(await name(b).inputValue(), "Original");

  // Leave B's library snapshot open while A commits a newer version.
  await button(b, "Manage Heroes").click();
  await button(b, "Delete").waitFor();
  await name(a).fill("Newer");
  const newer = await stored(a, key);
  assert.equal(newer.name, "Newer");
  assert.deepEqual(await stored(b, key), newer);
  await remove(b);
  await b.getByText(/Couldn’t delete this hero/).waitFor();
  assert.deepEqual(await stored(a, key), newer);
  await button(b, "Close").click();

  async function conflict(baseline, expected, edit) {
    await name(b).fill(edit);
    await button(b, "Retry Save").click();
    const warning = b.getByRole("alert").filter({ hasText: "Couldn’t save" });
    assert.match(
      await warning.innerText(),
      expected ? /saved copy changed/ : /no longer in browser storage/,
    );
    assert.equal(await name(b).inputValue(), edit);
    assert.deepEqual(await stored(a, key), expected);
    assert.deepEqual(await download(b), { ...baseline, name: edit });
    await b.locator("a.brand").click();
    const dialog = b.getByRole("dialog", { name: "Discard Unsaved Changes?" });
    await button(dialog, "Cancel").click();
    assert.equal(id(b), key);
    assert.equal(await name(b).inputValue(), edit);
    assert(await button(b, "Retry Save").isVisible());
    assert.deepEqual(await records(a), expected ? [expected] : []);
  }
  await conflict(original, newer, "Conflicting edits");
  // Explicitly reopen A's version, then let A delete it.
  await button(b, "Manage Heroes").click();
  await button(b, "Load").click();
  await button(b, "Confirm").click();
  assert.equal(await name(b).inputValue(), "Newer");
  await button(a, "Manage Heroes").click();
  await remove(a);
  await a.waitForURL(url);
  assert.equal(await stored(b, key), null);
  await conflict(newer, null, "After deletion");

  // Import the backup into A while B still holds its failed edit.
  const backup = await download(b);
  await a.locator('input[type="file"][accept*="json"]').setInputFiles({
    name: "backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(backup)),
  });
  await a.waitForURL((u) => u.searchParams.has("hero"));
  const imported = id(a);
  assert.notEqual(imported, key);
  const saved = await stored(b, imported);
  assert.deepEqual(
    { ...saved, id: key, modifiedAt: backup.modifiedAt },
    backup,
  );
  await button(b, "Manage Heroes").click();
  await button(b, "Duplicate").click();
  await b.getByText(/Created .*Copy/).waitFor();
  const library = await records(a);
  assert.equal(library.length, 2);
  const copy = library.find((item) => item.id !== imported);
  assert.equal(copy.name, "After deletion (Copy)");
  assert.deepEqual(
    { ...copy, id: imported, name: saved.name, modifiedAt: saved.modifiedAt },
    saved,
  );
  assert.equal(await stored(a, key), null);
  assert.deepEqual(await stored(a, imported), saved);
  await button(b, "Close").click();
  assert.deepEqual(await download(b), backup);
  assert.deepEqual(errors, []);
  await context.close();
  console.log(
    width,
    "sequential shared-tab conflicts, recovery, import and duplicate passed",
  );
}
try {
  for (const width of [320, 360, 375, 390, 768, 1280]) await check(width);
} finally {
  await browser.close();
  await site.close();
}
