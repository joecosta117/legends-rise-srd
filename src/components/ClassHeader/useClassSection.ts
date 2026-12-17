import { useState } from "react";
import { useLocation } from "react-router-dom";
import type { ClassSection } from "./ClassTabs";

export function useClassSection(hasReference = false) {
  const { hash, key: locationKey } = useLocation();
  // Native fragment visits can share the same React Router history key.
  const key = locationKey + hash;
  const requested = hash.slice(1).toLowerCase().split("/")[0];
  const initial: ClassSection =
    requested === "talents" || (hasReference && requested === "reference")
      ? requested
      : "details";
  const [selection, set] = useState({ key, section: initial });
  if (selection.key !== key) set({ key, section: initial });
  return [
    selection.section,
    (section: ClassSection) => set({ key, section }),
  ] as const;
}
