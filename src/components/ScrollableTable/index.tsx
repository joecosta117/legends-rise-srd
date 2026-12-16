import type { ReactNode } from "react";
import "./index.scss";

interface ScrollableTableProps {
  label: string;
  children: ReactNode;
}

export default function ScrollableTable({
  label,
  children,
}: ScrollableTableProps) {
  return (
    <div className="table-scroll" role="region" aria-label={label} tabIndex={0}>
      <table>{children}</table>
    </div>
  );
}
