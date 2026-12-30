// node scripts/check-monster-generator.mjs <production build> [capture directory]
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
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
const features = {
  Artillery: [
    "Splash Damage",
    "Volley",
    "Devastating Blast",
    "Take Aim",
    "Lingering Damage",
  ],
  Bruiser: [
    "Bloodied Fury",
    "Regeneration",
    "Sweeping Strike",
    "Crushing Blow",
    "Furious Retaliation",
  ],
  Disabler: [
    "Disruptive Maneuver",
    "Battlefield Control",
    "Debilitating Aura",
    "Potent Affliction",
    "Mass Affliction",
  ],
  Skirmisher: [
    "Vanish",
    "Elusive",
    "Mobile Strike",
    "Teleport",
    "Swift Movement",
  ],
  Support: [
    "Bolster Ally",
    "Inspiring Aura",
    "Timely Assistance",
    "Coordinated Strike",
    "Summon Reinforcements",
  ],
  Tank: [
    "Opportunity Attack",
    "Resilience",
    "Intercept",
    "Protective Reaction",
    "Taunting Strike",
  ],
};
const modifiers = {
  "Bloodied Fury": "fortune",
  "Take Aim": "fortune",
  "Protective Reaction": "misfortune",
  "Inspiring Aura": "fortune",
  "Timely Assistance": "fortune",
};
const compact = (text) => text.replace(/[\s•]+/g, " ").trim();

function checkValues(rules, tier, threat, role, expected) {
  const pb = tiers[tier - 1][3];
  const automatic = threat === "Boss" ? 2 * tier : tier;
  const minor = threat === "Minor";
  const includes = (index, value) =>
    assert(
      rules[index].includes(value),
      features[role][index] + " expected " + value + " in " + rules[index],
    );
  if (role === "Bruiser") {
    includes(1, "The monster has regeneration " + pb + " while shaken.");
    includes(2, "2 engaged creatures");
    includes(2, expected.rows[0][1] + " damage to each target.");
    includes(2, "normal melee damage, including the Bruiser bonus");
  }
  if (role === "Artillery") {
    const [, atWill, recharge] = expected.rows.find(
      ([name]) => name === "Range-multi",
    );
    includes(0, pb + " lightning damage");
    includes(1, "1d4 enemies in 1 zone within 3 zones");
    includes(
      1,
      minor
        ? "not recommended"
        : "Attack vs Guard: " + atWill + " physical damage",
    );
    includes(2, "magical, range, recharge");
    includes(2, "Attack vs Guard: " + recharge + " fire damage");
    includes(
      4,
      minor
        ? "not recommended"
        : automatic + " ongoing fire damage (overcome ends)",
    );
  }
  if (role === "Disabler") {
    includes(0, "Critical: seized (overcome ends)");
    includes(0, "Success: seized (next turn ends)");
    includes(1, minor ? "not recommended" : "(" + automatic + " fire damage)");
  }
  if (role === "Support") {
    includes(0, pb + " temporary HP (scene ends)");
    includes(4, "summons " + pb + " tier " + tier + " minions within 1 zone");
    includes(
      4,
      "At most " +
        [4, 5, 6][tier - 1] +
        " minions summoned by this monster can be active at once",
    );
    includes(4, "If there’s room for fewer, summon only that many");
  }
}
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
  const copy = panel.locator(".generator-copy .stat-copy button");
  const name = panel.getByRole("textbox");
  const suggestions = panel.locator(".feature-suggestions");
  const toggle = suggestions.getByRole("button", {
    name: "Suggested Major Features (5)",
    exact: true,
  });
  const examples = suggestions.locator(".feature-example");
  const reference = p.locator(
    ".building-threats-content > .feature-suggestions",
  );
  const staticFeatures = {};
  let expanded = false;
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
        [
          el,
          ...el.querySelectorAll(
            ".table-scroll,.dropdown-button,dt,.feature-example,.feature-tools",
          ),
        ].some((x) => x.scrollWidth > x.clientWidth + 1),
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
    if (companion || !role) {
      assert.equal(await suggestions.isVisible(), false);
      assert.equal(await examples.count(), 0);
    } else {
      assert.equal(
        await toggle.getAttribute("aria-expanded"),
        String(expanded),
      );
      if (role === "Disabler")
        assert.match(
          result.text,
          /don’t count toward the major feature allowance/,
        );
      if (expanded) {
        if (role === "Bruiser")
          await examples
            .nth(1)
            .getByText("regeneration", { exact: true })
            .waitFor();
        assert.deepEqual(
          await examples.locator("h5 span").allTextContents(),
          staticFeatures[role].map((entry) => entry.type),
        );
        assert.deepEqual(
          await examples
            .locator("button")
            .evaluateAll((buttons) => buttons.map((b) => b.ariaLabel)),
          features[role].map((n) => "Copy Feature for " + n),
        );
        assert.equal(await examples.locator(".spell-accordion").count(), 0);
        assert.match(
          await suggestions.locator(".feature-list > p").innerText(),
          new RegExp(e.stats.at(-1) + " major feature"),
        );
        const rules = (
          await examples.evaluateAll((entries) =>
            entries.map((entry) =>
              [...entry.querySelectorAll(".feature-rules,.feature-guidance")]
                .map((el) => el.innerText)
                .join(" "),
            ),
          )
        ).map(compact);
        assert.doesNotMatch(rules.join(" "), /undefined|NaN|null/);
        checkValues(rules, tier, threat, role, e);
      }
    }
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
    assert.doesNotMatch(text, /Suggested Major Features|Copy Feature/);
    if (role) for (const title of features[role]) assert(!text.includes(title));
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
    await p.setViewportSize({
      width,
      height: Math.ceil((await panel.boundingBox()).height) + 240,
    });
    await panel.evaluate((el) => {
      document.activeElement.blur();
      el.scrollIntoView({ block: "center", behavior: "instant" });
    });
    await panel.screenshot({
      path: dir + "/" + label + "-" + width + ".png",
    });
    await p.setViewportSize(original);
  };
  async function checkReference() {
    const heading = p.getByRole("heading", {
      name: "Determine the Role",
      exact: true,
    });
    const next = p.getByRole("heading", { name: "Basic Strikes", exact: true });
    assert.equal(
      await p
        .locator('[id="rules/monster-roles/disabler"] td')
        .last()
        .innerText(),
      "Special attacks impose conditions",
    );
    const disabler = compact(
      await p
        .locator("li")
        .filter({ hasText: "Maddening Thought" })
        .innerText(),
    );
    assert.match(
      disabler,
      /doesn’t count toward the monster’s major feature allowance/,
    );
    assert.match(
      disabler,
      /2 psychic damage with Maddening Thought.*hindered \(next turn ends\).*one major feature is Summon Tentacle/,
    );
    assert.equal(await reference.count(), roles.length);
    for (const [i, role] of roles.entries()) {
      const group = reference.nth(i);
      const trigger = group.getByRole("button", {
        name: role + " Major Features (5)",
        exact: true,
      });
      assert.equal(await trigger.getAttribute("aria-expanded"), "false");
      if (width < 768) await trigger.tap();
      else await trigger.press("Space");
      if (role === "Bruiser")
        await group.getByText("regeneration", { exact: true }).last().waitFor();
      const items = await group
        .locator(".feature-example")
        .evaluateAll((entries) =>
          entries.map((entry) => ({
            name: entry.querySelector("h5").firstChild.textContent.trim(),
            type: entry.querySelector("h5 span").textContent,
            rules: entry.querySelector(".feature-rules").innerText,
            guidance: entry.querySelector(".feature-guidance")?.innerText,
            examples: [...entry.querySelectorAll(".feature-tools a")].map(
              (a) => a.textContent,
            ),
          })),
        );
      assert.deepEqual(
        items.map((entry) => entry.name),
        features[role],
      );
      assert(items.every((entry) => entry.type && entry.rules));
      for (const item of items) {
        const modifier = modifiers[item.name];
        if (modifier) item.rules = item.rules.replace("+1", "+1 " + modifier);
        assert.doesNotMatch(
          item.rules,
          /\b(?:Move|Charge|Hide|Fortune|Misfortune)\b|(?<!Effect:) \bStrike\b/,
        );
      }
      staticFeatures[role] = items;
    }
    assert.equal(await reference.locator('[aria-expanded="true"]').count(), 6);
    assert.equal(await reference.locator(".stat-copy").count(), 0);
    assert(
      await reference.evaluateAll(
        (groups) =>
          groups.every((el) => el.scrollWidth <= el.clientWidth + 1) &&
          document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const left = (await heading.boundingBox()).x;
    for (const group of await reference.all()) {
      const box = await group.boundingBox();
      assert(Math.abs(box.x - left) < 1 && box.width <= 600);
    }
    assert.equal(
      staticFeatures.Bruiser[1].rules,
      "The monster has regeneration equal to its proficiency bonus while shaken.",
    );
    assert.equal(await reference.locator(".initial-text").count(), 4);
    assert.equal(await reference.locator("img.icon").count(), 5);
    assert.match(staticFeatures.Artillery[1].rules, /at-will range-multi/);
    assert.match(staticFeatures.Artillery[2].rules, /recharge range-multi/);
    assert.match(staticFeatures.Disabler[1].rules, /automatic damage/);
    assert.match(
      compact(staticFeatures.Disabler[1].guidance),
      /At-will action: Scene ends, with focus.*Recharge action: Scene ends, possibly without focus.*Maneuver: Next turn ends/,
    );
    assert.match(
      staticFeatures.Support[4].rules,
      /proficiency bonus.*3 \+ its tier/,
    );
    for (const [i, role] of roles.entries()) {
      if (role !== "Disabler")
        await reference.nth(i).getByRole("button").press("Enter");
    }
    if (dir && width === 1280) {
      const original = p.viewportSize();
      const height = Math.ceil(
        (await next.boundingBox()).y - (await heading.boundingBox()).y,
      );
      await p.setViewportSize({ width, height: height + 220 });
      await heading.evaluate((h) => {
        document.activeElement.blur();
        window.scrollTo({
          top: scrollY + h.getBoundingClientRect().top - 100,
          behavior: "instant",
        });
      });
      const box = await heading.boundingBox();
      await p.screenshot({
        path: dir + "/determine-role.png",
        clip: {
          x: box.x - 12,
          y: box.y - 10,
          width: box.width + 24,
          height: height + 10,
        },
      });
      await p.setViewportSize(original);
      await writeFile(
        dir + "/rules.json",
        JSON.stringify(staticFeatures, null, 2),
      );
    }
  }
  async function featureCopy(i) {
    const entry = examples.nth(i);
    const button = entry.getByRole("button");
    await p.evaluate(() => {
      window.copied = null;
    });
    if (width < 768) await button.tap();
    else await button.press("Enter");
    await p.waitForFunction(() => window.copied);
    const result = await p.evaluate(() => window.copied);
    const { text, html } = result;
    const { title, type, rules, keywords, urls } = await entry.evaluate(
      (el) => ({
        title: el.querySelector("h5").firstChild.textContent.trim(),
        type: el.querySelector("h5 span").textContent,
        rules: el.querySelector(".feature-rules").innerText,
        keywords: el.querySelector(".power-card__meta")?.innerText,
        urls: [...el.querySelectorAll(".feature-rules a")].map((a) => a.href),
      }),
    );
    const modifier = modifiers[title];
    if (modifier) {
      const icon = entry.locator("img.icon");
      assert(
        await icon.evaluate((img) => img.complete && img.naturalWidth > 0),
      );
      assert(
        (await icon.getAttribute("src")).includes("/" + modifier + "-icon"),
      );
      assert(html.includes("/rules/rolling#rules/fortunes-and-misfortunes"));
    }
    if (title === "Regeneration") {
      assert(html.includes("/rules/combat#rules/regeneration"));
      assert(html.includes("/rules/combat#shaken"));
    }
    if (title === "Sweeping Strike") assert.doesNotMatch(text, /Bruiser bonus/);
    const visible = modifier ? rules.replace("+1", "+1 " + modifier) : rules;
    const inline = ["Trait", "Attack Rider", "Enhancement"].includes(type);
    const heading = title + (inline ? ":" : "");
    assert(html.startsWith("<div><strong>" + heading + "</strong>"));
    let body = visible;
    if (keywords) body = visible.replace(keywords, "(" + keywords + ")");
    else if (type === "Maneuver" && !/^Target:/.test(visible))
      body = "Effect: " + visible;
    assert.equal(compact(text), compact(heading + " " + body));
    assert.equal(html.replace(/<[^>]+>|\s/g, ""), text.replace(/[\s•]/g, ""));
    assert.doesNotMatch(
      html,
      /\/monsters#|style=|color=|background|class=|<table/i,
    );
    // Only the statblock writer's document tags and absolute links belong here.
    assert(
      !html
        .replace(
          /<\/?(?:div|strong|b|ul|li|a)>|<a href="https?:\/\/[^"]+">/g,
          "",
        )
        .includes("<"),
      html,
    );
    if (!inline) {
      assert.equal(
        text.split("\n")[0],
        title + (keywords ? " (" + keywords + ")" : ""),
      );
      for (const line of text.split("\n").slice(1)) {
        const label = line.match(
          /^(Trigger:|Target:|Duration:|Effect:|Critical:|Success:|Attack vs (?:Guard|Spirit))/,
        )?.[0];
        assert(
          label && html.includes("<div><strong>" + label + "</strong>"),
          line,
        );
      }
    }
    for (const url of urls) assert(html.includes('href="' + url + '"'));
    return result;
  }
  await checkReference();
  const body = suggestions.locator(".spell-accordion__panel");
  assert.equal(
    await toggle.getAttribute("aria-controls"),
    await body.getAttribute("id"),
  );
  assert.equal(await body.evaluate((el) => el.inert), true);
  await pick("role", "Support");
  await pick("tier", 3);
  assert.equal(await toggle.getAttribute("aria-expanded"), "false");
  if (width < 768) await toggle.tap();
  else await toggle.press("Enter");
  expanded = true;
  assert.equal(await body.evaluate((el) => el.inert), false);
  await capture("support");
  await check(3, "Standard", "Support");
  await featureCopy(4);
  await pick("tier", 1);
  const samples = {};
  for (const role of roles) {
    await pick("role", role);
    if (["Bruiser", "Disabler", "Skirmisher"].includes(role))
      await capture(role.toLowerCase());
    await check(1, "Standard", role);
    if (role === "Bruiser") {
      const terms = examples.nth(1).locator(".tooltip-container");
      assert.deepEqual(await terms.allTextContents(), [
        "regeneration",
        "shaken",
      ]);
      for (const [i, phrase] of [
        "Heal stated amount",
        "Half or less",
      ].entries()) {
        await terms.nth(i).focus();
        await p.getByRole("tooltip").filter({ hasText: phrase }).waitFor();
        await p.keyboard.press("Escape");
        await p.getByRole("tooltip").waitFor({ state: "hidden" });
      }
    }
    if (width === 1280) {
      samples[role] = [];
      for (let i = 0; i < 5; i++) samples[role].push(await featureCopy(i));
    }
  }
  if (dir && width === 1280)
    await writeFile(dir + "/features.json", JSON.stringify(samples, null, 2));
  await toggle.press("Space");
  assert.equal(await body.evaluate((el) => el.inert), true);
  await p.keyboard.press("Tab");
  assert(await name.evaluate((el) => el === document.activeElement));
  await toggle.press("Enter");
  await pick("role", "Bruiser");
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
  await featureCopy(2);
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
  await pick("role", "Support");
  await examples.last().getByRole("button").press("Space");
  await p.waitForFunction(() =>
    window.plain.startsWith("Summon Reinforcements (magical, range)"),
  );
  assert.match(
    await p.evaluate(() => window.plain),
    width === 1280 ? /6 tier 3 minions/ : /4 tier 2 minions/,
  );
  await p.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  await copy.tap();
  await panel.getByText(/Clipboard unavailable/).waitFor();
  await examples.last().getByRole("button").tap();
  await examples
    .last()
    .getByText(/Clipboard unavailable/)
    .waitFor();
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  const home = server.resolvedUrls.local[0];
  if (width === 1280) {
    const links = await reference
      .locator("a")
      .evaluateAll((nodes) => [...new Set(nodes.map((a) => a.href))]);
    for (const url of links) {
      assert(url.startsWith(home) && url.includes("#"));
      await p.goto(url);
      const target = p.locator('[id="' + new URL(url).hash.slice(1) + '"]');
      await target.waitFor();
      if (await target.evaluate((el) => el.matches(".spell-accordion")))
        await target
          .locator('.spell-accordion__button[aria-expanded="true"]')
          .first()
          .waitFor();
    }
    await p.keyboard.press("Control+k");
    await p
      .getByRole("combobox", { name: "Search Legends Rise" })
      .fill("Determine the Role");
    await p
      .getByRole("option")
      .filter({ hasText: "Determine the Role" })
      .first()
      .click();
    await p.waitForURL(
      home + "building-threats#rules/building-monsters/determine-the-role",
    );
    await reference.first().waitFor();
    console.log(links.length, "feature destinations and role search passed");
  }
  // Start a fresh document to exercise navigation, lazy styles and rich copy.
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
  const menu = p.getByRole("button", { name: "Game Master" });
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
