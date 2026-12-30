import { useLayoutEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ChevronsDownUp,
  ChevronsUpDown,
  Printer,
  Users,
} from "lucide-react";
import type { Adventure } from "../../content/adventures";
import PowerAccordion from "../../components/Accordion/PowerAccordion";
import GMRoller from "../../components/Bestiary/GMRoller";
import "../../components/Bestiary/index.scss";
import "../../components/Accordion/choice.scss";
import useAccordionTarget from "../../utils/useAccordionTarget";
import { AdventureFacts } from "./AdventureFacts";
import "./reader.scss";

interface ReaderProps {
  adventure: Adventure;
  setup?: ReactNode;
  sections: readonly { id: string; title: string; content: ReactNode }[];
}

export function AdventureReader({ adventure, sections, setup }: ReaderProps) {
  const { key, target } = useAccordionTarget();
  const destination = sections.find((section) => section.id === target)?.id;
  const [open, setOpen] = useState(
    () => new Set([destination ?? sections[0].id]),
  );

  function toggle(id: string, expanded: boolean) {
    setOpen((current) => {
      const next = new Set(current);
      if (expanded) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  useLayoutEffect(() => {
    if (!destination) return;
    toggle(destination, true);
    // Native fragment navigation clears focus after the router handles the URL.
    const frame = requestAnimationFrame(() => {
      document
        .getElementById(destination)
        ?.querySelector("button")
        ?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [destination, key]);

  return (
    <main className="adventures adventure-reader">
      <div className="adventure-links">
        <Link className="button button--tertiary" to="/adventures">
          <ArrowLeft size={18} aria-hidden /> Adventures
        </Link>
        <Link className="button button--secondary" to="/pregenerated-heroes">
          <Users size={18} aria-hidden /> Pregenerated Heroes
        </Link>
        <Link
          className="button button--secondary"
          to={`/adventures/${adventure.id}/print`}
          target="_blank"
          rel="noopener"
          title="Open print preview in a new tab"
        >
          <Printer size={18} aria-hidden /> Print Adventure
        </Link>
      </div>
      <h1>{adventure.title}</h1>
      <AdventureFacts adventure={adventure} />
      <div className="adventure-controls">
        {setup}
        <div className="adventure-expansion">
          <button
            type="button"
            className="button button--secondary"
            onClick={() => setOpen(new Set(sections.map((s) => s.id)))}
          >
            <ChevronsUpDown size={17} aria-hidden /> Expand All
          </button>
          <button
            type="button"
            className="button button--tertiary"
            onClick={() => setOpen(new Set())}
          >
            <ChevronsDownUp size={17} aria-hidden /> Collapse All
          </button>
        </div>
      </div>
      {sections.map(({ id, title, content }) => (
        <PowerAccordion
          key={id}
          variant="style"
          id={id}
          title={title}
          expanded={open.has(id)}
          onToggle={(expanded) => toggle(id, expanded)}
          content={<div className="adventure-text">{content}</div>}
        />
      ))}
      <GMRoller />
    </main>
  );
}
