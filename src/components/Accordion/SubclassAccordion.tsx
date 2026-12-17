import type { ReactNode } from "react";
import PowerAccordion from "./PowerAccordion";
import "./choice.scss";

interface SubclassProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function SubclassAccordion({
  title,
  subtitle,
  children,
}: SubclassProps) {
  return (
    <PowerAccordion
      variant="subclass"
      stacked
      title={title}
      subtitle={subtitle}
      content={<div className="choice-body">{children}</div>}
    />
  );
}
