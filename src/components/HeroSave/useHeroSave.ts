import { useCallback, useEffect, useRef, useState } from "react";
import {
  saveDraft,
  saveFailureReason,
  type HeroDraft,
} from "../../character/drafts";
import { ApiError, createSheet, updateSheet } from "../../character/api";
import { useSheetSession, type SheetMode } from "../../character/sheetSession";

export type SaveStatus = "editing" | "saving" | "saved" | "failed";
export type SaveErrorKind = "local" | "deleted" | "auth" | "network";

const saveErrorMessages: Record<Exclude<SaveErrorKind, "local">, string> = {
  deleted:
    "This hero was deleted on another device. Export JSON or save it as a new copy.",
  auth:
    "Your session expired. Sign in again to save, or export JSON to keep your changes.",
  network:
    "Couldn’t save this hero to your account. Check your connection and retry; export JSON to keep your changes.",
};

function describeSaveError(error: unknown): Exclude<SaveErrorKind, "local"> {
  if (error instanceof ApiError) {
    if (error.status === 401) return "auth";
    if (error.status === 404) return "deleted";
  }
  return "network";
}

export function useHeroSave(accountId?: string) {
  const session = useSheetSession();
  const mode: SheetMode = session.mode === "cloud" ? "cloud" : "local";
  const activeAccount = accountId ?? session.user?.id;

  const [status, setStatus] = useState<SaveStatus>("editing");
  const [errorKind, setErrorKind] = useState<SaveErrorKind | undefined>(
    undefined,
  );
  const [error, setError] = useState("");

  const sessionRef = useRef(session);
  sessionRef.current = session;
  const modeRef = useRef<SheetMode>(mode);
  modeRef.current = mode;
  const accountRef = useRef<string | undefined>(activeAccount);
  accountRef.current = activeAccount;
  const ownerRef = useRef<string | undefined>(undefined);
  if (activeAccount && ownerRef.current === undefined)
    ownerRef.current = activeAccount;

  const lifecycleRef = useRef({});
  const editRef = useRef({});
  const requestRef = useRef<object | undefined>(undefined);

  function canSend() {
    const account = accountRef.current;
    return (
      modeRef.current === "cloud" &&
      !!account &&
      account === ownerRef.current &&
      sessionRef.current.user?.id === account
    );
  }

  function localSave(
    next: HeroDraft,
    previous?: HeroDraft,
  ): HeroDraft | undefined {
    try {
      const saved = saveDraft(next, previous);
      setErrorKind(undefined);
      setError("");
      setStatus("saved");
      return saved;
    } catch (failure) {
      setErrorKind("local");
      setError(
        "Couldn’t save this hero. Your edits are only in this tab. " +
          saveFailureReason(failure),
      );
      setStatus("failed");
      return undefined;
    }
  }

  function edit(next: HeroDraft, previous?: HeroDraft): HeroDraft | undefined {
    if (modeRef.current !== "cloud") return localSave(next, previous);
    editRef.current = {};
    setStatus("editing");
    setErrorKind(undefined);
    setError("");
    return next;
  }

  async function save(
    next: HeroDraft,
    previous?: HeroDraft,
  ): Promise<HeroDraft | undefined> {
    if (modeRef.current !== "cloud") return localSave(next, previous);
    if (!canSend()) {
      setStatus("failed");
      setErrorKind("auth");
      setError(saveErrorMessages.auth);
      return undefined;
    }
    const account = accountRef.current!;
    const lifecycle = lifecycleRef.current;
    const editToken = editRef.current;
    const request = {};
    requestRef.current = request;
    const current = () =>
      lifecycle === lifecycleRef.current && request === requestRef.current;
    setStatus("saving");
    setErrorKind(undefined);
    setError("");
    const now = new Date().toISOString();
    const draft: HeroDraft = {
      ...next,
      ...(previous ? { id: previous.id } : {}),
      modifiedAt: now,
    };
    try {
      const result = previous
        ? await updateSheet(previous.id, draft, account)
        : await createSheet(draft, account);
      const saved: HeroDraft = {
        ...(result.draft ?? draft),
        id: result.id,
        modifiedAt: now,
      };
      if (current()) {
        setStatus(editToken === editRef.current ? "saved" : "editing");
        setErrorKind(undefined);
        setError("");
      }
      return saved;
    } catch (failure) {
      if (current()) {
        const kind = describeSaveError(failure);
        setStatus("failed");
        setErrorKind(kind);
        setError(saveErrorMessages[kind]);
      }
      return undefined;
    }
  }

  const clear = useCallback(() => {
    lifecycleRef.current = {};
    editRef.current = {};
    requestRef.current = undefined;
    setStatus("editing");
    setErrorKind(undefined);
    setError("");
  }, []);

  useEffect(
    () => () => {
      lifecycleRef.current = {};
      requestRef.current = undefined;
    },
    [],
  );

  return {
    edit,
    save,
    clear,
    status,
    error,
    errorKind,
  };
}
