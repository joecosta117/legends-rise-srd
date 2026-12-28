import assert from "node:assert/strict";

// Read the actual ClipboardItem produced by the button without changing a
// developer's clipboard. Compare both formats independently of the formatter.
export async function checkStatblockCopy(panel, id, width) {
  const buttons = panel.locator(".stat-copy button");
  const names = await panel
    .locator(".monster")
    .evaluateAll((blocks) => blocks.map((el) => el.dataset.name));
  assert.equal(await buttons.count(), names.length);
  assert.equal(
    await panel.locator(".spell-accordion__button .stat-copy").count(),
    0,
  );
  if (width !== 1280 && !["hellhound", "restless-tomb"].includes(id)) return;

  await panel.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        async write(items) {
          if (items.length !== 1)
            throw Error("Expected a single clipboard item");
          window.copies.push(items[0]);
        },
      },
    });
    window.copies = [];
  });

  const copies = [];
  for (const [i, name] of names.entries()) {
    const button = buttons.nth(i);
    assert.equal(
      await button.getAttribute("aria-label"),
      "Copy Statblock for " + name,
    );
    if (width < 1280) await button.tap();
    else if (id === "hellhound") await button.press("Enter");
    else await button.evaluate((el) => el.click());
    await button.filter({ hasText: "Copied!" }).waitFor({ timeout: 3000 });
    const data = await panel.evaluate(async (el) => {
      const [item] = window.copies;
      const read = async (type) => (await item.getType(type)).text();
      const text = await read("text/plain");
      const html = await read("text/html");
      const doc = new DOMParser().parseFromString(html, "text/html");
      const headings = [...doc.querySelectorAll("h2")].map(
        (h) => h.textContent,
      );
      const links = [...doc.querySelectorAll("a")].map((a) =>
        a.getAttribute("href"),
      );
      const excluded = [
        ...el.querySelectorAll(
          ".bestiary__description,.monsters-content__tactics",
        ),
      ]
        .map((p) => p.innerText.trim())
        .filter(Boolean);
      for (const list of doc.querySelectorAll("ol,ul"))
        [...list.children].forEach((li, index) =>
          li.prepend(list.tagName === "OL" ? index + 1 + ". " : "• "),
        );
      for (const tag of doc.querySelectorAll("div,h2,h3,li,p,br"))
        tag.after(" ");
      for (const tag of doc.querySelectorAll("ol,ul")) tag.before(" ");
      return {
        text,
        html,
        headings,
        links,
        excluded,
        plain: doc.body.textContent,
        count: window.copies.length,
      };
    });
    assert.equal(data.count, 1);
    assert.deepEqual(data.headings, i === 0 ? names : [name]);
    const normalize = (s) => s.replace(/\s+/g, " ").trim();
    assert.equal(normalize(data.text), normalize(data.plain), name);
    assert.match(data.html, /<strong>/);
    assert.doesNotMatch(
      data.html,
      /<button|<img|<script|<svg|class=|Copy Statblock|Copied!/i,
    );
    for (const link of data.links) assert.match(link, /^https?:\/\//);
    for (const excluded of data.excluded)
      assert(!normalize(data.text).includes(normalize(excluded)), name);
    if (i) assert(copies[0].text.includes(data.text));
    copies.push(data);
    await panel.evaluate(() => {
      window.copies = [];
    });
  }
  const { text, html } = copies[0];
  switch (id) {
    case "giant-wolf":
      assert.match(
        text,
        /Tier 1 Standard Skirmisher\nLarge Beast\nHP: 10 \(Shaken 5\).*Guard: 12.*Spirit: 10.*PB: \+2/,
      );
      assert.match(text, /Pack Tactics: .*\+1 fortune/i);
      break;
    case "giant-ape":
      assert.match(
        text,
        /Fist .*\nTarget: .*\nAttack vs Guard: .*\nSuccess: .*\n\nThrow Rock /,
      );
      assert.match(
        html,
        /<\/div><div>\u00a0<\/div><div><strong>Throw Rock<\/strong>/,
      );
      break;
    case "necro-ooze":
      for (const label of [
        "Ooze Resilience:",
        "Ooze Spawn:",
        "Round 3:",
        "Round 5:",
      ]) {
        assert(text.includes("\n\n" + label), label);
        assert(html.includes("<div>\u00a0</div><div><strong>" + label), label);
      }
      assert.equal(html.split("<div>\u00a0</div>").length - 1, 4);
      assert.doesNotMatch(text, /\n{3,}/);
      break;
    case "hellhound":
      assert.match(
        text,
        /Fire Breath \(recharge\).*Attack vs Guard: 3 fire damage/s,
      );
      break;
    case "void-seer":
      assert.equal(html.match(/<li>/g).length, 8);
      assert.match(html, /<ol>.*<i>.*<\/ol>/s);
      assert.match(
        text,
        /1\. Control Ray .*8\. Wither .*Round 1: .*Round 3: .*Round 5: /s,
      );
      break;
    case "pixie":
      assert.match(html, /<ul>.*<\/ul>/s);
      assert.equal(text.match(/^• /gm).length, 3);
      break;
    case "void-herald":
      assert.match(
        text,
        /Psychic Death Throes.*\nTrigger: .*\nEffect: All enemies engaged to the triggering ally take 3 psychic damage/,
      );
      break;
    case "kraken":
      assert.match(
        text,
        /Constrict\nTarget: .*\nEffect: Each target takes 6 physical damage.*1d4 rounds of air/,
      );
      break;
    case "restless-tomb":
      assert.match(
        text,
        /Countdown Die: d4\nPB: \+4\nConsequence: 4 necrotic damage/,
      );
      assert.match(html, /<hr><h2>Ghostly Warrior<\/h2>/);
      break;
    case "bloodsoaked-ground":
      assert.match(
        text,
        /Countdown Die: d8\nPB: \+2\nConsequence: 2 necrotic damage.*Major Hazard: .*Attack vs Spirit: 1 necrotic damage/s,
      );
      break;
    case "elemental-minion":
      assert.equal(
        text.match(
          /^(?:Melee|Ranged): 2 physical \(earth, water\), fire \(fire\), lightning \(air\), or cold \(ice\)$/gm,
        ).length,
        2,
      );
      break;
    case "flame-drake":
      assert.match(text, /^Melee: 3 physical\nRanged: 3 fire \(3 zones\)$/m);
      assert.doesNotMatch(text, /Rend|Fire Spit/);
      break;
    case "nightmare-demon":
      assert.match(text, /\+1 Misfortune/);
      assert.match(text, /\+1 Fortune/);
      break;
  }
}

export async function checkCopyFallback(panel) {
  const button = panel.locator(".stat-copy button").first();
  for (const mode of ["plain", "rejectHtml", "deny", "unavailable"]) {
    await panel.evaluate((_, mode) => {
      window.fallback = [];
      const clipboard = {
        writeText: async (text) => {
          if (mode === "deny") throw new Error("Denied");
          window.fallback.push(text);
        },
      };
      if (mode !== "plain")
        clipboard.write = async () => {
          throw new Error("Disabled");
        };
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: mode === "unavailable" ? undefined : clipboard,
      });
    }, mode);
    await button.press("Space");
    const status = panel.locator(".stat-copy [role=status]").first();
    const success = mode === "plain" || mode === "rejectHtml";
    await status
      .filter({
        hasText: success
          ? "copied."
          : mode === "deny"
            ? "Allow clipboard"
            : "Clipboard unavailable",
      })
      .waitFor({ state: "attached", timeout: 3000 });
    const result = await panel.evaluate(() => window.fallback);
    assert.equal(result.length, success ? 1 : 0);
    if (success) {
      assert.match(result[0], /^Restless Tomb\n.*Ghostly Warrior\n/s);
      await button
        .filter({ hasText: "Copy Statblock" })
        .waitFor({ timeout: 4000 });
    }
    assert.equal(
      await panel
        .locator(".spell-accordion__button")
        .getAttribute("aria-expanded"),
      "true",
    );
    assert(
      await panel.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
}
