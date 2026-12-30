// node scripts/check-contact-browser.mjs <production build> [screenshot directory]
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { preview } from "vite";
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);

const [, , outDir = "dist", output] = process.argv;
if (output) await mkdir(output, { recursive: true });
const shell = await readFile(join(outDir, "index.html"), "utf8");
const browser = await chromium.launch({ channel: "chrome" });
const server = await preview({
  build: { outDir },
  preview: { host: "127.0.0.1", port: 4518 },
});
const home = server.resolvedUrls.local[0];

async function check(width) {
  const desktop = width === 1280;
  const page = await browser.newPage({
    viewport: { width, height: desktop ? 900 : 844 },
    hasTouch: true,
    reducedMotion: desktop ? "no-preference" : "reduce",
    serviceWorkers: "block",
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("dialog", (dialog) => {
    errors.push("Unexpected dialog");
    return dialog.dismiss();
  });

  // Never forward a submission. Hold the response open to inspect pending UI.
  const posts = [];
  let reply;
  await page.route("**/*", async (route) => {
    const request = route.request();
    if (!request.url().startsWith(home)) {
      errors.push("Unexpected external request");
      return route.abort();
    }
    if (request.method() === "GET") return route.continue();
    posts.push(request);
    const response = await reply?.promise;
    return response ? route.fulfill(response) : route.abort();
  });

  const activate = (item) => (desktop ? item.press("Enter") : item.tap());
  const form = page.locator('#page-content form[name="contact"]');
  const send = form.getByRole("button");
  const status = form.getByRole("status");
  const fields = form.getByRole("textbox");
  const values = () =>
    fields.evaluateAll((inputs) => inputs.map((el) => el.value));
  const fill = async (entries) => {
    for (const [index, value] of entries.entries())
      await fields.nth(index).fill(value);
  };
  async function capture(state) {
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      width + " overflow during " + state,
    );
    if (output) {
      await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      await page.screenshot({
        path: join(output, state + "-" + width + ".png"),
        fullPage: true,
      });
    }
  }

  await page.goto(home + "rules");
  const registration = page.locator(
    'body > form[hidden][name="contact"][data-netlify="true"][netlify-honeypot="bot-field"]',
  );
  assert.deepEqual(
    await registration.evaluate((el) => [
      el.method,
      ...Array.from(el.elements, (input) => input.name),
    ]),
    ["post", "bot-field", "name", "email", "message"],
  );
  await activate(page.locator('footer a[href="/contact"]'));
  await page.waitForURL(home + "contact");
  await form.waitFor();
  await page.reload();
  await form.waitFor();
  assert.equal(await page.locator("#page-content h1").innerText(), "Contact");
  assert.equal(await send.innerText(), "Send Message");
  assert.equal(await fields.count(), 3);
  const trap = form.locator('[name="bot-field"]');
  assert.equal(await trap.isHidden(), true);
  await trap.evaluate((el) => el.focus());
  assert.equal(await trap.evaluate((el) => el.matches(":focus")), false);
  await capture("default");

  await activate(send);
  assert.equal(await form.locator('[aria-invalid="true"]').count(), 3);
  assert.ok(
    await fields.first().evaluate((el) => el === document.activeElement),
  );
  await fill(["   ", "wrong@", "   "]);
  await activate(send);
  for (const [i, limit] of [100, 254, 5000].entries()) {
    const field = fields.nth(i);
    assert.equal(await field.evaluate((el) => el.maxLength), limit);
    assert.ok(
      await field.evaluate(
        (el) =>
          el.required &&
          el.ariaInvalid === "true" &&
          document.getElementById(el.getAttribute("aria-describedby"))
            ?.textContent,
      ),
    );
    // Programmatic values can exceed the browser's typing limit.
    await field.evaluate((el) => {
      el.value = "a".repeat(el.maxLength + 1);
    });
  }
  await activate(send);
  assert.equal(await form.getByText(/characters or fewer/).count(), 3);
  assert.equal(posts.length, 0);

  const sample = [
    "Rowan Vale",
    "rowan+game@example.com",
    "Our group just finished its first adventure.\nThanks for the rules & tools!",
  ];
  await fill(sample.map((value) => "  " + value + "  "));
  const original = await values();
  await fields.last().press("Tab");
  assert.ok(await send.evaluate((el) => el.matches(":focus-visible")));
  reply = Promise.withResolvers();
  const submitted = page.waitForRequest((r) => r.method() === "POST");
  await activate(send);
  const request = await submitted;
  assert.equal(request.url(), home);
  assert.equal(
    request.headers()["content-type"],
    "application/x-www-form-urlencoded",
  );
  assert.deepEqual(
    Object.fromEntries(new URLSearchParams(request.postData())),
    {
      "form-name": "contact",
      "bot-field": "",
      name: sample[0],
      email: sample[1],
      message: sample[2],
    },
  );
  assert.equal(await send.innerText(), "Sending…");
  assert.ok(await send.isDisabled());
  assert.equal(await status.textContent(), "Sending…");
  assert.equal(await form.locator("[readonly]").count(), 3);
  assert.equal(
    await send
      .locator("svg")
      .evaluate((el) => getComputedStyle(el).animationName !== "none"),
    desktop,
  );
  await form.evaluate((el) => el.requestSubmit());
  await capture("sending");
  reply.resolve({ status: 503 });
  await status.getByText("Unable to send your message.").waitFor();
  assert.match(
    await status.innerText(),
    /Something went wrong\. Please try again\. Your message has not been cleared\./,
  );
  assert.deepEqual(await values(), original);
  assert.equal(posts.length, 1);
  assert.ok(await send.isEnabled());
  await capture("failure");

  if (desktop) {
    await page.clock.install();
    for (const response of [
      undefined,
      { status: 429 },
      { status: 200, contentType: "text/html", body: shell },
      "timeout",
    ]) {
      const previous = posts.length;
      reply = Promise.withResolvers();
      const requested = page.waitForRequest((r) => r.method() === "POST");
      await send.press("Space");
      await requested;
      await form.getByRole("button", { name: "Sending…" }).waitFor();
      if (response === "timeout") {
        await page.clock.fastForward(16000);
      } else {
        reply.resolve(response);
      }
      await status.getByText("Unable to send your message.").waitFor();
      reply.resolve();
      assert.deepEqual(await values(), original);
      assert.equal(posts.length, previous + 1);
    }
  }

  reply = Promise.withResolvers();
  reply.resolve({
    status: 200,
    contentType: "text/html",
    body: "<html><body>Thank you!</body></html>",
  });
  await activate(send);
  await status.getByText("Message sent!").waitFor();
  assert.match(
    await status.innerText(),
    /Thanks for reaching out! Your message has been submitted\./,
  );
  await form.locator('[role="status"]:focus').waitFor();
  assert.deepEqual(await values(), ["", "", ""]);
  assert.equal(page.url(), home + "contact");
  await capture("success");
  await activate(send);
  assert.equal(await status.textContent(), "");
  assert.equal(await form.locator('[aria-invalid="true"]').count(), 3);

  await activate(page.getByRole("button", { name: "Back to top" }));
  await page.waitForFunction(
    () => scrollY === 0 && document.activeElement?.matches("#nav .brand"),
  );
  if (desktop) {
    await page.keyboard.press("Control+k");
    const search = page.getByRole("combobox", { name: "Search Legends Rise" });
    await search.fill("Adventures");
    await page
      .getByRole("option")
      .filter({ hasText: "Adventures" })
      .first()
      .waitFor();
    await search.press("Enter");
    await page.waitForURL(home + "adventures");
    await page.locator(".adventure-library").waitFor();
  }
  assert.deepEqual(errors, []);
  await page.close();
  console.log(
    width,
    "contact, form registration, mock submissions and footer passed",
  );
}

try {
  for (const width of [1280, 390, 320, 360, 375, 768]) await check(width);
} finally {
  await browser.close();
  await server.close();
}
