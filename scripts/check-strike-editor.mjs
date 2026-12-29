// Run after npm run build. Supply an optional screenshot directory after dist.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright";
import { preview } from "vite";

const browser = await chromium.launch({ channel: "chrome" });
const site = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4353 },
});
const url = site.resolvedUrls.local[0];
const output = process.argv[3];
const target =
  "1 engaged creature or 1 creature within 1 zone (gains the ranged keyword instead of melee)";
const flavor =
  "Thunder rolls as you cast the spear. Blue light traces its flight.";
try {
  for (const widths of [
    [1280, 390, 320],
    [360, 375, 768],
  ])
    await Promise.all(widths.map(check));
} finally {
  await browser.close();
  await site.close();
}

async function check(width) {
  const page = await browser.newPage({
    viewport: { width, height: 960 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const button = (name) => page.getByRole("button", { name, exact: true });
  const activate = (el) => (width < 768 ? el.tap() : el.press("Enter"));
  async function press(name) {
    await activate(button(name));
    // The inventory moves focus to its form on the next frame.
    if (
      (name.startsWith("Edit ") && name !== "Edit Hero") ||
      name === "Add Relic" ||
      name === "Add Armor"
    )
      await page
        .locator(".gear-editor [tabindex='-1']:focus > .gear-form")
        .waitFor();
  }
  const field = (name) => page.getByRole("textbox", { name, exact: true });
  const form = page.locator(".gear-form");
  const toggle = form.getByRole("button", { name: /^Strike Overrides/ });
  const preview = form.locator(".strike-preview");
  const read = async (key) =>
    page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
  async function saveChanges() {
    await press("Save Changes");
    await form.waitFor({ state: "hidden" });
    assert.deepEqual(await page.getByRole("alert").allTextContents(), []);
  }
  async function capture(el, label) {
    await el.waitFor();
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    assert(
      await el.evaluate((node) => node.scrollWidth <= node.clientWidth + 1),
      label,
    );
    if (output && [390, 1280].includes(width))
      await el.screenshot({
        path: output + "/" + label + "-" + width + ".png",
        style: "#nav,.sheet .floating {visibility:hidden!important}",
      });
  }
  await page.goto(url + "character-sheet");
  await press("Edit Hero");
  await page.locator(".identity summary").waitFor();
  const id = new URL(page.url()).searchParams.get("hero");
  const key = "legends-rise:hero:" + id;
  const sample = await read(key);
  const hero = structuredClone(sample);
  hero.name = "Mira Stormward";
  hero.sheet.attacks = [];
  hero.sheet.equipment = {
    weapons: [],
    armor: [],
    items: [],
    alignmentCapacity: 1,
  };
  await page.evaluate(
    ([k, h]) => localStorage.setItem(k, JSON.stringify(h)),
    [key, hero],
  );
  await page.goto(url + "character-sheet?hero=" + id);
  await press("Gear");
  await press("Add Relic");
  await press("Relic Source, Official Relic");
  await button("Custom Relic").press("Enter");
  await field("Properties").waitFor();
  await press("Relic Category, Armor");
  await button("Weapons").press("Enter");
  await field("Weapon Name").fill("Stormcall");
  await press("Weapon Type, Choose Type");
  await button("Heavy Melee").press("Enter");
  await press("Weapon Group, Choose Group");
  await button("Polearms").press("Enter");
  await field("Flavor Text (Optional)").fill(flavor);
  await field("Description").fill("A silver spear tipped with storm glass.");
  await field("Properties").fill(
    "The spear can be thrown at a creature within 1 zone.",
  );
  assert.equal(await toggle.getAttribute("aria-expanded"), "false");
  assert(
    await form
      .locator(".strike-fields")
      .evaluate((node) => !!node.closest("[inert]")),
  );
  assert.match(await preview.innerText(), /Target · 1 engaged creature\n/);
  await toggle.press("Space");
  await field("Target Override").fill(target);
  assert((await preview.innerText()).includes(target));
  assert.match(
    await preview.innerText(),
    /Critical · 6 physical damage · target is hindered/,
  );
  assert.match(
    await preview.innerText(),
    /Success · 4 physical damage · Failure · 2 physical damage/,
  );
  await press("Add to Inventory");
  await press("Align");
  await button("Unalign").waitFor();
  await page.reload();
  await press("Gear");
  await press("Edit Stormcall");
  const saved = await read(key);
  assert.equal(saved.sheet.equipment.weapons.length, 1);
  assert.deepEqual(saved.sheet.attacks, []);
  const storm = saved.sheet.equipment.weapons[0];
  assert.equal(storm.flavorText, flavor);
  assert.deepEqual(storm.strikeOverrides, { target });
  assert.equal(storm.active, true);
  assert.equal(await toggle.getAttribute("aria-expanded"), "false");
  assert.match(await toggle.innerText(), /1/);
  await capture(form, "collapsed");
  await activate(toggle);
  assert.equal(await field("Target Override").inputValue(), target);
  await capture(form, "expanded");
  await press("Reset Strike Overrides");
  assert.match(await preview.innerText(), /Target · 1 engaged creature\n/);
  await press("Cancel");
  assert.deepEqual(await read(key), saved);
  await press("Combat");
  const card = page
    .locator(".sheetPower:visible")
    .filter({ has: button("Stormcall Strike") });
  await press("Stormcall Strike");
  assert.equal(await card.count(), 1);
  assert((await card.innerText()).includes(target));
  assert((await card.innerText()).includes(flavor));
  assert.match(
    await card.innerText(),
    /6 physical damage · target is hindered/,
  );
  await capture(card, "stormcall");
  await press("Hero");
  await press("Stat Adjustments");
  const adjustment = field("Strike Damage adjustment");
  await adjustment.fill("1.5");
  assert(await button("Apply Adjustments").isDisabled());
  await adjustment.fill("+1");
  await field("Adjustment Notes (Optional)").fill("Blessing of the War God");
  await press("Apply Adjustments");
  assert.equal((await read(key)).adjustments.strikeDamage, 1);
  await capture(page.locator(".stat-adjustments"), "adjustment");
  await press("Combat");
  if (
    (await button("Stormcall Strike").getAttribute("aria-expanded")) === "false"
  )
    await press("Stormcall Strike");
  assert.match(
    await card.innerText(),
    /7 physical damage · target is hindered/,
  );
  assert.match(await card.innerText(), /5 physical damage/);
  await capture(card, "blessing");
  await page.getByRole("link", { name: "Edit Hero" }).click();
  await activate(page.locator(".identity summary"));
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    press("Export JSON"),
  ]);
  const json = await readFile(await file.path(), "utf8");
  const exported = JSON.parse(json);
  assert.deepEqual(exported.sheet.equipment.weapons, [storm]);
  if (output && width === 1280)
    await writeFile(output + "/stormcall.json", json);
  await page
    .locator('input[type=file][accept*="json"]')
    .setInputFiles(await file.path());
  await page.waitForURL(
    (u) => u.searchParams.has("hero") && u.searchParams.get("hero") !== id,
  );
  const imported =
    "legends-rise:hero:" + new URL(page.url()).searchParams.get("hero");
  assert.deepEqual((await read(imported)).sheet.equipment.weapons, [storm]);
  const nav = page.getByRole("navigation", { name: "Hero editor sections" });
  if (width <= 740) await nav.locator(".dropdown-button").tap();
  await activate(nav.getByRole("button", { name: /^\d+\. Equipment/ }).first());
  await press("Edit Stormcall");
  assert.match(
    await preview.innerText(),
    /Success · 5 physical damage · Failure · 2 physical damage/,
  );
  await activate(toggle);
  await field("Damage Adjustment").fill("1.1");
  assert(await button("Save Changes").isDisabled());
  await field("Damage Adjustment").fill("−2");
  await field("Damage Type Override").fill("lightning");
  await field("Keywords Override").fill("Weapon, Range");
  const defense = button("Attack Defense Override, Default");
  await defense.press("ArrowUp");
  await form.locator(".dropdown-item:focus").press("Enter");
  await field("Weapon Group Critical Effect Override").fill(
    "The target falls prone.",
  );
  await field("Additional Effect").fill("The spear returns.");
  await capture(form, "all-fields");
  assert.match(await preview.innerText(), /Attack vs Spirit/);
  assert.match(
    await preview.innerText(),
    /Critical · 5 lightning damage · The target falls prone./,
  );
  assert.match(
    await preview.innerText(),
    /Success · 3 lightning damage · Failure · 1 lightning damage/,
  );
  assert.match(await preview.innerText(), /Effect · The spear returns/);
  assert.match(await preview.innerText(), /Keywords · Weapon, Range/);
  await activate(toggle);
  assert.match(await toggle.innerText(), /7/);
  await saveChanges();
  const all = (await read(imported)).sheet.equipment.weapons[0].strikeOverrides;
  assert.equal(Object.keys(all).length, 7);
  assert.equal(all.damageAdjustment, -2);
  await press("Edit Stormcall");
  await activate(toggle);
  await button("Attack Defense Override, Spirit").press("ArrowDown");
  await form.locator(".dropdown-item:focus").press("Enter");
  await defense.waitFor();
  assert.match(await preview.innerText(), /Attack vs Guard/);
  assert.match(await toggle.innerText(), /6/);
  await saveChanges();
  assert.equal(
    (await read(imported)).sheet.equipment.weapons[0].strikeOverrides.defense,
    undefined,
  );
  await press("Edit Stormcall");
  await activate(toggle);
  await field("Damage Type Override").fill(" ");
  assert.match(await preview.innerText(), /5 physical damage/);
  assert.match(await toggle.innerText(), /5/);
  await saveChanges();
  const cleared = (await read(imported)).sheet.equipment.weapons[0]
    .strikeOverrides;
  assert.equal(Object.keys(cleared).length, 5, JSON.stringify(cleared));
  assert.equal(cleared.damageType, undefined);
  assert.equal(cleared.defense, undefined);
  await press("Edit Stormcall");
  await activate(toggle);
  await press("Reset Strike Overrides");
  assert.equal(await toggle.innerText(), "Strike Overrides");
  assert.match(await preview.innerText(), /Target · 1 engaged creature\n/);
  await saveChanges();
  const original = { ...storm };
  delete original.strikeOverrides;
  assert.deepEqual((await read(imported)).sheet.equipment.weapons, [original]);
  assert.equal((await read(imported)).adjustments.strikeDamage, 1);
  // Confirm the same controls against an older linked attack and other equipment.
  if ([320, 1280].includes(width)) {
    sample.sheet.attacks[0].card = {
      success: "Fixed damage",
      effect: "Keep this.",
    };
    sample.sheet.equipment.weapons.push({
      id: "ember",
      name: "Ember",
      active: true,
      contentId: "item.relicweapons.energy-weapon",
      weaponType: "item.weapons.standard-melee",
      weaponGroup: "item.groups.blades",
      attunement: "fire",
    });
    sample.adjustments = { strikeDamage: 1 };
    await page.evaluate(
      ([k, h]) => localStorage.setItem(k, JSON.stringify(h)),
      [key, sample],
    );
    await page.goto(url + "character-sheet?hero=" + id);
    await press("Gear");
    await press("Edit Scimitar");
    assert.match(
      await form.innerText(),
      /Saved attack text takes priority for success/,
    );
    await activate(toggle);
    await field("Damage Adjustment").fill("+1");
    await field("Additional Effect").fill("Another effect.");
    assert.match(await preview.innerText(), /Success · Fixed damage/);
    assert.match(
      await preview.innerText(),
      /Effect · Keep this. Another effect./,
    );
    await saveChanges();
    assert.deepEqual((await read(key)).sheet.attacks, sample.sheet.attacks);
    await press("Edit Long Ranged Bow");
    assert.match(await preview.innerText(), /4 physical damage/);
    await press("Weapon Type, Long Ranged");
    await button("Heavy Melee").press("Enter");
    await press("Weapon Group, Bows");
    await button("Polearms").press("Enter");
    assert.match(
      await preview.innerText(),
      /7 physical damage · target is hindered/,
    );
    await press("Cancel");
    await press("Edit Ember");
    assert.match(await preview.innerText(), /7 fire damage/);
    await field("Attuned Damage Type").fill("cold");
    assert.match(await preview.innerText(), /7 cold damage/);
    await activate(toggle);
    await field("Weapon Group Critical Effect Override").fill(
      "Trip the target.",
    );
    assert.match(await preview.innerText(), /6 cold damage · Trip the target/);
    await saveChanges();
    assert.equal(
      (await read(key)).sheet.equipment.weapons.at(-1).strikeOverrides
        .criticalEffect,
      "Trip the target.",
    );
    await press("Edit Light armor");
    assert.equal(await toggle.count(), 0);
    await press("Cancel");
    await press("Add Armor");
    await press("Armor Type, Choose Armor or Shield");
    await button("Shield").press("Enter");
    assert.match(await preview.innerText(), /Success · 3 physical damage/);
    await activate(toggle);
    await field("Damage Adjustment").fill("+2");
    assert.match(await preview.innerText(), /Success · 5 physical damage/);
    await press("Add to Inventory");
    assert.equal(
      (await read(key)).sheet.equipment.armor.at(-1).strikeOverrides
        .damageAdjustment,
      2,
    );
    await press("Hero");
    await press("Stat Adjustments");
    await adjustment.fill("-1");
    await press("Apply Adjustments");
    await press("Gear");
    await press("Edit Shield");
    assert.match(await preview.innerText(), /Success · 3 physical damage/);
  }
  assert.deepEqual(errors, []);
  await page.close();
  console.log(
    width,
    "Stormcall, overrides, modifiers, reset and import passed",
  );
}
