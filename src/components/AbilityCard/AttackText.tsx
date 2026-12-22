import type { ReactNode } from "react";

// Mark the attack portion of a prose feature that also has unrelated rules.
export function AttackText({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
