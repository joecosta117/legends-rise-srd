import { describe, expect, it } from "vitest";
import {
  artPortraitVersion,
  dataUrlBlob,
  decodePortraitDataUrl,
  portraitSource,
  portraitUrl,
  rasterType,
} from "../portrait";

const png = "\x89PNG\r\n\x1a\n" + "\x00\x00\x00\rIHDR";
const jpeg = "\xff\xd8\xff\xe0" + "\x00\x10JFIF\x00\x01";
const gif87 = "GIF87a" + "\x01\x00\x01\x00\x80\x00\x00";
const gif89 = "GIF89a" + "\x01\x00\x01\x00\x80\x00\x00";
const webp = "RIFF\x24\x00\x00\x00WEBPVP8 ";
const b64 = (bytes: string) => btoa(bytes);
const dataUrl = (type: string, bytes: string) =>
  `data:image/${type};base64,${b64(bytes)}`;

describe("rasterType", () => {
  it("identifies PNG, JPEG, GIF87a/89a and WebP signatures", () => {
    expect(rasterType(png)).toBe("png");
    expect(rasterType(jpeg)).toBe("jpeg");
    expect(rasterType(gif87)).toBe("gif");
    expect(rasterType(gif89)).toBe("gif");
    expect(rasterType(webp)).toBe("webp");
  });

  it("rejects unknown or nearly matching signatures", () => {
    expect(rasterType("")).toBeUndefined();
    expect(rasterType("hello world!")).toBeUndefined();
    expect(rasterType("GIF88a" + "\x00\x00")).toBeUndefined();
    expect(rasterType("RIFF\x24\x00\x00\x00WAVE")).toBeUndefined();
    expect(rasterType("\x89PNG\r\n\x1a")).toBeUndefined();
    expect(rasterType("\xff\xd8")).toBeUndefined();
  });
});

describe("portraitSource", () => {
  it("returns an empty result for missing values", () => {
    expect(portraitSource()).toEqual({});
    expect(portraitSource("")).toEqual({});
    expect(portraitSource(undefined)).toEqual({});
  });

  it("accepts matching raster data URLs for all supported types", () => {
    for (const [type, bytes] of [
      ["png", png],
      ["jpeg", jpeg],
      ["gif", gif87],
      ["webp", webp],
    ] as const) {
      const value = dataUrl(type, bytes);
      expect(portraitSource(value)).toEqual({ src: value });
    }
  });

  it("accepts case-insensitive data URL headers and returns the original value", () => {
    const value = `DATA:IMAGE/PNG;BASE64,${b64(png)}`;
    expect(portraitSource(value)).toEqual({ src: value });
  });

  it("blocks non-data URLs, unsupported MIME types and mismatched signatures", () => {
    expect(portraitSource("https://example.com/a.png")).toEqual({
      blocked: true,
    });
    expect(portraitSource(dataUrl("svg+xml", png))).toEqual({ blocked: true });
    expect(portraitSource(dataUrl("jpeg", png))).toEqual({ blocked: true });
    expect(portraitSource(dataUrl("png", jpeg))).toEqual({ blocked: true });
    expect(portraitSource(dataUrl("gif", webp))).toEqual({ blocked: true });
    expect(portraitSource(`data:image/png,${b64(png)}`)).toEqual({
      blocked: true,
    });
    expect(portraitSource("data:image/png;base64,")).toEqual({ blocked: true });
  });

  it("blocks malformed base64 and short payloads", () => {
    expect(portraitSource("data:image/png;base64,!!!!")).toEqual({
      blocked: true,
    });
    expect(
      portraitSource(`data:image/png;base64,${"A".repeat(15)}!`),
    ).toEqual({ blocked: true });
    expect(
      portraitSource(`data:image/png;base64,${"A".repeat(14)}-!`),
    ).toEqual({ blocked: true });
    expect(portraitSource("data:image/png;base64,AAAA")).toEqual({
      blocked: true,
    });
    expect(portraitSource(`data:image/png;base64,${b64(png).slice(0, -1)}`)).toEqual(
      { blocked: true },
    );
    expect(portraitSource(`data:image/png;base64,${b64(png)}===`)).toEqual({
      blocked: true,
    });
  });

  it("flags payloads over 2 MiB and accepts payloads at the limit", () => {
    const prefix = b64(png).replace(/=+$/, "");
    // 2,796,200 base64 chars decode to 2,097,150 bytes (under 2 MiB).
    const under = prefix + "A".repeat(2_796_200 - prefix.length);
    expect(under.length % 4).toBe(0);
    expect(portraitSource(`data:image/png;base64,${under}`)).toEqual({
      src: `data:image/png;base64,${under}`,
    });

    // Padding is subtracted from the decoded size: 2,796,204 chars ending
    // in "==" decode to 2,097,151 bytes, still accepted.
    const paddedUnder =
      prefix + "A".repeat(2_796_204 - prefix.length - 2) + "==";
    expect(paddedUnder.length).toBe(2_796_204);
    expect(portraitSource(`data:image/png;base64,${paddedUnder}`)).toEqual({
      src: `data:image/png;base64,${paddedUnder}`,
    });

    // 2,796,208 chars ending in one "=" decode to 2,097,155 bytes (over).
    const paddedOver =
      prefix + "A".repeat(2_796_208 - prefix.length - 1) + "=";
    expect(paddedOver.length).toBe(2_796_208);
    expect(portraitSource(`data:image/png;base64,${paddedOver}`)).toEqual({
      oversized: true,
    });

    // 2,796,204 base64 chars decode to 2,097,153 bytes (over 2 MiB).
    const over = prefix + "A".repeat(2_796_204 - prefix.length);
    expect(over.length % 4).toBe(0);
    expect(portraitSource(`data:image/png;base64,${over}`)).toEqual({
      oversized: true,
    });
  });
});

describe("portrait conversion and art URLs", () => {
  it("decodes valid data URLs into typed blobs", async () => {
    const value = dataUrl("png", png);
    const decoded = decodePortraitDataUrl(value);
    expect("data" in decoded && decoded.data.type).toBe("png");
    const blob = dataUrlBlob(value);
    expect(blob?.type).toBe("image/png");
    expect(blob?.size).toBe(png.length);
    const bytes = new Uint8Array((await blob!.arrayBuffer()) as ArrayBuffer);
    expect(String.fromCharCode(...bytes)).toBe(png);
    expect(dataUrlBlob("data:image/png;base64,AAAA")).toBeUndefined();
    expect(dataUrlBlob("https://example.com/a.png")).toBeUndefined();
  });

  it("parses art portrait versions and builds sheet/share art URLs", () => {
    expect(artPortraitVersion("art:abcd1234.webp")).toBe("abcd1234.webp");
    expect(artPortraitVersion("art:")).toBeUndefined();
    expect(artPortraitVersion("art:a/b")).toBeUndefined();
    expect(artPortraitVersion("not-art")).toBeUndefined();

    expect(portraitUrl("art:abcd1234.webp", { sheetId: "sheet/1" })).toBe(
      "/api/sheets/sheet%2F1/art/abcd1234.webp",
    );
    expect(portraitUrl("art:abcd1234.webp", { shareId: "share 1" })).toBe(
      "/api/share/share%201/art/abcd1234.webp",
    );
    expect(portraitUrl("art:abcd1234.webp", "legacy-share")).toBe(
      "/api/share/legacy-share/art/abcd1234.webp",
    );
    expect(portraitUrl("art:abcd1234.webp", {})).toBeUndefined();
    expect(portraitUrl("art:bad/version", { sheetId: "s" })).toBeUndefined();
    expect(portraitUrl(png && dataUrl("png", png), { sheetId: "s" })).toBe(
      dataUrl("png", png),
    );
    expect(portraitUrl("https://example.com/a.png", { sheetId: "s" })).toBe(
      "https://example.com/a.png",
    );
    expect(portraitUrl("data:text/html,oops", { sheetId: "s" })).toBeUndefined();
  });
});
