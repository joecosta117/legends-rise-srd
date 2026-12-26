// Run with the same production build and Chrome setup as check-sheet-recovery.mjs.
import { Buffer } from "node:buffer";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer, preview } from "vite";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const loader = await createServer({
  ssr: {
    noExternal: ["react-router-dom", "react-router"],
    resolve: { conditions: ["module", "import"] },
  },
  server: { middlewareMode: true, watch: null, ws: false },
  optimizeDeps: { noDiscovery: true },
});
async function fixture() {
  const { newDraft } = await loader.ssrLoadModule("/src/character/drafts.ts");
  const { changeClass } = await loader.ssrLoadModule(
    "/src/character/classes.ts",
  );
  const { loadClass } = await loader.ssrLoadModule(
    "/src/character/abilities.tsx",
  );
  const { stats } = await loadClass("class.warrior");
  const { hp, recoveries } = stats;
  try {
    stats.hp = hp - 2;
    stats.recoveries = recoveries - 2;
    const { updated } = await changeClass(
      { ...newDraft(), name: "Rowan" },
      { id: "class.warrior", picks: {} },
      2,
    );
    updated.state.temporaryHP = 4;
    updated.state.recoveries = 3;
    return { json: JSON.stringify(updated), hp, recoveries };
  } finally {
    Object.assign(stats, { hp, recoveries });
  }
}
const { json, hp, recoveries } = await fixture().finally(() => loader.close());
const original = JSON.parse(json);
const key = "legends-rise:hero:" + original.id;
const browser = await chromium.launch({ channel: "chrome" });
const site = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4293 },
});
const url = site.resolvedUrls.local[0];
try {
  await Promise.all([320, 360, 375, 390, 768, 1280].map(check));
} finally {
  await browser.close();
  await site.close();
}

async function check(width) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    reducedMotion: "reduce",
    hasTouch: true,
  });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const button = (name) => page.getByRole("button", { name, exact: true });
  const link = (name) => page.getByRole("link", { name, exact: true });
  const get = () => page.evaluate((k) => localStorage.getItem(k), key);
  const dialog = page.getByRole("dialog", { name: "Character Rules Update" });
  const indicator = "Review Rules Updates";
  const apply = button("Apply Selected Changes");
  async function download(name) {
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      button(name).tap(),
    ]);
    return JSON.parse(await readFile(await file.path(), "utf8"));
  }
  await page.goto(url);
  await page.evaluate(([k, j]) => localStorage.setItem(k, j), [key, json]);
  await page.addInitScript(() => {
    const write = Storage.prototype.setItem;
    window.writes = 0;
    Storage.prototype.setItem = function (k, v) {
      if (k.startsWith("legends-rise:hero:")) window.writes++;
      return write.call(this, k, v);
    };
  });
  const sheet = url + "character-sheet?hero=" + original.id;
  await page.goto(sheet);
  await button("Level Up").tap();
  await page.getByText("Saved values this level change will replace").waitFor();
  await button("Cancel").tap();
  assert.equal(await page.evaluate(() => window.writes), 0);
  await link(indicator).tap();
  await dialog.waitFor();
  assert.equal(await apply.isDisabled(), true);
  assert((await dialog.innerText()).includes(`${hp - 2} → ${hp}`));
  assert(
    (await dialog.innerText()).includes(`${recoveries - 2} → ${recoveries}`),
  );
  assert.ok(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth));
  assert.deepEqual(await download("Export Backup"), original);
  await page.getByRole("checkbox", { name: /Base HP/ }).tap();
  await dialog.getByText(`Current HP · ${hp - 2} → ${hp}`).waitFor();
  if (process.argv[3])
    await page.screenshot({
      path: process.argv[3] + "/rules-" + width + ".png",
    });
  await page.keyboard.press("Escape");
  assert.equal(await get(), json);
  assert.equal(await page.evaluate(() => window.writes), 0);
  await page.reload();
  await button(indicator).waitFor();
  assert.equal(await dialog.count(), 0);
  await button(indicator).tap();
  await button("Cancel").tap();
  assert.equal(await get(), json);
  if (width === 1280) {
    await button("Next").tap();
    await button("Next").tap();
    const box = page.locator('[data-type="subclass"]');
    await box.locator(".dropdown-button").tap();
    await box
      .locator(".dropdown-item")
      .filter({ hasText: "Slayer" })
      .first()
      .tap();
    await page.getByRole("dialog", { name: "Replace Saved Values?" }).waitFor();
    await button("Cancel").tap();
    assert.equal(await get(), json);
  }
  await button(indicator).tap();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await dialog.getByText(`Current HP · ${hp - 2} → ${hp}`).waitFor();
  if (width === 320)
    await page.evaluate(() => {
      window.write = Storage.prototype.setItem;
      Storage.prototype.setItem = () => {
        throw new Error("Full");
      };
    });
  await apply.tap();
  const expected = structuredClone(original);
  expected.sheet.resources.maxHP = hp;
  expected.state.hp = hp;
  if (width === 320) {
    await button("Retry Save").waitFor();
    assert.equal(await get(), json);
    assert.deepEqual(await download("Export JSON"), expected);
    await page.evaluate(() => (Storage.prototype.setItem = window.write));
    await button("Retry Save").tap();
  }
  await dialog.waitFor({ state: "hidden" });
  const partial = JSON.parse(await get());
  assert.deepEqual(partial, { ...expected, modifiedAt: partial.modifiedAt });
  await button(indicator).tap();
  assert.equal(await dialog.getByRole("checkbox").count(), 1);
  await dialog.getByRole("checkbox").tap();
  await apply.tap();
  const final = JSON.parse(await get());
  expected.sheet.resources.recoveries = recoveries;
  assert.deepEqual(final, { ...expected, modifiedAt: final.modifiedAt });
  assert.deepEqual(await download("Export JSON"), final);
  await page.locator('input[type="file"][accept*="json"]').setInputFiles({
    name: "hero.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(final)),
  });
  await page.waitForURL(
    (u) =>
      !!u.searchParams.get("hero") &&
      u.searchParams.get("hero") !== original.id,
  );
  await button("Manage Heroes").tap();
  await page
    .locator(".manage-heroes h3")
    .filter({ hasText: "Rowan" })
    .first()
    .waitFor();
  await button("Close").tap();
  const nav = page.locator(".hero-editor nav");
  const dropdown = nav.locator(
    '[data-type="section"] .dropdown-button:visible',
  );
  const step = nav
    .locator("button.button:visible")
    .filter({ hasText: "Review" })
    .first();
  await step.or(dropdown).tap();
  if (await dropdown.isVisible())
    await nav
      .locator(".dropdown-item")
      .filter({ hasText: "Review" })
      .first()
      .tap();
  await page.locator("dt").filter({ hasText: "Max HP" }).first().waitFor();
  assert.match(
    await page.locator("dl").filter({ hasText: "Max HP" }).first().innerText(),
    new RegExp("\\b" + hp + "\\b"),
  );
  assert.equal(await button(indicator).count(), 0);
  await link("Open Sheet").last().tap();
  await page.locator(`[data-resource="HP"] input[max="${hp}"]`).waitFor();
  await page
    .locator(`[data-resource="Recoveries"] input[max="${recoveries}"]`)
    .waitFor();
  assert.equal(await link(indicator).count(), 0);
  await button("Level Up").tap();
  await page.getByRole("dialog").waitFor();
  assert.equal(
    await page.getByText("Saved values this level change will replace").count(),
    0,
  );
  await button("Cancel").tap();
  await page.goto(url + "printable-character-sheets?hero=" + original.id);
  await page.locator(".hit-points").first().waitFor();
  assert.match(
    await page.locator(".hit-points").first().innerText(),
    new RegExp("\\b" + hp + "\\b"),
  );
  assert.deepEqual(JSON.parse(await get()), final);
  if (width === 360) {
    await page.evaluate(([k, j]) => localStorage.setItem(k, j), [key, json]);
    await page.goto(url + "hero-editor?hero=" + original.id);
    await button(indicator).tap();
    await dialog.getByRole("checkbox").first().tap();
    const newer = JSON.stringify({
      ...original,
      name: "Other tab",
      modifiedAt: new Date().toISOString(),
    });
    await page.evaluate(([k, j]) => localStorage.setItem(k, j), [key, newer]);
    await apply.tap();
    await button("Retry Save").waitFor();
    assert.equal(await get(), newer);
    assert.equal((await download("Export JSON")).sheet.resources.maxHP, hp);
  }
  assert.deepEqual(errors, []);
  await page.close();
  console.log(
    width,
    "rules dialog, keyboard, backup, partial and repeat comparison, import, sheet and print passed",
  );
}
