import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import type { clipboardContent } from "../utils/clipboardContent";

async function copy({ html, text }: ReturnType<typeof clipboardContent>) {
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

export default function CopyButton({
  label,
  name,
  content,
}: {
  label: string;
  name: string;
  content: () => ReturnType<typeof clipboardContent>;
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
      await copy(content());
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
        aria-label={`${label} for ${name}`}
        aria-disabled={status === "copying"}
        onClick={handleCopy}
      >
        <Icon size={15} aria-hidden />
        {copied ? "Copied!" : label}
      </button>
      <span role="status">
        {copied && (
          <span className="stat-copy__announcement">{name} copied.</span>
        )}
        {status === "failed" &&
          (navigator.clipboard
            ? "Copy failed. Allow clipboard access and try again."
            : "Clipboard unavailable. Select the text and copy it manually.")}
      </span>
    </div>
  );
}
