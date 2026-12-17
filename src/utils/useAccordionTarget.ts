import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function useAccordionTarget() {
  const { hash, key } = useLocation();
  const target = hash.slice(1).toLowerCase();

  useEffect(() => {
    if (!target) return;
    // Run after ScrollToTop, including repeat visits to the same hash.
    const frame = requestAnimationFrame(() =>
      document.getElementById(target)?.scrollIntoView(),
    );
    return () => cancelAnimationFrame(frame);
  }, [target, key]);

  return { target, key };
}
