// Run after npm run build with Playwright and Chrome available.
// PLAYWRIGHT_MODULE can point to an existing Playwright index.mjs outside the repo.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { preview } from "vite";

const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const browser = await chromium.launch({ channel: "chrome" });
const server = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4278 },
});
const url = server.resolvedUrls.local[0];
try {
  await Promise.all([320, 360, 375, 390, 768, 1280].map(check));
} finally {
  await browser.close();
  await server.close();
}

async function check(width) {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const button = (name) => page.getByRole("button", { name, exact: true });
  const note = page.getByLabel("Backstory", { exact: true });
  const dialog = page.getByRole("dialog", { name: "Discard Unsaved Changes?" });
  const unloadAllowed = () =>
    page.evaluate(() =>
      window.dispatchEvent(new Event("beforeunload", { cancelable: true })),
    );
  await page.goto(url + "hero-editor");
  await page.getByLabel("Hero Name").fill("Rowan");
  await page.getByRole("link", { name: "Open Sheet" }).tap();
  await button("Notes").tap();
  assert.equal(await unloadAllowed(), true);
  await page.evaluate(() => {
    window.originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage full", "QuotaExceededError");
    };
  });
  await note.fill("Unsaved note");
  await page.getByRole("alert").filter({ hasText: "Couldn’t save" }).waitFor();
  await page.goBack();
  await dialog.waitFor();
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await note.inputValue(), "Unsaved note");
  assert.equal(await unloadAllowed(), false);
  await page.getByRole("link", { name: "Legends Rise", exact: true }).tap();
  await dialog.getByRole("button", { name: "Cancel" }).tap();
  await dialog.waitFor({ state: "hidden" });
  await note.fill("Latest unsaved note");
  assert.equal(await note.inputValue(), "Latest unsaved note");
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    width,
  );
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    button("Export JSON").tap(),
  ]);
  const backup = JSON.parse(await readFile(await download.path(), "utf8"));
  assert.equal(backup.state.backstory, "Latest unsaved note");
  await page.evaluate(() => {
    Storage.prototype.setItem = window.originalSetItem;
  });
  await button("Retry Save").tap();
  await button("Saved!").waitFor();
  assert.equal(await unloadAllowed(), true);
  await page.goBack();
  await page.getByRole("link", { name: "Open Sheet" }).tap();
  await button("Notes").tap();
  assert.equal(await note.inputValue(), "Latest unsaved note");

  // A conflicting retry must still compare against the last successful write.
  const other = await context.newPage();
  await other.goto(page.url());
  await other.getByRole("button", { name: "Notes", exact: true }).tap();
  await other.getByLabel("Backstory", { exact: true }).fill("Newer version");
  await note.fill("Stale version");
  await button("Retry Save").tap();
  await page.goBack();
  await dialog.getByRole("button", { name: "Confirm" }).tap();
  await page.getByRole("link", { name: "Open Sheet" }).tap();
  await button("Notes").tap();
  assert.equal(await note.inputValue(), "Newer version");
  assert.deepEqual(errors, []);
  await context.close();
  console.log(width, "sheet recovery passed");
}
