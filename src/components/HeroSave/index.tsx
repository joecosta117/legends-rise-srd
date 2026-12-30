import { Check, Save } from "lucide-react";
import type { useHeroSave } from "./useHeroSave";
import "./index.scss";

export default function HeroSave({
  feedback,
  onSave,
  primary = false,
}: {
  feedback: ReturnType<typeof useHeroSave>["feedback"];
  onSave: () => void;
  primary?: boolean;
}) {
  const manual = feedback === "manual";
  return (
    <div className="hero-save">
      <span role="status">{feedback === "automatic" ? "Saved" : ""}</span>
      <button
        className={
          "button " + (primary ? "button--primary" : "button--secondary")
        }
        aria-live="polite"
        onClick={onSave}
      >
        {manual ? (
          <>
            <Check size={17} aria-hidden />
            Saved!
          </>
        ) : (
          <>
            <Save size={17} aria-hidden />
            {feedback === "failed" ? "Retry Save" : "Save Hero"}
          </>
        )}
      </button>
    </div>
  );
}
