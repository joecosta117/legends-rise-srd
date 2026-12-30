import { useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { fetchSession, type SessionUser } from "./authClient";
import { migrateLocalDrafts } from "./importLocal";
import {
  SheetSessionContext,
  type ImportState,
  type SheetMode,
  type SheetSession,
} from "./sheetSession";

// The hook lives in sheetSession.ts so this component file only exports components
// (keeps react-refresh/only-export-components happy).
export type { ImportState, SheetMode, SheetSession } from "./sheetSession";

export function SheetSessionProvider({
  children,
}: {
  children: ReactNode;
}): ReactElement {
  const [status, setStatus] =
    useState<SheetSession["status"]>("pending");
  const [user, setUser] = useState<SessionUser | null>(null);
  const [importState, setImportState] = useState<ImportState>({
    status: "idle",
    imported: 0,
    failed: 0,
  });
  const mounted = useRef(true);
  const statusRef = useRef(status);
  statusRef.current = status;

  useEffect(() => {
    mounted.current = true;
    let cancelled = false;
    const finishImport = (result: { imported: number; failed: number }) => {
      if (cancelled || !mounted.current) return;
      setImportState({
        status: "done",
        imported: result.imported,
        failed: result.failed,
      });
    };
    void fetchSession()
      .then((session) => {
        if (cancelled || !mounted.current) return;
        if (!session) {
          setUser(null);
          setStatus("signedOut");
          return;
        }
        setUser(session.user);
        setStatus("signedIn");
        setImportState({ status: "running", imported: 0, failed: 0 });
        void migrateLocalDrafts().then(finishImport);
      })
      .catch(() => {
        if (cancelled || !mounted.current) return;
        setUser(null);
        setStatus("signedOut");
      });
    return () => {
      cancelled = true;
      mounted.current = false;
    };
  }, []);

  function retryImport() {
    if (statusRef.current !== "signedIn") return;
    setImportState({ status: "running", imported: 0, failed: 0 });
    void migrateLocalDrafts().then((result) => {
      if (!mounted.current || statusRef.current !== "signedIn") return;
      setImportState({
        status: "done",
        imported: result.imported,
        failed: result.failed,
      });
    });
  }

  const mode: SheetMode | null =
    status === "pending" ? null : status === "signedIn" ? "cloud" : "local";
  const ready =
    status === "signedOut" ||
    (status === "signedIn" && importState.status === "done");
  const session: SheetSession = {
    status,
    user,
    mode,
    ready,
    importState,
    retryImport,
  };

  return (
    <SheetSessionContext.Provider value={session}>
      {children}
    </SheetSessionContext.Provider>
  );
}
