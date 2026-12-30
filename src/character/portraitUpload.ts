import { portraitSource, rasterType } from "./portrait";

const KiB = 1024;
const maxInput = 12 * 1024 * KiB;
const maxOutput = 150 * KiB;
const invalid =
  "Couldn’t read this image. Choose a complete JPEG, PNG or WebP file.";
const unsupported = "Choose a static JPEG, PNG or WebP image.";

export class PortraitError extends Error {}

function checkSize(width: number, height: number) {
  if (!width || !height) throw new PortraitError(invalid);
  if (width > 8192 || height > 8192 || width * height > 25_000_000)
    throw new PortraitError(
      "Choose an image up to 25 megapixels and 8,192 pixels per side.",
    );
}

// Check the frame dimensions before allocating a bitmap. The browser still
// has to decode the actual pixels. Never use the file's declared MIME type.
function inspect(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer);
  const tag = (offset: number) =>
    String.fromCharCode(...bytes.subarray(offset, offset + 4));
  const type = rasterType(String.fromCharCode(...bytes.subarray(0, 12)));
  if (type === "png") {
    if (tag(12) !== "IHDR" || view.getUint32(8) !== 13)
      throw new PortraitError(invalid);
    checkSize(view.getUint32(16), view.getUint32(20));
    for (let i = 8; i + 12 <= bytes.length; i += 12 + view.getUint32(i)) {
      const chunk = tag(i + 4);
      if (chunk === "acTL") throw new PortraitError(unsupported);
      if (chunk === "IEND" && view.getUint32(i) === 0) return type;
    }
  } else if (type === "webp") {
    const end = view.getUint32(4, true) + 8;
    if (end > bytes.length) throw new PortraitError(invalid);
    for (let i = 12; i + 8 <= end; ) {
      const size = view.getUint32(i + 4, true);
      const start = i + 8;
      if (start + size > end) break;
      // Extended files have a canvas header in addition to the frame.
      switch (tag(i)) {
        case "VP8X":
          if (bytes[start] & 2) throw new PortraitError(unsupported);
          checkSize(
            1 + (view.getUint32(start + 4, true) & 0xffffff),
            1 + (view.getUint32(start + 6, true) >>> 8),
          );
          break;
        case "VP8 ":
          checkSize(
            view.getUint16(start + 6, true) & 0x3fff,
            view.getUint16(start + 8, true) & 0x3fff,
          );
          return type;
        case "VP8L": {
          const bits = view.getUint32(start + 1, true);
          checkSize(1 + (bits & 0x3fff), 1 + ((bits >>> 14) & 0x3fff));
          return type;
        }
      }
      i = start + size + (size % 2);
    }
  } else if (type === "jpeg") {
    // Skip metadata to the start-of-frame marker and require an end marker.
    for (let i = 2; bytes[i] === 0xff; ) {
      while (bytes[i] === 0xff) i++;
      const marker = bytes[i++];
      const size = view.getUint16(i);
      if (size < 2 || i + size > bytes.length || marker === 0xda) break;
      if (marker >= 0xc0 && marker <= 0xc3) {
        checkSize(view.getUint16(i + 5), view.getUint16(i + 3));
        for (let j = i + size; j < bytes.length - 1; j++)
          if (bytes[j] === 0xff && bytes[j + 1] === 0xd9) return type;
        break;
      }
      i += size;
    }
  } else {
    throw new PortraitError(unsupported);
  }
  throw new PortraitError(invalid);
}

function encode(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else
          reject(
            new PortraitError(
              "Couldn’t encode this portrait. Try another image.",
            ),
          );
      },
      type,
      quality,
    ),
  );
}

export type PortraitCrop = { x: number; y: number; size: number };

// Preview and final render sample the same square in oriented source pixels.
export function drawCrop(
  canvas: HTMLCanvasElement,
  bitmap: ImageBitmap,
  { x, y, size }: PortraitCrop,
) {
  const edge = Math.min(512, Math.floor(size));
  canvas.width = canvas.height = edge;
  const context = canvas.getContext("2d");
  if (!context) throw new PortraitError(invalid);
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, x, y, size, size, 0, 0, edge, edge);
}

async function compress(square: HTMLCanvasElement, signal: AbortSignal) {
  let format = "image/webp";
  for (const bound of [512, 384, 256, 160]) {
    signal.throwIfAborted();
    if (bound !== 512 && bound >= square.width) continue;
    const canvas = bound === 512 ? square : document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) throw new PortraitError(invalid);
    if (canvas !== square) {
      canvas.width = canvas.height = bound;
      context.imageSmoothingQuality = "high";
      context.drawImage(square, 0, 0, bound, bound);
    }
    let blob = await encode(canvas, format, 0.86);
    signal.throwIfAborted();
    // Browsers without WebP encoding return PNG. Only switch to JPEG
    // for opaque artwork so transparency survives on every browser.
    if (format === "image/webp" && blob.type === "image/png") {
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      format = data.some((v, i) => i % 4 === 3 && v < 255)
        ? "image/png"
        : "image/jpeg";
    }
    if (blob.size > 100 * KiB && format !== "image/png")
      blob = await encode(canvas, format, 0.74);
    if (blob.size <= maxOutput) return blob;
  }
  throw new PortraitError(
    "Couldn’t fit this portrait into 150 KiB. Choose a simpler image.",
  );
}

export async function decodePortrait(file: File, signal: AbortSignal) {
  if (file.size > maxInput)
    throw new PortraitError("Choose an image file no larger than 12 MiB.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  signal.throwIfAborted();
  const type = inspect(bytes);
  const bitmap = await createImageBitmap(
    new Blob([bytes], { type: "image/" + type }),
    { imageOrientation: "from-image" },
  );
  try {
    checkSize(bitmap.width, bitmap.height);
    signal.throwIfAborted();
    signal.addEventListener("abort", () => bitmap.close(), { once: true });
    return bitmap;
  } catch (error) {
    bitmap.close();
    throw error;
  }
}

export async function processPortraitBlob(
  square: HTMLCanvasElement,
  signal: AbortSignal,
) {
  const blob = await compress(square, signal);
  signal.throwIfAborted();
  return blob;
}

export async function processPortrait(
  square: HTMLCanvasElement,
  signal: AbortSignal,
) {
  const blob = await processPortraitBlob(square, signal);
  signal.throwIfAborted();
  const value = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
  if (!portraitSource(value).src) throw new PortraitError(invalid);
  return value;
}
