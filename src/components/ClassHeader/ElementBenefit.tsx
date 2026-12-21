import { useContext, type ReactNode } from "react";
import { SummonElement } from "./grantContext";

// Keep the whole list in the book and editor. A sheet can show its chosen entry.
export function ElementBenefit({
  element,
  children,
}: {
  element: string;
  children: ReactNode;
}) {
  const chosen = useContext(SummonElement);
  return !chosen || chosen === element ? <li>{children}</li> : null;
}
