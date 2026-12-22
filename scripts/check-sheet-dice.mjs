// Run after npm run build with Playwright and Chrome available.
// PLAYWRIGHT_MODULE can point to an existing Playwright index.mjs outside the repo.
import assert from "node:assert/strict";
import { preview } from "vite";

const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const browser = await chromium.launch({ channel: "chrome" });
const server = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4279 },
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
  const mobile = width < 900;
  const roller = page.locator(".roller");
  const quick = (name) => button("Roll attack for " + name);
  const card = (name) =>
    page
      .locator(".sheetPower:visible")
      .filter({ has: page.locator(".power-header__name", { hasText: name }) })
      .first();
  const toggle = (name) =>
    card(name).locator(".spell-accordion__button").first();
  const expanded = (name) =>
    card(name).getByRole("button", { name: "Roll d20", exact: true });
  const close = async () => {
    if (mobile) await button("Close dice roller").tap();
  };
  async function result(formula, value) {
    await roller.waitFor();
    assert.equal(
      await roller.locator(".formulaPreview b").textContent(),
      formula,
    );
    assert.equal(await roller.locator("output").textContent(), value);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
  }
  await page.goto(url + "character-sheet");
  await quick("Scimitar").waitFor();
  await page.evaluate(() => {
    window.diceDraws = 0;
    Math.random = () => {
      window.diceDraws++;
      return 0.5;
    };
  });
  if (mobile) await button("Open dice roller").tap();
  await button("Proficient (+2)").tap();
  await button("Increase Fortune").tap();
  await button("Increase Fortune").tap();
  await roller.getByRole("button", { name: "Roll d20", exact: true }).tap();
  let draws = 0;
  async function same() {
    await result("1d20 + 2 + 1d6", "17d20 (11) + 2 + d6 (4)");
    draws += 2;
    assert.equal(await page.evaluate(() => window.diceDraws), draws);
  }
  await same();
  await close();
  assert.equal(await quick("Enspell Weapon").count(), 0);
  for (const name of ["Scimitar", "Gust", "Double Charge"]) {
    const icon = quick(name);
    const box = await icon.boundingBox();
    assert.ok(box.width >= 44 && box.height >= 44);
    await icon.tap();
    await same();
    await close();
    assert.equal(await toggle(name).getAttribute("aria-expanded"), "false");
    await toggle(name).tap();
    await expanded(name).tap();
    await same();
    await close();
    await icon.press("Enter");
    await same();
    await close();
    assert.equal(await toggle(name).getAttribute("aria-expanded"), "true");
    await toggle(name).tap();
  }
  await quick("Gust").press("Space");
  await same();
  await button("Proficient (+2)").tap();
  await page.getByLabel("Misfortune", { exact: true }).fill("2");
  await page.evaluate(() => {
    Math.random = () => 0.9;
  });
  await roller.locator(".reroll").tap();
  await result("1d20", "25d20 (11, 19) → 19 + 2 + d6 (4)");
  await close();
  await toggle("Gust").tap();
  await page.evaluate(() => {
    Math.random = () => 0.1;
  });
  await card("Gust").getByText("Reroll d20").tap();
  assert.equal(
    await card("Gust").locator("output").textContent(),
    "25d20 (11, 19, 3) → 19 + 2 + d6 (4)",
  );
  await expanded("Gust").tap();
  await result("1d20", "5d20 (3) + 2");
  await roller.getByRole("button", { name: "Roll d20", exact: true }).tap();
  await result("1d20", "3d20 (3)");
  await page.getByLabel("Misfortune", { exact: true }).fill("9");
  await close();
  await quick("Scimitar").tap();
  await result("1d20 − 1d12", "3d20 (3) + 2 − d12 (2)");
  await roller.locator(".reroll").tap();
  await result("1d20 − 1d12", "3d20 (3, 3) → 3 + 2 − d12 (2)");
  await close();
  assert.equal(await card("Gust").locator("output").count(), 0);
  await button("Hero").tap();
  await page.locator(".stat-adjustments button").first().tap();
  await page.getByLabel("Proficiency bonus adjustment").fill("1");
  await button("Apply Adjustments").tap();
  await button("Add Custom Feature").tap();
  await page.getByLabel("Ability Name", { exact: true }).fill("Test Bolt");
  await button("Ability Type, Action").tap();
  await button("Reaction").tap();
  await button("Frequency, At-will").tap();
  await button("Encounter").tap();
  await page.getByLabel("Include Attack Roll").check();
  await page.getByLabel("Attack vs. Defense").fill("Spirit");
  await page.getByLabel("Damage", { exact: true }).fill("1");
  await button("Save Ability").tap();
  await quick("Test Bolt").tap();
  await result("1d20 − 1d12", "4d20 (3) + 3 − d12 (2)");
  await button("Proficient (+3)").tap();
  await close();
  await button("Combat").tap();
  await quick("Test Bolt").tap();
  await result("1d20 + 3 − 1d12", "4d20 (3) + 3 − d12 (2)");
  await close();
  const ready = button("Test Bolt · Ready");
  assert.equal(await ready.getAttribute("aria-pressed"), "false");
  await ready.tap();
  await quick("Test Bolt").press("Space");
  await close();
  assert.equal(
    await button("Test Bolt · Expended").getAttribute("aria-pressed"),
    "true",
  );
  assert.equal(
    await toggle("Test Bolt").getAttribute("aria-expanded"),
    "false",
  );
  await button("Hero").tap();
  await button("Add Custom Feature").tap();
  await page.getByLabel("Ability Name", { exact: true }).fill("Scene Ward");
  await button("Frequency, At-will").tap();
  await button("Once per scene").tap();
  await page.getByLabel("Effect", { exact: true }).fill("Protect an ally.");
  await button("Save Ability").tap();
  await button("Scene Ward · Ready").tap();
  await button("Combat").tap();
  await button("Scene Ward · Expended").tap();
  await button("Test Bolt · Expended").waitFor();
  await button("Scene Ward · Ready").tap();
  await button("Scene Ward · Expended").waitFor();
  await button("Reset Powers").tap();
  await button("Scene Ward · Ready").waitFor();
  await button("Test Bolt · Ready").waitFor();
  assert.deepEqual(errors, []);
  console.log(width, "sheet dice passed");
  await context.close();
}
