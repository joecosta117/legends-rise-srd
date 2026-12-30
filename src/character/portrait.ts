import { artUrl } from "./api";

export type PortraitLimits = { maxEdge?: number; maxBytes?: number };

const versionPattern = /^[a-f0-9]{8}\.(webp|jpg)$/;

export function portraitUrl(
  portrait: string | undefined,
  shareId: string | undefined,
): string | undefined {
  if (!portrait) return undefined;
  if (portrait.startsWith("art:")) {
    const version = portrait.slice(4);
    if (!shareId || !versionPattern.test(version)) return undefined;
    return artUrl(shareId, version);
  }
  if (
    portrait.startsWith("http://") ||
    portrait.startsWith("https://") ||
    portrait.startsWith("data:image/")
  )
    return portrait;
  return undefined;
}

type DrawableCanvas = OffscreenCanvas | HTMLCanvasElement;

function makeCanvas(width: number, height: number): DrawableCanvas {
  if (typeof OffscreenCanvas !== "undefined") {
    return new OffscreenCanvas(width, height);
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function encode(
  canvas: DrawableCanvas,
  type: string,
  quality: number,
): Promise<Blob> {
  if (
    typeof OffscreenCanvas !== "undefined" &&
    canvas instanceof OffscreenCanvas
  ) {
    return canvas.convertToBlob({ type, quality });
  }
  return new Promise((resolve, reject) => {
    (canvas as HTMLCanvasElement).toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Portrait image is too large"));
      },
      type,
      quality,
    );
  });
}

export async function downsamplePortrait(
  file: File,
  limits: PortraitLimits = {},
): Promise<Blob> {
  const maxEdge = limits.maxEdge ?? 1024;
  const maxBytes = limits.maxBytes ?? 512 * 1024;
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });
  try {
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const draw = (canvas: DrawableCanvas) => {
      const context = canvas.getContext("2d") as
        | CanvasRenderingContext2D
        | OffscreenCanvasRenderingContext2D
        | null;
      if (!context) throw new Error("Portrait image is too large");
      context.imageSmoothingQuality = "high";
      context.drawImage(bitmap, 0, 0, width, height);
    };
    let canvas = makeCanvas(width, height);
    draw(canvas);
    let blob = await encode(canvas, "image/webp", 0.85);
    let type = "image/webp";
    if (blob.type !== "image/webp") {
      // Browsers without WebP encoding fall back to PNG; re-encode as JPEG.
      canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      draw(canvas);
      type = "image/jpeg";
      blob = await encode(canvas, type, 0.85);
    }
    for (const quality of [0.7, 0.55, 0.4]) {
      if (blob.size <= maxBytes) break;
      blob = await encode(canvas, type, quality);
    }
    if (blob.size > maxBytes) throw new Error("Portrait image is too large");
    return blob;
  } finally {
    bitmap.close();
  }
}
