import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { getHash, removeHash } from "./getPath";

export default function useScrollToHash() {
  const location = useLocation();

  useLayoutEffect(() => {
    let timer: number | undefined;

    function scheduleScroll() {
      window.clearTimeout(timer);
      const id = getHash().toLocaleLowerCase();
      if (!id) return;

      // Allow expanding content to settle before measuring the target.
      timer = window.setTimeout(() => {
        const target = document.getElementById(id);
        if (!target || getHash().toLocaleLowerCase() !== id) return;
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        removeHash();
      }, 500);
    }

    scheduleScroll();
    window.addEventListener("hashchange", scheduleScroll);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", scheduleScroll);
    };
  }, [location]);
}
