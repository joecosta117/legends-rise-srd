import assert from "node:assert/strict";

// The caller has a six-hero game in progress, with changed lighting and countdown.
export async function checkAdventurePrint(reader, activate, output) {
  const width = reader.viewportSize().width;
  const desktop = width === 1280;
  const link = reader.getByRole("link", { name: "Print Adventure" });
  const route = new URL(reader.url());
  route.hash = "";
  assert.equal(await link.getAttribute("href"), route.pathname + "/print");
  const opened = reader.context().waitForEvent("page");
  await activate(link);
  const page = await opened;
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.waitForURL(route.href + "/print");
  const paper = page.locator(".adventure-paper");
  await paper.waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.ok(
    (await page.title()).includes(await paper.locator("h1").innerText()),
  );
  assert.equal(
    await paper.locator("h1").innerText(),
    await reader.locator("main h1").innerText(),
  );
  assert.deepEqual(
    await paper
      .locator("section")
      .evaluateAll((nodes) => nodes.map((n) => n.id)),
    await reader
      .locator(".adventure-reader > .spell-accordion")
      .evaluateAll((nodes) => nodes.map((n) => n.id)),
  );
  assert.equal(await paper.locator("section > h2").count(), 9);
  for (const [selector, count] of [
    [".read-aloud", 14],
    [".teaching", 5],
    [".suggested-pacing", 1],
  ]) {
    const paragraphs = selector + " p";
    assert.equal(await paper.locator(selector).count(), count);
    assert.deepEqual(
      await paper.locator(paragraphs).allTextContents(),
      await reader
        .locator(".adventure-text " + paragraphs)
        .evaluateAll((nodes) =>
          nodes.map((node) => {
            const copy = node.cloneNode(true);
            for (const image of copy.querySelectorAll("#modifier img")) {
              image.replaceWith(
                image.src.includes("misfortune") ? "Misfortune" : "Fortune",
              );
            }
            return copy.textContent;
          }),
        ),
    );
  }
  assert.equal(
    await paper
      .locator(
        "button,select,input,.spell-accordion,.tooltip-container,.rescue-countdown,.gmRoller,.stat-copy,.dropdown,[aria-current]",
      )
      .count(),
    0,
  );
  assert.equal(await paper.locator(".paper-modifier").count(), 8);
  assert.match(await paper.innerText(), /\+1 Fortune.*\+1 Misfortune/s);
  assert.ok(
    await paper.locator("a").evaluateAll(
      (links) =>
        links.length > 0 &&
        links.every((a) => {
          const style = getComputedStyle(a);
          return (
            style.color === getComputedStyle(a.parentElement).color &&
            style.textDecorationLine === "none" &&
            getComputedStyle(a, "::after").content === "none"
          );
        }),
    ),
  );

  const stats = paper.locator(".monster");
  const names = (blocks) =>
    blocks.evaluateAll((nodes) => nodes.map((n) => n.dataset.name));
  assert.equal(await stats.count(), 6);
  assert.deepEqual(
    await names(stats),
    await names(reader.locator(".adventure-text .monster")),
  );
  const ally = paper.locator('[data-name="Deara"]');
  assert.deepEqual(await ally.locator("dd").allInnerTexts(), [
    "6/10 (5)",
    "11",
    "11",
    "+2",
    "4/5",
  ]);
  assert.match(
    await ally.innerText(),
    /Destructive Ray.*Quick Heal.*Once per scene/s,
  );
  const dragon = paper.locator("#scene-5 .monster");
  assert.equal(
    await dragon.locator('[data-stat="HP"] dd').innerText(),
    "60 (30)",
  );
  assert.match(
    await dragon.innerText(),
    /Boss Monster.*two .*turns.*one reaction per round.*Shadow Breath.*recharge.*Create Darkness.*Shadow Lurk.*Round 1:.*Round 3:.*Round 5:/is,
  );
  const rows = (scene) =>
    paper
      .locator(scene + " .party-scaling tbody tr")
      .evaluateAll((nodes) =>
        nodes.map((row) =>
          Array.from(row.cells, (cell) => Number(cell.innerText)),
        ),
      );
  assert.deepEqual(await rows("#scene-2"), [
    [3, 2, 0, 1],
    [4, 2, 1, 1],
    [5, 3, 1, 1],
    [6, 4, 1, 1],
  ]);
  assert.deepEqual(await rows("#scene-5"), [
    [3, 45, 22],
    [4, 60, 30],
    [5, 60, 30],
    [6, 80, 40],
  ]);
  assert.match(
    await paper.locator("#scene-4").innerText(),
    /a d6.*number of player heroes.*Suggested Pacing/s,
  );
  const zones = paper.locator(".zone-map");
  assert.deepEqual(
    await zones.evaluateAll((nodes) => nodes.map((n) => n.dataset.shape)),
    ["triangle", "line"],
  );
  assert.deepEqual(await zones.locator(".zone-details").allInnerTexts(), [
    "Tunnel\nHeroes",
    "Jail Cells\n1 kobold guard\n4 imprisoned kobolds",
    "Weapon Rack\n1 kobold guard\n1 cultist\n1 flame drake\nCell key",
    "Tunnel\nHeroes\nTorch starts lit",
    "Throne\nLeeka\nTorch starts lit",
    "Back of Cavern\nDragon\nTorch starts unlit",
  ]);
  assert.deepEqual(await zones.locator(".zone-light").allInnerTexts(), [
    "Light",
    "Light",
    "Dim",
  ]);

  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.evaluate(() => {
    window.print = () => {
      window.printRequested = true;
    };
  });
  await activate(button("Print / Save as PDF"));
  assert.equal(await page.evaluate(() => window.printRequested), true);
  for (const size of ["Letter", "A4"]) {
    const choice = button(size === "Letter" ? "US Letter" : size);
    if (size === "A4") await activate(choice);
    assert.equal(await choice.getAttribute("aria-pressed"), "true");
    assert.ok(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          [
            ...document.querySelectorAll(
              ".adventure-paper, .table-scroll, .zone, .monster",
            ),
          ].every((el) => el.scrollWidth <= el.clientWidth + 1),
      ),
      "Preview overflow at " + width,
    );
    if (output && size === "Letter")
      await page.screenshot({
        path: output + "/print-preview-" + width + ".png",
      });
    await page.emulateMedia({ media: "print" });
    assert.equal(await page.getByRole("contentinfo").isVisible(), false);
    assert.equal(
      await page
        .locator(
          "button:visible,nav:visible,.navigation:visible,.adventure-print-tools:visible",
        )
        .count(),
      0,
    );
    assert.equal(await paper.locator("section:visible").count(), 9);
    if (desktop) {
      const pdf = await page.pdf({
        preferCSSPageSize: true,
        printBackground: false,
        path: output ? output + "/Suncrest-" + size + ".pdf" : undefined,
      });
      assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
      // Chrome emits the physical page dimensions in points in each page dictionary.
      const pages = [
        ...pdf
          .toString("latin1")
          .matchAll(/\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/g),
      ];
      assert.ok(pages.length > 1);
      const [w, h] = size === "Letter" ? [612, 792] : [595, 842];
      for (const [, pageWidth, pageHeight] of pages) {
        assert.ok(Math.abs(pageWidth - w) < 2 && Math.abs(pageHeight - h) < 2);
      }
      console.log(size, pages.length, "adventure pages");
    }
    await page.emulateMedia({ media: "screen" });
  }
  await activate(page.getByRole("link", { name: "Back to Adventure" }));
  await page.locator(".adventure-reader").waitFor();
  assert.equal(page.url(), route.href);
  assert.deepEqual(errors, []);
  await page.close();
}
