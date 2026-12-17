import type { ReactNode } from "react";
import PowerAccordion from "./PowerAccordion";
import "./choice.scss";

interface InfoAccordionProps {
  title: string;
  stacked?: boolean;
  content: ReactNode;
}

export function InfoAccordion({ title, content, stacked }: InfoAccordionProps) {
  return (
    <PowerAccordion
      variant="info"
      stacked={stacked}
      title={title}
      content={
        <div className="choice-body">
          {typeof content === "string" ? <p>{content}</p> : content}
        </div>
      }
    />
  );
}
