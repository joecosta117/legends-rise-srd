import SegmentedTabs from "../Navigation/SegmentedTabs";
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
    <SegmentedTabs
      label={name}
      ref={tabs}
      options={[
        {
          label: name + " Details",
          selected: section === "details",
          onSelect: () => onChange("details"),
        },
        {
          label: name + " Talents",
          selected: section === "talents",
          onSelect: () => onChange("talents"),
        },
        ...(reference
          ? [
              {
                label: reference,
                selected: section === "reference",
                onSelect: () => onChange("reference"),
              },
            ]
          : []),
      ]}
    />
  );
}
