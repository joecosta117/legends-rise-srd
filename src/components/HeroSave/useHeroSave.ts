import { useEffect, useRef, useState } from "react";
import { saveDraft, type HeroDraft } from "../../character/drafts";

type Feedback = "automatic" | "manual" | "failed" | undefined;
export function useHeroSave() {
  const [feedback, setFeedback] = useState<Feedback>();
  const timeout = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timeout.current), []);
  function clear() {
    window.clearTimeout(timeout.current);
    setFeedback(undefined);
  }
  function persist(hero: HeroDraft, previous?: HeroDraft, manual = false) {
    window.clearTimeout(timeout.current);
    try {
      const saved = saveDraft(hero, previous);
      setFeedback(manual ? "manual" : "automatic");
      timeout.current = window.setTimeout(
        () => setFeedback(undefined),
        manual ? 4000 : 3000,
      );
      return saved;
    } catch {
      setFeedback("failed");
    }
  }
  return {
    persist,
    clear,
    feedback,
    error:
      feedback === "failed"
        ? "Couldn’t save this hero. Export JSON to keep your changes. Check browser storage or reload if another tab changed the saved copy."
        : "",
  };
}
