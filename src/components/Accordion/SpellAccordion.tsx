import { forwardRef, useEffect, useId, useState, type JSX } from "react";
import { AbilityHeader } from "../AbilityCard/AbilityHeader";
import "./spell.scss";

interface SpellAccordionProps {
  title: string;
  actType?: string;
  content: JSX.Element;
  open?: boolean;
  stacked?: boolean;
}

const SpellAccordion = forwardRef<HTMLDivElement, SpellAccordionProps>(
  function SpellAccordion({ title, actType, content, open, stacked }, ref) {
    const [expanded, setExpanded] = useState(Boolean(open));
    const panelId = useId();

    useEffect(() => {
      if (open) setExpanded(true);
    }, [open]);

    return (
      <div
        className="power-frame spell-accordion"
        data-type={actType}
        data-stacked={stacked}
      >
        <button
          className="spell-accordion__button"
          type="button"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setExpanded((value) => !value)}
        >
          <AbilityHeader name={title} actType={actType} expanded={expanded} />
        </button>
        <div
          ref={ref}
          id={panelId}
          className="spell-accordion__panel"
          inert={!expanded}
        >
          <div className="spell-accordion__inner">{content}</div>
        </div>
      </div>
    );
  },
);

export default SpellAccordion;
