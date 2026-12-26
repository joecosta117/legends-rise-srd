const limit = 2 * 1024 * 1024;

// Inspect the first 12 bytes of either a file or a decoded data URL.
export function rasterType(bytes: string) {
  if (bytes.startsWith("\x89PNG\r\n\x1a\n")) return "png";
  if (bytes.startsWith("\xff\xd8\xff")) return "jpeg";
  if (/^GIF8[79]a/.test(bytes)) return "gif";
  if (bytes.startsWith("RIFF") && bytes.slice(8, 12) === "WEBP") return "webp";
}

// Only return the original data URL after checking the declared type, decoded
// size and raster signature. Never give an arbitrary string to the browser.
export function portraitSource(value?: string) {
  if (!value) return {};
  const header = /^data:image\/(png|jpeg|gif|webp);base64,/i.exec(value);
  if (!header) return { blocked: true };
  const data = value.slice(header[0].length);
  const padding = data.endsWith("==") ? 2 : data.endsWith("=") ? 1 : 0;
  if (data.length * 0.75 - padding > limit) return { oversized: true };
  if (
    data.length < 16 ||
    data.length % 4 ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(data)
  )
    return { blocked: true };
  if (rasterType(atob(data.slice(0, 16))) === header[1].toLowerCase())
    return { src: value };
  return { blocked: true };
}
