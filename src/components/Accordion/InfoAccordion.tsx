import type { ReactNode } from "react";
import PowerAccordion from "./PowerAccordion";
import "./choice.scss";

interface InfoAccordionProps {
  title: string;
  content: ReactNode;
}

export function InfoAccordion({ title, content }: InfoAccordionProps) {
  return (
    <PowerAccordion
      variant="info"
      title={title}
      content={
        <div className="choice-body">
          {typeof content === "string" ? <p>{content}</p> : content}
        </div>
      }
    />
  );
}
