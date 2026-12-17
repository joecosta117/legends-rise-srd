import { useState, type ReactElement, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { ContentScope } from "../../utils/contentTarget";
import {
  collectionId,
  useCollectionTarget,
} from "../../utils/useCollectionTarget";
import SegmentedTabs from "../Navigation/SegmentedTabs";

type Section = { label: string; children: ReactNode };

export function EquipmentTab({ children }: Section) {
  return <div>{children}</div>;
}

type TabsProps = {
  label: string;
  children: ReactElement<Section>[];
};

export function EquipmentTabs(props: TabsProps) {
  const { key } = useLocation();
  const target = useCollectionTarget();
  // Manual selection lasts for this visit only, even when returning via Back.
  return <Sections key={key + ":" + target} {...props} target={target} />;
}

function Sections({ label, children, target }: TabsProps & { target: string }) {
  const [path, select] = useState(target.split("/")[0]);
  const sections = children.map((tab) => ({
    tab,
    label: tab.props.label,
    path: collectionId(tab.props.label),
  }));
  const active =
    sections.find((section) => section.path === path) ?? sections[0];
  return (
    <>
      <SegmentedTabs
        label={label}
        options={sections.map((section) => ({
          label: section.label,
          selected: active === section,
          onSelect: () => select(section.path),
        }))}
      />
      <ContentScope.Provider
        key={active.path}
        value={{ path: active.path, target }}
      >
        {active.tab}
      </ContentScope.Provider>
    </>
  );
}
