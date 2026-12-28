import { StaticTooltips, tooltipLabels } from "./labels";
import { Info } from "lucide-react";
import React, { useState, useEffect, useRef, useId, JSX } from "react";
import "./index.scss";
import { Portal } from "../Portal";

interface TooltipProps {
  infoLabel?: string;
  text?: string;
  tooltipText?: string;
  preset?: string;
}

const Tooltip: React.FC<TooltipProps> = (props) => {
  if (React.useContext(StaticTooltips)) {
    const { preset, text, infoLabel } = props;
    return (preset && tooltipLabels[preset]) || text || infoLabel || null;
  }
  return <InteractiveTooltip {...props} />;
};

const InteractiveTooltip: React.FC<TooltipProps> = ({
  text,
  tooltipText,
  preset,
  infoLabel,
}) => {
  const [visible, setVisible] = useState(false);
  const [initText, setInitText] = useState<string | JSX.Element>(text || "");
  const [toolText, setToolText] = useState<string | JSX.Element>(
    tooltipText || "",
  );
  const tooltipId = useId();
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const showToolTip = () => setVisible(true);
  const hideToolTip = () => setVisible(false);

  useEffect(() => {
    if (preset) {
      if (typeof tooltipLabels[preset] === "string")
        setInitText(tooltipLabels[preset]);
      switch (preset) {
        case "shaken":
          setToolText("Half or less than maximum hit points");
          break;
        case "shakenVal":
          setToolText("Half maximum hit points");
          break;
        case "regen":
          setToolText("Heal stated amount at the start of each of your turns");
          break;
        case "heal":
          setToolText("Regain stated amount of hit points");
          break;
        case "heals":
          setToolText("Regain stated amount of hit points");
          break;
        case "night":
          setToolText(
            "You can see in mundane darkness, but not magical darkness",
          );
          break;
        case "blind":
          setToolText(
            "You can sense your environment perfectly without sight.",
          );
          break;
      }
    }
  }, [preset]);

  useEffect(() => {
    const trigger = triggerRef.current;
    const tooltip = tooltipRef.current;
    if (!visible || !trigger || !tooltip) return;

    const position = () => {
      const anchor = trigger.getBoundingClientRect();
      const { width, height } = tooltip.getBoundingClientRect();
      const viewport = document.documentElement;
      const inset = 10;
      const center = anchor.left + (anchor.width - width) / 2;
      const maxLeft = viewport.clientWidth - width - inset;
      const maxTop = viewport.clientHeight - height - inset;
      const gap = 8;
      const below = anchor.bottom + gap <= maxTop;
      const top = below ? anchor.bottom + gap : anchor.top - height - gap;
      const left = Math.max(inset, Math.min(center, maxLeft));
      const pointerX = anchor.left + anchor.width / 2 - left;

      tooltip.dataset.placement = below ? "below" : "above";
      tooltip.style.setProperty("--pointer-x", pointerX + "px");
      tooltip.style.left = left + "px";
      tooltip.style.top = Math.max(inset, Math.min(top, maxTop)) + "px";
      tooltip.style.visibility = "visible";
    };

    position();
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
    };
  }, [visible, toolText]);

  return (
    <span
      ref={triggerRef}
      className="tooltip-container"
      tabIndex={infoLabel ? undefined : 0}
      aria-describedby={!infoLabel && visible ? tooltipId : undefined}
      onFocus={showToolTip}
      onBlur={hideToolTip}
      onKeyDown={(event) => {
        if (event.key === "Escape") hideToolTip();
      }}
      onMouseEnter={showToolTip}
      onMouseLeave={hideToolTip}
      onTouchStart={showToolTip}
      onTouchEnd={infoLabel ? undefined : hideToolTip}
      onTouchCancel={hideToolTip}
    >
      {infoLabel ? (
        <button
          type="button"
          className="tooltip-info"
          aria-label={infoLabel}
          aria-describedby={visible ? tooltipId : undefined}
          onClick={(event) => {
            event.currentTarget.focus();
            showToolTip();
          }}
        >
          <Info size={16} aria-hidden="true" />
        </button>
      ) : (
        <span className="initial-text">{initText}</span>
      )}
      {visible && (
        <Portal>
          <div
            ref={tooltipRef}
            id={tooltipId}
            role="tooltip"
            className="tooltip"
          >
            <div className="tooltip__content">
              {infoLabel && (
                <>
                  <strong>{infoLabel}</strong>
                  <br />
                </>
              )}
              {toolText}
            </div>
          </div>
        </Portal>
      )}
    </span>
  );
};

export default Tooltip;
