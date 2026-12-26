const limit = 2 * 1024 * 1024;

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
  const bytes = atob(data.slice(0, 16));
  switch (header[1].toLowerCase()) {
    case "png":
      if (bytes.startsWith("\x89PNG\r\n\x1a\n")) return { src: value };
      break;
    case "jpeg":
      if (bytes.startsWith("\xff\xd8\xff")) return { src: value };
      break;
    case "gif":
      if (/^GIF8[79]a/.test(bytes)) return { src: value };
      break;
    case "webp":
      if (bytes.startsWith("RIFF") && bytes.endsWith("WEBP"))
        return { src: value };
  }
  return { blocked: true };
}
