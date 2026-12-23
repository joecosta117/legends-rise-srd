import { Fragment, useId, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import "./index.scss";

interface DropdownProps {
  items: {
    heading?: string;
    label: string;
    onClick: (label: string) => void;
  }[];
  startLabel: string;
  selected?: string;
  disabled?: boolean;
  type: string;
  label?: string;
}

export default function Dropdown({
  items,
  startLabel,
  selected,
  disabled,
  type,
  label,
}: DropdownProps) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [choice, setChoice] = useState(startLabel);
  const [open, setOpen] = useState(false);
  const value = selected || choice;
  const display = (text: string) => (label && text === "-" ? "All" : text);

  useLayoutEffect(() => {
    const button = trigger.current;
    const list = menu.current;
    if (!open || !button || !list || !button.closest(".hero-editor, .sheet"))
      return;
    const viewport = window.visualViewport;
    const header = document.getElementById("nav");
    const position = () => {
      const rect = button.getBoundingClientRect();
      const top = viewport?.offsetTop ?? 0;
      const bottom = top + (viewport?.height ?? window.innerHeight);
      // Reserve the fixed navigation bar even when scrolling has hidden it.
      const above = rect.top - top - (header?.offsetHeight ?? 0) - 12;
      const below = bottom - rect.bottom - 12;
      const up = below < Math.min(340, list.scrollHeight + 2) && above > below;
      list.style.bottom = up ? rect.height + 4 + "px" : "";
      list.style.maxHeight =
        Math.max(0, Math.min(340, up ? above : below)) + "px";
    };
    position();
    list.scrollTop = 0;
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position);
    viewport?.addEventListener("resize", position);
    viewport?.addEventListener("scroll", position);
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position);
      viewport?.removeEventListener("resize", position);
      viewport?.removeEventListener("scroll", position);
    };
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <div
      className="dropdown"
      data-type={type}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          close();
        }
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        const options = menu.current?.querySelectorAll("button");
        if (!options?.length) return;
        const index = Array.from(options).findIndex(
          (option) => option === event.target,
        );
        const next =
          event.key === "ArrowDown"
            ? index + 1
            : index <= 0
              ? options.length - 1
              : index - 1;
        setOpen(true);
        requestAnimationFrame(() => options[next % options.length].focus());
      }}
    >
      {label && (
        <label className="field-label" htmlFor={id}>
          {label}
        </label>
      )}
      <button
        id={id}
        disabled={disabled}
        ref={trigger}
        type="button"
        className="field-control dropdown-button"
        aria-label={
          label || value !== startLabel
            ? `${label || startLabel}, ${display(value)}`
            : startLabel
        }
        aria-expanded={open}
        aria-controls={id + "-items"}
        onClick={(event) => {
          event.currentTarget.focus();
          setOpen(!open);
        }}
      >
        {display(value)}
        <ChevronDown size={18} aria-hidden="true" />
      </button>
      <div
        ref={menu}
        id={id + "-items"}
        className="dropdown-content"
        hidden={!open}
      >
        {items.map((item) => (
          <Fragment key={item.label}>
            {item.heading && (
              <div className="dropdown-heading" role="heading" aria-level={2}>
                {item.heading}
              </div>
            )}
            <button
              type="button"
              className="dropdown-item"
              aria-pressed={display(item.label) === display(value)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                setChoice(item.label);
                close();
                item.onClick(item.label);
              }}
            >
              {display(item.label)}
            </button>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
