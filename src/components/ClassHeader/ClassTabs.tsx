import { useLayoutEffect, useRef } from "react";

export type ClassSection = "details" | "talents" | "reference";

interface ClassTabsProps {
  name: string;
  reference?: string;
  section: ClassSection;
  onChange: (section: ClassSection) => void;
}

export function ClassTabs({
  name,
  section,
  onChange,
  reference,
}: ClassTabsProps) {
  const tabs = useRef<HTMLDivElement>(null);
  const previous = useRef(section);

  useLayoutEffect(() => {
    if (previous.current === section) return;
    previous.current = section;
    const row = tabs.current;
    // A contextual control leaves the DOM when its destination opens.
    if (row && !row.contains(document.activeElement)) {
      row.focus({ preventScroll: true });
      row.scrollIntoView({ block: "start" });
    }
  }, [section]);

  return (
    <div className="tab-items class-sections" ref={tabs} tabIndex={-1}>
      <button
        type="button"
        className="tab-items__tab"
        data-selected={section === "details"}
        aria-pressed={section === "details"}
        onClick={() => onChange("details")}
      >
        {name} Details
      </button>
      <div className="tab-items__divider">|</div>
      <button
        type="button"
        className="tab-items__tab"
        data-selected={section === "talents"}
        aria-pressed={section === "talents"}
        onClick={() => onChange("talents")}
      >
        {name} Talents
      </button>
      {reference && (
        <>
          <div className="tab-items__divider">|</div>
          <button
            type="button"
            className="tab-items__tab"
            data-selected={section === "reference"}
            aria-pressed={section === "reference"}
            onClick={() => onChange("reference")}
          >
            {reference}
          </button>
        </>
      )}
    </div>
  );
}
