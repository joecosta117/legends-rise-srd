import { useState } from "react";

export const views = ["Eligible", "All", "Acquired"] as const;
export type View = (typeof views)[number];

// Choose a starting tab once. Changes in eligibility only affect its results.
export function initialView<T>(
  options: T[],
  eligible: (option: T) => boolean,
  acquired: (option: T) => unknown,
  browse: boolean,
): View {
  if (options.some(eligible)) return "Eligible";
  if (options.some(acquired)) return "Acquired";
  return browse ? "All" : "Eligible";
}

// A card can leave Eligible and later reappear under Acquired or All.
export function useLearningCards() {
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  return (id: string) => ({
    open: expanded.has(id),
    onToggle(open: boolean) {
      setExpanded((previous) => {
        const next = new Set(previous);
        if (open) next.add(id);
        else next.delete(id);
        return next;
      });
    },
  });
}
