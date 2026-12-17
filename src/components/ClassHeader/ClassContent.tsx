import { type ReactNode, type CSSProperties } from "react";
import { useCollectionTarget } from "../../utils/useCollectionTarget";
import { useLocation } from "react-router-dom";
import { ContentScope, useContentTarget } from "../../utils/contentTarget";
import type { ClassSection } from "./ClassTabs";

export function ClassContent({
  section,
  children,
  className,
}: {
  section: ClassSection;
  children: ReactNode;
  className: string;
}) {
  const { key } = useLocation();
  const target = useCollectionTarget();
  // Each history visit mounts its requested panels open, including repeat links.
  // Ordinary manual toggles and tab changes keep the same navigation key.
  return (
    <div className={className} data-class-content="">
      <ContentScope.Provider key={key + target} value={{ path: section, target }}>
        {children}
      </ContentScope.Provider>
    </div>
  );
}

export function FeatureHeading({
  as: Heading,
  children,
  ...props
}: {
  as: "h3" | "h5";
  children: string;
  className?: string;
  style?: CSSProperties;
}) {
  const destination = useContentTarget(children);
  return (
    <Heading {...props} id={destination?.path}>
      {children}
    </Heading>
  );
}
