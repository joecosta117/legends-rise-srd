// node scripts/check-bestiary-browser.mjs <production build> [capture directory]
import {
  checkStatblockCopy,
  checkCopyFallback,
} from "./check-statblock-copy.mjs";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { createServer, preview } from "vite";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
async function publishedAnchors() {
  const loader = await createServer({
    ssr: {
      noExternal: ["react-router-dom", "react-router"],
      resolve: { conditions: ["module", "import"] },
    },
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { monsters } = await loader.ssrLoadModule(
      "/src/content/bestiary/monsters/index.ts",
    );
    const { default: hazards } = await loader.ssrLoadModule(
      "/src/content/bestiary/hazards.tsx",
    );
    return {
      monsters: monsters.map((e) => e.anchor),
      hazards: hazards.map((e) => e.anchor),
    };
  } finally {
    await loader.close();
  }
}
const anchors = await publishedAnchors();
const browser = await chromium.launch({ channel: "chrome" });
const server = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4391 },
});
const base = server.resolvedUrls.local[0];
const dir = process.argv[3];
if (dir) await mkdir(dir, { recursive: true });
async function run(width) {
  const p = await browser.newPage({
    viewport: { width, height: 960 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(12000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const results = {};
  const list = p.locator(".bestiary-list");
  const entries = list.locator(".spell-accordion");
  const search = list.getByLabel("Search monsters");
  const status = list.locator(".bestiary-results [role=status]");
  const open = async (anchor, route = "monsters") => {
    await p.goto(base + route + "#" + anchor);
    const panel = p.locator("#" + anchor);
    await panel.locator(".monster").first().waitFor();
    assert.equal(
      await panel
        .locator(".spell-accordion__button")
        .getAttribute("aria-expanded"),
      "true",
    );
    return panel;
  };
  for (const route of ["hazards", "monsters"]) {
    for (const id of anchors[route]) {
      const panel = await open(id, route);
      await p.evaluate(() => document.fonts.ready);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      results[id] = await panel.evaluate((el) => ({
        text: el.innerText,
        links: [...el.querySelectorAll("a")].map((a) => [
          a.textContent,
          a.getAttribute("href"),
        ]),
        icons: [...el.querySelectorAll("svg")].map((i) => [
          i.getAttribute("class"),
          i.getAttribute("aria-label"),
        ]),
        stats: [...el.querySelectorAll("[data-stat]")].map((stat) => [
          stat.dataset.stat,
          stat.querySelector("dd").innerText,
        ]),
        blocks: [...el.querySelectorAll(".monster")].map((b) => b.dataset.name),
      }));
      if (
        dir &&
        [
          "hellhound",
          "giant-wolf",
          "necro-ooze",
          "restless-tomb",
          "bloodsoaked-ground",
          "flesh-golem",
          "rot-woodlord",
          "pixie",
          "unicorn",
          "void-seer",
          "void-herald",
          "kraken",
          "medusa",
          "alpha-werewolf",
          "ancient-storm-dragon",
          "adult-storm-dragon",
          "elemental-minion",
          "nascent-elder-god",
          "angel-high-guard",
        ].includes(id) &&
        [375, 1280].includes(width)
      )
        await panel.screenshot({
          path: dir + "/" + id + "-" + width + ".png",
          animations: "disabled",
        });
      await checkStatblockCopy(panel, id, width);
    }
  }
  for (const [id, child] of [
    ["medusa", "Animated Statue"],
    ["alpha-werewolf", "Lesser Werewolf"],
    ["flesh-golem", "Detached Limb"],
    ["rot-woodlord", "Rot Spawn Minion"],
    ["restless-tomb", "Ghostly Warrior"],
  ])
    assert.equal(results[id].blocks[1], child);
  assert.deepEqual(results["restless-tomb"].stats.slice(0, 3), [
    ["Countdown Die", "d4"],
    ["PB", "+4"],
    ["Consequence", "4 necrotic damage"],
  ]);
  assert.deepEqual(results["bloodsoaked-ground"].stats, [
    ["Countdown Die", "d8"],
    ["PB", "+2"],
    ["Consequence", "2 necrotic damage"],
  ]);
  assert.match(results["angel-high-guard"].text, /Tier 3 Minion/);
  if (dir)
    await writeFile(dir + "/" + width + ".json", JSON.stringify(results));
  assert.deepEqual(results["necro-ooze"].blocks, ["Necro Ooze", "Necro Slime"]);
  const boss = await open("necro-ooze");
  const toggle = boss.locator(".spell-accordion__button");
  await toggle.press("Space");
  assert(
    await boss.locator(".spell-accordion__panel").evaluate((el) => el.inert),
  );
  await toggle.tap();
  assert.equal(await toggle.getAttribute("aria-expanded"), "true");
  await boss.locator(".tooltip-container").first().tap();
  await p.getByRole("tooltip").first().waitFor();
  await p.keyboard.press("Escape");
  for (const query of ["  SLIME ", " OOZE "]) {
    const expected = anchors.monsters.filter((anchor) =>
      results[anchor].blocks[0]
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    );
    await search.fill(query);
    assert.equal(Number.parseInt(await status.innerText()), expected.length);
    assert.equal(await entries.count(), Math.min(expected.length, 20));
  }
  await list.getByText("Reset Filters").click();
  const filter = async (type, value) => {
    const field = list.locator('.dropdown[data-type="' + type + '"]');
    await field.locator(".dropdown-button").click();
    await field.getByRole("button", { name: value, exact: true }).click();
  };
  for (const [type, id] of [
    ["Angel", "unicorn"],
    ["Faerie", "dryad"],
    ["Plant", "dryad"],
  ]) {
    await filter("type", type);
    assert.equal(await list.locator("#" + id).count(), 1);
  }
  await filter("type", "Beast");
  for (const id of ["unicorn", "pegasus", "giant-bear"])
    assert.equal(await list.locator("#" + id).count(), 1);
  assert.equal(await list.locator("#black-ooze").count(), 0);
  await filter("threat", "Boss");
  await filter("role", "Bruiser");
  await filter("tier", "Tier 1");
  assert(await list.locator("#tyrannosaurus").count());
  await search.fill("tyran");
  await open("ooze-cube");
  assert.equal(await search.inputValue(), "");
  assert.equal(
    await list.locator('[data-type="tier"] .dropdown-button').innerText(),
    "Tier 1",
  );
  await list.getByText("Reset Filters").click();
  assert.equal(await entries.count(), 20);
  const ids = () => entries.evaluateAll((els) => els.map((el) => el.id));
  const first = await ids();
  await list.getByText("Next", { exact: true }).click();
  assert.notDeepEqual(await ids(), first);
  await list.getByText("Previous", { exact: true }).click();
  assert.deepEqual(await ids(), first);
  await list.getByText("Name Sort").click();
  assert.notDeepEqual(await ids(), first);
  await list.getByText("Tier Sort").click();
  await list.getByText("Tier Sort").click();
  assert((await entries.first().innerText()).includes("Tier 3"));
  await entries.nth(0).locator("button").first().press("Enter");
  await entries.nth(1).locator("button").first().press("Enter");
  assert.equal(
    await entries
      .locator(".spell-accordion__button[aria-expanded=true]")
      .count(),
    2,
  );
  await open("giant-wolf");
  await open("necro-ooze");
  await p.goBack();
  await p.locator("#giant-wolf .monster").waitFor();
  await p.goForward();
  await p.locator("#necro-ooze .monster").first().waitFor();
  await p.reload();
  await p.locator('#necro-ooze [data-name="Necro Slime"]').waitFor();
  const scripts = () =>
    p.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .map((entry) => new URL(entry.name).pathname)
        .filter((path) => path.endsWith(".js")),
    );
  const monsterScripts = await scripts();
  assert(!monsterScripts.some((path) => path.includes("_virtual_search-")));
  for (const [id, tag, count, marker] of [
    ["void-seer", "ol", 8, "decimal"],
    ["pixie", "ul", 3, "disc"],
  ]) {
    const panel = await open(id);
    const options = panel.locator(".stat-ability " + tag);
    const items = options.locator(":scope > li");
    assert.equal(await items.count(), count);
    assert(
      await options.evaluate((el) => {
        const style = getComputedStyle(el);
        return (
          parseFloat(style.marginBlockStart) > 0 &&
          parseFloat(style.paddingInlineStart) > 0
        );
      }),
    );
    const style = await items.first().evaluate((el) => {
      const { listStyleType, listStylePosition } = getComputedStyle(el);
      return [listStyleType, listStylePosition];
    });
    assert.deepEqual(style, [marker, "outside"]);
    for (const text of await items.allTextContents())
      assert.doesNotMatch(text, /^\s*\d+\.\s/);
  }
  const fixtures = [
    ["hazards#restless-tomb", "Ghostly Warrior", "14", "12"],
    [
      "mounts#mount/warhorse-tier-1-mount",
      "Warhorse (Tier 1 Mount)",
      "12",
      "10",
    ],
    [
      "battle-spells#shadow-animate-shadow",
      "Living Shadow",
      "10 + double ST",
      "8 + double ST",
    ],
    [
      "classes/ranger#details/beastheart/primal-beast",
      "Primal Beast",
      "10 + PB",
      "8 + PB",
    ],
  ];
  for (const [path, name, guard, spirit] of fixtures) {
    await p.goto(base + path);
    const block = p.locator('.monster[data-name="' + name + '"]').first();
    await block.waitFor();
    assert.deepEqual(
      await block
        .locator('[data-stat="Guard"] dd, [data-stat="Spirit"] dd')
        .allTextContents(),
      [guard, spirit],
      name,
    );
    if (path.startsWith("hazards")) {
      assert(
        !(await scripts()).some((path) => path.includes("_virtual_search-")),
      );
      await open("cursed-idol", "hazards");
      await filter("threat", "Major");
      await filter("tier", "Tier 2");
      assert.deepEqual(await ids(), ["cursed-idol", "eldritch-obelisk"]);
      await list.getByLabel("Search hazards").fill("idol");
      assert.deepEqual(await ids(), ["cursed-idol"]);
      await open("restless-tomb", "hazards");
      assert.equal(await list.getByLabel("Search hazards").inputValue(), "");
      assert.equal(
        await list.locator('[data-type="tier"] .dropdown-button').innerText(),
        "Tier 2",
      );
    }
    if (path.startsWith("hazards") && dir && width === 1280)
      await writeFile(
        dir + "/loading.json",
        JSON.stringify({ monsters: monsterScripts, hazards: await scripts() }),
      );
  }
  // Embedded creatures are discoverable through their owners on both routes.
  for (const [query, owner, href] of [
    ["Animated Statue", "Medusa", "/monsters#medusa"],
    ["Ghostly Warrior", "Restless Tomb", "/hazards#restless-tomb"],
  ]) {
    // Deep links scroll down and hide the navigation bar.
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.getByRole("button", { name: "Search Legends Rise" }).click();
    await p.getByRole("combobox", { name: "Search Legends Rise" }).fill(query);
    await p.getByRole("option").filter({ hasText: owner }).first().click();
    await p.waitForURL(base + href.slice(1));
    await p.locator('.monster[data-name="' + query + '"]').waitFor();
  }
  assert((await scripts()).some((path) => path.includes("_virtual_search-")));
  await checkCopyFallback(p.locator("#restless-tomb"));
  assert.deepEqual(errors, []);
  await p.close();
  console.log(width, "passed");
}
try {
  await Promise.all([320, 360, 375, 390, 768, 1280].map(run));
} finally {
  await browser.close();
  server.httpServer.close();
}
