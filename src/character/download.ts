import type { HeroDraft } from "./drafts";

export function download(draft: HeroDraft) {
  downloadJSON(draft.name, JSON.stringify(draft, null, 2));
}

export function downloadJSON(name: string, json: string) {
  const url = URL.createObjectURL(
    new Blob([json], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = (name.trim() || "Unnamed Hero") + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
