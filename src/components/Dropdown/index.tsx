import { Fragment, useId, useRef, useState } from "react";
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
  type: string;
  label?: string;
}

export default function Dropdown({
  items,
  startLabel,
  selected,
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

  function close() {
    setOpen(false);
    trigger.current?.focus();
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
