import { Check, Save } from "lucide-react";
import type { SaveStatus } from "./useHeroSave";
import "./index.scss";

export default function HeroSave({
  status,
  onSave,
  primary = false,
}: {
  status: SaveStatus;
  onSave: () => void;
  primary?: boolean;
}) {
  const label =
    status === "saved"
      ? "Saved!"
      : status === "saving"
        ? "Saving…"
        : status === "failed"
          ? "Retry Save"
          : "Save Hero";
  const note =
    status === "saved"
      ? "Saved"
      : status === "saving"
        ? "Saving…"
        : "";
  return (
    <div className="hero-save">
      <span role="status">{note}</span>
      <button
        className={
          "button " + (primary ? "button--primary" : "button--secondary")
        }
        aria-live="polite"
        aria-busy={status === "saving"}
        disabled={status === "saving"}
        onClick={onSave}
      >
        {status === "saved" ? (
          <Check size={17} aria-hidden />
        ) : (
          <Save size={17} aria-hidden />
        )}
        {label}
      </button>
    </div>
  );
}
