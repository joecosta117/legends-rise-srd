import {
  contentDestination,
  ContentScope,
  useContentTarget,
} from "../../utils/contentTarget";
import { forwardRef, useEffect, useId, useState, type ReactNode } from "react";
import { AbilityHeader } from "../AbilityCard/AbilityHeader";
import { AbilityContext } from "../AbilityCard/context";
import { cardHeading } from "../AbilityCard/fields";
import "./spell.scss";

interface PowerAccordionProps {
  id?: string;
  target?: string;
  title: string;
  variant?: "talent" | "subclass" | "info" | "style";
  subtitle?: string;
  prerequisite?: string;
  actType?: string;
  content: ReactNode;
  headerAction?: ReactNode;
  footer?: ReactNode;
  open?: boolean;
  /** Controlled expansion for collections with bulk controls. */
  expanded?: boolean;
  lazy?: boolean;
  onToggle?: (expanded: boolean) => void;
  stacked?: boolean;
}

const PowerAccordion = forwardRef<HTMLDivElement, PowerAccordionProps>(
  function PowerAccordion(
    {
      id,
      target,
      title,
      actType,
      content,
      headerAction,
      footer,
      open,
      expanded: controlled,
      stacked,
      lazy,
      onToggle,
      variant,
      subtitle,
      prerequisite,
    },
    ref,
  ) {
    const nested = useContentTarget(title);
    const destination =
      id && target !== undefined ? contentDestination(id, target) : nested;
    const initiallyOpen = Boolean(open || destination?.open);
    const [localOpen, setExpanded] = useState(initiallyOpen);
    const expanded = controlled ?? localOpen;
    const [visited, setVisited] = useState(initiallyOpen);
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
          if (controlled === undefined) setExpanded(!expanded);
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

    const body = actType ? (
      <AbilityContext.Provider
        value={{
          name: cardHeading(title, actType).title ?? title,
          actType,
          details: prerequisite ? () => [prerequisite] : undefined,
        }}
      >
        {content}
      </AbilityContext.Provider>
    ) : (
      content
    );

    return (
      <div
        id={id ?? destination?.path}
        className="power-frame spell-accordion"
        data-selection={footer ? true : undefined}
        data-talent={variant === "talent" || undefined}
        data-subclass={variant === "subclass" || undefined}
        data-style={variant === "style" || undefined}
        data-info={variant === "info" || undefined}
        data-type={actType}
        data-stacked={stacked}
      >
        {variant ? (
          <Heading>
            {button}
            {headerAction}
          </Heading>
        ) : (
          <>
            {button}
            {headerAction}
          </>
        )}
        <div
          ref={ref}
          id={panelId}
          className="spell-accordion__panel"
          inert={!expanded}
        >
          <div className="spell-accordion__inner">
            {(!lazy || visited || expanded) &&
              (destination ? (
                <ContentScope.Provider value={destination}>
                  {body}
                </ContentScope.Provider>
              ) : (
                body
              ))}
          </div>
        </div>
        {footer && <div className="selection-footer">{footer}</div>}
      </div>
    );
  },
);

export default PowerAccordion;
