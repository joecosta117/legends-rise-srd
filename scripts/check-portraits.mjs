// Run from check-character-import.mjs under its network and page error guards.
// Signed-out local heroes cannot upload portraits: editor and play sheet ignore
// inline data URLs, while browser storage and JSON backup retain the exact
// original value for later cloud conversion.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const prefix = "legends-rise:hero:";

export async function checkPortraits(page, width, load, backup) {
  const button = (name) => page.getByRole("button", { name, exact: true });
  const editor = page.locator(".portrait-editor");
  const id = () => new URL(page.url()).searchParams.get("hero");
  const base = new URL(page.url()).origin + "/";
  const saved = (key = id()) =>
    page.evaluate((k) => JSON.parse(localStorage.getItem(k)), prefix + key);
  const original = await saved();
  assert.ok(original, "expected a saved local hero");
  assert.equal(original.sheet.portrait, undefined);

  async function shoot(label) {
    if (width <= 740) {
      await editor.evaluate((el) =>
        el.scrollIntoView({ block: "center", behavior: "instant" }),
      );
    } else {
      await page.evaluate(() =>
        window.scrollTo({ top: 0, behavior: "instant" }),
      );
    }
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    if (process.argv[3])
      await page.screenshot({
        path: process.argv[3] + "/" + label + "-" + width + ".png",
      });
  }

  await editor.waitFor();
  assert.equal(await editor.locator('input[type="file"]').count(), 0);
  for (const label of ["Upload Portrait", "Replace", "Remove"])
    assert.equal(
      await button(label).count(),
      0,
      `signed-out editor must not offer ${label}`,
    );
  await editor
    .getByText("Sign in to add a portrait to your hero.", { exact: true })
    .waitFor();
  await editor.locator("svg.portrait").waitFor();
  await shoot("empty");

  // A local draft with a legacy inline portrait keeps the data in storage and
  // export, but the signed-out portrait control ignores data URLs.
  const png = await readFile("src/assets/fortune-icon-v2.png");
  const portrait = "data:image/png;base64," + png.toString("base64");
  await load(
    JSON.stringify({
      ...original,
      name: "Portrait",
      sheet: { ...original.sheet, portrait },
    }),
  );
  const key = id();
  assert.notEqual(key, original.id);
  await editor.waitFor();
  await editor.locator("svg.portrait").waitFor();
  assert.equal(await editor.locator("img.portrait").count(), 0);
  assert.equal(await editor.locator('input[type="file"]').count(), 0);
  for (const label of ["Upload Portrait", "Replace", "Remove"])
    assert.equal(await button(label).count(), 0);
  assert.equal(JSON.parse(await backup("Export JSON")).sheet.portrait, portrait);
  await shoot("ignored-data-url");

  assert.equal((await saved(key)).sheet.portrait, portrait);
  await page.reload();
  await page.getByLabel("Hero Name").waitFor();
  await editor.waitFor();
  await editor.locator("svg.portrait").waitFor();
  assert.equal(await editor.locator("img.portrait").count(), 0);
  await page.getByRole("link", { name: "Open Sheet", exact: true }).tap();
  await page.locator(".sheet").waitFor();
  assert.equal(await page.locator(".sheet img.portrait").count(), 0);
  await page.locator(".sheet svg.portrait").waitFor();
  assert.equal((await saved(key)).sheet.portrait, portrait);
  await page.goto(base + "printable-character-sheets?hero=" + key);
  await page.locator(".paper").first().waitFor();
  assert.equal(await page.locator("img.portrait").count(), 0);
  await page.goto(base + "hero-editor?hero=" + key);
  await page.getByLabel("Hero Name").waitFor();
  await editor.waitFor();
  await editor.locator("svg.portrait").waitFor();
  assert.equal(await editor.locator("img.portrait").count(), 0);
}
