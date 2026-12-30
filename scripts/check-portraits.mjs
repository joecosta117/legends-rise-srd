// Run from check-character-import.mjs under its network and page error guards.
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { readFile } from "node:fs/promises";

const prefix = "legends-rise:hero:";
const artwork = "src/assets/homepage/paladin.jpg";
const landscape = "src/assets/banner-mobile.webp";
const icon = "src/assets/fortune-icon-v2.png";

// Compare the decoded result with the visible crop, allowing lossy encoding.
async function pixels(locator, rotate = false) {
  return locator.evaluate(async (el, rotate) => {
    if (el instanceof HTMLImageElement) await el.decode();
    const canvas = document.createElement("canvas");
    const size = el.naturalWidth || el.width;
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (rotate) {
      ctx.translate(size, 0);
      ctx.rotate(Math.PI / 2);
    }
    // Sample at native resolution to avoid different downsampling paths
    // for canvas and decoded image elements.
    ctx.drawImage(el, 0, 0);
    const data = ctx.getImageData(0, 0, size, size).data;
    const sample = [];
    for (let i = 0; i < data.length; i += 4 * 37)
      sample.push(data[i], data[i + 1], data[i + 2], data[i + 3]);
    return sample;
  }, rotate);
}

async function matches(locator, expected) {
  const actual = await pixels(locator);
  assert.equal(actual.length, expected.length);
  const delta = actual.reduce(
    (sum, v, i) => sum + Math.abs(v - expected[i]),
    0,
  );
  assert(delta / actual.length < 5, "Saved pixels differ from crop preview");
}

export async function checkPortraits(page, width, load, backup) {
  const button = (name) => page.getByRole("button", { name, exact: true });
  const input = page.locator('.portrait-editor input[type="file"]');
  const editor = page.locator(".portrait-editor");
  const dialog = page.getByRole("dialog", { name: "Adjust Portrait" });
  const canvas = dialog.locator("canvas");
  const zoom = dialog.getByRole("slider", { name: "Zoom" });
  const image = page.locator("img.portrait");
  const id = () => new URL(page.url()).searchParams.get("hero");
  const saved = (key = id()) =>
    page.evaluate((k) => JSON.parse(localStorage.getItem(k)), prefix + key);
  const shoot = async (label) => {
    if (width <= 740 && label !== "sheet") {
      await editor.evaluate((el) =>
        el.scrollIntoView({ block: "center", behavior: "instant" }),
      );
    } else
      await page.evaluate(() =>
        window.scrollTo({ top: 0, behavior: "instant" }),
      );
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    if (process.argv[3])
      await page.screenshot({
        path: process.argv[3] + "/" + label + "-" + width + ".png",
      });
  };
  async function choose(label, files, keyboard = false) {
    const [picker] = await Promise.all([
      page.waitForEvent("filechooser"),
      keyboard ? button(label).press("Enter") : button(label).tap(),
    ]);
    await picker.setFiles(files);
  }
  async function usePortrait(keyboard = false) {
    await dialog.waitFor();
    const use = button("Use Portrait");
    if (keyboard) await use.press("Enter");
    else await use.tap();
    await dialog.waitFor({ state: "hidden" });
  }
  async function upload(file) {
    await input.setInputFiles(file);
    await usePortrait();
  }
  async function preview(size) {
    await editor
      .locator(':scope > [role="status"]:not(:empty)')
      .waitFor({ state: "hidden" });
    await page.waitForFunction((edge) => {
      const img = document.querySelector("img.portrait");
      return img?.naturalWidth === edge && img.naturalHeight === edge;
    }, size);
    const src = await image.getAttribute("src");
    assert.match(src, /^data:image\/(webp|png|jpeg);base64,/);
    assert.equal(
      await image.evaluate((img) => getComputedStyle(img).objectFit),
      "contain",
    );
    const bytes = Buffer.from(src.split(",")[1], "base64").length;
    assert(bytes <= 150 * 1024);
    if (width === 1280)
      console.log(
        size,
        "square",
        bytes,
        "bytes encoded,",
        src.length,
        "bytes as data URL",
      );
    return src;
  }
  const sheet = () =>
    page.getByRole("link", { name: "Open Sheet", exact: true }).tap();
  const original = await saved();
  assert.equal(original.sheet.portrait, undefined);
  await editor.locator("svg.portrait").waitFor();
  await shoot("empty");
  await choose("Upload Portrait", artwork, true);
  await dialog.waitFor();
  assert.deepEqual(await saved(), original);
  assert(
    await dialog.evaluate(
      (el) =>
        el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth,
    ),
  );
  assert.equal(await zoom.inputValue(), "100");
  const focused = (locator) =>
    locator.evaluate((el) => el === document.activeElement);
  assert(await focused(button("Cancel")));
  await page.keyboard.press("Shift+Tab");
  assert(await focused(zoom));
  await page.keyboard.press("Shift+Tab");
  assert(await focused(canvas));
  await page.keyboard.press("Shift+Tab");
  assert(await focused(button("Use Portrait")));
  await page.keyboard.press("Tab");
  assert(await focused(canvas));
  const center = await pixels(canvas);
  await usePortrait(true);
  const portrait = await preview(512);
  await matches(image, center);
  assert(portrait.length < (await readFile(artwork)).length);
  const withPortrait = await saved();
  assert.deepEqual(withPortrait, {
    ...original,
    modifiedAt: withPortrait.modifiedAt,
    sheet: { ...original.sheet, portrait },
  });
  await button("Save Hero").tap();
  await button("Saved!").waitFor();
  await page.reload();
  assert.equal(await preview(512), portrait);
  await shoot("editor");
  await sheet();
  await page.locator(".sheet header img.portrait").waitFor();
  assert.equal(await preview(512), portrait);
  await shoot("sheet");
  await page.getByRole("link", { name: "Edit Hero", exact: true }).tap();
  await editor.waitFor();
  await choose("Replace", []);
  assert.equal((await saved()).sheet.portrait, portrait);
  assert.equal(await image.getAttribute("src"), portrait);
  const baseline = await saved();
  await page.evaluate(() => {
    const close = ImageBitmap.prototype.close;
    window.released = 0;
    ImageBitmap.prototype.close = function () {
      close.call(this);
      if (++window.released === 3) ImageBitmap.prototype.close = close;
    };
  });
  await choose("Replace", landscape);
  await dialog.waitFor();
  await zoom.press("ArrowRight");
  assert.equal(await zoom.inputValue(), "101");
  await canvas.press("ArrowLeft");
  await button("Cancel").tap();
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await page.evaluate(() => window.released), 1);
  assert.deepEqual(await saved(), baseline);
  await choose("Replace", landscape, true);
  await dialog.waitFor();
  await zoom.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await page.evaluate(() => window.released), 2);
  assert(await focused(button("Replace")));
  assert.deepEqual(await saved(), baseline);
  assert.equal(await image.getAttribute("src"), portrait);
  await choose("Replace", landscape);
  await usePortrait();
  assert.equal(await page.evaluate(() => window.released), 3);
  const wide = await preview(400);
  assert.equal((await saved()).sheet.portrait, wide);
  await shoot("landscape");
  await choose("Replace", icon);
  await usePortrait();
  const small = await preview(64);
  assert(
    await image.evaluate((img) => {
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, 64, 64).data;
      return (
        data.some((value, i) => i % 4 === 3 && value === 0) &&
        data.some((value, i) => i % 4 === 3 && value > 0)
      );
    }),
  );
  await shoot("transparent");
  await button("Remove").press("Space");
  await button("Upload Portrait").waitFor();
  assert(
    await button("Upload Portrait").evaluate(
      (b) => b === document.activeElement,
    ),
  );
  const removed = await saved();
  assert.deepEqual(removed, { ...original, modifiedAt: removed.modifiedAt });
  if (width === 375 || width === 1280) {
    // Red and green are the source pixel's x and y coordinates.
    const gradient = await page.evaluate(() => {
      const c = document.createElement("canvas");
      c.width = 240;
      c.height = 160;
      const ctx = c.getContext("2d");
      const data = ctx.createImageData(240, 160);
      for (let i = 0; i < 240 * 160; i++)
        data.data.set([i % 240, Math.floor(i / 240), 0, 255], 4 * i);
      ctx.putImageData(data, 0, 0);
      return c.toDataURL().split(",")[1];
    });
    await input.setInputFiles({
      name: "coordinates.png",
      mimeType: "image/png",
      buffer: Buffer.from(gradient, "base64"),
    });
    await dialog.waitFor();
    async function position(x, y) {
      await page.waitForFunction(
        ([x, y]) => {
          const c = document.querySelector(".portrait-crop canvas");
          const ctx = c.getContext("2d");
          const [r, g] = ctx.getImageData(c.width / 2, c.height / 2, 1, 1).data;
          return Math.abs(r - x) <= 1 && Math.abs(g - y) <= 1;
        },
        [x, y],
      );
      assert(
        await canvas.evaluate((c) =>
          c
            .getContext("2d")
            .getImageData(0, 0, c.width, c.height)
            .data.every((v, i) => i % 4 !== 3 || v === 255),
        ),
      );
    }
    await position(120, 80);
    const box = await canvas.boundingBox();
    assert.equal(box.width, box.height);
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + box.width * 0.45, y + box.height * 0.3);
    await page.mouse.up();
    await position(80, 80);
    await canvas.press("ArrowLeft");
    await position(88, 80);
    await zoom.press("End");
    assert.equal(await zoom.inputValue(), "400");
    await position(88, 80);
    const touch = await page.context().newCDPSession(page);
    for (const type of ["touchStart", "touchMove", "touchEnd"])
      await touch.send("Input.dispatchTouchEvent", {
        type,
        touchPoints:
          type === "touchEnd"
            ? []
            : [{ x, y: type === "touchMove" ? y + box.height * 0.4 : y }],
      });
    await touch.detach();
    await position(88, 64);
    await canvas.press("ArrowUp");
    await position(88, 66);
    await zoom.press("Home");
    await position(88, 80);
    await zoom.press("End");
    const adjusted = await pixels(canvas);
    await usePortrait();
    await preview(40);
    await matches(image, adjusted);
    await button("Remove").tap();
  }
  if (width !== 1280) return;

  await choose("Upload Portrait", artwork);
  await usePortrait();
  await preview(512);
  const json = await backup("Export JSON");
  assert.equal(JSON.parse(json).sheet.portrait, portrait);
  await load(json);
  const imported = await saved();
  assert.notEqual(imported.id, original.id);
  assert.equal(imported.sheet.portrait, portrait);
  assert.equal(imported.version, 1);
  // Back can change heroes while the modal is open.
  await input.setInputFiles(landscape);
  await dialog.waitFor();
  await page.goBack();
  await dialog.waitFor({ state: "hidden" });
  assert.equal(id(), original.id);
  assert.deepEqual(await saved(imported.id), imported);
  await page.goForward();
  await page.waitForURL((u) => u.searchParams.get("hero") === imported.id);
  await button("Manage Heroes").tap();
  await button("Duplicate").first().tap();
  await page
    .getByRole("group", { name: /\(Copy\)/ })
    .getByRole("button", { name: "Load" })
    .tap();
  await page.waitForURL((u) => u.searchParams.get("hero") !== imported.id);
  const copy = await saved();
  assert.equal(copy.sheet.portrait, portrait);
  assert.notEqual(copy.id, original.id);

  // Exercise a camera orientation tag and a large square source.
  const jpeg = await readFile(artwork);
  const exif = Buffer.from(
    "ffe100224578696600004d4d002a00000008000101120003000000010006000000000000",
    "hex",
  );
  await input.setInputFiles({
    name: "rotated.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.concat([jpeg.subarray(0, 2), exif, jpeg.subarray(2)]),
  });
  await dialog.waitFor();
  const rotated = await pixels(canvas);
  await matches(canvas, await pixels(image, true));
  await usePortrait();
  await preview(512);
  await matches(image, rotated);
  for (const dimensions of [
    [4096, 4096],
    [5712, 4284],
    [6016, 4016],
    [5000, 5000],
  ]) {
    const large = await page.evaluate(([width, height]) => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, "#363636");
      gradient.addColorStop(1, "#dbc58d");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      return canvas.toDataURL("image/jpeg").split(",")[1];
    }, dimensions);
    await input.setInputFiles({
      name: "large.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.from(large, "base64"),
    });
    await zoom.press("End");
    await usePortrait();
    await preview(512);
    console.log("JPEG accepted", dimensions.join(" × "));
  }
  await upload(artwork);
  await preview(512);
  const beforeErrors = await saved();

  // Spoofed file names, MIME declarations, truncated and undecodable data.
  const png = await readFile(icon);
  const corrupt = Buffer.from(png);
  corrupt[25] = 255; // Invalid PNG color type with intact signature and size.
  const huge = Buffer.from(png);
  huge.writeUInt32BE(9000, 16);
  const overPixels = Buffer.from(png);
  overPixels.writeUInt32BE(5000, 16);
  overPixels.writeUInt32BE(5001, 20);
  // Two 1x1 lossless frames, red then blue. Chrome can decode the first frame.
  const animated = Buffer.from(
    "UklGRoQAAABXRUJQVlA4WAoAAAACAAAAAAAAAAAAQU5JTQYAAAAAAAAAAABBTk1GKAAAAAAAAAAAAAAAAAAAAGQAAABWUDhMDwAAAC8AAAAABxD9j/4HIqL/AQBBTk1GKAAAAAAAAAAAAAAAAAAAAGQAAABWUDhMDwAAAC8AAAAABxDR//4HIqL/AQA=",
    "base64",
  );
  const fake = (buffer) => ({
    name: "hero.jpg",
    mimeType: "image/jpeg",
    buffer,
  });
  for (const [bytes, message] of [
    [
      Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg"><image href="https://portrait.invalid/"/></svg>',
      ),
      "static JPEG",
    ],
    [Buffer.from("GIF89a"), "static JPEG"],
    [png.subarray(0, 32), "complete JPEG"],
    [corrupt, "process this image"],
    [huge, "25 megapixels"],
    [animated, "static JPEG"],
    [overPixels, "25 megapixels"],
    [Buffer.alloc(12 * 1024 * 1024 + 1), "12 MiB"],
  ]) {
    const beforeDecode = [huge, animated, overPixels].includes(bytes);
    if (beforeDecode)
      await page.evaluate(() => {
        window.originalBitmap = window.createImageBitmap;
        window.bitmapCalls = 0;
        window.createImageBitmap = (...args) => {
          window.bitmapCalls++;
          return window.originalBitmap(...args);
        };
      });
    await input.setInputFiles(fake(bytes));
    await editor.getByRole("alert").filter({ hasText: message }).waitFor();
    if (beforeDecode)
      assert.equal(
        await page.evaluate(() => {
          window.createImageBitmap = window.originalBitmap;
          return window.bitmapCalls;
        }),
        0,
      );
    assert.deepEqual(await saved(), beforeErrors);
    assert.equal(await image.getAttribute("src"), portrait);
  }

  // Every encoder attempt returns a recognizable WebP one byte too large.
  await page.evaluate(() => {
    window.originalEncode = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (callback) {
      const bytes = new Uint8Array(150 * 1024 + 1);
      bytes.set(new TextEncoder().encode("RIFF    WEBP"));
      callback(new Blob([bytes], { type: "image/webp" }));
    };
  });
  await upload(landscape);
  await editor.getByRole("alert").filter({ hasText: "150 KiB" }).waitFor();
  await page.evaluate(() => {
    HTMLCanvasElement.prototype.toBlob = window.originalEncode;
  });
  assert.deepEqual(await saved(), beforeErrors);
  assert.equal(await image.getAttribute("src"), portrait);

  // A native encoder failure must leave both the preview and storage alone.
  await page.evaluate(() => {
    const encode = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (callback) {
      HTMLCanvasElement.prototype.toBlob = encode;
      callback(null);
    };
  });
  await upload(landscape);
  await editor
    .getByRole("alert")
    .filter({ hasText: "encode this portrait" })
    .waitFor();
  assert.deepEqual(await saved(), beforeErrors);
  assert.equal(await image.getAttribute("src"), portrait);

  // Hold a real canvas encode until another selection, hero or route is active.
  async function hold() {
    await page.evaluate(() => {
      const encode = HTMLCanvasElement.prototype.toBlob;
      HTMLCanvasElement.prototype.toBlob = function (callback, ...args) {
        HTMLCanvasElement.prototype.toBlob = encode;
        encode.call(
          this,
          (blob) => {
            window.finishPortrait = () => callback(blob);
          },
          ...args,
        );
      };
    });
    await upload(landscape);
    await page.waitForFunction(() => !!window.finishPortrait);
  }
  async function finish() {
    await page.evaluate(() => {
      window.finishPortrait();
      delete window.finishPortrait;
    });
  }
  await hold();
  await page.getByLabel("Hero Name").fill("Edited during processing");
  await finish();
  assert.equal(await preview(400), wide);
  assert.equal((await saved()).name, "Edited during processing");
  await hold();
  await upload(fake(png));
  assert.equal(await preview(64), small);
  await finish();
  assert.equal((await saved()).sheet.portrait, small);
  assert.deepEqual(await saved(imported.id), imported);
  await hold();
  await button("New Hero").tap();
  await button("Upload Portrait").waitFor();
  await finish();
  assert.equal(id(), null);
  assert.equal((await saved(copy.id)).sheet.portrait, small);
  await upload(icon);
  assert.equal(await preview(64), small);
  const draft = await saved();
  assert(!draft.sheet);
  assert.equal(draft.portrait, small);
  await hold();
  await sheet();
  await page.locator(".sheet").waitFor();
  await finish();
  assert.equal(await preview(64), small);
  await page.getByRole("link", { name: "Edit Hero", exact: true }).tap();
  await editor.waitFor();
  await hold();
  await load(json);
  await finish();
  assert.deepEqual(await saved(draft.id), draft);
  assert.equal((await saved()).sheet.portrait, portrait);
  const previous = await saved();
  await hold();
  await button("Manage Heroes").tap();
  await page
    .getByRole("group", { name: "Edited during processing" })
    .getByRole("button", { name: "Load" })
    .tap();
  await page.waitForURL((u) => u.searchParams.get("hero") === copy.id);
  await finish();
  assert.deepEqual(await saved(previous.id), previous);
  assert.equal((await saved()).sheet.portrait, small);

  // Failed writes must protect the open, exportable change and saved baseline.
  for (const [reason, message, file, expected] of [
    ["QuotaExceededError", "limit reached", landscape, wide],
    ["SecurityError", "access is blocked", icon, small],
  ]) {
    const baseline = await saved();
    await page.evaluate((name) => {
      window.write = Storage.prototype.setItem;
      Storage.prototype.setItem = () => {
        throw new DOMException("Test failure", name);
      };
    }, reason);
    await upload(file);
    await page.getByRole("alert").filter({ hasText: message }).waitFor();
    assert.equal(await image.getAttribute("src"), expected);
    assert.deepEqual(await saved(), baseline);
    assert.equal(
      JSON.parse(await backup("Export JSON")).sheet.portrait,
      expected,
    );
    await button("New Hero").tap();
    await page
      .getByRole("dialog", { name: "Discard Unsaved Changes?" })
      .waitFor();
    await button("Cancel").tap();
    await page.evaluate(() => {
      Storage.prototype.setItem = window.write;
    });
    await button("Retry Save").tap();
    await button("Saved!").waitFor();
    assert.equal((await saved()).sheet.portrait, expected);
  }
}
