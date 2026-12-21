import type { HeroDraft } from "./drafts";

export function download(draft: HeroDraft) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = (draft.name.trim() || "Unnamed Hero") + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
