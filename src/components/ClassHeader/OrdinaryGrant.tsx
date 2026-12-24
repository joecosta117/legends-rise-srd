import { useContext, type ReactNode } from "react";
import { DualClassGrant } from "./grantContext";

// Keep unchanged rules and links in the published body shared by both versions.
export function OrdinaryGrant({
  children,
  limited,
}: {
  children: ReactNode;
  limited?: ReactNode;
}) {
  return useContext(DualClassGrant) ? (limited ?? null) : children;
}
