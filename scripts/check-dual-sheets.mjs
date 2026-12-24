// Exercise the saved heroes built by check-dual-editor.mjs, including their
// actual editor navigation, print popup and browser persistence.
import assert from "node:assert/strict";
export async function checkSheet(p, hero, widths, captures) {
  const choice = hero.classChoice;
  const label = [choice.id, choice.dual.classId]
    .map((id) => hero.sources.find((s) => s.contentId === id).name)
    .join(" / ");
  const btn = (name) => p.getByRole("button", { name, exact: true });
  const link = (name) => p.getByRole("link", { name, exact: true });
  const field = (name) => p.getByRole("spinbutton", { name, exact: true });
  const sheet = p.locator("main.sheet");
  const read = () =>
    p.evaluate(
      (id) => JSON.parse(localStorage.getItem("legends-rise:hero:" + id)),
      hero.id,
    );
  const fit = async () =>
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      label + " overflow at " + p.viewportSize().width,
    );
  const open = async () => {
    await link("Open Sheet").first().click();
    await btn("Reorder Abilities").waitFor();
    assert.equal(new URL(p.url()).searchParams.get("hero"), hero.id);
    assert((await sheet.locator("header").first().innerText()).includes(label));
  };
  await open();
  const names = () =>
    sheet
      .locator(".sheetPower:visible .power-header__name")
      .evaluateAll((nodes) => nodes.map((el) => el.firstChild.textContent));
  const martial = label === "Paladin / Rogue",
    caster = label === "Arcanist / Druid" && hero.level === 8,
    summon = label.startsWith("Summoner");
  const weapon = label === "Warrior / Swordmage";
  const profile = weapon
    ? "weapon"
    : martial
      ? "martial"
      : caster
        ? "caster"
        : summon
          ? "summoner"
          : "";
  for (const name of ["HP", "Temporary HP", "Recoveries", "Hero Points"])
    assert.equal(await field(name).count(), 1);
  assert.equal(await field("Fury").count(), 0);
  assert.equal(
    await field("Mana").count(),
    Number(hero.sheet.resources.mana !== undefined),
  );
  if (hero.sheet.resources.mana !== undefined)
    assert.equal(
      await field("Mana").getAttribute("max"),
      String(hero.sheet.resources.mana),
    );
  if (martial) {
    assert((await names()).includes("Protective Smite"));
    assert((await names()).includes("Cunning Strike"));
    assert.doesNotMatch(
      (await names()).join(),
      /Cheap Shot|Restorative Touch|Fighting Style/,
    );
  }
  if (profile) {
    for (const width of widths) {
      await p.setViewportSize({ width, height: 960 });
      await fit();
      if (width < 900) {
        await btn("Open dice roller").tap();
        await p.locator(".roller").waitFor();
        await fit();
        await btn("Close dice roller").tap();
      }
      if (captures && [375, 1280].includes(width))
        await p.screenshot({
          path: captures + "/sheet-" + profile + "-" + width + ".png",
        });
    }
    await field("Temporary HP").fill("4");
    await btn("Decrease HP").click();
    await btn("Decrease Recoveries").click();
    if (caster) await btn("Decrease Mana").click();
    await p.reload();
    await btn("Reorder Abilities").waitFor();
    assert.equal(await field("Temporary HP").inputValue(), "4");
    for (const name of ["HP", "Recoveries", ...(caster ? ["Mana"] : [])]) {
      const resource = field(name);
      assert.equal(
        Number(await resource.inputValue()),
        Number(await resource.getAttribute("max")) - 1,
      );
    }
  }
  let order;
  if (martial) {
    await btn("Reorder Abilities").click();
    await btn("Move Divine Smite up").press("Space");
    await btn("Done").first().click();
    await btn("Divine Smite · Ready").click();
    order = (await read()).abilityOrder;
    assert.equal(order.Action[0], "grant:class.paladin.divine-smite");
    await p.reload();
    await btn("Divine Smite · Expended").waitFor();
    assert.equal((await names())[0], "Divine Smite");
  }
  if ((profile && !weapon) || label.startsWith("Bard")) {
    await p.setViewportSize({ width: 1280, height: 960 });
    await p.evaluate(() => {
      window.requests = [];
      document.addEventListener("Beyond20_SendMessage", (e) =>
        window.requests.push(...e.detail),
      );
      document.dispatchEvent(new CustomEvent("Beyond20_Loaded"));
    });
    const roller = p.locator(".roller");
    const messages = () => p.evaluate(() => window.requests);
    const last = async () => (await messages()).at(-1).message;
    const share = roller.getByLabel("Share Rolls with Roll20");
    await roller.getByRole("button", { name: "Roll d20", exact: true }).click();
    assert.deepEqual(await messages(), []);
    await share.check();
    const describe = async (name) => {
      const power = sheet
        .locator(".sheetPower:visible")
        .filter({ has: p.locator(".power-header__name", { hasText: name }) })
        .first();
      await power.locator(".spell-accordion__button").first().click();
      await power
        .getByRole("button", { name: "Share Ability", exact: true })
        .click();
    };
    if (martial) {
      await btn("Proficient (+2)").click();
      await btn("Increase Fortune").click();
      await roller
        .getByRole("button", { name: "Roll d20", exact: true })
        .click();
      assert.match(await last(), /d20.*\+ 2 .*d4/);
      await btn("Proficient (+2)").click();
      await btn("Roll attack for Cloak and Dagger").press("Space");
      assert.match(await last(), /Cloak and Dagger.*\+ 2.*Source=Rogue/);
      await roller.locator(".reroll").click();
      assert.match(await last(), /Hero Point/);
      await roller.locator("summary").click();
      await roller.getByLabel("Use Plain Text").check();
      await describe("Divine Smite");
      assert.match(await last(), /Paladin.*Divine Smite.*3 additional damage/s);
    }
    if (caster) {
      await describe("Arcanist Magic");
      assert.match(await last(), /shared mana starts at 2/);
      await btn("Roll attack for Arcane Barrage").click();
      assert.match(await last(), /Arcane Barrage.*Defense=/s);
    }
    if (label.startsWith("Bard")) {
      await describe("Bardic Performance");
      assert.match(await last(), /performance of courage/i);
      assert.doesNotMatch(await last(), /one other bardic performance/);
    }
    if (summon) {
      await btn("Companions").click();
      const panel = p.locator(".companions");
      await panel.waitFor();
      assert.doesNotMatch(await panel.innerText(), /Master Conjurer/);
      await panel.getByRole("spinbutton").first().fill("2");
      await panel.getByRole("spinbutton").nth(1).fill("5");
      await btn("Conjure Summons · Ready").tap();
      await btn("Roll attack for Minor Summons - Melee Strike").click();
      assert.match(await last(), /unholy/i);
      await btn("Share Ability for Minor Summons - Melee Strike").click();
      assert.match(await last(), /Defense=Guard/);
      await p.reload();
      await btn("Companions").click();
      assert.equal(
        await panel.getByRole("spinbutton").first().inputValue(),
        "2",
      );
      assert.equal(
        await panel.getByRole("spinbutton").nth(1).inputValue(),
        "5",
      );
      await btn("Combat").tap();
      await btn("Conjure Summons · Expended").waitFor();
    }
    await share.uncheck();
  }
  await btn("Hero").press("Enter");
  await sheet.getByRole("heading", { name: "Hero Features" }).waitFor();
  const text = await sheet.innerText();
  for (const owner of label.split(" / "))
    assert(text.includes("Class · " + owner), text.slice(-800));
  if (label === "Warrior / Rogue")
    assert.match(text, /Paladin Multiclass.*Archmage/s);
  if (label.startsWith("Bard")) assert.match(text, /Climb Upgrade/);
  if (hero.level === 11) assert.match(text, /Rogue · Mythical Hero/);
  if (summon)
    assert.doesNotMatch(text, /Master Conjurer|Summoner Magic\s*·\s*Summoner/);
  if (caster)
    assert.equal((await names()).filter((n) => n === "Countermagic").length, 1);
  await fit();
  const themes = await sheet.locator(".theme-labels span").allTextContents();
  assert.equal(themes.length, new Set(themes).size);
  await btn("Gear").tap();
  await fit();
  if (weapon) {
    await sheet.getByText("Test Blade", { exact: true }).first().waitFor();
    await sheet.getByLabel("Miscellaneous Gear").fill("Climbing rope");
    assert.equal((await read()).state.miscellaneousGear, "Climbing rope");
  }
  await btn("Combat").tap();
  if (profile) {
    const popup = p.waitForEvent("popup");
    await link("Print Character Sheet").press("Enter");
    const paper = await popup;
    paper.setDefaultTimeout(10000);
    try {
      for (const columns of [2, 1]) {
        if (columns === 1)
          await paper.getByRole("button", { name: "One Column" }).click();
        await paper
          .locator('.reference[data-columns="' + columns + '"]')
          .waitFor();
        const print = await paper.locator("main").innerText();
        assert(print.includes(label));
        if (martial)
          assert(
            print.indexOf("Divine Smite") < print.indexOf("Protective Smite"),
          );
        if (martial)
          assert.doesNotMatch(
            print,
            /Cheap Shot|Restorative Touch|Fighting Style/,
          );
        if (weapon) {
          const attacks = await paper.locator(".paper-attacks").innerText();
          assert.match(attacks, /Test Blade/i);
          assert.match(attacks, /1d20 \+ 2 vs Guard/i);
          assert.match(print, /Climbing rope/);
        }
        if (caster) {
          assert.match(print, /shared mana starts at 2/);
          for (const name of [
            "Arcane Dart",
            "Arcane Barrage",
            "Savage Claw",
            "Entangle",
          ])
            assert(print.includes(name));
        }
        if (summon)
          assert.equal(await paper.locator(".paper-companion").count(), 2);
        for (const format of ["Letter", "A4"]) {
          const bytes = await paper.pdf({
            format,
            printBackground: true,
            path: captures
              ? captures + "/" + profile + "-" + columns + "-" + format + ".pdf"
              : undefined,
          });
          assert(bytes.length > 10000);
        }
      }
    } finally {
      await paper.close();
    }
  }
  await btn("Level Up").click();
  const dialog = p.locator(".confirmation-dialog");
  await dialog.waitFor();

  const summary = await dialog.innerText();
  assert(summary.includes(label), summary);
  if (hero.level === 1) assert.match(summary, /Class Talents · Level 2/);
  if (hero.level === 1 && label.startsWith("Arcanist"))
    assert.match(summary, /Shared class magic · Level 2/);
  if (hero.level === 11) assert.match(summary, /Mythical Talents/);
  if (martial) {
    await btn("Confirm").click();
    await p.locator(".hero-editor").waitFor();
    await open();
    await btn("Divine Smite · Expended").waitFor();
    assert.deepEqual((await read()).abilityOrder, order);
    await btn("Reset Powers").click();
    await btn("Divine Smite · Ready").waitFor();
    await btn("Level Up").click();
    await dialog.waitFor();
    assert.match(await dialog.innerText(), /Third-level feature/);
    assert.doesNotMatch(await dialog.innerText(), /Blessed Aura|Slippery/);
    await btn("Confirm").click();
    await p.locator(".third-candidate").first().waitFor();
    await p.getByRole("radio", { name: /Slippery/ }).click();
    await p.locator(".third-level input:checked").waitFor();
    await open();
    assert.equal((await names()).filter((n) => n === "Slippery").length, 1);
    await btn("Divine Smite · Ready").click();
  } else await btn("Cancel").click();
  const before = await read();
  await link("Edit Hero").click();
  await btn("Manage Heroes").first().click();
  await p
    .getByRole("dialog")
    .getByRole("link", { name: "Open Sheet", exact: true })
    .first()
    .click();
  await btn("Reorder Abilities").waitFor();
  assert.equal(new URL(p.url()).searchParams.get("hero"), hero.id);
  assert.deepEqual((await read()).state, before.state);
  await link("Edit Hero").click();
  await p.locator(".hero-editor").waitFor();
}
