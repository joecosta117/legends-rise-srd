import type { ReactNode } from "react";
import PowerAccordion from "./PowerAccordion";
import "./choice.scss";

interface TalentProps {
  title: string;
  actType?: string;
  prerequisite?: string;
  children: ReactNode;
}

export function TalentAccordion({
  title,
  actType,
  prerequisite,
  children,
}: TalentProps) {
  return (
    <PowerAccordion
      variant="talent"
      stacked
      title={title}
      actType={actType}
      prerequisite={prerequisite}
      content={
        actType ? children : <div className="choice-body">{children}</div>
      }
    />
  );
}
