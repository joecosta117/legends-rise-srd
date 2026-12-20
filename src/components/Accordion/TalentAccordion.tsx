import { useContext, type ReactNode } from "react";
import { ContentScope } from "../../utils/contentTarget";
import PowerAccordion from "./PowerAccordion";
import "./choice.scss";

interface TalentProps {
  anchor?: string;
  title: string;
  actType?: string;
  prerequisite?: string;
  children: ReactNode;
}

export function TalentAccordion({
  anchor,
  title,
  actType,
  prerequisite,
  children,
}: TalentProps) {
  const scope = useContext(ContentScope);
  return (
    <PowerAccordion
      id={anchor}
      target={scope?.target}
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
