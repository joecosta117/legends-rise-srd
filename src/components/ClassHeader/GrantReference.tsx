import { useContext, type ReactNode } from "react";
import { GrantContext } from "./grantContext";

export function GrantReference({ children }: { children: ReactNode }) {
  const name = useContext(GrantContext);
  return name ? (
    <>
      <b>{name}</b>.
    </>
  ) : (
    children
  );
}
