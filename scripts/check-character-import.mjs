// Run after building, with Chrome and the same Playwright setup as check-sheet-recovery.mjs.
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { readFile } from "node:fs/promises";
import { preview } from "vite";
import { checkPortraits } from "./check-portraits.mjs";

const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const browser = await chromium.launch({ channel: "chrome" });
const site = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4497 },
});
const url = site.resolvedUrls.local[0];
const prefix = "legends-rise:hero:";
const MiB = 1024 * 1024;
const png = await readFile("src/assets/fortune-icon-v2.png");
const image = (type, bytes) =>
  "data:image/" + type + ";base64," + bytes.toString("base64");
try {
  for (const width of [320, 360, 375, 390, 768, 1280]) await check(width);
} finally {
  await browser.close();
  await site.close();
}

async function check(width) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(8000);
  const errors = [];
  const external = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const sessionUrl = url.replace(/\/$/, "") + "/api/auth/get-session";
  await page.route("**/*", (route) => {
    const target = route.request().url();
    if (target === sessionUrl)
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: "null",
      });
    if (target.startsWith(url + "api/")) {
      external.push(target);
      return route.abort();
    }
    if (
      target.startsWith("https://portrait.invalid/") ||
      target.startsWith("http://portrait.invalid/")
    )
      return route.abort();
    if (target.startsWith(url) && !target.endsWith("/portrait-probe"))
      return route.continue();
    external.push(target);
    return route.abort();
  });
  const button = (name) => page.getByRole("button", { name, exact: true });
  const alert = (text) =>
    page.getByRole("alert").filter({ hasText: text }).first().waitFor();
  const name = page.getByLabel("Hero Name");
  const id = () => new URL(page.url()).searchParams.get("hero");
  const count = () =>
    page.evaluate(
      (p) => Object.keys(localStorage).filter((k) => k.startsWith(p)).length,
      prefix,
    );
  async function choose(json) {
    await page.locator('input[type="file"][accept*="json"]').setInputFiles({
      name: "test.json",
      mimeType: "application/json",
      buffer: Buffer.from(json),
    });
  }
  async function backup(label) {
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      button(label).tap(),
    ]);
    return readFile(await file.path(), "utf8");
  }
  async function load(json) {
    const old = id();
    await choose(json);
    await page.waitForURL(
      (u) => u.searchParams.has("hero") && u.searchParams.get("hero") !== old,
    );
    await page
      .locator('.library a[href="/character-sheet?hero=' + id() + '"]')
      .waitFor();
  }
  await page.goto(url + "character-sheet");
  await button("Edit Hero").tap();
  await name.waitFor();
  const hero = JSON.parse(await backup("Export JSON"));
  await checkPortraits(page, width, load, backup);
  const portraitJSON = (portrait) =>
    JSON.stringify({
      ...hero,
      name: "Portrait",
      sheet: { ...hero.sheet, portrait },
    });
  async function portraitTest(src) {
    await load(portraitJSON(src));
    const key = id();
    await page.locator(".portrait-editor svg.portrait").waitFor();
    assert.equal(await page.locator(".portrait-editor img.portrait").count(), 0);
    assert.equal(JSON.parse(await backup("Export JSON")).sheet.portrait, src);
    await page.reload();
    await name.waitFor();
    await page.locator(".portrait-editor svg.portrait").waitFor();
    assert.equal(await page.locator(".portrait-editor img.portrait").count(), 0);
    await page.getByRole("link", { name: "Open Sheet", exact: true }).tap();
    await page.locator(".sheet").waitFor();
    assert.equal(await page.locator(".sheet img.portrait").count(), 0);
    await page.locator(".sheet svg.portrait").waitFor();
    await page.goto(url + "printable-character-sheets?hero=" + key);
    await page.locator(".paper").first().waitFor();
    assert.equal(await page.locator("img.portrait").count(), 0);
    await page.goto(url + "hero-editor?hero=" + key);
    await name.waitFor();
  }
  await portraitTest("https://portrait.invalid/test.png");
  await portraitTest(image("png", png));
  if (width === 1280) {
    for (const bad of [
      "http://portrait.invalid/p",
      "//portrait.invalid/p",
      "/portrait-probe",
      "blob:https://portrait.invalid/image",
      "data:image/svg+xml;base64," +
        Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>').toString(
          "base64",
        ),
      image("png", Buffer.from("<html>not an image</html>")),
      "data:image/png;base64,not+base64!!!",
      image("png", png.subarray(0, 12)),
    ])
      await portraitTest(bad);
    await portraitTest(
      image("jpeg", await readFile("src/assets/homepage/paladin.jpg")),
    );
    await portraitTest(
      image("webp", await readFile("src/assets/banner-mobile.webp")),
    );
    await portraitTest(
      "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=="
    );
    await page.evaluate(() => {
      const read = File.prototype.text;
      window.reads = 0;
      File.prototype.text = function () {
        window.reads++;
        return read.call(this);
      };
    });
    const exact = JSON.stringify(hero).padEnd(10 * MiB);
    await load(exact);
    assert.equal(await page.evaluate(() => window.reads), 1);
    const before = await count(),
      current = page.url();
    await choose(exact + " ");
    await alert("10 MiB");
    assert.equal(await page.evaluate(() => window.reads), 1);
    assert.equal(page.url(), current);
    assert.equal(await count(), before);
    const bytes = Buffer.alloc(2 * MiB + 1);
    png.copy(bytes);
    const large = image("png", bytes);
    await choose(portraitJSON(large));
    await alert("2 MiB");
    assert.equal(page.url(), current);
    assert.equal(await count(), before);
    // Historical oversized data stays available in exports but never renders.
    await page.evaluate(
      ([key, json]) => localStorage.setItem(key, json),
      [prefix + hero.id, portraitJSON(large)],
    );
    await page.goto(url + "character-sheet?hero=" + hero.id);
    await page.locator("svg.portrait").waitFor();
    await page.goto(url + "hero-editor?hero=" + hero.id);
    await name.waitFor();
    assert.equal(JSON.parse(await backup("Export JSON")).sheet.portrait, large);
    await page.evaluate((k) => localStorage.removeItem(k), prefix + hero.id);
    await portraitTest(image("png", bytes.subarray(0, 2 * MiB)));
  }

  // Invalid imports and failed storage writes cannot displace a failed edit.
  const before = await count(),
    current = page.url();
  await page.evaluate(() => {
    window.write = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage full", "QuotaExceededError");
    };
  });
  await name.fill("Unsaved");
  await button("Retry Save").waitFor();
  await choose("{");
  await alert("malformed JSON");
  const broken = { ...hero, state: { ...hero.state, hp: -1.5 } };
  await choose(JSON.stringify(broken));
  await alert("state.hp");
  await choose(JSON.stringify(hero));
  await button("Confirm").tap();
  await alert("Couldn’t save the imported hero");
  await alert("Browser storage limit reached");
  assert.equal(await name.inputValue(), "Unsaved");
  assert.equal(await count(), before);
  assert.equal(page.url(), current);
  assert.equal(
    await page.evaluate(() =>
      window.dispatchEvent(new Event("beforeunload", { cancelable: true })),
    ),
    false,
  );
  await page.evaluate(() => {
    Storage.prototype.setItem = window.write;
  });
  await button("Retry Save").tap();
  await button("Saved!").waitFor();

  // Preserve the exact original string, including whitespace and signed data.
  const raw = JSON.stringify(broken, null, 3);
  await page.evaluate(
    ([k, v]) => localStorage.setItem(k, v),
    [prefix + hero.id, raw],
  );
  await page.goto(url + "character-sheet?hero=" + hero.id);
  await alert("numerical repair");
  await page.goto(url + "hero-editor?hero=" + hero.id);
  await alert("numerical repair");
  await button("Manage Heroes").tap();
  await page.getByText(/Set state.hp/).waitFor();
  assert.equal(await backup("Export Original JSON"), raw);
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    width,
  );
  await button("Close").tap();
  await load(JSON.stringify(hero));
  assert.notEqual(id(), hero.id);
  assert.equal(
    await page.evaluate((k) => localStorage.getItem(k), prefix + hero.id),
    raw,
  );
  await button("Manage Heroes").tap();
  await button("Duplicate").first().tap();
  await page.getByText(/Created .*Copy/).waitFor();
  await button("Close").tap();

  // An unreadable record is never rendered as markup or rewritten on export.
  const damaged = '  {"name":"<img src=x onerror=alert(1)>",\r\n';
  const damagedKey = prefix + "damaged";
  await page.evaluate(
    ([k, v]) => localStorage.setItem(k, v),
    [damagedKey, damaged],
  );
  await button("Manage Heroes").tap();
  const row = page
    .getByRole("listitem")
    .filter({ hasText: "Unreadable record · damaged" });
  const [original] = await Promise.all([
    page.waitForEvent("download"),
    row.getByRole("button", { name: "Export Original JSON" }).tap(),
  ]);
  assert.equal(await readFile(await original.path(), "utf8"), damaged);
  assert.equal(
    await page.evaluate((k) => localStorage.getItem(k), damagedKey),
    damaged,
  );
  await button("Close").tap();

  const counter = (label) =>
    page.getByRole("spinbutton", { name: label, exact: true });
  const openSheet = () =>
    page.getByRole("link", { name: "Open Sheet", exact: true }).tap();
  const stored = () =>
    page.evaluate((k) => JSON.parse(localStorage.getItem(k)), prefix + id());
  async function roundTrip() {
    assert.equal(await button("Retry Save").count(), 0);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    const saved = await stored();
    await page.reload();
    await counter("HP").waitFor();
    const json = await backup("Export JSON");
    const exported = JSON.parse(json);
    assert.deepEqual(exported.state, saved.state);
    assert.deepEqual(exported.adjustments, saved.adjustments);
    await page.goto(url + "hero-editor");
    await name.waitFor();
    await load(json);
    const imported = await stored();
    assert.notEqual(imported.id, saved.id);
    assert.deepEqual(imported.state, saved.state);
    assert.deepEqual(imported.sheet.resources, saved.sheet.resources);
    assert.deepEqual(imported.adjustments, saved.adjustments);
    return imported;
  }
  const limit = Number.MAX_SAFE_INTEGER;
  const resources = {
    ...hero.sheet.resources,
    maxHP: 12.5,
    mana: limit + 1,
    extras: [{ id: "custom", label: "Custom Pool", max: 3.5 }],
  };
  await load(
    JSON.stringify({
      ...hero,
      sheet: { ...hero.sheet, resources },
      state: { ...hero.state, recoveries: 10 },
    }),
  );
  await openSheet();
  const hp = counter("HP");
  assert.equal(await hp.inputValue(), "12");
  assert(await button("Increase HP").isDisabled());
  await hp.fill("13");
  assert.equal(await hp.inputValue(), "12");
  await button("Decrease HP").press("Space");
  assert.equal(await hp.inputValue(), "11");
  await button("Increase HP").press("Enter");
  assert.equal(await hp.inputValue(), "12");
  await hp.press("ArrowUp");
  assert.equal(await hp.inputValue(), "12");
  await hp.press("ControlOrMeta+a");
  await hp.press("e");
  await hp.press("Tab");
  assert.equal((await stored()).state.hp, 12);
  assert.equal(await hp.inputValue(), "12");
  await counter("Recoveries").press("ArrowDown");
  assert.equal(await counter("Recoveries").inputValue(), "9");
  await button("Decrease Recoveries").tap();
  assert.equal(await counter("Recoveries").inputValue(), "8");
  await counter("Mana").fill(String(limit + 1));
  assert.equal(await counter("Mana").inputValue(), String(limit));
  assert(await button("Increase Mana").isDisabled());
  const pool = counter("Custom Pool");
  await pool.fill("2.75");
  assert.equal(await pool.inputValue(), "2");
  await button("Increase Custom Pool").tap();
  assert(await button("Increase Custom Pool").isDisabled());
  await pool.fill("4");
  assert.equal(await pool.inputValue(), "3");
  const temp = counter("Temporary HP");
  await temp.fill("-1");
  assert.equal(await temp.inputValue(), "0");
  assert(await button("Decrease Temporary HP").isDisabled());
  await temp.fill(String(limit));
  assert(await button("Increase Temporary HP").isDisabled());
  await counter("Hero Points").fill("");
  await counter("Hero Points").press("Tab");
  assert.equal(await counter("Hero Points").inputValue(), "0");
  await button("Gear").tap();
  await page.getByLabel("Gold", { exact: true }).fill("1.25");
  const custom = await roundTrip();
  assert.deepEqual(custom.sheet.resources, resources);
  assert.deepEqual(custom.state, {
    ...hero.state,
    hp: 12,
    recoveries: 8,
    mana: limit,
    temporaryHP: limit,
    heroPoints: 0,
    extras: { custom: 3 },
    gold: 1.25,
  });

  // A safe signed adjustment can still make the calculated maximum unsafe.
  await load(JSON.stringify(hero));
  await openSheet();
  await button("Hero").tap();
  await button("Stat Adjustments").tap();
  await page.getByLabel("Maximum HP adjustment").fill(String(limit));
  await button("Apply Adjustments").press("Enter");
  await page.locator('[data-resource="HP"] [role="status"]').waitFor();
  assert.equal(await hp.inputValue(), "12");
  const adjusted = await roundTrip();
  assert.equal(adjusted.adjustments.maxHP, limit);
  assert.deepEqual(adjusted.state, hero.state);

  const retired = [{ slot: "mythical:11", contentId: "mythical.retired" }];
  await load(JSON.stringify({ ...hero, level: 11, mythicalTalents: retired }));
  await alert("mythical.retired");
  const firstId = id();
  const historical = await backup("Export JSON");
  assert.deepEqual(JSON.parse(historical).mythicalTalents, retired);
  await load(historical);
  assert.notEqual(id(), firstId);
  await openSheet();
  await alert("mythical.retired");
  assert.equal(await button("Combat").count(), 0);
  assert.equal(await page.locator(".dashboard").count(), 0);
  assert.deepEqual((await stored()).mythicalTalents, retired);
  assert.deepEqual((await stored()).state, hero.state);
  assert.deepEqual(external, []);
  assert.deepEqual(errors, []);
  await page.close();
  console.log(
    width,
    "portrait, import, original backup and counter round trips passed; external requests",
    external.length,
  );
}
