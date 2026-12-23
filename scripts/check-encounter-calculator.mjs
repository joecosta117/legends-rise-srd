// node scripts/check-encounter-calculator.mjs <build> [screenshots] [baseline build]
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { preview } from "vite";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const [build, dir, base] = process.argv.slice(2);
if (dir) await mkdir(dir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
let original;
try {
  for (const outDir of [base, build].filter(Boolean)) {
    const server = await preview({
      build: { outDir },
      preview: { host: "127.0.0.1", port: 4465 },
    });
    try {
      for (const width of outDir === base
        ? [1280]
        : [320, 360, 375, 390, 768, 1280]) {
        const p = await browser.newPage({
          viewport: { width, height: 1000 },
          hasTouch: true,
          reducedMotion: "reduce",
        });
        p.setDefaultTimeout(4000);
        await p.goto(
          server.resolvedUrls.local[0] + "encounters#combat-encounter",
        );
        const content = p.locator(".encounter-content");
        await content.waitFor();
        if (width === 1280)
          console.log(
            outDir,
            "JS + CSS bytes",
            await p.evaluate(() =>
              performance
                .getEntriesByType("resource")
                .filter((r) => /\.(js|css)$/.test(r.name))
                .reduce((sum, r) => sum + r.decodedBodySize, 0),
            ),
          );
        const published = await content.evaluate((el) => {
          const copy = el.cloneNode(true);
          copy.querySelector(".encounter-calculator")?.remove();
          return [
            copy.textContent.replace(/\s+/g, " "),
            Array.from(copy.querySelectorAll('[id]:not([id^=":r"]),a'), (n) => [
              n.id,
              n.getAttribute("href"),
            ]),
          ];
        });
        if (outDir === base) {
          original = published;
          await p.close();
          continue;
        }
        if (original) assert.deepEqual(published, original);
        const calc = p.locator(".encounter-calculator");
        const field = (name) => calc.getByLabel(name, { exact: true });
        const set = (name, value) => field(name).fill(String(value));
        const check = async (total, difficulty) =>
          assert.deepEqual(await calc.locator("dd").allTextContents(), [
            String(total),
            difficulty,
          ]);
        const tier = calc.locator(".dropdown-button");
        const reset = calc.getByText("Reset", { exact: true });
        await check(0, "No threats");
        await calc.getByRole("button", { name: "Increase Minions" }).tap();
        await check("1/4", "Below Easy");
        await tier.press("Enter");
        await calc.locator(".dropdown-item").nth(1).click();
        await check("1/5", "Below Easy");
        await set("Minions", 5);
        await set("Minors", 2);
        await set("Majors", 1);
        await check(4, "Medium");
        assert.deepEqual(
          await calc
            .locator(".threat-row:not(.labels) > span:last-child")
            .allTextContents(),
          ["1", "1", "0", "2", "0"],
        );
        assert.ok(
          await calc.evaluate(
            (el) =>
              document.documentElement.scrollWidth <= innerWidth &&
              el.scrollWidth <= el.clientWidth,
          ),
        );
        assert.ok(
          await calc
            .locator(".quantity button")
            .first()
            .evaluate((el) => el.offsetWidth >= 36),
        );
        await field("Majors").blur();
        await calc.evaluate((el) => el.scrollIntoView({ block: "center" }));
        if (dir) await calc.screenshot({ path: dir + "/" + width + ".png" });
        await reset.press("Space");
        await check(0, "No threats");
        assert.equal(await tier.innerText(), "1");
        const warnings = async (danger, caution, maximum) => {
          const text = await calc.innerText();
          assert.equal(text.includes("Very Dangerous"), danger);
          assert.equal(
            text.includes("Exceptionally dangerous encounter."),
            danger,
          );
          assert.equal(
            text.includes("Exercise particular caution with tier 1 heroes"),
            caution,
          );
          assert.equal(
            text.includes(
              "outside the supported encounter balancing guidelines",
            ),
            maximum,
          );
          assert.ok(
            await calc.evaluate(
              (el) =>
                el.scrollWidth <= el.clientWidth &&
                document.documentElement.scrollWidth <= innerWidth,
            ),
          );
        };
        await warnings(false, false, false);
        await set("Standards", 6);
        await check(6, "Hard");
        await warnings(false, false, false);
        await set("Minions", 1);
        await check("6 1/4", "Hard");
        await warnings(true, true, false);
        await field("Minions").blur();
        if (dir)
          await calc.screenshot({ path: dir + "/danger-" + width + ".png" });
        await set("Standards", 8);
        await check("8 1/4", "Exceeds Maximum");
        await warnings(true, true, true);
        await field("Standards").blur();
        if (dir)
          await calc.screenshot({ path: dir + "/maximum-" + width + ".png" });
        await set("Minions", 0);
        await check(8, "Hard");
        await warnings(true, true, false);
        await tier.click();
        await calc.locator(".dropdown-item").nth(1).click();
        await warnings(true, false, false);
        await reset.click();
        await warnings(false, false, false);
        if (width === 1280) {
          for (const [n, d] of [
            [1, "Below Easy"],
            [2, "Easy"],
            [3, "Easy"],
            [4, "Medium"],
            [5, "Hard"],
            [8, "Hard"],
            [9, "Exceeds Maximum"],
          ]) {
            await set("Standards", n);
            await check(n, d);
          }
          await reset.click();
          await tier.click();
          await calc.locator(".dropdown-item").nth(2).click();
          await set("Minions", 1);
          await check("1/6", "Below Easy");
          await set("Minors", 1);
          await check("2/3", "Below Easy");
          assert.match(await calc.innerText(), /5 more minions/);
          assert.match(await calc.innerText(), /complete the pair/);
          await set("Minions", 3);
          await set("Standards", 3);
          await check(4, "Medium");
          await reset.click();
          // Odd party, with a half-adversary target and exact sixths on either side.
          await tier.click();
          await calc.locator(".dropdown-item").nth(2).click();
          await set("Heroes", 5);
          await set("Minors", 1);
          for (const [standards, minions, total, label, danger, maximum] of [
            [4, 3, "5", "Medium", false, false],
            [4, 4, "5 1/6", "Hard", false, false],
            [7, 0, "7 1/2", "Hard", false, false],
            [7, 1, "7 2/3", "Hard", true, false],
            [9, 3, "10", "Hard", true, false],
            [9, 4, "10 1/6", "Exceeds Maximum", true, true],
          ]) {
            await set("Standards", standards);
            await set("Minions", minions);
            await check(total, label);
            await warnings(danger, false, maximum);
            assert.match(await calc.innerText(), /complete the pair/);
          }
          await reset.click();
          await set("Bosses", 1);
          for (const [i, note] of [
            "no solo",
            "Halve",
            "one fourth",
            "as written",
            "as written",
            "third turn",
            "third turn",
            "fourth turn",
            "fourth turn",
          ].entries()) {
            await set("Heroes", i + 1);
            assert.ok((await calc.innerText()).includes(note));
            await check(
              6,
              i < 2
                ? "Exceeds Maximum"
                : i < 5
                  ? "Hard"
                  : i === 5
                    ? "Medium"
                    : "Easy",
            );
          }
        }
        await reset.tap();
        assert.equal(await field("Heroes").inputValue(), "4");
        await check(0, "No threats");
        console.log(width, "passed");
        await p.close();
      }
    } finally {
      server.httpServer.close();
    }
  }
} finally {
  await browser.close();
}
