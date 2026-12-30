import { act, createElement, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  flushPendingSaves,
  useHeroSave,
} from "../../components/HeroSave/useHeroSave";
import type { SessionUser } from "../authClient";
import type { HeroDraft } from "../drafts";
import { SheetSessionContext, type SheetSession } from "../sheetSession";
import { heroKey, makeDraft } from "./fixtures";
import { jsonResponse, stubFetch } from "./fetchStub";
import {
  actAndSettle,
  renderHook,
  type RenderHookResult,
} from "./renderHook";

type SaveHook = ReturnType<typeof useHeroSave>;

const openHooks: RenderHookResult<SaveHook>[] = [];

function sessionUser(id: string): SessionUser {
  return { id, name: id, email: `${id}@example.com` };
}

function makeSession(mode: "local" | "cloud", userId?: string): SheetSession {
  const signedIn = mode === "cloud" && userId !== undefined;
  return {
    status: signedIn ? "signedIn" : "signedOut",
    user: signedIn ? sessionUser(userId) : null,
    mode,
    ready: true,
    importState: { status: "idle", imported: 0, failed: 0 },
    retryImport: () => {},
  };
}

async function mountSave(initial: SheetSession) {
  let current = initial;
  const Wrapper = ({ children }: { children: ReactNode }) =>
    createElement(SheetSessionContext.Provider, { value: current }, children);
  const handle = await renderHook(() => useHeroSave(), { wrapper: Wrapper });
  openHooks.push(handle);
  return {
    result: handle.result,
    setSession: async (next: SheetSession) => {
      current = next;
      await handle.rerender();
    },
    unmount: async () => {
      const index = openHooks.indexOf(handle);
      if (index >= 0) openHooks.splice(index, 1);
      await handle.unmount();
    },
  };
}

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

function headersOf(init?: RequestInit) {
  return (init?.headers ?? {}) as Record<string, string>;
}

const cloud = (userId = "user-a") => makeSession("cloud", userId);

afterEach(async () => {
  for (const handle of openHooks.splice(0)) {
    await handle.unmount();
  }
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("useHeroSave local mode", () => {
  it("saves synchronously through drafts.ts and reports automatic/manual feedback", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
    const { mock } = stubFetch(() => jsonResponse({}));
    const mount = await mountSave(makeSession("local"));
    const draft = makeDraft({ id: "local-1", name: "Local" });

    let saved: HeroDraft | undefined;
    await actAndSettle(() => {
      saved = mount.result.current.persist(draft);
    });
    expect(saved).toMatchObject({
      id: "local-1",
      name: "Local",
      modifiedAt: "2026-01-01T00:00:00.000Z",
    });
    expect(JSON.parse(localStorage.getItem(heroKey("local-1"))!)).toEqual(
      saved,
    );
    expect(mount.result.current.feedback).toBe("automatic");
    expect(mount.result.current.errorKind).toBeUndefined();
    expect(mount.result.current.error).toBe("");
    await advance(3000);
    expect(mount.result.current.feedback).toBeUndefined();

    await actAndSettle(() => {
      saved = mount.result.current.persist(
        { ...saved!, name: "Renamed" },
        saved,
        true,
      );
    });
    expect(mount.result.current.feedback).toBe("manual");
    expect(mount.result.current.errorKind).toBeUndefined();
    expect(JSON.parse(localStorage.getItem(heroKey("local-1"))!).name).toBe(
      "Renamed",
    );
    await advance(4000);
    expect(mount.result.current.feedback).toBeUndefined();
    expect(mock).not.toHaveBeenCalled();
  });

  it("reports stale local copies and storage quota failures", async () => {
    vi.useFakeTimers();
    const mount = await mountSave(makeSession("local"));
    const draft = makeDraft({ id: "local-2", name: "Stored" });
    let saved: HeroDraft | undefined;
    await actAndSettle(() => {
      saved = mount.result.current.persist(draft);
    });

    let stale: HeroDraft | undefined;
    await actAndSettle(() => {
      stale = mount.result.current.persist(
        { ...draft, name: "Edited elsewhere" },
        { ...saved!, name: "Different previous" },
      );
    });
    expect(stale).toBeUndefined();
    expect(mount.result.current.feedback).toBe("failed");
    expect(mount.result.current.errorKind).toBe("local");
    expect(mount.result.current.error).toBe(
      "Couldn’t save this hero. Your edits are only in this tab. The saved copy changed. Export your edits before reopening the latest copy in Manage Heroes.",
    );
    expect(JSON.parse(localStorage.getItem(heroKey("local-2"))!).name).toBe(
      "Stored",
    );

    const setItem = vi.spyOn(localStorage, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    try {
      await actAndSettle(() => {
        mount.result.current.persist(makeDraft({ id: "local-3" }));
      });
    } finally {
      setItem.mockRestore();
    }
    expect(mount.result.current.errorKind).toBe("local");
    expect(mount.result.current.feedback).toBe("failed");
    expect(mount.result.current.error).toContain(
      "Browser storage limit reached. Export a backup before freeing space, then retry.",
    );
  });

  it("clears local feedback and no-ops cloud-only helpers", async () => {
    vi.useFakeTimers();
    const { mock } = stubFetch(() => jsonResponse({}));
    const mount = await mountSave(makeSession("local"));
    const draft = makeDraft({ id: "local-4" });

    await actAndSettle(() => {
      mount.result.current.persist(draft);
    });
    expect(mount.result.current.feedback).toBe("automatic");
    await actAndSettle(() => {
      mount.result.current.clear();
    });
    expect(mount.result.current.feedback).toBeUndefined();
    expect(mount.result.current.errorKind).toBeUndefined();
    await act(async () => {
      await expect(mount.result.current.flush()).resolves.toBe(true);
    });
    expect(mount.result.current.saveAsCopy(draft)).toBeUndefined();
    mount.result.current.setEtag("ignored");
    expect(mock).not.toHaveBeenCalled();
  });
});

describe("useHeroSave cloud mode", () => {
  it("debounces automatic saves by 400ms and chains ETags with If-Match", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
    const { calls } = stubFetch((_url, _init, call) =>
      jsonResponse({ etag: `etag-${call}`, shareId: "share-1" }),
    );
    const mount = await mountSave(cloud());
    const draft = makeDraft({ id: "cloud-1", name: "First" });

    let first: HeroDraft | undefined;
    await actAndSettle(() => {
      first = mount.result.current.persist(draft);
    });
    expect(first?.modifiedAt).toBe("2026-01-01T00:00:00.000Z");
    expect(mount.result.current.feedback).toBe("automatic");
    await advance(399);
    expect(calls).toHaveLength(0);
    await advance(1);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("/api/sheets/cloud-1");
    expect(calls[0].init?.method).toBe("PUT");
    expect(calls[0].init?.credentials).toBe("same-origin");
    expect(headersOf(calls[0].init)).toEqual({
      "Content-Type": "application/json",
    });
    expect(JSON.parse(String(calls[0].init?.body))).toMatchObject({
      id: "cloud-1",
      name: "First",
      modifiedAt: "2026-01-01T00:00:00.000Z",
    });
    expect(mount.result.current.errorKind).toBeUndefined();

    await actAndSettle(() => {
      mount.result.current.persist({ ...draft, name: "Second" });
    });
    await advance(399);
    expect(calls).toHaveLength(1);
    await advance(1);
    expect(calls).toHaveLength(2);
    expect(headersOf(calls[1].init)).toEqual({
      "Content-Type": "application/json",
      "If-Match": "etag-1",
    });
    expect(JSON.parse(String(calls[1].init?.body)).name).toBe("Second");

    await actAndSettle(() => {
      mount.result.current.persist({ ...draft, name: "Third" }, undefined, true);
    });
    expect(calls).toHaveLength(3);
    expect(headersOf(calls[2].init)["If-Match"]).toBe("etag-2");
    expect(mount.result.current.feedback).toBe("manual");
  });

  it("coalesces rapid edits into one PUT and resets the debounce timer", async () => {
    vi.useFakeTimers();
    const { calls } = stubFetch(() => jsonResponse({ etag: "e1" }));
    const mount = await mountSave(cloud());
    const draft = makeDraft({ id: "cloud-2" });

    await actAndSettle(() => {
      mount.result.current.persist({ ...draft, name: "One" });
    });
    await advance(300);
    await actAndSettle(() => {
      mount.result.current.persist({ ...draft, name: "Two" });
    });
    await advance(300);
    expect(calls).toHaveLength(0);
    await advance(100);
    expect(calls).toHaveLength(1);
    expect(JSON.parse(String(calls[0].init?.body)).name).toBe("Two");
  });

  it("uses setEtag for updates and clear cancels pending saves and errors", async () => {
    vi.useFakeTimers();
    const { calls } = stubFetch(() => jsonResponse({ etag: "next-etag" }));
    const mount = await mountSave(cloud());
    const draft = makeDraft({ id: "cloud-3" });

    await actAndSettle(() => {
      mount.result.current.setEtag("initial-etag");
    });
    await actAndSettle(() => {
      mount.result.current.persist(draft);
    });
    await advance(399);
    expect(calls).toHaveLength(0);
    await actAndSettle(() => {
      mount.result.current.clear();
    });
    await advance(500);
    expect(calls).toHaveLength(0);
    expect(mount.result.current.feedback).toBeUndefined();

    await actAndSettle(() => {
      mount.result.current.setEtag('"raw-etag"');
    });
    await actAndSettle(() => {
      mount.result.current.persist(draft, undefined, true);
    });
    expect(calls).toHaveLength(1);
    expect(headersOf(calls[0].init)["If-Match"]).toBe('"raw-etag"');
    await actAndSettle(() => {
      mount.result.current.clear();
    });
    expect(mount.result.current.errorKind).toBeUndefined();
  });

  it("maps 412 to conflict, keeps the pending draft, and retries with the same If-Match", async () => {
    vi.useFakeTimers();
    let attempts = 0;
    const { calls } = stubFetch(() => {
      attempts++;
      return attempts === 1
        ? jsonResponse({ error: "conflict" }, { status: 412 })
        : jsonResponse({ etag: "fresh-etag" });
    });
    const mount = await mountSave(cloud());
    const draft = makeDraft({ id: "cloud-4" });

    await actAndSettle(() => {
      mount.result.current.setEtag("stale-etag");
    });
    await actAndSettle(() => {
      mount.result.current.persist(draft);
    });
    await advance(400);
    expect(calls).toHaveLength(1);
    expect(mount.result.current.feedback).toBe("failed");
    expect(mount.result.current.errorKind).toBe("conflict");
    expect(mount.result.current.error).toContain(
      "changed in another tab or device",
    );

    let ok = false;
    await act(async () => {
      ok = await mount.result.current.flush();
    });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(2);
    expect(headersOf(calls[1].init)["If-Match"]).toBe("stale-etag");
    expect(mount.result.current.errorKind).toBeUndefined();
    expect(mount.result.current.feedback).toBe("automatic");

    await actAndSettle(() => {
      mount.result.current.persist({ ...draft, name: "After retry" }, undefined, true);
    });
    expect(calls).toHaveLength(3);
    expect(headersOf(calls[2].init)["If-Match"]).toBe("fresh-etag");
  });

  it("maps 404 to deleted and creates a new copy with saveAsCopy", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-02-01T00:00:00.000Z"));
    const { calls } = stubFetch((_url, _init, call) =>
      call === 1
        ? jsonResponse({ error: "not_found" }, { status: 404 })
        : jsonResponse({ etag: `copy-etag-${call}` }),
    );
    const mount = await mountSave(cloud());
    const draft = makeDraft({ id: "cloud-5", name: "Deleted Hero" });

    await actAndSettle(() => {
      mount.result.current.setEtag("old-etag");
    });
    await actAndSettle(() => {
      mount.result.current.persist(draft);
    });
    await advance(400);
    expect(mount.result.current.errorKind).toBe("deleted");
    expect(mount.result.current.error).toContain(
      "This hero was deleted on another device. Export JSON or save it as a new copy.",
    );

    vi.setSystemTime(new Date("2026-02-01T00:00:01.000Z"));
    let copy: HeroDraft | undefined;
    await actAndSettle(() => {
      copy = mount.result.current.saveAsCopy(draft);
    });
    expect(copy).toBeDefined();
    expect(copy!.id).not.toBe(draft.id);
    expect(copy!.name).toBe("Deleted Hero");
    expect(copy!.modifiedAt).toBe("2026-02-01T00:00:01.000Z");
    expect(calls).toHaveLength(2);
    expect(calls[1].url).toBe(`/api/sheets/${copy!.id}`);
    expect(calls[1].init?.method).toBe("PUT");
    expect(headersOf(calls[1].init)).toEqual({
      "Content-Type": "application/json",
    });
    expect(JSON.parse(String(calls[1].init?.body)).id).toBe(copy!.id);
    expect(mount.result.current.errorKind).toBeUndefined();
    expect(mount.result.current.feedback).toBe("automatic");

    await actAndSettle(() => {
      mount.result.current.persist({ ...copy!, name: "Edited Copy" }, undefined, true);
    });
    expect(calls).toHaveLength(3);
    expect(calls[2].url).toBe(`/api/sheets/${copy!.id}`);
    expect(headersOf(calls[2].init)["If-Match"]).toBe("copy-etag-2");
  });

  it("maps 401 to auth and blocks retry flush", async () => {
    vi.useFakeTimers();
    const { calls } = stubFetch(() =>
      jsonResponse({ error: "unauthorized" }, { status: 401 }),
    );
    const mount = await mountSave(cloud());
    await actAndSettle(() => {
      mount.result.current.persist(makeDraft({ id: "cloud-6" }));
    });
    await advance(400);
    expect(mount.result.current.errorKind).toBe("auth");
    expect(mount.result.current.feedback).toBe("failed");
    expect(mount.result.current.error).toBe(
      "Your session expired. Sign in again to save, or export JSON to keep your changes.",
    );

    let ok = true;
    await act(async () => {
      ok = await mount.result.current.flush();
    });
    expect(ok).toBe(false);
    expect(calls).toHaveLength(2);
    expect(mount.result.current.errorKind).toBe("auth");
  });

  it("maps network failures and 500s to network and retries the pending draft", async () => {
    vi.useFakeTimers();
    let attempts = 0;
    const { calls } = stubFetch(() => {
      attempts++;
      if (attempts === 1) throw new TypeError("Failed to fetch");
      if (attempts === 2) {
        return jsonResponse({ error: "internal" }, { status: 500 });
      }
      return jsonResponse({ etag: "recovered" });
    });
    const mount = await mountSave(cloud());
    await actAndSettle(() => {
      mount.result.current.persist(makeDraft({ id: "cloud-7" }));
    });
    await advance(400);
    expect(calls).toHaveLength(1);
    expect(mount.result.current.errorKind).toBe("network");
    expect(mount.result.current.error).toBe(
      "Couldn’t save this hero to your account. Check your connection and retry; export JSON to keep your changes.",
    );

    let ok = true;
    await act(async () => {
      ok = await mount.result.current.flush();
    });
    expect(ok).toBe(false);
    expect(calls).toHaveLength(2);
    expect(mount.result.current.errorKind).toBe("network");

    await act(async () => {
      ok = await mount.result.current.flush();
    });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(3);
    expect(mount.result.current.errorKind).toBeUndefined();
  });

  it("flushes immediately with flush() and cancels the debounce timer", async () => {
    vi.useFakeTimers();
    const { calls } = stubFetch(() => jsonResponse({ etag: "etag" }));
    const mount = await mountSave(cloud());
    const draft = makeDraft({ id: "cloud-8" });

    await act(async () => {
      await expect(mount.result.current.flush()).resolves.toBe(true);
    });
    expect(calls).toHaveLength(0);

    await actAndSettle(() => {
      mount.result.current.persist(draft);
    });
    let ok = false;
    await act(async () => {
      ok = await mount.result.current.flush();
    });
    expect(ok).toBe(true);
    expect(calls).toHaveLength(1);
    await advance(500);
    expect(calls).toHaveLength(1);
  });

  it("flushes all mounted cloud saves with flushPendingSaves and reports failures", async () => {
    vi.useFakeTimers();
    const { calls } = stubFetch((url) =>
      url.endsWith("/good")
        ? jsonResponse({ etag: "ok" })
        : jsonResponse({ error: "conflict" }, { status: 412 }),
    );
    const good = await mountSave(cloud());
    const bad = await mountSave(cloud());
    await actAndSettle(() => {
      good.result.current.persist(makeDraft({ id: "good" }));
      bad.result.current.persist(makeDraft({ id: "bad" }));
    });
    let result = true;
    await act(async () => {
      result = await flushPendingSaves();
    });
    expect(result).toBe(false);
    expect(calls.map((call) => call.url).sort()).toEqual([
      "/api/sheets/bad",
      "/api/sheets/good",
    ]);
    expect(good.result.current.errorKind).toBeUndefined();
    expect(bad.result.current.errorKind).toBe("conflict");

    // Once every hook is healthy again the global flush reports success.
    stubFetch(() => jsonResponse({ etag: "ok-2" }));
    await act(async () => {
      result = await flushPendingSaves();
    });
    expect(result).toBe(true);
    expect(bad.result.current.errorKind).toBeUndefined();
  });

  it("blocks pending saves, flushes, and copies after an account switch", async () => {
    vi.useFakeTimers();
    const { mock } = stubFetch(() => jsonResponse({ etag: "etag" }));
    const mount = await mountSave(cloud("user-a"));
    const draft = makeDraft({ id: "cloud-9" });

    await actAndSettle(() => {
      mount.result.current.persist(draft);
    });
    await mount.setSession(cloud("user-b"));

    let ok = true;
    await act(async () => {
      ok = await mount.result.current.flush();
    });
    expect(ok).toBe(false);
    expect(mount.result.current.errorKind).toBe("auth");
    expect(mount.result.current.feedback).toBe("failed");

    await actAndSettle(() => {
      mount.result.current.persist(draft, undefined, true);
    });
    expect(mount.result.current.errorKind).toBe("auth");

    let copy: HeroDraft | undefined;
    await actAndSettle(() => {
      copy = mount.result.current.saveAsCopy(draft);
    });
    expect(copy).toBeUndefined();
    expect(mount.result.current.errorKind).toBe("auth");

    let globalOk = false;
    await act(async () => {
      globalOk = await flushPendingSaves();
    });
    expect(globalOk).toBe(true);
    expect(mock).not.toHaveBeenCalled();

    // The same pinned owner can resume saving after a local interlude.
    await mount.setSession(makeSession("local"));
    await mount.setSession(cloud("user-a"));
    await actAndSettle(() => {
      mount.result.current.persist(draft, undefined, true);
    });
    expect(mock).toHaveBeenCalledTimes(1);
  });

  it("does not auto-send a pending cloud save after switching to local mode", async () => {
    vi.useFakeTimers();
    const { calls } = stubFetch(() => jsonResponse({ etag: "etag" }));
    const mount = await mountSave(cloud());
    const draft = makeDraft({ id: "cloud-10" });
    await actAndSettle(() => {
      mount.result.current.persist(draft);
    });
    await mount.setSession(makeSession("local"));
    await advance(400);
    expect(calls).toHaveLength(0);
    expect(mount.result.current.errorKind).toBe("auth");

    let saved: HeroDraft | undefined;
    await actAndSettle(() => {
      saved = mount.result.current.persist(makeDraft({ id: "local-after" }));
    });
    expect(saved).toBeDefined();
    expect(localStorage.getItem(heroKey("local-after"))).not.toBeNull();
    expect(localStorage.getItem(heroKey(draft.id))).toBeNull();
    expect(calls).toHaveLength(0);
  });

  it("flushes the pending cloud draft with keepalive on pagehide", async () => {
    vi.useFakeTimers();
    const { calls } = stubFetch(() => jsonResponse({ etag: "etag" }));
    const mount = await mountSave(cloud());
    const draft = makeDraft({ id: "cloud-11" });

    await actAndSettle(() => {
      window.dispatchEvent(new Event("pagehide"));
    });
    expect(calls).toHaveLength(0);

    await actAndSettle(() => {
      mount.result.current.setEtag("etag-before");
    });
    await actAndSettle(() => {
      mount.result.current.persist(draft);
    });
    await actAndSettle(() => {
      window.dispatchEvent(new Event("pagehide"));
    });
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("/api/sheets/cloud-11");
    expect(calls[0].init?.method).toBe("PUT");
    expect(calls[0].init?.keepalive).toBe(true);
    expect(calls[0].init?.credentials).toBe("same-origin");
    expect(headersOf(calls[0].init)).toEqual({
      "Content-Type": "application/json",
      "If-Match": "etag-before",
    });
    expect(JSON.parse(String(calls[0].init?.body))).toMatchObject({
      id: "cloud-11",
    });
    await advance(400);
    expect(calls).toHaveLength(1);
  });

  it("omits If-Match on pagehide without an etag", async () => {
    vi.useFakeTimers();
    const { calls } = stubFetch(() => jsonResponse({ etag: "etag" }));
    const mount = await mountSave(cloud("user-a"));
    await actAndSettle(() => {
      mount.result.current.persist(makeDraft({ id: "no-etag" }));
    });
    await actAndSettle(() => {
      window.dispatchEvent(new Event("pagehide"));
    });
    expect(calls).toHaveLength(1);
    expect(headersOf(calls[0].init)).toEqual({
      "Content-Type": "application/json",
    });
  });

  it("skips pagehide when the account changed or in local mode", async () => {
    vi.useFakeTimers();
    const { calls } = stubFetch(() => jsonResponse({ etag: "etag" }));
    const cloudHook = await mountSave(cloud("user-a"));
    await actAndSettle(() => {
      cloudHook.result.current.persist(makeDraft({ id: "blocked" }));
    });
    await cloudHook.setSession(cloud("user-b"));
    await actAndSettle(() => {
      window.dispatchEvent(new Event("pagehide"));
    });
    expect(calls).toHaveLength(0);

    const local = await mountSave(makeSession("local"));
    await actAndSettle(() => {
      local.result.current.persist(makeDraft({ id: "local-pagehide" }));
    });
    await actAndSettle(() => {
      window.dispatchEvent(new Event("pagehide"));
    });
    expect(calls).toHaveLength(0);
    expect(localStorage.getItem(heroKey("local-pagehide"))).not.toBeNull();
  });

  it("starts a pending cloud save on unmount cleanup", async () => {
    vi.useFakeTimers();
    const { calls } = stubFetch(() => jsonResponse({ etag: "etag" }));
    const mount = await mountSave(cloud());
    await actAndSettle(() => {
      mount.result.current.persist(makeDraft({ id: "unmount-1" }));
    });
    await mount.unmount();
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("/api/sheets/unmount-1");
    await advance(400);
    expect(calls).toHaveLength(1);
  });

  it("reports saveAsCopy failures", async () => {
    vi.useFakeTimers();
    const { calls } = stubFetch(() =>
      jsonResponse({ error: "conflict" }, { status: 412 }),
    );
    const mount = await mountSave(cloud());
    let copy: HeroDraft | undefined;
    await actAndSettle(() => {
      copy = mount.result.current.saveAsCopy(makeDraft({ id: "source" }));
    });
    expect(copy).toBeDefined();
    expect(copy!.id).not.toBe("source");
    expect(calls).toHaveLength(1);
    expect(mount.result.current.errorKind).toBe("conflict");
    expect(mount.result.current.feedback).toBe("failed");
  });
});
