import { useEffect, type PropsWithChildren } from "react";
import { matchPath, useLocation } from "react-router-dom";

const ScrollToTop = (props: PropsWithChildren) => {
  const location = useLocation();

  // Saving a new local hero replaces its query string during editing.
  const target = matchPath("/hero-editor", location.pathname)
    ? location.pathname
    : location;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [target]);

  return <>{props.children}</>;
};

export default ScrollToTop;
