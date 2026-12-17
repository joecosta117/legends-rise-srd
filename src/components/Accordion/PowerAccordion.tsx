import { forwardRef, useEffect, useId, useState, type ReactNode } from "react";
import { AbilityHeader } from "../AbilityCard/AbilityHeader";
import "./spell.scss";

interface PowerAccordionProps {
  title: string;
  talent?: boolean;
  prerequisite?: string;
  actType?: string;
  content: ReactNode;
  open?: boolean;
  stacked?: boolean;
}

const PowerAccordion = forwardRef<HTMLDivElement, PowerAccordionProps>(
  function PowerAccordion(
    { title, actType, content, open, stacked, talent, prerequisite },
    ref,
  ) {
    const [expanded, setExpanded] = useState(Boolean(open));
    const panelId = useId();

    useEffect(() => {
      if (open) setExpanded(true);
    }, [open]);

    const button = (
      <button
        className="spell-accordion__button"
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded((value) => !value)}
      >
        <AbilityHeader
          name={title}
          actType={actType}
          expanded={expanded}
          prerequisite={prerequisite}
        />
      </button>
    );

    return (
      <div
        className="power-frame spell-accordion"
        data-talent={talent}
        data-type={actType}
        data-stacked={stacked}
      >
        {talent ? <h3>{button}</h3> : button}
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

export default PowerAccordion;
