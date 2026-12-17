import { forwardRef, useEffect, useId, useState, type ReactNode } from "react";
import { AbilityHeader } from "../AbilityCard/AbilityHeader";
import "./spell.scss";

interface PowerAccordionProps {
  id?: string;
  title: string;
  variant?: "talent" | "subclass" | "info" | "style";
  subtitle?: string;
  prerequisite?: string;
  actType?: string;
  content: ReactNode;
  open?: boolean;
  lazy?: boolean;
  onToggle?: (expanded: boolean) => void;
  stacked?: boolean;
}

const PowerAccordion = forwardRef<HTMLDivElement, PowerAccordionProps>(
  function PowerAccordion(
    {
      id,
      title,
      actType,
      content,
      open,
      stacked,
      lazy,
      onToggle,
      variant,
      subtitle,
      prerequisite,
    },
    ref,
  ) {
    const [expanded, setExpanded] = useState(Boolean(open));
    const [visited, setVisited] = useState(Boolean(open));
    const panelId = useId();

    useEffect(() => {
      if (open) {
        setExpanded(true);
        setVisited(true);
      }
    }, [open]);

    const Heading =
      variant === "style" ? "h2" : variant === "talent" ? "h3" : "h4";
    const button = (
      <button
        className="spell-accordion__button"
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => {
          if (lazy) setVisited(true);
          setExpanded(!expanded);
          onToggle?.(!expanded);
        }}
      >
        <AbilityHeader
          name={title}
          actType={actType}
          expanded={expanded}
          prerequisite={prerequisite}
          subtitle={subtitle}
        />
      </button>
    );

    return (
      <div
        id={id}
        className="power-frame spell-accordion"
        data-talent={variant === "talent" || undefined}
        data-subclass={variant === "subclass" || undefined}
        data-style={variant === "style" || undefined}
        data-info={variant === "info" || undefined}
        data-type={actType}
        data-stacked={stacked}
      >
        {variant ? <Heading>{button}</Heading> : button}
        <div
          ref={ref}
          id={panelId}
          className="spell-accordion__panel"
          inert={!expanded}
        >
          <div className="spell-accordion__inner">
            {(!lazy || visited) && content}
          </div>
        </div>
      </div>
    );
  },
);

export default PowerAccordion;
