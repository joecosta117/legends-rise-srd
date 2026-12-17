import { contentDestination } from "../../utils/contentTarget";
import { useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import PowerAccordion from "./PowerAccordion";
import "./choice.scss";

interface InfoAccordionProps {
  id?: string;
  title: string;
  stacked?: boolean;
  content: ReactNode;
}

export function InfoAccordion({
  id,
  title,
  content,
  stacked,
}: InfoAccordionProps) {
  const { key, hash } = useLocation();
  const target = hash.slice(1).toLowerCase();
  return (
    <PowerAccordion
      id={id}
      target={id ? target : undefined}
      key={id && contentDestination(id, target).open ? key + hash : id}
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
