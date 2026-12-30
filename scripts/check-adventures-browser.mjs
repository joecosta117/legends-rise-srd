// node scripts/check-adventures-browser.mjs <production build> [screenshot directory]
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { preview } from "vite";
import { checkAdventurePrint } from "./check-adventure-print.mjs";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const output = process.argv[3];
if (output) await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const server = await preview({
  build: { outDir: process.argv[2] || "dist" },
  preview: { host: "127.0.0.1", port: 4517 },
});
const home = server.resolvedUrls.local[0];
const library = home + "adventures";
const reader = library + "/shadows-beneath-suncrest";
const title = "Shadows Beneath Suncrest";

async function checkLinks(page, links) {
  for (const href of links) {
    const url = new URL(href);
    assert.equal(url.origin, new URL(home).origin);
    await page.goto(href, { waitUntil: "domcontentloaded" });
    const target = url.hash
      ? '[id="' + url.hash.slice(1) + '"]'
      : "#page-content h1";
    const destination = page.locator(target);
    await destination
      .waitFor()
      .catch(() => assert.fail("Missing destination " + href));
    assert.ok(await destination.evaluate((el) => !el.closest("[inert]")), href);
    if (url.pathname === new URL(reader).pathname) {
      await page.waitForFunction((id) => {
        const button = document.getElementById(id)?.querySelector("button");
        const top = button?.getBoundingClientRect().top;
        return (
          button?.ariaExpanded === "true" &&
          button === document.activeElement &&
          top >= 0 &&
          top < innerHeight
        );
      }, url.hash.slice(1));
    }
  }
  console.log(links.length, "unique adventure destinations passed");
}

async function checkTools(page, button, activate) {
  const jail = page.locator("#scene-2 .zone-diagram");
  const lair = page.locator("#scene-5 .zone-diagram");
  const lights = lair.locator(".dropdown-button");
  const original = ["Light", "Light", "Dim"];
  const count = page.locator(".rescue-countdown output");
  const party = page.locator('.adventure-party [aria-pressed="true"]');
  const choose = (n) => activate(button(n + " heroes"));
  const change = (n) =>
    activate(
      button(n > 0 ? "Increase countdown by 1" : "Reduce countdown by " + -n),
    );
  async function remaining(n, initial) {
    assert.equal(await party.innerText(), String(initial));
    assert.equal(
      (await count.innerText()).replace(/\s+/g, " "),
      n + " of " + initial + " remaining" + (n ? "" : " Rescue complete"),
    );
    assert.equal(
      await button("Increase countdown by 1").isDisabled(),
      n === initial,
    );
    for (const amount of [1, 2])
      assert.equal(
        await button("Reduce countdown by " + amount).isDisabled(),
        n === 0,
      );
  }
  async function lighting(expected) {
    assert.deepEqual(await lights.allInnerTexts(), expected);
    assert.deepEqual(
      await lair
        .locator(".zone")
        .evaluateAll((zones) => zones.map((z) => z.dataset.light)),
      expected,
    );
  }
  async function light(index, value) {
    await activate(lights.nth(index));
    await activate(lair.getByRole("button", { name: value, exact: true }));
  }

  await activate(button("Expand All"));
  await remaining(4, 4);
  await lighting(original);
  assert.equal(
    await jail.locator(".zone-map").getAttribute("data-shape"),
    "triangle",
  );
  assert.match(
    await jail.locator(".zone-connections").textContent(),
    /mutually adjacent/,
  );
  assert.equal(
    await lair.locator(".zone-map").getAttribute("data-shape"),
    "line",
  );
  assert.match(
    await lair.locator(".zone-connections").textContent(),
    /Tunnel and Back of Cavern .*only to Throne/,
  );
  assert.deepEqual(await lair.locator(".zone-details").allInnerTexts(), [
    "Tunnel\nHeroes\nTorch starts lit",
    "Throne\nLeeka\nTorch starts lit",
    "Back of Cavern\nDragon\nTorch starts unlit",
  ]);
  await activate(button("Open dice roller"));
  await activate(button("Roll d20"));
  await page.locator(".gmRoller dialog output").waitFor();
  await activate(button("Close dice roller"));

  // Inspect the same two formats the GM receives without writing to the OS.
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        async write([item]) {
          window.item = item;
        },
      },
    });
  });
  async function copy(name, expected) {
    await page.evaluate(() => {
      window.item = null;
    });
    await activate(button("Copy Statblock for " + name));
    await page.waitForFunction(() => !!window.item);
    const formats = await page.evaluate(async () => {
      const read = async (type) => (await window.item.getType(type)).text();
      const html = await read("text/html");
      return [
        await read("text/plain"),
        new DOMParser().parseFromString(html, "text/html").body.textContent,
      ];
    });
    for (const text of formats) {
      assert.ok(text.startsWith(name));
      assert.match(text, expected);
    }
  }
  await copy("Deara", /HP: 6\/10 \(Shaken 5\).*Recoveries: 4\/5/);
  await copy(
    "Jailed Kobolds",
    /Group of four Small Humanoids.*optional allies/,
  );
  for (const name of ["Kobold Guard", "Kobold Cultist", "Flame Drake"])
    await copy(name, /HP: \d+ \(Shaken \d+\)/);
  for (const [heroes, guards, hp, shaken] of [
    [3, 2, 45, 22],
    [4, 2, 60, 30],
    [5, 3, 60, 30],
    [6, 4, 75, 37],
  ]) {
    await choose(heroes);
    await remaining(heroes, heroes);
    const enemies = await page.locator(".jailer-count").innerText();
    assert.ok(
      enemies.includes(guards + " kobold guards") &&
        enemies.includes("1 flame drake"),
    );
    assert.equal(enemies.includes("1 kobold cultist"), heroes !== 3);
    assert.deepEqual(await jail.locator(".zone-details").allInnerTexts(), [
      "Tunnel\n" + heroes + " heroes",
      "Jail Cells\n1 kobold guard\n4 imprisoned kobolds",
      "Weapon Rack\n1 kobold guard\n" +
        (heroes === 3 ? "" : "1 cultist\n") +
        "1 flame drake\nCell key",
    ]);
    const note = jail.locator(".zone-note");
    assert.equal(await note.count(), Number(guards > 2));
    if (guards > 2)
      assert.match(
        await note.innerText(),
        new RegExp(
          guards - 2 + " additional guards?.*Jail Cells or Weapon Rack",
        ),
      );
    assert.deepEqual(
      await page.locator("#scene-5 tr[aria-current] td").allInnerTexts(),
      [String(hp), String(shaken)],
    );
    assert.equal(
      await page.locator('#scene-5 [data-stat="HP"] dd').innerText(),
      hp + " (" + shaken + ")",
    );
    await copy(
      "Young Umbral Dragon",
      new RegExp(
        "HP: " +
          hp +
          " \\(Shaken " +
          shaken +
          "\\).*Boss Monster.*(?:one|1) reaction (?:per|each|a) round",
        "is",
      ),
    );
  }

  await lights.first().press("ArrowUp");
  await lair.locator(".dropdown-item:focus").waitFor();
  assert.equal(
    await lair.locator(".dropdown-item:focus").innerText(),
    "Darkness",
  );
  await page.keyboard.press("Escape");
  assert.ok(
    await lights.first().evaluate((el) => el === document.activeElement),
  );
  await lighting(original);
  await light(0, "Dim");
  await lighting(["Dim", "Light", "Dim"]);
  await light(1, "Darkness");
  await lighting(["Dim", "Darkness", "Dim"]);
  await light(2, "Light");
  const changed = ["Dim", "Darkness", "Light"];
  await lighting(changed);
  await change(-1);
  await remaining(5, 6);
  await change(-2);
  await remaining(3, 6);
  await change(1);
  await remaining(4, 6);
  await choose(4);
  await remaining(2, 4);
  await choose(5);
  await remaining(3, 5);
  await activate(button("Collapse All"));
  // A party change must not re-open the current URL fragment.
  await choose(6);
  assert.equal(
    await page.locator("#scene-4 h2 button").getAttribute("aria-expanded"),
    "false",
  );
  await activate(button("Expand All"));
  await remaining(4, 6);
  await choose(5);
  await remaining(3, 5);
  await lighting(changed);
  await change(-2);
  await remaining(1, 5);
  await change(-2);
  await remaining(0, 5);
  await choose(6);
  await remaining(0, 6);
  await change(1);
  await remaining(1, 6);
  await activate(button("Reset countdown"));
  await remaining(6, 6);
  await lighting(changed);
  await activate(button("Reset Lighting"));
  await lighting(original);
  await light(0, "Darkness");
  await change(-1);
  await activate(page.locator("#scene-3 h2 button"));
  await checkAdventurePrint(page, activate, output);
  await remaining(5, 6);
  await lighting(["Darkness", "Light", "Dim"]);
  assert.equal(
    await page.locator("#scene-3 h2 button").getAttribute("aria-expanded"),
    "false",
  );
  assert.equal(
    await page
      .locator('.adventure-reader h2 button[aria-expanded="true"]')
      .count(),
    8,
  );
  await page.reload();
  await activate(button("Expand All"));
  await remaining(4, 4);
  await lighting(original);
}

async function check(width) {
  const desktop = width === 1280;
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    hasTouch: true,
    reducedMotion: desktop ? "no-preference" : "reduce",
  });
  page.setDefaultTimeout(9000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const assets = [];
  page.on("request", (r) => assets.push(r.url()));
  const button = (name) => page.getByRole("button", { name, exact: true });
  const activate = async (item) => {
    if (desktop) return item.press("Enter");
    await item.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await item.tap();
  };
  const fit = async () =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      width + " overflow on " + page.url(),
    );
  async function capture(view, target) {
    if (!output) return;
    if (target)
      await page
        .locator(target)
        .first()
        .evaluate((el) => {
          el.scrollIntoView();
          window.scrollBy(0, -72);
        });
    await page.screenshot({ path: output + "/" + view + "-" + width + ".png" });
  }
  async function search(query, url) {
    await page.keyboard.press("Control+k");
    const input = page.getByRole("combobox", { name: "Search Legends Rise" });
    await input.fill(query);
    await page.getByRole("option").filter({ hasText: query }).first().waitFor();
    await input.press("Enter");
    await page.waitForURL(url);
  }
  await page.goto(home);
  await page.locator(".homepage").waitFor();
  if (desktop) {
    await search("Adventures", library);
    await page.locator(".adventure-library").waitFor();
    await page.goto(home + "rules");
    await page.locator("#page-content h1").waitFor();
    await button("Adventures").press("Space");
    await page.keyboard.press("Tab");
  } else {
    await button("Open menu").tap();
    await button("Adventures").tap();
  }
  const links = page.locator(".submenu:visible a");
  assert.deepEqual(await links.allInnerTexts(), [
    "Adventures",
    "Pregenerated Heroes",
  ]);
  if (desktop)
    assert.ok(await links.first().evaluate((a) => a.matches(":focus-visible")));
  await activate(links.first());
  await page.waitForURL(library);
  const view = page.getByRole("link", { name: "View Adventure – " + title });
  await view.waitFor();
  await fit();
  await capture("library");
  assert.ok(!assets.some((url) => /Suncrest-/.test(url)));
  if (desktop) await search(title, reader);
  else await activate(view);
  await page.waitForURL(reader);
  const sections = page.locator(".adventure-reader > .spell-accordion");
  const toggles = sections.locator("h2 button");
  const assertExpanded = async (count) => {
    assert.equal(
      await sections.locator('button[aria-expanded="true"]').count(),
      count,
    );
    assert.equal(
      await sections.locator(".spell-accordion__panel[inert]").count(),
      9 - count,
    );
  };
  await toggles.first().waitFor();
  assert.ok(assets.some((url) => /Suncrest-.*\.js/.test(url)));
  assert.equal(await page.locator("main h1").innerText(), title);
  await fit();
  await capture("introduction");
  await assertExpanded(1);
  assert.equal(await toggles.first().getAttribute("aria-expanded"), "true");
  assert.equal(await sections.locator("h2 a").count(), 0);
  assert.ok(
    await toggles.evaluateAll((nodes) =>
      nodes.every(
        (node) =>
          node
            .closest(".spell-accordion")
            .contains(
              document.getElementById(node.getAttribute("aria-controls")),
            ) &&
          node.offsetHeight >= 44 &&
          node.offsetWidth === node.parentElement.clientWidth,
      ),
    ),
  );
  const second = toggles.nth(1);
  await second.evaluate((el) => el.scrollIntoView({ block: "center" }));
  const before = await second.boundingBox();
  if (desktop) {
    await second.press("Space");
    assert.ok(
      await second.evaluate(
        (el) =>
          el.matches(":focus-visible") &&
          getComputedStyle(el).outlineStyle !== "none",
      ),
    );
  } else await second.tap();
  await assertExpanded(2);
  assert.equal(page.url(), reader);
  assert.deepEqual(
    await second.boundingBox(),
    before,
    "header moved on expand at " + width,
  );
  await activate(button("Expand All"));
  await assertExpanded(9);
  await fit();
  assert.equal(await sections.locator(".monster:visible").count(), 6);
  const deara = page.locator('#scene-1 .monster[data-name="Deara"]');
  assert.deepEqual(await deara.locator("dd").allInnerTexts(), [
    "6/10 (5)",
    "11",
    "11",
    "+2",
    "4/5",
  ]);
  assert.equal(await sections.locator('[data-stat="Recoveries"]').count(), 1);
  await capture("deara", "#scene-1 .monster");
  assert.equal(await sections.locator("table:visible").count(), 4);
  assert.equal(await sections.locator("figure:visible").count(), 2);
  assert.ok(
    await sections
      .locator(
        ".monster,.table-scroll,.zone,.zone-diagram,.rescue-countdown,.dropdown-button",
      )
      .evaluateAll((nodes) =>
        nodes.every(
          (el) =>
            el.getBoundingClientRect().right <= innerWidth &&
            (el.classList.contains("table-scroll") ||
              el.scrollWidth <= el.clientWidth + 1),
        ),
      ),
  );
  // Exercise every public section fragment, even those with no incoming link.
  const destinations = await page
    .locator(".adventure-reader")
    .evaluate((main) =>
      [
        ...new Set([
          // The shared roller includes an external Beyond20 help link.
          ...Array.from(main.querySelectorAll("a"))
            .filter((a) => !a.closest(".gmRoller"))
            .map((a) => a.href),
          ...Array.from(
            main.querySelectorAll(":scope > .spell-accordion"),
            (section) => location.href + "#" + section.id,
          ),
        ]),
      ].sort(),
    );
  const basics = await sections
    .locator('a[href^="/combat-abilities#"]')
    .evaluateAll((links) =>
      links
        .filter((link) => !link.hash.includes("/"))
        .map((link) => [link.innerText, link.hash.slice(1)]),
    );
  for (const [term, hash] of basics) assert.equal(term, hash);
  assert.deepEqual([...new Set(basics.map(([term]) => term))].sort(), [
    "help",
    "hide",
    "interact",
    "move",
    "rally",
    "strike",
    "study",
  ]);
  assert.equal(
    await sections
      .locator(".read-aloud :is(a, .tooltip-container, img)")
      .count(),
    0,
  );
  const modifiers = await sections
    .locator('span[id="modifier"]')
    .evaluateAll((nodes) =>
      nodes.map((node) => {
        const icon = node.querySelector("img");
        return [
          node.innerText.trim(),
          node.getClientRects().length === 1 &&
            icon.naturalWidth > 0 &&
            new URL(icon.src).pathname.split("/").pop().split("-")[0],
        ];
      }),
    );
  const fortune = ["+1", "fortune"];
  const misfortune = ["+1", "misfortune"];
  assert.deepEqual(modifiers, [
    fortune,
    misfortune,
    fortune,
    fortune,
    ["", "fortune"],
    fortune,
    fortune,
    misfortune,
  ]);
  assert.doesNotMatch(
    await page.locator(".adventure-reader").innerText(),
    /\+1\s*(?:\+1|(?:mis)?fortune)/i,
  );
  await capture("teaching", "#introduction-to-play .teaching");
  await capture("combat", "#scene-2 .teaching");
  await capture("jailers", "#scene-2 .zone-diagram");
  await capture("countdown", ".rescue-countdown");
  await capture("lair", "#scene-5 .zone-diagram");
  await capture("hiding", "#scene-5 .teaching");
  await capture("rescue", "#scene-4 h3");
  await capture("pacing", ".suggested-pacing");
  await capture("dragon", "#scene-5 .monster");
  await capture("darkness", '#scene-5 .monster h4[data-type="Maneuver"]');
  const tip = page.getByRole("tooltip");
  for (const [selector, label, hint] of [
    ["#scene-1 .monster", "heal", /Regain stated amount/],
    ["#scene-1 .monster", "shaken value", /Half maximum hit points/],
    ["#scene-1", "heals", /Regain stated amount/],
    ["#scene-2", "shaken", /Half or less/],
    ["#scene-5", "night vision", /mundane darkness/],
    ["#scene-5", "shaken", /Half or less/],
  ]) {
    const term = page
      .locator(selector)
      .locator(".tooltip-container")
      .filter({ hasText: new RegExp("^" + label + "$") })
      .first();
    await term.evaluate((el) => el.scrollIntoView({ block: "center" }));
    if (desktop) await term.hover();
    else await term.tap();
    await tip.waitFor();
    assert.match(await tip.innerText(), hint);
    assert.equal(
      await term.getAttribute("aria-describedby"),
      await tip.getAttribute("id"),
    );
    const rect = await tip.boundingBox();
    assert.ok(
      rect.x >= 0 &&
        rect.x + rect.width <= width &&
        rect.y >= 0 &&
        rect.y + rect.height <= 900,
    );
    if (label === "heal" || (selector === "#scene-5" && label === "shaken"))
      await capture("tooltip-" + label);
    if (desktop) {
      await page.mouse.move(0, 0);
      await tip.waitFor({ state: "hidden" });
      await term.focus();
      await tip.waitFor();
      await page.keyboard.press("Escape");
    } else await page.touchscreen.tap(4, 450);
    await tip.waitFor({ state: "hidden" });
  }
  await activate(button("Collapse All"));
  await assertExpanded(0);
  await capture("sections", ".adventure-links");
  await page.goto(reader + "#scene-3");
  await page.locator('#scene-3 button[aria-expanded="true"]:focus').waitFor();
  await assertExpanded(1);
  await activate(page.locator('#scene-3 .adventure-text a[href$="#scene-4"]'));
  await page.waitForURL(reader + "#scene-4");
  await page.locator('#scene-4 button[aria-expanded="true"]:focus').waitFor();
  await assertExpanded(2);
  await page.reload();
  await page.waitForFunction(() => {
    const el = document.querySelector("#scene-4 button");
    return (
      el?.ariaExpanded === "true" &&
      el === document.activeElement &&
      el.getBoundingClientRect().top >= 0 &&
      el.getBoundingClientRect().top < 100
    );
  });
  await assertExpanded(1);
  await checkTools(page, button, activate);
  await fit();
  await activate(page.locator('.adventure-links a[href="/adventures"]'));
  await view.waitFor();
  if (desktop) await checkLinks(page, destinations);
  assert.deepEqual(errors, []);
  await page.close();
  console.log(
    width,
    "adventure navigation, scenes, scaling, countdown, lighting, roller, copy and print passed",
  );
}

try {
  for (const width of [1280, 320, 360, 375, 390, 768]) await check(width);
} finally {
  await browser.close();
  await server.close();
}
