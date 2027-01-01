export type PortraitUrlContext = { sheetId?: string; shareId?: string };

export type PortraitRaster = "png" | "jpeg" | "gif" | "webp";

export type DecodedPortrait = {
  type: PortraitRaster;
  mime: string;
  bytes: Uint8Array;
};

export type DecodedPortraitResult =
  | { data: DecodedPortrait }
  | { blocked: true }
  | { oversized: true }
  | { missing: true };

export const maxLocalPortraitBytes = 2 * 1024 * 1024;
export const maxArtBytes = 150 * 1024;

const artVersionPattern = /^[A-Za-z0-9_-]+(?:\.[A-Za-z0-9]+)?$/;

// Inspect the first 12 bytes of either a file or a decoded data URL.
export function rasterType(bytes: string) {
  if (bytes.startsWith("\x89PNG\r\n\x1a\n")) return "png";
  if (bytes.startsWith("\xff\xd8\xff")) return "jpeg";
  if (/^GIF8[79]a/.test(bytes)) return "gif";
  if (bytes.startsWith("RIFF") && bytes.slice(8, 12) === "WEBP") return "webp";
}

// Validate the declared type, decoded size and raster signature before decoding.
export function decodePortraitDataUrl(
  value?: string,
): DecodedPortraitResult {
  if (!value) return { missing: true };
  const header = /^data:image\/(png|jpeg|gif|webp);base64,/i.exec(value);
  if (!header) return { blocked: true };
  const data = value.slice(header[0].length);
  const padding = data.endsWith("==") ? 2 : data.endsWith("=") ? 1 : 0;
  if (data.length * 0.75 - padding > maxLocalPortraitBytes)
    return { oversized: true };
  if (
    data.length < 16 ||
    data.length % 4 ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(data)
  )
    return { blocked: true };
  const type = header[1].toLowerCase() as PortraitRaster;
  if (rasterType(atob(data.slice(0, 16))) !== type) return { blocked: true };
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return { data: { type, mime: `image/${type}`, bytes } };
}

// Only return the original data URL after checking the declared type, decoded
// size and raster signature. Never give an arbitrary string to the browser.
export function portraitSource(value?: string) {
  const decoded = decodePortraitDataUrl(value);
  if ("oversized" in decoded) return { oversized: true };
  if ("blocked" in decoded) return { blocked: true };
  return "data" in decoded ? { src: value } : {};
}

export function artPortraitVersion(portrait?: string): string | undefined {
  if (!portrait?.startsWith("art:")) return undefined;
  const version = portrait.slice(4);
  return artVersionPattern.test(version) ? version : undefined;
}

export function portraitUrl(
  portrait: string | undefined,
  context?: PortraitUrlContext | string,
): string | undefined {
  if (!portrait) return undefined;
  if (portrait.startsWith("art:")) {
    const version = artPortraitVersion(portrait);
    if (!version) return undefined;
    const ctx = typeof context === "string" ? { shareId: context } : context;
    if (ctx?.sheetId)
      return `/api/sheets/${encodeURIComponent(ctx.sheetId)}/art/${encodeURIComponent(version)}`;
    if (ctx?.shareId)
      return `/api/share/${encodeURIComponent(ctx.shareId)}/art/${encodeURIComponent(version)}`;
    return undefined;
  }
  if (
    portrait.startsWith("http://") ||
    portrait.startsWith("https://") ||
    portrait.startsWith("data:image/")
  )
    return portrait;
  return undefined;
}

export function dataUrlBlob(value?: string): Blob | undefined {
  const decoded = decodePortraitDataUrl(value);
  if (!("data" in decoded)) return undefined;
  return new Blob([decoded.data.bytes], { type: decoded.data.mime });
}

function encodeCanvas(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new Error("Couldn’t encode this portrait.")),
      type,
      quality,
    ),
  );
}

async function shrinkPortrait(blob: Blob): Promise<Blob> {
  if (
    typeof createImageBitmap !== "function" ||
    typeof document === "undefined"
  )
    throw new Error(
      "Couldn’t fit this portrait into 150 KiB. Choose a simpler image.",
    );
  const bitmap = await createImageBitmap(blob);
  try {
    let source: CanvasImageSource = bitmap;
    let width = bitmap.width;
    let height = bitmap.height;
    for (const edge of [512, 384, 256, 160, 96]) {
      const scale = Math.min(1, edge / Math.max(width, height));
      const size = {
        width: Math.max(1, Math.round(width * scale)),
        height: Math.max(1, Math.round(height * scale)),
      };
      const canvas = document.createElement("canvas");
      canvas.width = size.width;
      canvas.height = size.height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Couldn’t encode this portrait.");
      context.imageSmoothingQuality = "high";
      context.drawImage(source, 0, 0, size.width, size.height);
      source = canvas;
      width = size.width;
      height = size.height;
      for (const quality of [0.86, 0.74, 0.55, 0.4]) {
        let encoded = await encodeCanvas(canvas, "image/webp", quality);
        if (encoded.type === "image/png") {
          encoded = await encodeCanvas(canvas, "image/jpeg", quality);
        }
        if (encoded.size <= maxArtBytes) return encoded;
      }
    }
  } finally {
    bitmap.close?.();
  }
  throw new Error(
    "Couldn’t fit this portrait into 150 KiB. Choose a simpler image.",
  );
}

// Convert a historical inline portrait into the raw Blob used by the art API.
export async function portraitBlob(value?: string): Promise<Blob | undefined> {
  const blob = dataUrlBlob(value);
  if (!blob) return undefined;
  return blob.size <= maxArtBytes ? blob : shrinkPortrait(blob);
}
