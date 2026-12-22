// Run after npm run build with Playwright and Chrome available.
// Optional arguments specify the build directory and an existing screenshot directory.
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
  preview: { host: "127.0.0.1", port: 4352 },
});
const url = server.resolvedUrls.local[0];
try {
  await Promise.all([320, 360, 375, 390, 768, 1280].map(check));
} finally {
  await browser.close();
  await server.close();
}

async function check(width) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    hasTouch: width < 768,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const button = (name) => page.getByRole("button", { name, exact: true });
  const start = button("Reorder Abilities");
  const done = button("Done").first();
  const restore = button("Restore Default Order");
  const activate = (locator) => (width < 768 ? locator.tap() : locator.click());
  const sheet = url + "character-sheet";
  const key = "legends-rise:hero:vesper-vale";
  const saved = () =>
    page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
  const seed = (d) =>
    page.evaluate(
      (hero) =>
        localStorage.setItem(
          "legends-rise:hero:" + hero.id,
          JSON.stringify(hero),
        ),
      d,
    );
  const names = async () => {
    await start.waitFor();
    return page
      .locator(".sheetPower:visible .power-header__name")
      .evaluateAll((nodes) => nodes.map((node) => node.firstChild.textContent));
  };
  await page.goto(sheet);
  const baseline = await names();
  assert.deepEqual(baseline.slice(0, 2), ["Scimitar", "Long Ranged Bow"]);
  const card = page
    .locator(".sheetPower:visible")
    .filter({ hasText: "Scimitar" })
    .first()
    .locator(".spell-accordion__button")
    .first();
  await card.click();
  await start.press("Enter");
  if (process.argv[3]) {
    await done.evaluate((el) =>
      window.scrollBy(0, el.getBoundingClientRect().top - 120),
    );
    await page.screenshot({
      path: process.argv[3] + "/order-" + width + ".png",
    });
  }
  assert.equal(await restore.isDisabled(), true);
  const up = button("Move Long Ranged Bow up");
  await up.press("Space");
  assert.equal(await up.getAttribute("aria-disabled"), "true");
  await page.keyboard.press("Enter"); // Boundary is a no-op even with focus retained.
  assert.ok(await up.evaluate((el) => el === document.activeElement));
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    width,
  );
  assert.deepEqual((await saved()).abilityOrder.Action.slice(0, 2), [
    "strike:bow",
    "strike-scimitar",
  ]);
  await activate(done);
  assert.equal(await card.getAttribute("aria-expanded"), "true");
  const ordered = ["Long Ranged Bow", "Scimitar", ...baseline.slice(2)];
  assert.deepEqual(await names(), ordered);
  await page.reload();
  assert.deepEqual(await names(), ordered);
  await activate(start);
  await activate(button("Move Scimitar up"));
  await activate(button("Move Scimitar down"));
  await activate(restore);
  await activate(button("Done").last());
  assert.deepEqual(await names(), baseline);
  assert.equal((await saved()).abilityOrder, undefined);
  if (width === 1280) {
    const original = await saved();
    await seed({ ...original, id: "other", name: "Other" });
    const feature = (id, name, type = "Action") => ({
      id: "custom:" + id,
      custom: { name, body: "Example", type: type ?? undefined },
    });
    original.customFeatures = [
      feature("one", "First"),
      feature("two", "Second"),
      feature("ward", "Ward", "Reaction"),
      feature("shield", "Shield", "Reaction"),
      feature("dash", "Dash", "Maneuver"),
      feature("spark", "Spark", "Free Action"),
      feature("gift", "Gift", null),
    ];
    original.sheet.attacks.push({
      id: "bow-attack",
      weaponId: "bow",
      card: {},
    });
    original.sheet.equipment.items.push({
      id: "lens",
      name: "Lens",
      active: true,
      customRelic: {
        tier: 1,
        category: "Other",
        properties: "Blue light",
        grants: [feature("beam", "Beam")],
      },
    });
    await seed(original);
    await page.reload();
    await start.click();
    for (const name of [
      "Long Ranged Bow",
      "Gust",
      "Dash",
      "Spark",
      "Gift",
      "Second",
    ]) {
      await button("Move " + name + " up").click();
    }
    await button("Move Beam up").click();
    await button("Move Shield up").click();
    await done.click();
    const order = (await saved()).abilityOrder;
    assert.deepEqual(order.Action.slice(0, 4), [
      "bow-attack",
      "strike-scimitar",
      "gust",
      "double-charge",
    ]);
    assert.equal(order.Maneuver.at(-2), "custom:dash");
    assert.equal(order["Free Action"][0], "custom:spark");
    assert.equal(order.Passive.at(-2), "custom:gift");
    assert.deepEqual(order.Reaction.slice(-2), [
      "custom:shield",
      "custom:ward",
    ]);
    assert.ok(order.Action.includes("relic:lens:custom:beam"));
    assert.ok(Object.values(order).flat().includes("double-charge"));
    assert.ok(Object.values(order).flat().includes("lightning-bolt"));
    const download = page.waitForEvent("download");
    await button("Export JSON").click();
    const exported = JSON.parse(
      await readFile(await (await download).path(), "utf8"),
    );
    assert.deepEqual(exported.abilityOrder, order);
    await page.goto(sheet + "?hero=other");
    assert.deepEqual(await names(), baseline);
    await page.goto(url + "hero-editor?hero=vesper-vale");
    await page.getByLabel("Hero Name").fill("Renamed Hero");
    assert.equal((await saved()).name, "Renamed Hero");
    assert.deepEqual((await saved()).abilityOrder, order);
    const revised = await saved();
    revised.customFeatures[1].custom.name = "Renamed";
    revised.sheet.equipment.items[0].active = false;
    revised.sheet.abilities = revised.sheet.abilities.filter(
      (a) => a.id !== "gust",
    );
    revised.abilityOrder.Action.unshift(
      "custom:ward",
      "unavailable",
      "double-charge",
    );
    revised.sheet.equipment.weapons.unshift({
      ...revised.sheet.equipment.weapons[0],
      id: "another",
      name: "New Weapon",
    });
    await seed(revised);
    await page.goto(sheet);
    await start.click();
    const actions = page.locator(".orderList").first().locator("li span");
    const rows = await actions.evaluateAll((items) =>
      items.map((el) => el.firstChild.textContent),
    );
    assert.deepEqual(rows.slice(-3), ["Renamed", "First", "New Weapon"]);
    assert.deepEqual(rows.slice(0, 3), [
      "Long Ranged Bow",
      "Scimitar",
      "Double Charge",
    ]);
    assert.ok(
      !rows.includes("Beam") &&
        !rows.includes("Ward") &&
        !rows.includes("Gust"),
    );
    assert.equal(rows.filter((name) => name === "Double Charge").length, 1);
    await seed(exported);
    await page.goto(url + "printable-character-sheets?hero=vesper-vale");
    await page.locator('.reference [data-power="custom:two"]').waitFor();
    const printed = await page
      .locator(".reference [data-power]")
      .evaluateAll((nodes) => nodes.map((node) => node.dataset.power));
    for (const ids of Object.values(order)) {
      assert.deepEqual(
        printed.filter((id) => ids.includes(id)),
        ids.filter((id) => printed.includes(id)),
      );
    }
    assert.ok(
      printed.includes("custom:one") &&
        printed.includes("relic:lens:custom:beam"),
    );
  }
  assert.deepEqual(errors, []);
  await page.close();
  console.log(width, "ability ordering passed");
}
