import type { Ref } from "react";
import "./sections.scss";

export default function SegmentedTabs({
  label,
  options,
  ref,
}: {
  label: string;
  options: { label: string; selected: boolean; onSelect: () => void }[];
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <div
      className="segments"
      role="group"
      aria-label={label}
      ref={ref}
      tabIndex={-1}
    >
      {options.map(({ label, selected, onSelect }) => (
        <button
          type="button"
          key={label}
          aria-pressed={selected}
          onClick={onSelect}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
