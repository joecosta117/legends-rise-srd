// Run against a production build with the same Playwright setup as check-sheet-dice.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { preview } from "vite";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const browser = await chromium.launch({ channel: "chrome" });
const server = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4392 },
});
const dir = process.argv[3];
try {
  if (dir) await mkdir(dir, { recursive: true });
  await Promise.all([320, 360, 375, 390, 768, 1280].map(check));
} finally {
  await browser.close();
  await server.close();
}
async function check(width) {
  const p = await browser.newPage({
    viewport: { width, height: 850 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(6000);
  const errors = [];
  p.on("pageerror", (error) => errors.push(error.message));
  const button = (name) => p.getByRole("button", { name, exact: true });
  const panel = p.locator(".gmRoller dialog");
  const messages = () => p.evaluate(() => window.messages);
  const share = panel.getByLabel("Share Rolls with Roll20");
  const formula = panel.locator(".formulaPreview b");
  const result = panel.locator("output");
  const open = button("Open dice roller");
  const roll = button("Roll d20");
  await p.addInitScript(() => {
    localStorage.setItem("legends-rise.roll20", "text");
    window.messages = [];
    document.addEventListener("Beyond20_SendMessage", (e) =>
      window.messages.push(e.detail[0]),
    );
  });
  await p.goto(server.resolvedUrls.local[0] + "monsters#hellhound");
  await p.locator("#hellhound .monster").waitFor();
  await p.evaluate(() => {
    Math.random = () => 0.5;
  });
  const list = p.locator(".bestiary-list");
  const before = await list.boundingBox();
  if (width === 1280) await open.press("Enter");
  else await open.tap();
  await panel.waitFor();
  assert.equal((await list.boundingBox()).width, before.width);
  assert.equal(await panel.evaluate((el) => el.matches(":modal")), width < 900);
  assert.equal(await share.isChecked(), false);
  assert.match(await panel.innerText(), /Beyond20 not detected/);
  assert.equal(await panel.locator(".reroll").count(), 0);
  async function checkRoll(expected, dice, total) {
    assert.equal(await formula.textContent(), expected);
    await roll.press("Space");
    assert.equal(await result.textContent(), total + dice);
  }
  await checkRoll("1d20 + 2", "d20 (11) + 2", 13);
  await button("+4").tap();
  await checkRoll("1d20 + 4", "d20 (11) + 4", 15);
  await button("+6").tap();
  await checkRoll("1d20 + 6", "d20 (11) + 6", 17);
  await button("Proficient (+6)").tap();
  await checkRoll("1d20", "d20 (11)", 11);
  await button("Increase Misfortune").tap();
  await checkRoll("1d20 − 1d4", "d20 (11) − d4 (3)", 8);
  await button("Increase Fortune").tap();
  await checkRoll("1d20", "d20 (11)", 11);
  await button("Decrease Misfortune").tap();
  await checkRoll("1d20 + 1d4", "d20 (11) + d4 (3)", 14);
  await button("Proficient (+6)").tap();
  await panel.getByLabel("Fortune", { exact: true }).fill("3");
  await button("Increase Misfortune").tap();
  await share.check();
  assert.equal(await panel.getByLabel("Include Character Name").count(), 0);
  await checkRoll("1d20 + 6 + 1d6", "d20 (11) + 6 + d6 (4)", 21);
  await share.uncheck();
  await p.evaluate(() =>
    document.dispatchEvent(new CustomEvent("Beyond20_Loaded")),
  );
  await panel.getByText("Beyond20 detected", { exact: true }).waitFor();
  await roll.tap();
  assert.deepEqual(await messages(), []);
  await share.check();
  await roll.tap();
  const [request] = await messages();
  assert.equal(request.character.name, "GM");
  assert(!JSON.stringify(request).includes("hellhound"));
  assert.equal(request.name, "GM Roll");
  assert.equal(
    request.message,
    "&{template:default} {{name=GM Roll}} {{Result=**21** (d20 [11] + 6 + d6 [4])}} {{Formula=1d20 + 6 + 1d6}}",
  );
  assert(
    await panel.evaluate(
      (el) =>
        el.scrollWidth <= el.clientWidth &&
        document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  if (dir) await p.screenshot({ path: dir + "/gm-" + width + ".png" });
  await panel.locator("summary").tap();
  await panel.getByLabel("Use Plain Text").check();
  await roll.tap();
  assert.equal(
    (await messages())[1].message,
    "Legends Rise • GM Roll • Result: 21 (d20 [11] + 6 + d6 [4]) • Formula: 1d20 + 6 + 1d6",
  );
  await share.uncheck();
  await roll.tap();
  assert.equal((await messages()).length, 2);
  assert.equal(
    await p.evaluate(() => localStorage.getItem("legends-rise.roll20")),
    "text",
  );
  await button("Close dice roller").tap();
  await panel.waitFor({ state: "hidden" });
  const url = p.url();
  const top = button("Back to top");
  await top.scrollIntoViewIfNeeded();
  assert(await p.evaluate(() => window.scrollY > 0));
  if (width === 1280) await top.press("Enter");
  else await top.tap();
  await p.waitForFunction(() => window.scrollY === 0);
  assert.equal(p.url(), url);
  assert(
    await p
      .locator("#nav .brand")
      .evaluate((el) => el === document.activeElement),
  );
  await p.locator("#hellhound .monster").waitFor();
  async function navigate(group, name) {
    await p.evaluate(() => window.scrollTo(0, 0));
    if (width < 1060) await button("Open menu").tap();
    const link = p.getByRole("link", { name, exact: true });
    if (!(await link.isVisible())) await button(group).tap();
    await link.click();
  }
  await navigate("Game Master", "Hazards");
  await list.getByLabel("Search hazards").waitFor();
  await open.tap();
  assert.equal(await formula.textContent(), "1d20 + 6 + 1d6");
  assert.equal(await result.textContent(), "21d20 (11) + 6 + d6 (4)");
  assert.equal(
    await panel.getByLabel("Fortune", { exact: true }).inputValue(),
    "3",
  );
  assert.equal(await share.isChecked(), false);
  await p.keyboard.press("Escape");
  await panel.waitFor({ state: "hidden" });
  await navigate("Heroes", "Character Sheet");
  await p.locator(".sheet").waitFor();
  if (width < 900) await open.tap();
  const sheet = p.locator(".sheet .roller");
  assert.equal(await sheet.locator(".formulaPreview b").textContent(), "1d20");
  assert.equal(
    await sheet.getByLabel("Share Rolls with Roll20").isChecked(),
    true,
  );
  await button("Increase Misfortune").tap();
  await sheet.getByRole("button", { name: "Roll d20", exact: true }).tap();
  assert.equal((await messages()).length, 3);
  if (width < 900) await button("Close dice roller").tap();
  await navigate("Game Master", "Monsters");
  await list.getByLabel("Search monsters").waitFor();
  await open.tap();
  assert.equal(await formula.textContent(), "1d20 + 6 + 1d6");
  assert.equal(await result.textContent(), "21d20 (11) + 6 + d6 (4)");
  assert.equal(await share.isChecked(), false);
  assert.deepEqual(errors, []);
  await p.close();
  console.log(width, "GM dice passed");
}
