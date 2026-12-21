import { useEffect, type PropsWithChildren } from "react";
import { useLocation } from "react-router";

const ScrollToTop = (props: PropsWithChildren) => {
  const location = useLocation();

  // Saving a new local hero replaces its query string during editing.
  const target =
    location.pathname === "/hero-editor" ? location.pathname : location;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [target]);

  return <>{props.children}</>;
};

export default ScrollToTop;
