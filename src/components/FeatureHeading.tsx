import type { CSSProperties } from "react";
import { useContentTarget } from "../utils/contentTarget";

export function FeatureHeading({
  as: Heading,
  children,
  ...props
}: {
  as: "h3" | "h4" | "h5" | "h6" | "b";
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
