// node scripts/check-monster-generator.mjs <production build> [capture directory]
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { preview } from "vite";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const dir = process.argv[3];
if (dir) await mkdir(dir, { recursive: true });

// Independent pre-generator table values. Each damage column is at-will/recharge.
const tiers = [
  [10, 12, 10, 2, 3, 6, 2, 5, 1, 3],
  [26, 14, 12, 4, 6, 12, 4, 10, 2, 6],
  [48, 16, 14, 6, 9, 18, 6, 15, 3, 9],
];
const roles = [
  "Artillery",
  "Bruiser",
  "Disabler",
  "Skirmisher",
  "Support",
  "Tank",
];
const recoveries = {
  Artillery: 4,
  Bruiser: 6,
  Disabler: 5,
  Skirmisher: 5,
  Support: 5,
  Tank: 6,
};
const multipliers = {
  Minion: null,
  Minor: 0.5,
  Standard: 1,
  Major: 2,
  Boss: 6,
};
function expected(tier, threat, role) {
  const [base, strong, weak, pb, m, mr, r, rr, a, ar] = tiers[tier - 1];
  const extraHP =
    role === "Artillery" ? -pb : ["Tank", "Bruiser"].includes(role) ? pb : 0;
  const hp = threat === "Minion" ? pb : (base + extraHP) * multipliers[threat];
  const guard = role === "Tank" ? 2 : 0;
  const features =
    tier +
    (threat === "Minion" ? -1 : ["Boss", "Major"].includes(threat) ? 1 : 0);
  const bonus = threat === "Boss" ? pb : threat === "Minor" ? -tier : 0;
  const melee = bonus + (["Bruiser", "Skirmisher"].includes(role) ? tier : 0);
  const range = bonus + (["Artillery", "Skirmisher"].includes(role) ? tier : 0);
  const rows =
    threat === "Minion"
      ? [
          ["Melee", tier],
          ["Range", tier],
          ["Multi", "Not recommended"],
        ]
      : [
          ["Melee", m + melee, mr + melee],
          ["Range", r + range, rr + range],
          [
            "Multi",
            threat === "Minor" ? "Not recommended" : a + bonus,
            ar + bonus,
          ],
        ];
  if (role === "Artillery")
    rows.push([
      "Range-multi",
      threat === "Minor" ? "Not recommended" : a + range,
      ar + range,
    ]);
  return {
    automatic:
      "Automatic damage: " +
      {
        Minion: "Not recommended",
        Minor: "Not recommended",
        Standard: tier,
        Major: tier,
        Boss: tier * 2,
      }[threat] +
      ".",
    stats: [
      hp,
      Math.floor(hp / 2),
      strong + guard,
      weak,
      "+" + pb,
      features,
    ].map(String),
    alternate: "Guard " + (weak + guard) + " and Spirit " + strong,
    rows: rows.map((row) => row.map(String)),
  };
}
const browser = await chromium.launch({ channel: "chrome" });
const server = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4443 },
});
async function run(width) {
  const p = await browser.newPage({
    viewport: { width, height: width < 768 ? 780 : 960 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(7000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        async write([item]) {
          window.copied = {
            html: await (await item.getType("text/html")).text(),
            text: await (await item.getType("text/plain")).text(),
          };
        },
      },
    });
  });
  await p.goto(server.resolvedUrls.local[0] + "building-threats#monsters");
  const panel = p.locator(".monster-generator");
  await panel.waitFor();
  assert.equal(
    await p
      .locator('[id="rules/monster-roles/skirmisher"] td')
      .nth(1)
      .innerText(),
    "—",
  );
  await p.evaluate(() => document.fonts.ready);
  const field = (k) => panel.locator('[data-type="' + k + '"]');
  const button = (k) => field(k).locator(".dropdown-button");
  const pick = async (k, v) => {
    const trigger = button(k);
    if ((await trigger.innerText()) === String(v)) return;
    const interact = async (el) => (width < 768 ? el.tap() : el.click());
    await interact(trigger);
    await interact(
      field(k).getByRole("button", { name: String(v), exact: true }),
    );
  };
  const copy = panel.locator(".stat-copy button");
  const name = panel.getByRole("textbox");
  async function check(tier, threat, role, companion = false) {
    const e = expected(tier, threat, role);
    const classification = companion
      ? `Tier ${tier} ${role} Companion`
      : ["Tier", tier, threat, role].filter(Boolean).join(" ");
    if (companion) e.stats.splice(5, 0, String(recoveries[role]));
    const result = await panel.evaluate((el) => ({
      stats: Array.from(el.querySelectorAll("dd"), (n) => n.innerText),
      rows: Array.from(el.querySelectorAll("tbody tr"), (r) =>
        Array.from(r.cells, (c) => c.innerText),
      ),
      overflow:
        document.documentElement.scrollWidth > innerWidth ||
        [el, ...el.querySelectorAll(".table-scroll,.dropdown-button,dt")].some(
          (x) => x.scrollWidth > x.clientWidth + 1,
        ),
      text: el.innerText,
    }));
    assert.deepEqual(result.stats, e.stats);
    assert.deepEqual(result.rows, e.rows);
    assert(result.text.includes(e.alternate));
    assert(result.text.includes(e.automatic));
    assert.equal(result.overflow, false);
    if (companion) {
      assert.ok(result.text.includes(classification));
      assert.doesNotMatch(result.text, /taunt heroes|for heroes|Limit heroes/);
    }
    assert.equal(await button("role").isDisabled(), threat === "Minion");
    assert.equal(await button("role").innerText(), role || "None");
    assert.deepEqual(
      result.text.match(/Round \d/g) || [],
      threat === "Boss" ? ["Round 1", "Round 3", "Round 5"] : [],
    );
    await p.evaluate(() => {
      window.copied = null;
    });
    await copy.press("Enter");
    await p.waitForFunction(() => window.copied);
    const { text, html } = await p.evaluate(() => window.copied);
    assert(text.includes(classification + "\n"));
    if (companion)
      assert.ok(
        text.startsWith(((await name.inputValue()) || "Companion") + "\n"),
      );
    else assert.ok(!text.includes("Recoveries"));
    assert(
      text.includes(
        "HP: " +
          e.stats[0] +
          " · Shaken: " +
          e.stats[1] +
          " · Guard: " +
          e.stats[2] +
          " · Spirit: " +
          e.stats[3] +
          " · PB: " +
          e.stats[4] +
          (companion ? " · Recoveries: " + recoveries[role] : "") +
          " · Major features: " +
          e.stats.at(-1),
      ),
    );
    for (const [label, atWill, recharge] of e.rows)
      assert(
        text.includes(
          label +
            ": " +
            atWill +
            " at-will" +
            (recharge ? ", " + recharge + " recharge" : ""),
        ),
      );
    assert(text.includes(e.automatic));
    assert.equal(text.includes("Boss Actions"), threat === "Boss");
    if (threat === "Minion")
      assert(
        !text.includes("None") &&
          !text.includes(" recharge\n") &&
          text.includes("while shaken"),
      );
    assert.equal(
      html.replace(/<[^>]+>/g, "").replace(/\s/g, ""),
      text.replace(/\s/g, ""),
    );
  }
  await button("tier").press("ArrowDown");
  await field("tier").locator(".dropdown-item:focus").waitFor();
  await p.keyboard.press("Escape");
  assert.equal(await button("tier").getAttribute("aria-expanded"), "false");
  await check(1, "Standard", "Bruiser");
  const capture = async (label) => {
    if (!dir) return;
    const original = p.viewportSize();
    await p.setViewportSize({ width, height: 1700 });
    await panel.evaluate((el) => {
      document.activeElement.blur();
      el.scrollIntoView({ block: "center", behavior: "instant" });
    });
    await panel.screenshot({
      path: dir + "/" + label + "-" + width + ".png",
    });
    await p.setViewportSize(original);
  };
  await name.fill("Grave Spark");
  await pick("threat", "Minion");
  await capture("minion");
  await check(1, "Minion");
  await pick("threat", "Minor");
  await check(1, "Minor", "Bruiser");
  await pick("role", "Artillery");
  await capture("minor");
  await check(1, "Minor", "Artillery");
  await pick("role", "Bruiser");
  await pick("threat", "Boss");
  assert.equal(await button("role").innerText(), "Bruiser");
  await pick("tier", 2);
  await pick("role", "Artillery");
  await name.fill("Tempest Drake");
  await capture("boss");
  await check(2, "Boss", "Artillery");
  if (width === 1280) {
    for (const tier of [1, 2, 3]) {
      await pick("tier", tier);
      for (const threat of Object.keys(multipliers)) {
        await pick("threat", threat);
        for (const role of threat === "Minion" ? [undefined] : roles) {
          if (role) await pick("role", role);
          await check(tier, threat, role);
        }
      }
    }
  }
  await name.fill("Ember <Mage> & Guard");
  await copy.tap();
  await p.waitForFunction(() =>
    window.copied.html.includes("Ember &lt;Mage&gt; &amp; Guard"),
  );
  await p.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text) => {
          window.plain = text;
        },
      },
    }),
  );
  await copy.press("Space");
  await p.waitForFunction(() => window.plain === window.copied.text);
  await p.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  await copy.tap();
  await panel.getByText(/Clipboard unavailable/).waitFor();
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  // Start a fresh document to exercise navigation, lazy styles and rich copy.
  const home = server.resolvedUrls.local[0];
  await p.goto(home + "rules/combat");
  const healing = p.locator('[id="rules/healing-npcs"]');
  await healing.waitFor();
  assert.deepEqual(
    await healing.evaluate((el) => {
      const ids = [...document.querySelectorAll("h4")].map((h) => h.id);
      const i = ids.indexOf(el.id);
      return ids.slice(i - 1, i + 2);
    }),
    ["rules/recoveries", "rules/healing-npcs", "rules/regeneration"],
  );
  const desktop = width === 1280;
  if (!desktop) await p.getByRole("button", { name: "Open menu" }).tap();
  const menu = p.getByRole("button", { name: "Running the Game" });
  if (desktop) await menu.press("Space");
  else await menu.tap();
  const link = p.getByRole("link", { name: "Companions", exact: true });
  if (desktop) await link.press("Enter");
  else await link.tap();
  await p.waitForURL(home + "companions");
  await p.getByRole("region", { name: "Companion Stat Generator" }).waitFor();
  assert.equal(await field("threat").count(), 0);
  assert.equal(await copy.innerText(), "Copy Statblock");
  await check(1, "Standard", "Bruiser", true);
  await pick("role", "Support");
  await capture("companion");
  await name.fill("Deara");
  for (const tier of desktop ? [1, 2, 3] : [1]) {
    await pick("tier", tier);
    for (const role of desktop ? roles : ["Support", "Artillery"]) {
      await pick("role", role);
      await check(tier, "Standard", role, true);
    }
  }
  const deara = p.locator('.monster[data-name="Deara"]');
  assert.deepEqual(await deara.locator("dd").allInnerTexts(), [
    "10 (5)",
    "11",
    "11",
    "+2",
    "5",
  ]);
  const example = (await deara.innerText()).replace(/\s+/g, " ");
  assert.match(example, /Tier 1 Support Companion Medium Humanoid/);
  assert.match(
    example,
    /Melee: 3 physical.*Destructive Ray.*Attack vs Spirit: 2 unholy damage.*Critical: 1 ongoing unholy damage/,
  );
  assert.match(
    example,
    /Quick Heal.*Once per scene.*Target: 1 creature within 1 zone.*The target may spend a recovery to heal 8 HP instead of the usual shaken value\./i,
  );
  assert.doesNotMatch(example, /Dragon Spit|spear|Suncrest|in the pit/i);
  assert.ok(await deara.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
  assert.deepEqual(errors, []);
  await p.close();
  console.log(
    width,
    "passed",
    width === 1280 ? "including 75 monster and 18 companion combinations" : "",
  );
}
try {
  await Promise.all([320, 360, 375, 390, 768, 1280].map(run));
} finally {
  await browser.close();
  server.httpServer.close();
}
