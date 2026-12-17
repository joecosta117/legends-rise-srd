import type { ReactNode } from "react";
import "./index.scss";

interface ScrollableTableProps {
  id?: string;
  label: string;
  className?: string;
  children: ReactNode;
}

export default function ScrollableTable({
  id,
  label,
  className,
  children,
}: ScrollableTableProps) {
  return (
    <div
      className={className ? `table-scroll ${className}` : "table-scroll"}
      id={id}
      role="region"
      aria-label={label}
      tabIndex={0}
    >
      <table>{children}</table>
    </div>
  );
}
