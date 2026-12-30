// Public catalog through normal save, edit and print flows. Optional second
// argument collects screenshots and a Letter/A4 PDF pair per definition.
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { createServer, preview } from "vite";
import { checkPrintLinks } from "./check-print-links.mjs";

const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const output = process.argv[3];
if (output) await mkdir(output, { recursive: true });
const vite = await createServer({
  server: { middlewareMode: true, ws: false, watch: null },
  ssr: {
    noExternal: ["react-router-dom", "react-router"],
    resolve: { conditions: ["module", "import"] },
  },
  optimizeDeps: { noDiscovery: true },
});
const load = (name) => vite.ssrLoadModule("/src/character/" + name + ".ts");
const { pregeneratedHeroes } = await load("pregeneratedHeroes");
const { createPregeneratedHero } = await load("createPregeneratedHero");
const { resolveHero } = await load("resolve");
const { newDraft, parseDraft } = await load("drafts");
const { displayName } = await vite.ssrLoadModule("/src/content/classStats.ts");
const browser = await chromium.launch({ channel: "chrome" });
const site = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4516 },
});
const home = site.resolvedUrls.local[0];
const gallery = home + "pregenerated-heroes";
const widths = [320, 360, 375, 390, 768, 1280];
try {
  assert.equal(pregeneratedHeroes.length, widths.length);
  for (const [i, definition] of pregeneratedHeroes.entries())
    await check(widths[i], definition);
} finally {
  await browser.close();
  await site.close();
  await vite.close();
}

async function check(width, definition) {
  const { id, name, experiences } = definition;
  const draft = await createPregeneratedHero(id);
  const { hero } = await resolveHero(draft);
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const assets = [];
  page.on("request", (request) => assets.push(request.url()));
  const button = (name) => page.getByRole("button", { name, exact: true });
  const link = (name) => page.getByRole("link", { name, exact: true });
  const play = button("Play Hero");
  const fit = async () =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      width + " overflow on " + page.url(),
    );
  async function capture(view) {
    if (output)
      await page.screenshot({
        path: output + "/" + view + "-" + width + ".png",
        fullPage: true,
      });
  }
  const library = () =>
    page.evaluate(() =>
      Object.fromEntries(
        Object.entries(localStorage).filter(([key]) =>
          key.startsWith("legends-rise:hero:"),
        ),
      ),
    );
  const read = async (key) => parseDraft((await library())[key]);
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem;
    window.writes = 0;
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith("legends-rise:hero:")) {
        window.writes++;
        if (window.full) throw new DOMException("Full", "QuotaExceededError");
      }
      return original.call(this, key, value);
    };
    window.print = () => {
      window.printed = true;
    };
  });
  const writes = () => page.evaluate(() => window.writes);
  await page.goto(home);
  await page.locator(".homepage").waitFor();
  assert.ok(!assets.some((url) => /pregeneratedHero/i.test(url)));
  const existing = { ...newDraft(), name: "Existing hero" };
  existing.state.backstory = "Previously saved, unlabelled player notes.";
  await page.evaluate((draft) => {
    localStorage.setItem(
      "legends-rise:hero:" + draft.id,
      JSON.stringify(draft),
    );
    window.writes = 0;
  }, existing);
  const before = await library();
  const adventures = button("Adventures");
  const destination = link("Pregenerated Heroes");
  if (width === 1280) {
    for (const size of [1060, 1120, 1280]) {
      await page.setViewportSize({ width: size, height: 900 });
      assert.ok(
        await page
          .locator("#nav button, #nav .brand")
          .evaluateAll((nodes) =>
            nodes.every(
              (node) => node.offsetHeight <= node.closest("#nav").offsetHeight,
            ),
          ),
        "wrapped navigation at " + size,
      );
    }
    await adventures.press("Space");
    await page.keyboard.press("Tab");
    assert.ok(
      await link("Adventures").evaluate(
        (node) => node === document.activeElement,
      ),
    );
    await page.keyboard.press("Tab");
    assert.ok(
      await destination.evaluate((node) => node === document.activeElement),
    );
  } else {
    await button("Open menu").tap();
    await adventures.tap();
  }
  assert.equal(await adventures.getAttribute("aria-expanded"), "true");
  assert.equal(await page.locator(".submenu:visible a").count(), 2);
  if (width === 1280) await page.keyboard.press("Enter");
  else await destination.tap();
  await page.waitForURL(gallery);
  const cards = page.locator(".pregen-grid article");
  await cards.first().waitFor();
  if (width === 768) {
    await page.reload();
    await cards.first().waitFor();
  }
  assert.ok(
    !assets.some((url) =>
      /createPregeneratedHero|HeroPanel|starterBuilds|resolve-/.test(url),
    ),
  );
  assert.equal(await cards.count(), 6);
  assert.equal(await page.locator("main img").count(), 0);
  const columns = await cards.evaluateAll(
    (nodes) => new Set(nodes.map((el) => el.offsetLeft)).size,
  );
  assert.equal(columns, width === 1280 ? 3 : width === 768 ? 2 : 1);
  for (const [i, row] of pregeneratedHeroes.entries()) {
    const card = cards.nth(i);
    const text = await card.innerText();
    for (const value of [
      row.name,
      row.title,
      row.ancestry.elven || displayName(row.ancestry.primary),
      displayName(row.build.classId),
      displayName(row.build.subclassId),
    ])
      assert.ok(text.includes(value), value);
    assert.equal(
      await card.locator("a").getAttribute("href"),
      "/pregenerated-heroes#" + row.id,
    );
  }
  await fit();
  await capture("heroes");
  const view = link("View Hero – " + name);
  await view.press("Enter");
  await page.locator("h1:focus").waitFor();
  await play.waitFor();
  assert.equal(page.url(), gallery + "#" + id);
  assert.ok(!assets.some((url) => url.includes("starterBuilds-")));
  const profile = await page.locator("main").innerText();
  assert.doesNotMatch(profile, /(?:Personality|Roleplaying|Playstyle):/);
  for (const value of [
    name,
    definition.title,
    definition.gender,
    definition.personality,
    definition.backstory,
    ...experiences,
    definition.roleplaying,
    definition.playstyle,
  ])
    assert.ok(profile.includes(value), value);
  const values = await page
    .locator("dl > div")
    .evaluateAll((nodes) =>
      Object.fromEntries(
        nodes.map((node) => [
          node.querySelector("dt").textContent,
          Number(node.querySelector("dd").textContent),
        ]),
      ),
    );
  assert.deepEqual(values, {
    Level: hero.progression.level,
    HP: hero.resources.maxHP,
    Guard: hero.statistics.guard,
    Spirit: hero.statistics.spirit,
    Recoveries: hero.resources.recoveries,
    ...(hero.resources.mana !== undefined && { Mana: hero.resources.mana }),
  });
  assert.ok(
    await page
      .locator("main .button")
      .evaluateAll((nodes) => nodes.every((n) => n.offsetHeight >= 44)),
  );
  await fit();
  await capture(id);
  await page.goBack();
  await page.locator(".pregen-grid a:focus").waitFor();
  assert.ok(await view.evaluate((node) => node === document.activeElement));
  await view.tap();
  await link("Print Character Sheet").tap();
  await page.locator('.reference[data-columns="2"]').waitFor();
  assert.equal(page.url(), home + "printable-character-sheets?pregen=" + id);
  const paper = () => page.locator(".paper").allTextContents();
  const direct = await paper();
  assert.equal(direct.length, 2);
  for (const value of [name, ...experiences, draft.state.backstory])
    assert.ok(direct.join("").includes(value), value);
  if (id === "brenna-stoneheart") {
    const origin = page.locator(
      '.reference [data-power="grant:class.cleric.divine-origin"]',
    );
    assert.match(
      await origin.locator("h3").innerText(),
      /Divine Origin.*Fornaxis, the Forge Dragon/s,
    );
    assert.match(
      await origin.innerText(),
      /All clerics receive.*pick three magic traditions associated with your source\./s,
    );
    assert.equal(await origin.locator("table").count(), 0);
    assert.doesNotMatch(
      direct.join(""),
      /If unsure, here are some examples|Deity Example Table|Apophis, the Destroyer/,
    );
  }
  if (id === "rhogar-dawnscale") {
    const flail = page.locator('.paper-attacks a[href="/conditions#prone"]');
    assert.equal(await flail.textContent(), "prone");
    assert.match(
      await flail.locator("..").innerText(),
      /Critical target falls prone/,
    );
  }
  await checkPrintLinks(page);
  assert.equal(await page.locator(".paper .portrait").count(), 0);
  await fit();
  await button("One Column").tap();
  assert.equal(await writes(), 0);
  await page.reload();
  await page.locator('.reference[data-columns="1"]').waitFor();
  assert.deepEqual(await paper(), direct);
  await button("Two Columns").tap();
  await page.locator('.reference[data-columns="2"]').waitFor();
  await button("Print / Save as PDF").tap();
  assert.ok(await page.evaluate(() => window.printed));
  const counts = [];
  for (const format of ["Letter", "A4"]) {
    const pdf = await page.pdf({
      format,
      printBackground: true,
      path: output && output + "/" + id + "-" + format + ".pdf",
    });
    const source = pdf.toString("latin1");
    assert.ok(source.startsWith("%PDF-"));
    const pages = source.match(/\/Type\s*\/Page\b/g)?.length;
    assert.ok(pages >= 2, format + " missing reference");
    const box = source.match(/\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/);
    const [w, h] = format === "Letter" ? [612, 792] : [595, 842];
    assert.ok(
      box &&
        Math.abs(Number(box[1]) - w) < 2 &&
        Math.abs(Number(box[2]) - h) < 2,
      format,
    );
    counts.push(pages);
  }
  assert.equal(await writes(), 0);
  assert.deepEqual(await library(), before);
  await page.locator(".print-sheets > p a").first().tap();
  await play.waitFor();
  assert.equal(page.url(), gallery + "#" + id);
  await page.reload();
  await play.waitFor();
  assert.equal(await writes(), 0);
  let backup;
  if (width === 360) {
    // Fail draft creation itself, before the storage layer gets a draft.
    await page.evaluate(() => {
      crypto.randomUUID = () => {
        throw new Error("Synthetic creation failure");
      };
    });
    await play.tap();
    await page
      .getByRole("alert")
      .filter({ hasText: "Couldn’t create" })
      .waitFor();
    assert.equal(await writes(), 0);
    assert.equal(page.url(), gallery + "#" + id);
    await page.evaluate(() => {
      delete crypto.randomUUID;
    });
  }
  if (width === 320) {
    await page.evaluate(() => {
      window.full = true;
    });
    await play.tap();
    await button("Retry Save").waitFor();
    assert.match(await page.getByRole("alert").innerText(), /storage limit/);
    assert.equal(page.url(), gallery + "#" + id);
    assert.deepEqual(await library(), before);
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      button("Export JSON").tap(),
    ]);
    backup = parseDraft(await readFile(await download.path(), "utf8"));
    assert.equal(backup.name, name);
    await page.evaluate(() => {
      window.full = false;
      window.writes = 0;
    });
    await button("Retry Save").tap();
  } else {
    // Both events arrive before React can render a disabled button.
    await play.evaluate((node) => {
      node.click();
      node.click();
    });
  }
  await page.locator(".sheetPower button.usage").first().waitFor();
  assert.equal(await writes(), 1);
  const saved = new URL(page.url());
  assert.equal(saved.pathname, "/character-sheet");
  const key = "legends-rise:hero:" + saved.searchParams.get("hero");
  const copy = await read(key);
  assert.equal(copy.name, name);
  if (backup) assert.equal(copy.id, backup.id);
  assert.equal(await page.locator("main.sheet h1").innerText(), name);
  assert.deepEqual(copy.state, draft.state);
  assert.deepEqual(copy.sheet.experiences, experiences);
  assert.equal(Object.keys(await library()).length, 2);
  await fit();
  const print = await link("Print Character Sheet").getAttribute("href");
  assert.equal(print, "/printable-character-sheets?hero=" + copy.id);
  await page.goto(new URL(print, home).href);
  await page.locator('.reference[data-columns="2"]').waitFor();
  assert.deepEqual(await paper(), direct);
  await checkPrintLinks(page);
  await page.goto(saved.href);
  await page.locator(".sheetPower button.usage").first().tap();
  assert.equal((await read(key)).state.expended.length, 1);
  if (width === 1280) {
    // Capture the local extension event. No Roll20 account or connection.
    await page.evaluate(() => {
      document.addEventListener("Beyond20_SendMessage", (event) => {
        window.roll = event.detail[0];
      });
      document.dispatchEvent(new CustomEvent("Beyond20_Loaded"));
    });
    const roller = page.locator(".roller");
    await roller.getByText("Beyond20 detected").waitFor();
    await roller.getByLabel("Share Rolls with Roll20").press("Space");
    await roller.getByRole("button", { name: "Roll d20", exact: true }).tap();
    assert.equal(await page.evaluate(() => window.roll.character.name), name);
  }
  await link("Edit Hero").tap();
  await page.getByLabel("Hero Name").fill("Edited " + name);
  if (id === "pippa-thistlewick") {
    await page
      .locator('.portrait-editor input[type="file"]')
      .setInputFiles("src/assets/fortune-icon-v2.png");
    await button("Use Portrait").tap();
    await page.locator(".portrait-editor img.portrait").waitFor();
    await page.locator('[data-type="section"] .dropdown-button').tap();
    await page
      .getByRole("navigation", { name: "Hero editor sections" })
      .getByRole("button", { name: /^\d+\. Equipment/ })
      .first()
      .tap();
    await page.locator(".workspace > section > h2:focus").waitFor();
    await button("Edit Wand").tap();
    await page.getByLabel(/Implement Name/).fill("Test Wand");
    await button("Save Changes").tap();
    await button("Edit Test Wand").waitFor();
    const edited = await read(key);
    assert.match(edited.sheet.portrait, /^data:image\//);
    assert.equal(edited.sheet.equipment.items[0].name, "Test Wand");
  }
  await page
    .locator(".library")
    .getByRole("link", { name: "Open Sheet" })
    .tap();
  await button("Level Up").tap();
  await button("Confirm").tap();
  await page.locator(".hero-editor").waitFor();
  const advanced = await read(key);
  assert.equal(advanced.name, "Edited " + name);
  assert.equal(advanced.level, 2);
  const prior = await library();
  await page.keyboard.press("Control+k");
  const search = page.getByRole("combobox", { name: "Search Legends Rise" });
  await search.fill(name);
  await page.getByRole("option").filter({ hasText: name }).first().waitFor();
  await search.press("Enter");
  await play.waitFor();
  assert.equal(page.url(), gallery + "#" + id);
  await play.press("Space");
  await page.locator(".sheetPower button.usage").first().waitFor();
  const after = await library();
  assert.equal(Object.keys(after).length, 3);
  for (const group of [before, prior])
    for (const [key, record] of Object.entries(group))
      assert.equal(after[key], record);
  const second = await read(
    "legends-rise:hero:" + new URL(page.url()).searchParams.get("hero"),
  );
  assert.notEqual(second.id, copy.id);
  assert.equal(second.name, name);
  assert.equal(second.level, 1);
  assert.equal(second.sheet.portrait, undefined);
  assert.deepEqual(
    second.sheet.equipment.items.map((item) => item.name),
    copy.sheet.equipment.items.map((item) => item.name),
  );
  assert.deepEqual(second.state, draft.state);
  if (width === 1280) {
    await page.goto(home + "printable-character-sheets?pregen=unknown");
    await page.getByRole("alert").filter({ hasText: "unavailable" }).waitFor();
    assert.equal(await page.locator(".paper").count(), 0);
    assert.deepEqual(await library(), after);
  }
  assert.deepEqual(errors, []);
  console.log(
    width,
    name,
    "catalog, print, save, edit, advance and replay passed. Letter / A4 pages",
    counts,
  );
  await page.close();
}
