// A slash separates ancestors, so "fire" cannot open the "fireball" panel.
export function contentId(parent: string, title: string) {
  const slug = title
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return parent + "/" + slug;
}
