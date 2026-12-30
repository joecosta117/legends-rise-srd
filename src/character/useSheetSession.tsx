import { useEffect, useState, type ReactElement, type ReactNode } from "react";
import { fetchSession, type SessionUser } from "./authClient";
import {
  SheetSessionContext,
  type SheetMode,
  type SheetSession,
} from "./sheetSession";

// The hook lives in sheetSession.ts so this component file only exports components
// (keeps react-refresh/only-export-components happy).
export type { SheetMode, SheetSession } from "./sheetSession";

export function SheetSessionProvider({
  children,
}: {
  children: ReactNode;
}): ReactElement {
  const [status, setStatus] =
    useState<SheetSession["status"]>("pending");
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetchSession()
      .then((session) => {
        if (cancelled) return;
        if (!session) {
          setUser(null);
          setStatus("signedOut");
          return;
        }
        setUser(session.user);
        setStatus("signedIn");
      })
      .catch(() => {
        if (cancelled) return;
        setUser(null);
        setStatus("signedOut");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const mode: SheetMode | null =
    status === "pending" ? null : status === "signedIn" ? "cloud" : "local";
  const session: SheetSession = {
    status,
    user,
    mode,
  };

  return (
    <SheetSessionContext.Provider value={session}>
      {children}
    </SheetSessionContext.Provider>
  );
}
