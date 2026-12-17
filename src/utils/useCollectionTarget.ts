import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { collectionId } from "./collectionId";
export { collectionId };

export function useCollectionTarget() {
  const { hash, key } = useLocation();
  const target = collectionId(hash.slice(1).replace(/%20/g, " "));
  useEffect(() => {
    if (!target) return;
    // Wait for ScrollToTop and the initially expanded panels.
    const frame = requestAnimationFrame(() =>
      document.getElementById(target)?.scrollIntoView(),
    );
    return () => cancelAnimationFrame(frame);
  }, [target, key]);
  return target;
}
