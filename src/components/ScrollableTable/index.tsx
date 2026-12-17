import type { ReactNode } from "react";
import "./index.scss";

interface ScrollableTableProps {
  label: string;
  className?: string;
  children: ReactNode;
}

export default function ScrollableTable({
  label,
  className,
  children,
}: ScrollableTableProps) {
  return (
    <div
      className={className ? `table-scroll ${className}` : "table-scroll"}
      role="region"
      aria-label={label}
      tabIndex={0}
    >
      <table>{children}</table>
    </div>
  );
}
