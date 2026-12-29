// Run against a production build. An optional second argument saves screenshots.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
import { preview } from "vite";

const browser = await chromium.launch({ channel: "chrome" });
const site = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4351 },
});
try {
  for (const width of [1280, 390, 320, 360, 375, 768]) await check(width);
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
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const button = (name) => page.getByRole("button", { name, exact: true });
  const field = (name) => page.getByRole("textbox", { name, exact: true });
  const form = page.locator(".gear-form");
  const row = (name) => page.getByRole("group", { name, exact: true });
  const activate = (el) => (width < 768 ? el.tap() : el.press("Enter"));
  const press = (name) =>
    width < 768 ? button(name).tap() : button(name).click();
  const itemFlavor = field("Flavor Text (Optional)");
  const notes = field("Notes (Optional)");
  async function inspect(el, label) {
    await el.waitFor();
    assert(
      await el.evaluate(
        (node) =>
          document.documentElement.scrollWidth <= innerWidth &&
          node.scrollWidth <= node.clientWidth &&
          [...node.querySelectorAll("textarea")].every(
            (t) => t.getBoundingClientRect().right <= innerWidth,
          ),
      ),
      width + " overflow in " + label,
    );
    if (process.argv[3] && [1280, 390].includes(width))
      await el.screenshot({
        path: process.argv[3] + "/" + label + "-" + width + ".png",
        // Keep the floating site navigation out of component captures.
        style: "#nav, .sheet .floating { visibility: hidden !important; }",
      });
  }
  const story =
    "Raised among the high passes.\n\nSworn to guard the last crossing.";
  const campaign = "Return to the tower.\nAsk Mira about the seal.";
  const bow = "Silver fletching catches the light.\nThe arrow flies true.";
  const reminder = "Arrows in the side pocket.\nSpare string in the satchel.";
  const storm =
    "You swing your ancient polearm.\nLightning crackles along its blade.";
  const grant = "Thunder rolls.\nThe air falls still.";
  const literal = '<img src=x onerror="alert(1)"> & <b>plain text</b>';
  const armor = "Leather and brass.\n" + literal;
  const shield = "An oak shield.\nIts rim bears a silver star.";
  const url = site.resolvedUrls.local[0];
  await page.addInitScript(() => {
    localStorage.setItem("legends-rise.roll20", "card");
    localStorage.setItem("legends-rise.roll20.includeCharacterName", "false");
    document.addEventListener("Beyond20_SendMessage", (e) => {
      window.lastMessage = e.detail[0].message;
    });
  });
  await page.goto(url + "character-sheet");
  await press("Edit Hero");
  const summary = page.locator(".identity summary");
  await summary.waitFor();
  assert.equal(await field("Backstory").isVisible(), false);
  await activate(summary);
  await field("Backstory").fill(story);
  await field("Campaign Notes").fill(campaign);
  await inspect(page.locator(".hero-editor .identity"), "identity");
  // Reopen a version 1 save with both equipment and character adjustments.
  await page.evaluate(() => {
    const key =
      "legends-rise:hero:" + new URL(location.href).searchParams.get("hero");
    const hero = JSON.parse(localStorage.getItem(key));
    hero.adjustments = { strikeDamage: 1 };
    hero.sheet.equipment.weapons[1].strikeOverrides = {
      damageAdjustment: 1,
      damageType: "cold",
      criticalEffect: "Freeze the target.",
    };
    localStorage.setItem(key, JSON.stringify(hero));
  });
  await page.reload();
  await activate(summary);
  assert.equal(await field("Backstory").inputValue(), story);
  const nav = page.getByRole("navigation", { name: "Hero editor sections" });
  if (width <= 740) await nav.locator(".dropdown-button").tap();
  await activate(nav.getByRole("button", { name: /^\d+\. Equipment/ }).first());
  await press("Edit Long Ranged Bow");
  const checkBow = async () => {
    assert.match(
      await form.innerText(),
      /Success · 5 cold damage · Failure · 2 cold damage/,
    );
    assert.match(
      await form.innerText(),
      /Critical · 7 cold damage · Freeze the target/,
    );
  };
  await checkBow();
  await itemFlavor.fill(bow);
  await notes.fill(reminder);
  await inspect(form, "equipment");
  await activate(button("Save Changes"));
  await page.getByRole("link", { name: "Open Sheet" }).first().click();
  await press("Hero");
  await activate(page.locator(".stat-adjustments button").first());
  await page.getByLabel("Adjustment Notes (Optional)").fill("War god");
  await press("Apply Adjustments");
  await press("Notes");
  assert.equal(await field("Backstory").inputValue(), story);
  assert.equal(await field("Campaign Notes").inputValue(), campaign);
  await field("Backstory").fill(story + "\n" + literal);
  await press("Gear");
  assert.match(await row("Long Ranged Bow").innerText(), /5 cold damage/);
  await press("Edit Long Ranged Bow");
  await checkBow();
  assert.equal(await notes.inputValue(), reminder);
  assert.equal(await itemFlavor.inputValue(), bow);
  await notes.fill("discard");
  await itemFlavor.fill("discard");
  await press("Cancel");
  await press("Edit Long Ranged Bow");
  assert.equal(await notes.inputValue(), reminder);
  assert.equal(await itemFlavor.inputValue(), bow);
  await notes.fill(reminder + "\n" + literal);
  await press("Save Changes");
  await press("Edit Scimitar");
  assert.equal(await notes.inputValue(), "arcane weapon and implement");
  await itemFlavor.fill("  \n\t");
  await press("Save Changes");
  await press("Add Relic");
  await press("Relic Source, Official Relic");
  await press("Custom Relic");
  await press("Relic Category, Armor");
  await press("Weapons");
  await field("Weapon Name").fill("Stormcall");
  await press("Weapon Type, Choose Type");
  await press("Heavy Melee");
  await press("Weapon Group, Choose Group");
  await press("Polearms");
  await itemFlavor.fill(storm);
  await field("Description").fill("For the high passes.\nGift of the watch.");
  await field("Properties").fill("Inscribed with the oath of the watch.");
  await inspect(form, "relic");
  await press("Add Granted Ability");
  await field("Ability Name").fill("Thunderclap");
  await press("Ability Type, Action");
  await press("Reaction");
  await field("Effect").fill("Signal the watch.\nThe beacon flares.");
  await field("Trigger").fill("A bell rings.\nThe watch calls.");
  await activate(page.locator(".ability-fields summary"));
  await field("Requirements").fill("Hold the weapon.\nFace the tower.");
  await field("Flavor Text").fill(grant);
  await inspect(page.locator(".ability-fields"), "grant");
  await press("Save Ability");
  await press("Add to Inventory");
  await press("Align");
  await button("Unalign").waitFor();
  if (width === 1280 || width === 320) {
    await press("Edit Light armor");
    await itemFlavor.fill(armor);
    await notes.fill("Repair the clasp.\nKeep it dry.");
    await press("Save Changes");
    await press("Add Armor");
    await press("Armor Type, Choose Armor or Shield");
    await press("Shield");
    await itemFlavor.fill(shield);
    await press("Add to Inventory");
    await press("Add Implement");
    await itemFlavor.fill("A moonstone wand.");
    await notes.fill("Made by Mira.\nKeep in its case.");
    await press("Add to Inventory");
  }
  await page.reload();
  await press("Gear");
  if (width === 1280 || width === 320) {
    const description = row("Light Armor").locator("small em");
    assert.equal(await description.innerText(), armor);
    assert.equal(await description.locator("img, b").count(), 0);
    assert.equal(await row("Shield").locator("small em").innerText(), shield);
    assert.match(
      await row("Magic Implement").innerText(),
      /Made by Mira\.\nKeep in its case\./,
    );
  }
  assert.equal(await row("Scimitar").locator("em").count(), 0);
  assert.equal(await row("Stormcall").locator("small em").innerText(), storm);
  const gearNotes = row("Long Ranged Bow").locator("small.custom-text").last();
  assert.equal(await gearNotes.innerText(), reminder + "\n" + literal);
  assert.equal(await gearNotes.locator("img, b").count(), 0);
  const stormcall = row("Stormcall");
  const properties = stormcall.locator(".relic-properties");
  assert.match(
    await properties.innerText(),
    /Inscribed with the oath of the watch/,
  );
  assert.equal(await button("Relic Properties").count(), 0);
  await inspect(stormcall, "gear");
  const reaction = stormcall.locator(".spell-accordion__button");
  assert.equal(await reaction.getAttribute("aria-expanded"), "false");
  await activate(reaction);
  assert.equal(
    await stormcall.locator(".power-card__descriptor").innerText(),
    grant,
  );
  await inspect(stormcall, "gear-expanded");
  await press("Unalign");
  await button("Align").waitFor();
  assert(await properties.isVisible());
  assert.equal(await reaction.getAttribute("aria-expanded"), "true");
  await press("Align");
  await button("Unalign").waitFor();
  await press("Edit Stormcall");
  await press("Strike Overrides");
  await field("Target Override").fill("One foe");
  await press("Reset Strike Overrides");
  await field("Properties").fill(" \n ");
  await press("Save Changes");
  await form.waitFor({ state: "hidden" });
  assert.equal(await stormcall.locator(".relic-properties").count(), 0);
  await reaction.waitFor();
  await press("Combat");
  await page.evaluate(() =>
    document.dispatchEvent(new CustomEvent("Beyond20_Loaded")),
  );
  for (const [name, text] of [
    ["Scimitar", "You attack with a weapon."],
    ["Long Ranged Bow", bow],
    ["Stormcall", storm],
    ["Thunderclap", grant],
  ]) {
    const card = page.locator(".sheetPower:visible").filter({
      has: button(name + (name === "Thunderclap" ? " Stormcall" : " Strike")),
    });
    await activate(card.locator(".spell-accordion__button"));
    const descriptor = card.locator(".power-card__descriptor");
    assert.equal(await descriptor.innerText(), text);
    assert.equal(
      await descriptor.evaluate((el) => getComputedStyle(el).fontStyle),
      "italic",
    );
    if (name === "Stormcall" || name === "Thunderclap")
      await inspect(card, name);
    await activate(
      card.getByRole("button", { name: "Share Ability", exact: true }),
    );
    const message = await page.evaluate(() => window.lastMessage);
    assert(
      message.includes("{{Description=" + text.replaceAll("\n", " ") + "}}"),
      message,
    );
    assert(message.includes("{{name=" + name + "}}"), message);
    assert(!message.includes("Spare string"));
  }
  await page.getByRole("link", { name: "Edit Hero" }).click();
  await activate(summary);
  assert.equal(await field("Backstory").inputValue(), story + "\n" + literal);
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    press("Export JSON"),
  ]);
  const draft = JSON.parse(await readFile(await file.path(), "utf8"));
  const weapons = draft.sheet.equipment.weapons;
  assert.equal(draft.adjustments.strikeDamage, 1);
  assert.equal(weapons[1].strikeOverrides.damageAdjustment, 1);
  assert.equal(weapons[0].flavorText, undefined);
  assert.equal(weapons[1].description, reminder + "\n" + literal);
  assert.equal(weapons[2].strikeOverrides, undefined);
  assert.equal(weapons[2].flavorText, storm);
  assert.equal(weapons[2].customRelic.grants[0].custom.body.descriptor, grant);
  await page
    .locator('input[type=file][accept*="json"]')
    .setInputFiles(await file.path());
  await page.waitForURL(
    (u) =>
      u.searchParams.has("hero") && u.searchParams.get("hero") !== draft.id,
  );
  await page.locator(".portrait-editor").waitFor();
  assert.equal(await field("Backstory").isVisible(), false);
  const id = new URL(page.url()).searchParams.get("hero");
  await page.goto(url + "printable-character-sheets?hero=" + id);
  await page.emulateMedia({ media: "print" });
  const reference = page.locator(".reference");
  const printed = await reference.innerText();
  for (const text of [
    storm,
    bow,
    grant,
    reminder,
    story,
    campaign,
    literal,
    "Hold the weapon.\nFace the tower.",
  ])
    assert(printed.includes(text), "Missing in print: " + text);
  assert.match(printed, /7 cold damage/);
  assert.match(printed, /Freeze the target/);
  assert.equal(printed.split(storm).length, 2);
  if (width === 1280 || width === 320) {
    assert(printed.includes(armor));
    assert(printed.includes("A moonstone wand."));
    assert.equal(printed.split(shield).length, 2);
  }
  assert.equal(
    await reference.locator('[data-power="strike-scimitar"]').count(),
    0,
  );
  assert.equal(
    await reference
      .locator('[data-power="strike:bow"] .power-card__descriptor')
      .innerText(),
    bow,
  );

  // Exercise published JSX, an ability-only item and a weapon with both.
  await page.emulateMedia({ media: "screen" });
  await page.evaluate((id) => {
    const key = "legends-rise:hero:" + id;
    const hero = JSON.parse(localStorage.getItem(key));
    hero.sheet.equipment.weapons.push({
      id: "ember",
      name: "Ember",
      active: false,
      contentId: "item.relicweapons.superior-energy-weapon",
      weaponType: "item.weapons.standard-melee",
      weaponGroup: "item.groups.blades",
      attunement: "Fire",
      description: "Keep the hilt wrapped.",
    });
    hero.sheet.equipment.items.push(
      {
        id: "staff",
        contentId: "item.relicimplements.staff-of-the-mage",
        active: false,
      },
      {
        id: "rod",
        contentId: "item.relicimplements.rod-of-piercing",
        active: false,
      },
    );
    localStorage.setItem(key, JSON.stringify(hero));
  }, id);
  await page.goto(url + "character-sheet?hero=" + id);
  await press("Gear");
  const ember = row("Ember");
  const align = (name) => ember.getByRole("button", { name, exact: true });
  await ember.waitFor();
  assert(await align("Align").isDisabled());
  await press("Unalign");
  await stormcall.getByRole("button", { name: "Align", exact: true }).waitFor();
  await activate(align("Align"));
  await align("Unalign").waitFor();
  const rules = ember.locator(".relic-properties");
  assert.match(await rules.innerText(), /Each energy weapon is attuned/);
  assert.equal(
    await rules.getByRole("link", { name: "strike" }).getAttribute("href"),
    "/combat-abilities#strike",
  );
  await inspect(ember, "official-weapon");
  const burst = ember.locator(".spell-accordion__button");
  assert.equal(await burst.getAttribute("aria-expanded"), "false");
  await activate(burst);
  await ember
    .getByRole("button", { name: "Copy Ability for Energy Burst" })
    .waitFor();
  await inspect(ember, "official-expanded");
  await press("Edit Ember");
  await form.getByRole("button", { name: "Relic Properties" }).waitFor();
  await press("Cancel");
  const rod = row("Rod of Piercing");
  assert.equal(await rod.locator(".relic-properties").count(), 0);
  await activate(rod.locator(".spell-accordion__button"));
  await rod.getByRole("link", { name: "resistances" }).waitFor();
  const staff = row("Staff of the Mage");
  assert.equal(await staff.locator(".relic-properties li").count(), 3);
  await inspect(staff, "official-staff");
  const tooltip = staff.locator(".tooltip-container");
  await tooltip.focus();
  await page
    .getByRole("tooltip")
    .filter({ hasText: "Half or less than maximum hit points" })
    .waitFor();
  await tooltip.press("Escape");
  await page.getByRole("tooltip").waitFor({ state: "hidden" });
  assert.deepEqual(errors, []);
  console.log(
    width,
    "multiline editors, saves, Strikes, relic grants, sharing, import and print passed",
  );
  await page.close();
}
