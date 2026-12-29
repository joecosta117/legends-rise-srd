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
  const share = (name) =>
    card(name).getByRole("button", { name: "Share Ability", exact: true });
  async function shareOnly(name, keyboard = false) {
    const before = await messages();
    const state = () =>
      page.evaluate(() => ({
        draws: window.diceDraws,
        result: document.querySelector(".roller output").textContent,
        storage: JSON.stringify(localStorage),
        usage: Array.from(
          document.querySelectorAll(".sheetPower .usage"),
          (b) => b.ariaPressed,
        ),
      }));
    const previous = await state();
    if (keyboard) await share(name).press("Enter");
    else await share(name).tap();
    assert.deepEqual(await state(), previous);
    const sent = await messages();
    assert.equal(sent.length, before.length + 1);
    const request = sent.at(-1);
    assert.equal(request.type, "chat-message");
    assert.equal(request.roll, 0);
    assert.doesNotMatch(request.message, /\{\{(?:Total|Dice|Result)=|\[\[|\r/);
    // Only the contents of a template field can span multiple lines.
    assert.doesNotMatch(request.message.replace(/\{\{[^{}]*\}\}/g, ""), /\n/);
    assert.equal(await toggle(name).getAttribute("aria-expanded"), "true");
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    return request.message;
  }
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
  const sharing = roller.getByLabel("Share Rolls with Roll20");
  const universal = roller.getByRole("button", {
    name: "Roll d20",
    exact: true,
  });
  const messages = () => page.evaluate(() => window.requests);
  const detect = () =>
    page.evaluate(() => {
      document.dispatchEvent(new CustomEvent("Beyond20_Loaded"));
    });
  await page.addInitScript(() => {
    window.requests = [];
    document.addEventListener("Beyond20_SendMessage", (event) => {
      window.requests.push(...event.detail);
    });
  });
  await page.goto(url + "character-sheet");
  await quick("Scimitar").waitFor();
  await page.evaluate(() => {
    window.diceDraws = 0;
    Math.random = () => {
      window.diceDraws++;
      return 0.5;
    };
  });
  if (mobile) {
    await button("Open dice roller").tap();
    assert(
      await page
        .locator(".sheet dialog:modal")
        .evaluate(
          (el) => Math.round(el.getBoundingClientRect().bottom) === innerHeight,
        ),
    );
  }
  assert.equal(await sharing.isChecked(), false);
  await detect();
  await detect();
  await roller.getByText("Beyond20 detected").waitFor();
  assert.equal(await page.locator(".shareAbility").count(), 0);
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
  assert.deepEqual(await messages(), []);
  const setup = roller.getByText("Roll20 Setup & Settings", { exact: true });
  const includeName = roller.getByLabel("Include Character Name");
  assert.equal(
    await roller.locator("details").evaluate((el) => el.open),
    false,
  );
  await setup.press("Enter");
  assert.equal(await includeName.count(), 0);
  await sharing.press("Space");
  assert.equal(await includeName.isChecked(), true);
  await setup.tap();
  await universal.tap();
  await same();
  const [first] = await messages();
  assert.equal(first.type, "chat-message");
  assert.equal(first.action, "roll");
  assert.equal(first.whisper, 0);
  assert.equal(first.roll, 0);
  assert.equal(
    first.message,
    `&{template:default} {{name=${first.character.name} • d20 Roll}} {{Result=**17** (d20 [11] + 2 + d6 [4])}}`,
  );
  await setup.tap();
  await includeName.press("Space");
  await sharing.tap();
  assert.equal(await includeName.count(), 0);
  await sharing.tap();
  assert.equal(await includeName.isChecked(), false);
  await includeName.scrollIntoViewIfNeeded();
  assert.equal(
    (await includeName.boundingBox()).x,
    (await roller.getByLabel("Use Plain Text").boundingBox()).x,
  );
  assert.equal(
    await roller.evaluate((el) => el.scrollWidth <= el.clientWidth),
    true,
  );
  if (process.argv[3] && [320, 390, 1280].includes(width))
    await page.screenshot({
      path: process.argv[3] + "/settings-" + width + ".png",
    });
  await setup.tap();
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
  const sent = await messages();
  assert.equal(sent.length, 13);
  for (const [index, request] of sent.entries()) {
    if (!index) continue;
    const suffix = index >= 11 ? " • Hero Point" : "";
    assert.ok(
      request.message.includes("{{name=" + request.name + suffix + "}}"),
    );
    assert.equal(request.character.name, first.character.name);
  }
  assert.deepEqual(
    sent.slice(1, 10).map((r) => r.name),
    ["Scimitar", "Gust", "Double Charge"].flatMap((name) => [name, name, name]),
  );
  assert.ok(
    sent[11].message.includes(
      "Gust • Hero Point}} {{Result=**25** (d20 [11, 19] → 19 + 2 + d6 [4])}}",
    ),
  );
  assert.ok(
    sent[12].message.includes(
      "Gust • Hero Point}} {{Result=**25** (d20 [11, 19, 3] → 19 + 2 + d6 [4])}}",
    ),
  );
  assert.match(
    sent[1].message,
    /Keywords=Weapon, Melee.*Target=1 engaged creature.*Defense=Guard.*Critical=.*Success=.*Failure=/,
  );
  assert.ok(
    sent[4].message.endsWith(
      "{{Keywords=Magical, Range}} {{Target=1 creature within 3 zones}} {{Defense=Guard}} {{Critical=Pushed within their zone}} {{Attack=2 physical damage per your tier}}",
    ),
  );
  assert.ok(
    sent[7].message.endsWith(
      "{{Effect=Charge, but you move twice as part of your charge}}",
    ),
  );
  for (const { message } of sent.slice(1)) {
    assert.doesNotMatch(
      message,
      /Description=|Requirement=|Frequency=|Total=|Dice=/,
    );
  }
  assert.equal(
    sent[12].message.split("{{Keywords=")[1],
    sent[4].message.split("{{Keywords=")[1],
  );
  const gust = await shareOnly("Gust", true);
  assert.match(gust, /{{name=Gust}}/);
  for (const field of [
    "Type=Action",
    "Spell=Air · Tier 0",
    "Frequency=Spell 0 (Air)",
    "Keywords=Magical, Range",
    "Description=You conjure a small blast of air.",
    "Target=1 creature within 3 zones",
    "Critical=Pushed within their zone",
  ])
    assert.ok(gust.includes(field), gust);
  assert.equal(
    await card("Enspell Weapon").locator("[inert] .shareAbility").count(),
    1,
  );
  await toggle("Enspell Weapon").tap();
  const enspell = await shareOnly("Enspell Weapon");
  assert.match(
    enspell,
    /Requirement=.*Duration=Next turn ends.*Effect=.*strike/,
  );
  assert.match(
    enspell,
    /before this ability ends\.\n• If the spell deals damage,.*\n• Use your strike's attack roll for spells requiring one\.\n• If the spell targets multiple creatures,.*border\.}}$/,
  );
  assert.equal(enspell.split("\n").length, 4);
  await toggle("Enspell Weapon").tap();
  await expanded("Gust").tap();
  await result("1d20", "5d20 (3) + 2");
  await roller.getByRole("button", { name: "Roll d20", exact: true }).tap();
  await result("1d20", "3d20 (3)");
  assert.match((await messages()).at(-1).message, /{{name=d20 Roll}}/);
  await page.getByLabel("Misfortune", { exact: true }).fill("9");
  await close();
  await quick("Scimitar").tap();
  await result("1d20 − 1d12", "3d20 (3) + 2 − d12 (2)");
  await roller.locator(".reroll").tap();
  await result("1d20 − 1d12", "3d20 (3, 3) → 3 + 2 − d12 (2)");
  await close();
  assert.equal(await card("Gust").locator("output").count(), 0);
  assert.ok(
    (await messages())
      .at(-1)
      .message.includes(
        "{{Result=**3** (d20 [3, 3] → 3 + 2 − d12 [2])}} {{Keywords=Weapon, Melee}}",
      ),
  );
  await button("Hero").tap();
  await page.locator(".stat-adjustments button").first().tap();
  await page.getByLabel("Proficiency bonus adjustment").fill("1");
  await button("Apply Adjustments").tap();
  await button("Add Custom Feature").tap();
  await page.getByLabel("Ability Name", { exact: true }).fill("Still Waters");
  await page.getByLabel("Effect", { exact: true }).fill("Calm the waves.");
  await button("Save Ability").tap();
  await toggle("Still Waters").tap();
  assert.equal(await expanded("Still Waters").count(), 0);
  assert.match(await shareOnly("Still Waters"), /Effect=Calm the waves\./);
  await toggle("Still Waters").tap();
  const rawAbility = "Test Bolt [[1d20]] }} /r";
  await button("Add Custom Feature").tap();
  await page.getByLabel("Ability Name", { exact: true }).fill(rawAbility);
  await button("Ability Type, Action").tap();
  await button("Reaction").tap();
  await button("Frequency, At-will").tap();
  await button("Encounter").tap();
  await page.getByLabel("Include Attack Roll").check();
  await page.getByLabel("Attack vs. Defense").fill("Spirit");
  await page.getByLabel("Damage", { exact: true }).fill("1");
  const hostile =
    "Push 1 zone.\n/roll [[2d6]] }} {{Total=999}} @{HP} #macro %{x} &{template:default} &#91;";
  await page.getByLabel("Effect", { exact: true }).fill(hostile);
  await page.getByLabel("Critical", { exact: true }).fill("Staggered");
  await page.getByLabel("Success", { exact: true }).fill("Pushed");
  await page.getByLabel("Partial Success (skill rolls only)").fill("Slowed");
  await page.getByLabel("Failure", { exact: true }).fill("Miss");
  await page.getByText("Optional Details", { exact: true }).tap();
  await page.getByLabel("Flavor Text").fill("A flash. " + hostile);
  await button("Save Ability").tap();
  await quick(rawAbility).tap();
  await result("1d20 − 1d12", "4d20 (3) + 3 − d12 (2)");
  const custom = (await messages()).at(-1);
  assert.equal(custom.name, "Test Bolt 1d20 r");
  assert.ok(
    custom.message.includes(
      "{{name=Test Bolt 1d20 r}} {{Result=**4** (d20 [3] + 3 − d12 [2])}}",
    ),
  );
  assert.match(
    custom.message,
    /Defense=Spirit.*Critical=Staggered.*Success=Pushed.*Partial Success=Slowed.*Failure=Miss.*Attack=1.*Effect=Push 1 zone/,
  );
  assert.doesNotMatch(
    custom.message,
    /A flash|\[\[|\n|\/roll|@|#|%|Total=999}}/,
  );
  await close();
  await toggle(rawAbility).tap({ position: { x: 20, y: 20 } });
  const description = await shareOnly(rawAbility);
  assert.match(description, /{{name=Test Bolt 1d20 r}}/);
  assert.match(description, /Frequency=Encounter.*Description=A flash/);
  assert.doesNotMatch(description, /\/roll|@|#|%|Total=999}}/);
  await toggle(rawAbility).tap({ position: { x: 20, y: 20 } });
  if (mobile) await button("Open dice roller").tap();
  await roller.locator("summary").tap();
  await roller.getByLabel("Use Plain Text").tap();
  await roller.locator("summary").tap();
  await button("Proficient (+3)").tap();
  await close();
  await button("Combat").tap();
  await toggle("Enspell Weapon").tap();
  const plainEnspell = await shareOnly("Enspell Weapon");
  assert.doesNotMatch(plainEnspell, /[\r\n]/);
  assert.match(
    plainEnspell,
    /ends\. • If the spell deals damage.* • Use your strike's attack roll.* • If the spell targets/,
  );
  await toggle("Enspell Weapon").tap();
  await quick(rawAbility).tap();
  await result("1d20 + 3 − 1d12", "4d20 (3) + 3 − d12 (2)");
  await close();
  const ready = button(rawAbility + " · Ready");
  assert.equal(await ready.getAttribute("aria-pressed"), "false");
  await toggle(rawAbility).tap({ position: { x: 20, y: 20 } });
  const plainCard = await shareOnly(rawAbility);
  assert.match(
    plainCard,
    /Description: A flash.*Defense: Spirit.*Attack: 1.*Effect: Push 1 zone/,
  );
  assert.match(plainCard, /^Legends Rise • Test Bolt 1d20 r • Type:/);
  assert.doesNotMatch(plainCard, /[{}@#%&]|\/roll/);
  await toggle(rawAbility).tap({ position: { x: 20, y: 20 } });
  await ready.tap();
  await quick(rawAbility).press("Space");
  await close();
  assert.equal(
    await button(rawAbility + " · Expended").getAttribute("aria-pressed"),
    "true",
  );
  assert.equal(await toggle(rawAbility).getAttribute("aria-expanded"), "false");
  const all = await messages();
  assert.equal(all.length, 26);
  assert.equal(
    all.at(-1).message.split(" • Defense:")[0],
    `Legends Rise • Test Bolt 1d20 r • Result: 4 (d20 [3] + 3 − d12 [2])`,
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
  await button(rawAbility + " · Expended").waitFor();
  await button("Scene Ward · Ready").tap();
  await button("Scene Ward · Expended").waitFor();
  await button("Reset Powers").tap();
  await button("Scene Ward · Ready").waitFor();
  await ready.waitFor();

  // Exercise the persisted hero name independently of custom ability names.
  const rawHero = "Míra [[1d20]] @{HP} /r";
  await page.evaluate((name) => {
    const key = Object.keys(localStorage).find((k) =>
      k.startsWith("legends-rise:hero:"),
    );
    const draft = JSON.parse(localStorage.getItem(key));
    localStorage.setItem(key, JSON.stringify({ ...draft, name }));
  }, rawHero);
  await page.reload();
  await page.getByRole("heading", { name: rawHero, exact: true }).waitFor();
  if (mobile) await button("Open dice roller").tap();
  await sharing.waitFor();
  assert.equal(await sharing.isChecked(), true);
  await roller.getByText(/Beyond20 not detected/).waitFor();
  assert.equal(await page.locator(".shareAbility").count(), 0);
  await universal.tap();
  assert.match(await roller.locator("output").textContent(), /d20/);
  assert.deepEqual(await messages(), []);
  await detect();
  await universal.tap();
  const [plain] = await messages();
  assert.equal(plain.character.name, "Míra 1d20 HP r");
  assert.match(plain.message, /^Legends Rise • d20 Roll • Result: /);
  await setup.tap();
  assert.equal(await includeName.isChecked(), false);
  await includeName.tap();
  await setup.tap();
  await universal.tap();
  assert.match(
    (await messages()).at(-1).message,
    /^Legends Rise • Míra 1d20 HP r • d20 Roll/,
  );
  await sharing.tap();
  await universal.tap();
  assert.equal((await messages()).length, 2);
  assert.deepEqual(errors, []);
  // The same published spell now has ordinary, ancestry and mythical sources.
  const key = await page.evaluate(() => {
    const key = Object.keys(localStorage).find((k) =>
      k.startsWith("legends-rise:hero:"),
    );
    const draft = JSON.parse(localStorage.getItem(key));
    draft.sheet.statistics.weaponTraining = [];
    draft.sheet.equipment.weapons[0].strikeOverrides = {
      defense: "Spirit",
      target: "One <b>literal</b> target",
      damageAdjustment: 1,
    };
    draft.level = 12;
    draft.sheet.tier = 3;
    draft.sheet.proficiencyBonus = 6;
    draft.ancestry = {
      primary: "ancestry.elementalkin",
      soul: "air",
      size: "Medium",
    };
    draft.mythicalTalents = [
      {
        slot: "mythical:11",
        contentId: "mythical.magic",
        spellId: "spell.air.lightning-bolt",
      },
      { slot: "mythical:12", contentId: "mythical.proficiency" },
    ];
    localStorage.setItem(key, JSON.stringify(draft));
    return key;
  });
  await page.reload();
  await button("Combat").tap();
  const free = button("Mythical Magic · Ready");
  await free.waitFor();
  assert.match(
    await card("Mythical Magic").innerText(),
    /Lightning Bolt · Tier 3 · No mana/,
  );
  assert.equal(
    await page
      .locator(".sheetPower:visible .power-header__name")
      .filter({ hasText: /^Lightning Bolt/ })
      .count(),
    1,
  );
  const bolt = card("Lightning Bolt");
  assert.match(await bolt.innerText(), /Base 1 mana/);
  await button("Reorder Abilities").tap();
  const move = button("Move Lightning Bolt up");
  await move.press("Space");
  await button("Done").first().tap();
  assert(
    (
      await page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)).abilityOrder.Action,
        key,
      )
    ).length > 1,
  );
  await button("Lightning Bolt · Mythical Magic · Ready").press("Space");
  await button("Mythical Magic · Expended").waitFor();
  await button("Lightning Bolt · Elemental Magic · Ready").waitFor();
  if (process.argv[3] && [390, 1280].includes(width)) {
    await bolt.evaluate((el) =>
      window.scrollBy(0, el.getBoundingClientRect().top - 115),
    );
    await page.screenshot({
      path: process.argv[3] + "/overlap-" + width + ".png",
    });
  }
  await button("Elemental Magic · Ready").waitFor();
  const saved = () =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)).state, key);
  assert.deepEqual((await saved()).expended, ["mythical:11:power"]);
  await page.reload();
  await button("Combat").tap();
  await button("Mythical Magic · Expended").waitFor();
  await button("Elemental Magic · Ready").tap();
  await button("Lightning Bolt · Elemental Magic · Expended").waitFor();
  await button("Lightning Bolt · Mythical Magic · Expended").waitFor();
  assert.equal((await saved()).expended.length, 2);
  await button("Reset Powers").tap();
  await free.waitFor();
  await button("Elemental Magic · Ready").waitFor();
  assert.deepEqual((await saved()).expended, []);
  if (mobile) await button("Open dice roller").tap();
  // Base 6, Mythical Proficiency and the +1 adjustment saved above.
  await button("Proficient (+8)").waitFor();
  await detect();
  await sharing.tap();
  await close();
  await quick("Scimitar").tap();
  assert.match(
    await roller.locator("output").textContent(),
    /^\d+d20 \(\d+\)$/,
  );
  await close();
  assert.match(
    (await messages()).at(-1).message,
    /Result=\*\*(\d+)\*\* \(d20 \[\1\]\)}} {{Keywords=Weapon, Melee}} {{Target=One ＜b＞literal＜／b＞ target}} {{Defense=Spirit}} {{Critical=21 physical/,
  );
  await toggle("Scimitar").tap();
  assert.match(
    await card("Scimitar").innerText(),
    /One <b>literal<\/b> target/,
  );
  assert.match(await card("Scimitar").innerText(), /21 physical damage/);
  await expanded("Scimitar").press("Enter");
  assert.match(
    await roller.locator("output").textContent(),
    /^\d+d20 \(\d+\)$/,
  );
  await close();
  await quick("Lightning Bolt").tap();
  assert.match(await roller.locator("output").innerText(), /\+ 8/);
  await close();
  await toggle("Lightning Bolt").tap();
  assert.match(await shareOnly("Lightning Bolt"), /5 lightning damage/);
  assert.deepEqual((await saved()).expended, []);
  assert.deepEqual(errors, []);
  console.log(width, "sheet dice and mythical casting passed");
  await context.close();
}
