import { useCallback, useEffect, useRef, useState } from "react";
import {
  saveDraft,
  saveFailureReason,
  type HeroDraft,
} from "../../character/drafts";
import { ApiError, createSheet, updateSheet } from "../../character/api";
import { useSheetSession, type SheetMode } from "../../character/sheetSession";

export type SaveFeedback = "automatic" | "manual" | "failed" | undefined;
export type SaveErrorKind = "local" | "conflict" | "deleted" | "auth" | "network";

const saveErrorMessages: Record<Exclude<SaveErrorKind, "local">, string> = {
  conflict:
    "Couldn’t save this hero. It changed in another tab or device. Export JSON to keep your changes, then reload.",
  deleted:
    "This hero was deleted on another device. Export JSON or save it as a new copy.",
  auth:
    "Your session expired. Sign in again to save, or export JSON to keep your changes.",
  network:
    "Couldn’t save this hero to your account. Check your connection and retry; export JSON to keep your changes.",
};

type PendingSave = { hero: HeroDraft; manual: boolean };

const pendingSaves = new Set<() => Promise<boolean>>();

export async function flushPendingSaves(): Promise<boolean> {
  const flushes = [...pendingSaves];
  const results = await Promise.all(
    flushes.map((flush) => flush().catch(() => false)),
  );
  return results.every(Boolean);
}

function describeSaveError(error: unknown): SaveErrorKind {
  if (error instanceof ApiError) {
    if (error.status === 412) return "conflict";
    if (error.status === 404) return "deleted";
    if (error.status === 401) return "auth";
  }
  return "network";
}

function keepaliveSave(hero: HeroDraft, etag: string | undefined) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (etag !== undefined) headers["If-Match"] = etag;
  void fetch(`/api/sheets/${encodeURIComponent(hero.id)}`, {
    method: "PUT",
    headers,
    body: JSON.stringify(hero),
    keepalive: true,
    credentials: "same-origin",
  }).catch(() => {});
}

export function useHeroSave() {
  const session = useSheetSession();
  const mode: SheetMode = session.mode === "cloud" ? "cloud" : "local";
  const currentUserId = session.user?.id;

  const [feedback, setFeedback] = useState<SaveFeedback>(undefined);
  const [errorKind, setErrorKind] = useState<SaveErrorKind | undefined>(
    undefined,
  );
  const [reason, setReason] = useState("");

  const modeRef = useRef<SheetMode>(mode);
  modeRef.current = mode;
  const currentUserIdRef = useRef<string | undefined>(currentUserId);
  currentUserIdRef.current = currentUserId;
  const ownerRef = useRef<string | undefined>(undefined);
  if (currentUserId && ownerRef.current === undefined)
    ownerRef.current = currentUserId;

  const generationRef = useRef(0);
  const pendingRef = useRef<PendingSave | undefined>(undefined);
  const sendingRef = useRef<Promise<boolean> | undefined>(undefined);
  const sendTimerRef = useRef<number | undefined>(undefined);
  const feedbackTimerRef = useRef<number | undefined>(undefined);
  const etagMapRef = useRef<Map<string, string>>(new Map());
  const etagUnassignedRef = useRef<string | undefined>(undefined);
  const pumpRef = useRef<() => Promise<boolean>>(() =>
    Promise.resolve(true),
  );
  const flushRef = useRef<() => Promise<boolean>>(() => Promise.resolve(true));
  const invalidateRef = useRef<() => void>(() => {});

  function showFeedback(kind: "automatic" | "manual") {
    window.clearTimeout(feedbackTimerRef.current);
    setFeedback(kind);
    feedbackTimerRef.current = window.setTimeout(
      () => setFeedback(undefined),
      kind === "manual" ? 4000 : 3000,
    );
  }

  function canSend() {
    const active = currentUserIdRef.current;
    return (
      modeRef.current === "cloud" && !!active && active === ownerRef.current
    );
  }

  function etagFor(id: string): string | undefined {
    if (etagUnassignedRef.current !== undefined) {
      etagMapRef.current.set(id, etagUnassignedRef.current);
      etagUnassignedRef.current = undefined;
    }
    return etagMapRef.current.get(id);
  }

  async function runPump(): Promise<boolean> {
    while (pendingRef.current) {
      const attempt = pendingRef.current;
      pendingRef.current = undefined;
      const gen = generationRef.current;
      if (!canSend()) {
        if (gen === generationRef.current) {
          window.clearTimeout(feedbackTimerRef.current);
          setFeedback("failed");
          setErrorKind("auth");
        }
        return false;
      }
      try {
        const etag = etagFor(attempt.hero.id);
        const result =
          etag === undefined
            ? await createSheet(attempt.hero)
            : await updateSheet(attempt.hero.id, attempt.hero, etag);
        if (gen === generationRef.current) {
          etagMapRef.current.set(attempt.hero.id, result.etag);
          etagUnassignedRef.current = undefined;
          setErrorKind(undefined);
          showFeedback(attempt.manual ? "manual" : "automatic");
        }
      } catch (error) {
        if (gen === generationRef.current) {
          if (!pendingRef.current) pendingRef.current = attempt;
          window.clearTimeout(feedbackTimerRef.current);
          setFeedback("failed");
          setErrorKind(describeSaveError(error));
        }
        return false;
      }
    }
    return true;
  }

  function pump(): Promise<boolean> {
    if (sendingRef.current) return sendingRef.current;
    const task = runPump();
    sendingRef.current = task;
    void task.then(
      () => {
        if (sendingRef.current === task) sendingRef.current = undefined;
      },
      () => {
        if (sendingRef.current === task) sendingRef.current = undefined;
      },
    );
    return task;
  }

  function setEtag(etag: string | undefined) {
    etagMapRef.current.clear();
    etagUnassignedRef.current = etag;
  }

  const clear = useCallback(() => {
    window.clearTimeout(sendTimerRef.current);
    window.clearTimeout(feedbackTimerRef.current);
    sendTimerRef.current = undefined;
    feedbackTimerRef.current = undefined;
    pendingRef.current = undefined;
    etagMapRef.current.clear();
    etagUnassignedRef.current = undefined;
    generationRef.current++;
    setFeedback(undefined);
    setErrorKind(undefined);
  }, []);

  function persist(
    hero: HeroDraft,
    previous?: HeroDraft,
    manual = false,
  ): HeroDraft | undefined {
    if (modeRef.current !== "cloud") {
      window.clearTimeout(feedbackTimerRef.current);
      try {
        const saved = saveDraft(hero, previous);
        setErrorKind(undefined);
        setFeedback(manual ? "manual" : "automatic");
        feedbackTimerRef.current = window.setTimeout(
          () => setFeedback(undefined),
          manual ? 4000 : 3000,
        );
        return saved;
      } catch (error) {
        setReason(saveFailureReason(error));
        setErrorKind("local");
        setFeedback("failed");
        return undefined;
      }
    }
    const draft: HeroDraft = { ...hero, modifiedAt: new Date().toISOString() };
    pendingRef.current = { hero: draft, manual };
    window.clearTimeout(sendTimerRef.current);
    sendTimerRef.current = undefined;
    showFeedback(manual ? "manual" : "automatic");
    if (manual) {
      void pump();
    } else {
      sendTimerRef.current = window.setTimeout(() => {
        sendTimerRef.current = undefined;
        void pump();
      }, 400);
    }
    return draft;
  }

  function flush(): Promise<boolean> {
    if (modeRef.current !== "cloud") return Promise.resolve(true);
    window.clearTimeout(sendTimerRef.current);
    sendTimerRef.current = undefined;
    if (!pendingRef.current && !sendingRef.current) return Promise.resolve(true);
    return pump();
  }

  function saveAsCopy(hero: HeroDraft): HeroDraft | undefined {
    if (modeRef.current !== "cloud") return undefined;
    if (!canSend()) {
      window.clearTimeout(feedbackTimerRef.current);
      setFeedback("failed");
      setErrorKind("auth");
      return undefined;
    }
    const clone: HeroDraft = {
      ...hero,
      id: crypto.randomUUID(),
      modifiedAt: new Date().toISOString(),
    };
    const gen = generationRef.current;
    showFeedback("automatic");
    void createSheet(clone).then(
      (result) => {
        if (gen !== generationRef.current) return;
        etagMapRef.current.set(clone.id, result.etag);
        setErrorKind(undefined);
        showFeedback("automatic");
      },
      (error: unknown) => {
        if (gen !== generationRef.current) return;
        window.clearTimeout(feedbackTimerRef.current);
        setFeedback("failed");
        setErrorKind(describeSaveError(error));
      },
    );
    return clone;
  }

  pumpRef.current = pump;
  flushRef.current = flush;
  invalidateRef.current = () => {
    generationRef.current++;
  };

  useEffect(() => {
    const onPageHide = () => {
      if (modeRef.current !== "cloud") return;
      const pending = pendingRef.current;
      if (!pending) return;
      const active = currentUserIdRef.current;
      if (!active || active !== ownerRef.current) return;
      window.clearTimeout(sendTimerRef.current);
      let etag = etagMapRef.current.get(pending.hero.id);
      if (etagUnassignedRef.current !== undefined) {
        etag = etagUnassignedRef.current;
        etagMapRef.current.set(pending.hero.id, etag);
        etagUnassignedRef.current = undefined;
      }
      keepaliveSave(pending.hero, etag);
    };
    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, []);

  useEffect(() => {
    const entry = () => flushRef.current();
    pendingSaves.add(entry);
    return () => {
      pendingSaves.delete(entry);
      window.clearTimeout(sendTimerRef.current);
      window.clearTimeout(feedbackTimerRef.current);
      if (pendingRef.current) void pumpRef.current();
      invalidateRef.current();
    };
  }, []);

  return {
    persist,
    clear,
    setEtag,
    flush,
    saveAsCopy,
    feedback,
    error:
      errorKind === "local"
        ? "Couldn’t save this hero. Your edits are only in this tab. " + reason
        : errorKind
          ? saveErrorMessages[errorKind]
          : "",
    errorKind,
  };
}
