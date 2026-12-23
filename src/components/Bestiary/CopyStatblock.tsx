import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import type { MonsterDefinition } from "../../content/bestiary/types";
import { statblockClipboard, type Block } from "./statblockClipboard";

async function copy({ html, text }: ReturnType<typeof statblockClipboard>) {
  const clipboard = navigator.clipboard;
  if (clipboard?.write && typeof ClipboardItem !== "undefined") {
    try {
      await clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([text], { type: "text/plain" }),
        }),
      ]);
      return;
    } catch (error) {
      if (!clipboard.writeText) throw error;
    }
  }
  await clipboard.writeText(text);
}

export default function CopyStatblock({
  block,
  additional,
}: {
  block: Block;
  additional?: readonly MonsterDefinition[];
}) {
  const [status, setStatus] = useState<
    "idle" | "copying" | "copied" | "failed"
  >("idle");
  useEffect(() => {
    if (status !== "copied") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function handleCopy() {
    if (status === "copying") return;
    setStatus("copying");
    try {
      await copy(statblockClipboard(block, window.location.origin, additional));
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  const copied = status === "copied";
  const Icon = copied ? Check : Copy;
  return (
    <div className="stat-copy">
      <button
        type="button"
        className="button button--secondary"
        aria-label={`Copy Statblock for ${block.name}`}
        aria-disabled={status === "copying"}
        onClick={handleCopy}
      >
        <Icon size={15} aria-hidden />
        {copied ? "Copied!" : "Copy Statblock"}
      </button>
      <span role="status">
        {copied && (
          <span className="stat-copy__announcement">{block.name} copied.</span>
        )}
        {status === "failed" &&
          (navigator.clipboard
            ? "Copy failed. Allow clipboard access and try again."
            : "Clipboard unavailable. Select the statblock text and copy it manually.")}
      </span>
    </div>
  );
}
