import React, { useState, useEffect } from "react";
import "./index.scss";

interface DropdownProps {
  items: { label: string; onClick: (label: string) => void }[];
  startLabel: string;
  selected?: string;
  type: string;
}

const Dropdown: React.FC<DropdownProps> = ({
  items,
  startLabel,
  selected,
  type,
}) => {
  const [dropdownLabel, setDropdownLabel] = useState(startLabel);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (selected) setDropdownLabel(selected);
  }, [selected]);

  return (
    <div
      className="dropdown"
      data-type={type}
      onMouseLeave={() => setOpen(false)}
    >
      <div
        className="dropdown-button"
        onClick={() => setOpen((value) => !value)}
      >
        <p>{dropdownLabel}</p>
        <button
          className="dropdown-button__dropdown-arrow"
          data-active={open}
          data-type={type}
        ></button>
      </div>
      <div className="dropdown-content" data-active={open} data-type={type}>
        {items.map((item, index) => (
          <div
            key={index}
            className="dropdown-item"
            onClick={() => {
              setDropdownLabel(item.label);
              item.onClick(item.label);
              setOpen(false);
            }}
          >
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dropdown;
