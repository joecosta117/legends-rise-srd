// Run against a production build with the same Chrome setup as check-sheet-recovery.mjs.
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { preview } from "vite";

const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const browser = await chromium.launch({ channel: "chrome" });
const server = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4496 },
});
const url = server.resolvedUrls.local[0] + "hero-editor";
try {
  await Promise.all([320, 360, 375, 390, 768, 1280].map(check));
} finally {
  await browser.close();
  await server.close();
}

async function check(width) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const button = (name) => page.getByRole("button", { name, exact: true });
  const name = page.getByLabel("Hero Name");
  const dialog = page.getByRole("dialog", { name: "Discard Unsaved Changes?" });
  const current = () => new URL(page.url()).searchParams.get("hero");
  const records = () =>
    page.evaluate(() =>
      Object.keys(localStorage)
        .filter((k) => k.startsWith("legends-rise:hero:"))
        .map((k) => JSON.parse(localStorage.getItem(k))),
    );
  async function expectHero(id, value) {
    await page.waitForURL(id ? url + "?hero=" + id : url);
    await page.waitForFunction(
      (text) => document.querySelector(".identity input")?.value === text,
      value,
    );
    assert.equal(await name.inputValue(), value);
    assert.equal(await dialog.count(), 0);
  }
  await page.goto(url);
  await name.fill("Aster");
  await page.waitForURL(/\?hero=/);
  const a = current();
  assert(a);
  assert(await name.evaluate((input) => input === document.activeElement));
  const ancestry = page.getByRole("heading", { name: "Ancestry", exact: true });
  const link = page.getByRole("link", { name: "Hero Editor", exact: true });
  for (const path of ["/hero-editor", "/hero-editor/", "/Hero-Editor"]) {
    const href = path + "?hero=" + a;
    const target = new URL(href, url).href;
    if (path !== "/hero-editor") await page.goto(target);
    assert.equal(await name.inputValue(), "Aster");
    await button("Next").tap();
    await ancestry.waitFor();
    await page.evaluate(() => window.scrollTo(0, 0));
    if (await button("Open menu").isVisible()) await button("Open menu").tap();
    if (!(await link.isVisible())) await button("Heroes").tap();
    assert.equal(await link.getAttribute("href"), href);
    await link.tap();
    await link.waitFor({ state: "hidden" });
    await ancestry.waitFor();
    assert.equal(page.url(), target);
    await page.reload();
    assert.equal(await name.inputValue(), "Aster");
    assert.equal(page.url(), target);
  }
  await page.goto(url + "?hero=" + a);
  await expectHero(a, "Aster");
  const file = {
    name: "v1.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({ ...(await records())[0], name: "Imported" }),
    ),
  };
  const choose = () =>
    page.locator('input[type="file"][accept*="json"]').setInputFiles(file);

  // Hold only the selected file's read. Wait for the editor to finish handling
  // it before checking the URL, draft and number of persisted records.
  async function beginRead() {
    await page.evaluate(() => {
      const read = File.prototype.text;
      File.prototype.text = function () {
        File.prototype.text = read;
        return new Promise((resolve) => {
          window.finishRead = () => resolve(read.call(this));
        });
      };
    });
    await choose();
    await page.waitForFunction(() => typeof window.finishRead === "function");
  }
  async function finishRead(count) {
    await page.evaluate(() => {
      window.finishRead();
      delete window.finishRead;
    });
    await page
      .locator(".library button:enabled")
      .filter({ hasText: "Import JSON" })
      .waitFor();
    assert.equal((await records()).length, count);
  }
  await beginRead();
  await button("Next").tap();
  await ancestry.waitFor();
  await finishRead(1);
  assert(await ancestry.isVisible());
  await button("Back").tap();
  await expectHero(a, "Aster");

  await beginRead();
  await name.fill("Aster edited");
  await finishRead(1);
  await expectHero(a, "Aster edited");
  await beginRead();
  await button("New Hero").tap();
  await expectHero(null, "");
  await finishRead(1);
  await expectHero(null, "");
  await name.fill("Birch");
  await page.waitForURL(/\?hero=/);
  const b = current();
  assert(b && b !== a);
  await page.goBack();
  await expectHero(a, "Aster edited");
  await page.goForward();
  await expectHero(b, "Birch");

  await beginRead();
  await button("Manage Heroes").tap();
  await page
    .getByRole("group", { name: "Aster edited", exact: true })
    .getByRole("button", { name: "Load" })
    .tap();
  await expectHero(a, "Aster edited");
  await finishRead(2);
  await beginRead();
  await page.goBack();
  await expectHero(b, "Birch");
  await finishRead(2);
  await expectHero(b, "Birch");
  await page.goForward();
  await expectHero(a, "Aster edited");

  await beginRead();
  await page.evaluate(() => {
    window.write = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new Error("Storage full");
    };
  });
  await name.fill("Unsaved Aster");
  await button("Retry Save").waitFor();
  await finishRead(2);
  await expectHero(a, "Unsaved Aster");
  await page.goBack();
  await dialog.waitFor();
  await button("Cancel").tap();
  await dialog.waitFor({ state: "hidden" });
  await expectHero(a, "Unsaved Aster");
  await page.evaluate(() => {
    Storage.prototype.setItem = window.write;
  });
  await choose();
  await dialog.waitFor();
  await button("Cancel").tap();
  await dialog.waitFor({ state: "hidden" });
  await expectHero(a, "Unsaved Aster");
  assert.equal((await records()).length, 2);
  await choose();
  await dialog.waitFor();
  // Exercise Back before a deferred router render could publish the new ID.
  // Use the real browser history and restore pushState on the first call.
  const immediateBack = width === 360 || width === 1280;
  if (immediateBack) {
    await page.evaluate(() => {
      const push = history.pushState;
      history.pushState = function (...args) {
        history.pushState = push;
        push.apply(this, args);
        history.back();
      };
    });
  }
  await button("Confirm").tap();
  if (immediateBack) {
    await expectHero(a, "Aster edited");
    await page.goForward();
  }
  await page.waitForURL(
    (u) => u.searchParams.has("hero") && u.searchParams.get("hero") !== a,
  );
  const imported = current();
  await expectHero(imported, "Imported");
  assert.equal((await records()).length, 3);
  assert.equal((await records()).find((h) => h.id === a).name, "Aster edited");
  await page.goBack();
  await expectHero(a, "Aster edited");
  await page.goForward();
  await expectHero(imported, "Imported");

  // A clean import also creates exactly one distinct copy.
  await choose();
  await page.waitForURL(
    (u) =>
      u.searchParams.has("hero") && u.searchParams.get("hero") !== imported,
  );
  await expectHero(current(), "Imported");
  assert.equal((await records()).length, 4);
  // Confirmed Back must replace the failed draft even on the same route.
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error("Storage full");
    };
  });
  await name.fill("Discard this change");
  await button("Retry Save").waitFor();
  await page.goBack();
  await dialog.waitFor();
  await button("Confirm").tap();
  await expectHero(imported, "Imported");
  assert.equal(await button("Retry Save").count(), 0);
  await page.goto(url + "?hero=unavailable");
  await page
    .getByRole("alert")
    .filter({ hasText: "unavailable in this browser" })
    .waitFor();
  assert.equal(await name.inputValue(), "");
  assert.equal((await records()).length, 4);
  assert.deepEqual(errors, []);
  await page.close();
  console.log(width, "editor navigation and import passed");
}
