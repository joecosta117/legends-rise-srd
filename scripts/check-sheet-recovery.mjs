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
  await context.route("**/api/auth/get-session", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "null" }),
  );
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
  await checkEditor(page, width, button, dialog, unloadAllowed);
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
  await page
    .getByRole("alert")
    .filter({ hasText: "Browser storage limit reached" })
    .waitFor();
  await page.goBack();
  await dialog.waitFor();
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await note.inputValue(), "Unsaved note");
  assert.equal(await unloadAllowed(), false);
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Legends Rise", exact: true })
    .tap();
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
  // This is a sequential conflict. Wait until the original tab can read
  // the other tab's write before attempting the stale edit.
  const key =
    "legends-rise:hero:" + new URL(page.url()).searchParams.get("hero");
  await page.waitForFunction(
    (key) =>
      JSON.parse(localStorage.getItem(key))?.state.backstory ===
      "Newer version",
    key,
  );
  await note.fill("Stale version");
  await button("Retry Save").tap();
  await page
    .getByRole("alert")
    .filter({ hasText: "saved copy changed" })
    .waitFor();
  await page.goBack();
  await dialog.getByRole("button", { name: "Confirm" }).tap();
  await page.getByRole("link", { name: "Open Sheet" }).tap();
  await button("Notes").tap();
  assert.equal(await note.inputValue(), "Newer version");
  assert.deepEqual(errors, []);
  await context.close();
  console.log(width, "sheet recovery passed");
}

async function checkEditor(page, width, button, dialog, unloadAllowed) {
  const name = page.getByLabel("Hero Name");
  const home = page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Legends Rise", exact: true });
  async function goHome() {
    // The navigation bar hides when a field scrolls down into view.
    await page.evaluate(() => window.scrollTo(0, 0));
    await home.tap();
  }
  const retry = button("Retry Save");
  const warning = page.getByRole("alert").filter({ hasText: "Couldn’t save" });
  await page.goto(url);
  await home.waitFor();
  if (await button("Open menu").isVisible()) await button("Open menu").tap();
  await button("Heroes").tap();
  await page.getByRole("link", { name: "Hero Editor", exact: true }).tap();
  await name.fill("Rowan");
  await page.waitForURL(/hero-editor\?hero=/);
  const editor = page.url();
  const key = "legends-rise:hero:" + new URL(editor).searchParams.get("hero");
  const read = () =>
    page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
  assert.equal((await read()).name, "Rowan");
  assert(await unloadAllowed());
  await goHome();
  await page.locator("main.homepage").waitFor();
  await page.goBack();
  await name.waitFor();

  // Exercise recovery with a real pair as well as ordinary drafts.
  if (width === 375 || width === 1280) {
    await button("Next").tap();
    await button("Next").tap();
    const pick = async (type, label) => {
      const box = page.locator('[data-type="' + type + '"]');
      await box.locator(".dropdown-button").tap();
      await box
        .locator(".dropdown-item")
        .filter({ hasText: label })
        .first()
        .tap();
    };
    if (width === 375) {
      await page
        .getByRole("checkbox", { name: "Dual Classing" })
        .press("Space");
      await pick("class-0", "Paladin");
      await pick("class-1", "Rogue");
      await pick("defenseClassId", "Paladin");
      await pick("equipmentClassId", "Rogue");
      assert.equal((await read()).classChoice.dual.classId, "class.rogue");
    } else {
      await pick("class", "Warrior");
      await page.getByRole("radio", { name: "Custom Build" }).check();
      await pick("subclass", "Slayer");
      assert.equal((await read()).classChoice.id, "class.warrior");
    }
    await button("Back").tap();
    await button("Back").tap();
    // Reopen the draft so manual Save Hero starts from a fresh editing state,
    // matching the other viewports after their remount.
    await goHome();
    await page.locator("main.homepage").waitFor();
    await page.goBack();
    await name.waitFor();
  }
  const baseline = await read();
  await page.evaluate(() => {
    window.originalGet = Storage.prototype.getItem;
    Storage.prototype.getItem = () => {
      throw new DOMException("Storage inaccessible", "SecurityError");
    };
  });
  // Two clicks in one JS task, before the manual save transition commits.
  await button("Save Hero").evaluate((save) => {
    save.click();
    document.querySelector("a.brand").click();
  });
  await dialog.waitFor();
  await button("Cancel").tap();
  await dialog.waitFor({ state: "hidden" });
  await retry.waitFor();
  await name.fill("Unsaved Rowan");
  assert.equal(await name.inputValue(), "Unsaved Rowan");
  await warning.waitFor();
  assert.match(await warning.innerText(), /storage access is blocked/);
  await button("Next").tap();
  // Let the section focus and scroll finish before scrolling up to the header.
  await page
    .locator(".workspace > section > h2:focus")
    .filter({ hasText: "Ancestry" })
    .waitFor();
  await goHome();
  await button("Cancel").tap();
  await dialog.waitFor({ state: "hidden" });
  await page.getByRole("heading", { name: "Ancestry", exact: true }).waitFor();
  await button("Back").tap();
  assert.equal(await name.inputValue(), "Unsaved Rowan");
  await page.goBack();
  await dialog.waitFor();
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.equal(page.url(), editor);
  assert.equal(await unloadAllowed(), false);
  if (width === 1280) {
    const prompt = page.waitForEvent("dialog");
    const reload = page.reload().catch((error) => error);
    const native = await prompt;
    await native.dismiss();
    assert.equal(native.type(), "beforeunload");
    await reload;
  }
  await retry.tap();
  await warning.waitFor();
  assert.equal(await name.inputValue(), "Unsaved Rowan");
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    width,
  );
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    button("Export JSON").tap(),
  ]);
  const backup = JSON.parse(await readFile(await file.path(), "utf8"));
  assert.deepEqual(backup, { ...baseline, name: "Unsaved Rowan" });
  assert.equal(await unloadAllowed(), false);
  await page.evaluate(() => {
    Storage.prototype.getItem = window.originalGet;
  });
  assert.deepEqual(await read(), baseline);
  await retry.tap();
  await button("Saved!").waitFor();
  assert(await unloadAllowed());
  assert.equal((await read()).name, backup.name);
  await goHome();
  await page.locator("main.homepage").waitFor();
  await page.goBack();
  await name.waitFor();

  // Another tab wins. A failed retry must preserve both versions.
  const other = await page.context().newPage();
  await other.goto(editor);
  await other.getByLabel("Hero Name").fill("Newer Rowan");
  const newer = await read();
  assert.equal(newer.name, "Newer Rowan");
  await other.close();
  await name.fill("Stale Rowan");
  await retry.tap();
  assert.equal(await name.inputValue(), "Stale Rowan");
  assert.deepEqual(await read(), newer);
  await goHome();
  await button("Confirm").tap();
  await page.locator("main.homepage").waitFor();
  await page.goBack();
  assert.equal(await name.inputValue(), "Newer Rowan");

  // A local discard already has its own confirmation and URL replacement.
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error("Storage full");
    };
  });
  await name.fill("Discard me");
  await retry.waitFor();
  assert.match(await warning.innerText(), /Check browser storage and retry/);
  assert.doesNotMatch(await warning.innerText(), /limit reached/);
  await button("New Hero").tap();
  await button("Confirm").tap();
  await page.waitForURL(url + "hero-editor");
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await name.inputValue(), "");
  assert.equal(await dialog.count(), 0);
  assert(await unloadAllowed());
  assert.deepEqual(await read(), newer);
  console.log(width, "editor recovery passed");
}
