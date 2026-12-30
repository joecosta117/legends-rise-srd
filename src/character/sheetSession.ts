import { createContext, useContext } from "react";
import type { SessionUser } from "./authClient";

export type SheetMode = "local" | "cloud";

export type SheetSession = {
  status: "pending" | "signedOut" | "signedIn";
  user: SessionUser | null;
  mode: SheetMode | null;
};

export const SheetSessionContext = createContext<SheetSession | null>(null);

export function useSheetSession(): SheetSession {
  const session = useContext(SheetSessionContext);
  if (!session)
    throw new Error(
      "useSheetSession must be used inside a SheetSessionProvider.",
    );
  return session;
}
