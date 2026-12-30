import { act, createElement, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useHeroSave } from "../../components/HeroSave/useHeroSave";
import type { SessionUser } from "../authClient";
import type { HeroDraft } from "../drafts";
import { SheetSessionContext, type SheetSession } from "../sheetSession";
import { heroKey, makeDraft } from "./fixtures";
import { deferred, headersOf, jsonResponse, stubFetch } from "./fetchStub";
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
  };
}

async function mountSave(initial: SheetSession, accountId?: string) {
  let current = initial;
  const Wrapper = ({ children }: { children: ReactNode }) =>
    createElement(SheetSessionContext.Provider, { value: current }, children);
  const handle = await renderHook(() => useHeroSave(accountId), {
    wrapper: Wrapper,
  });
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
  it("persists synchronously on edit and save without any network calls", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
    const { mock } = stubFetch(() => jsonResponse({}));
    const mount = await mountSave(makeSession("local"));
    const draft = makeDraft({ id: "local-1", name: "Local" });

    let saved: HeroDraft | undefined;
    await actAndSettle(() => {
      saved = mount.result.current.edit(draft);
    });
    expect(saved).toMatchObject({
      id: "local-1",
      name: "Local",
      modifiedAt: "2026-01-01T00:00:00.000Z",
    });
    expect(JSON.parse(localStorage.getItem(heroKey("local-1"))!)).toEqual(
      saved,
    );
    expect(mount.result.current.status).toBe("saved");
    expect(mount.result.current.errorKind).toBeUndefined();
    expect(mount.result.current.error).toBe("");

    vi.setSystemTime(new Date("2026-01-01T00:00:01.000Z"));
    let manual: HeroDraft | undefined;
    await act(async () => {
      manual = await mount.result.current.save(
        { ...saved!, name: "Renamed" },
        saved,
      );
    });
    expect(manual?.name).toBe("Renamed");
    expect(mount.result.current.status).toBe("saved");
    expect(JSON.parse(localStorage.getItem(heroKey("local-1"))!).name).toBe(
      "Renamed",
    );
    expect(mock).not.toHaveBeenCalled();
  });

  it("reports stale local copies and storage quota failures with draft retained", async () => {
    const mount = await mountSave(makeSession("local"));
    const draft = makeDraft({ id: "local-2", name: "Stored" });
    let saved: HeroDraft | undefined;
    await actAndSettle(() => {
      saved = mount.result.current.edit(draft);
    });

    let stale: HeroDraft | undefined;
    await actAndSettle(() => {
      stale = mount.result.current.edit(
        { ...draft, name: "Edited elsewhere" },
        { ...saved!, name: "Different previous" },
      );
    });
    expect(stale).toBeUndefined();
    expect(mount.result.current.status).toBe("failed");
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
        mount.result.current.edit(makeDraft({ id: "local-3" }));
      });
    } finally {
      setItem.mockRestore();
    }
    expect(mount.result.current.errorKind).toBe("local");
    expect(mount.result.current.status).toBe("failed");
    expect(mount.result.current.error).toContain(
      "Browser storage limit reached. Export a backup before freeing space, then retry.",
    );
  });

  it("clears local feedback and keeps cloud-only state idle", async () => {
    const { mock } = stubFetch(() => jsonResponse({}));
    const mount = await mountSave(makeSession("local"));
    const draft = makeDraft({ id: "local-4" });

    await actAndSettle(() => {
      mount.result.current.edit(draft);
    });
    expect(mount.result.current.status).toBe("saved");
    await actAndSettle(() => {
      mount.result.current.clear();
    });
    expect(mount.result.current.status).toBe("editing");
    expect(mount.result.current.errorKind).toBeUndefined();
    expect(mount.result.current.error).toBe("");
    expect(mock).not.toHaveBeenCalled();
  });
});

describe("useHeroSave cloud mode", () => {
  it("marks editing without writing, then creates with POST using draft.id on save", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
    const { calls } = stubFetch((_url, init) => {
      const body = JSON.parse(String(init?.body));
      return jsonResponse({ id: body.id, shareId: "share-1" });
    });
    const mount = await mountSave(cloud());
    const draft = makeDraft({ id: "cloud-1", name: "First" });

    let edited: HeroDraft | undefined;
    await actAndSettle(() => {
      edited = mount.result.current.edit(draft);
    });
    expect(edited).toEqual(draft);
    expect(edited?.modifiedAt).toBeUndefined();
    expect(mount.result.current.status).toBe("editing");
    await vi.advanceTimersByTimeAsync(5000);
    expect(calls).toHaveLength(0);

    vi.setSystemTime(new Date("2026-01-01T00:00:05.000Z"));
    let saved: HeroDraft | undefined;
    await act(async () => {
      saved = await mount.result.current.save(draft);
    });
    expect(saved?.id).toBe("cloud-1");
    expect(saved?.modifiedAt).toBe("2026-01-01T00:00:05.000Z");
    expect(mount.result.current.status).toBe("saved");
    expect(mount.result.current.errorKind).toBeUndefined();
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("/api/sheets/cloud-1");
    expect(calls[0].init?.method).toBe("POST");
    expect(calls[0].init?.credentials).toBe("same-origin");
    expect(headersOf(calls[0].init)).toEqual({
      "Content-Type": "application/json",
      "X-Account-Id": "user-a",
    });
    expect(JSON.parse(String(calls[0].init?.body))).toMatchObject({
      id: "cloud-1",
      name: "First",
      modifiedAt: "2026-01-01T00:00:05.000Z",
    });
    expect(headersOf(calls[0].init)["If-Match"]).toBeUndefined();
  });

  it("returns the staged portrait and reuses its art reference on the next save", async () => {
    const png = "\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR";
    const pngDataUrl = `data:image/png;base64,${btoa(png)}`;
    const { calls } = stubFetch((url, init) => {
      if (url.endsWith("/art"))
        return jsonResponse({ portrait: "art:stagedhook.webp" });
      if (init?.method === "POST") {
        const body = JSON.parse(String(init?.body));
        return jsonResponse({ id: body.id, shareId: "share-portrait" });
      }
      return jsonResponse({ id: "cloud-portrait", shareId: "share-portrait" });
    });
    const mount = await mountSave(cloud());
    const draft = makeDraft({
      id: "cloud-portrait",
      name: "Portrait",
      portrait: pngDataUrl,
    });
    let saved: HeroDraft | undefined;
    await act(async () => {
      saved = await mount.result.current.save(draft);
    });
    expect(saved?.portrait).toBe("art:stagedhook.webp");
    expect(saved?.id).toBe("cloud-portrait");
    expect(calls.map((call) => `${call.init?.method} ${call.url}`)).toEqual([
      "POST /api/sheets/cloud-portrait/art",
      "POST /api/sheets/cloud-portrait",
    ]);

    let renamed: HeroDraft | undefined;
    await act(async () => {
      renamed = await mount.result.current.save(
        { ...saved!, name: "Renamed" },
        saved,
      );
    });
    expect(renamed?.portrait).toBe("art:stagedhook.webp");
    expect(renamed?.name).toBe("Renamed");
    expect(calls).toHaveLength(3);
    expect(calls[2].url).toBe("/api/sheets/cloud-portrait");
    expect(calls[2].init?.method).toBe("PUT");
    const body = JSON.parse(String(calls[2].init?.body));
    expect(body.portrait).toBe("art:stagedhook.webp");
    expect(body.name).toBe("Renamed");
  });

  it("fails a save when create or update does not return exact 200", async () => {
    const mount = await mountSave(cloud());
    const previous = makeDraft({ id: "cloud-status" });
    stubFetch(() =>
      jsonResponse(
        { id: "cloud-status", shareId: "share-status" },
        { status: 201 },
      ),
    );
    let result: HeroDraft | undefined;
    await act(async () => {
      result = await mount.result.current.save(previous);
    });
    expect(result).toBeUndefined();
    expect(mount.result.current.status).toBe("failed");
    stubFetch(() => new Response(null, { status: 204 }));
    await act(async () => {
      result = await mount.result.current.save(previous, previous);
    });
    expect(result).toBeUndefined();
    expect(mount.result.current.status).toBe("failed");
  });

  it("retries a failed create with the same target ID after staging art once", async () => {
    const png = "\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR";
    const draft = makeDraft({
      id: "retry-create",
      portrait: `data:image/png;base64,${btoa(png)}`,
    });
    let sheets = 0;
    const { calls } = stubFetch((url, init) => {
      if (url.endsWith("/art"))
        return jsonResponse({ portrait: "art:retry.webp" });
      if (init?.method === "POST") {
        sheets++;
        if (sheets === 1)
          return jsonResponse({ error: "internal" }, { status: 500 });
        const body = JSON.parse(String(init?.body));
        return jsonResponse({ id: body.id, shareId: "share-retry" });
      }
      throw new Error("unexpected " + url);
    });
    const mount = await mountSave(cloud());
    let result: HeroDraft | undefined;
    await act(async () => {
      result = await mount.result.current.save(draft);
    });
    expect(result).toBeUndefined();
    expect(mount.result.current.status).toBe("failed");
    await act(async () => {
      result = await mount.result.current.save(draft);
    });
    expect(result?.id).toBe("retry-create");
    expect(result?.portrait).toBe("art:retry.webp");
    expect(mount.result.current.status).toBe("saved");
    expect(
      calls.map((call) => `${call.init?.method} ${call.url}`),
    ).toEqual([
      "POST /api/sheets/retry-create/art",
      "POST /api/sheets/retry-create",
      "POST /api/sheets/retry-create/art",
      "POST /api/sheets/retry-create",
    ]);
  });

  it("updates with PUT, reports saving until the 200 ack, then saved", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
    const gate = deferred<Response>();
    const { calls } = stubFetch(() => gate.promise);
    const mount = await mountSave(cloud("acct-1"), "acct-1");
    const previous = makeDraft({ id: "cloud-2", name: "Before" });
    const revised = { ...previous, name: "After" };

    let pending!: Promise<HeroDraft | undefined>;
    await actAndSettle(() => {
      pending = mount.result.current.save(revised, previous);
    });
    expect(mount.result.current.status).toBe("saving");
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("/api/sheets/cloud-2");
    expect(calls[0].init?.method).toBe("PUT");
    expect(headersOf(calls[0].init)).toEqual({
      "Content-Type": "application/json",
      "X-Account-Id": "acct-1",
    });
    expect(JSON.parse(String(calls[0].init?.body))).toMatchObject({
      id: "cloud-2",
      name: "After",
      modifiedAt: "2026-01-01T00:00:00.000Z",
    });
    expect(headersOf(calls[0].init)["If-Match"]).toBeUndefined();

    let saved: HeroDraft | undefined;
    await act(async () => {
      gate.resolve(jsonResponse({ id: "cloud-2", shareId: "share-2" }));
      saved = await pending;
    });
    expect(saved).toMatchObject({ id: "cloud-2", name: "After" });
    expect(mount.result.current.status).toBe("saved");
    expect(mount.result.current.errorKind).toBeUndefined();
  });

  it("keeps editing when an edit arrives while a save is in flight", async () => {
    const gate = deferred<Response>();
    let calls = 0;
    const { calls: fetchCalls } = stubFetch(() => {
      calls++;
      return calls === 1
        ? gate.promise
        : jsonResponse({ id: "cloud-3", shareId: "share-3" });
    });
    const mount = await mountSave(cloud());
    const previous = makeDraft({ id: "cloud-3", name: "First" });
    const second = { ...previous, name: "Second" };

    let pending!: Promise<HeroDraft | undefined>;
    await actAndSettle(() => {
      pending = mount.result.current.save(second, previous);
    });
    expect(mount.result.current.status).toBe("saving");

    let edited: HeroDraft | undefined;
    await actAndSettle(() => {
      edited = mount.result.current.edit(
        { ...previous, name: "Latest" },
        previous,
      );
    });
    expect(edited?.name).toBe("Latest");
    expect(mount.result.current.status).toBe("editing");

    let saved: HeroDraft | undefined;
    await act(async () => {
      gate.resolve(jsonResponse({ id: "cloud-3", shareId: "share-3" }));
      saved = await pending;
    });
    expect(saved?.name).toBe("Second");
    expect(mount.result.current.status).toBe("editing");
    expect(
      JSON.parse(String(fetchCalls[0].init?.body)).name,
    ).toBe("Second");

    let latest: HeroDraft | undefined;
    await act(async () => {
      latest = await mount.result.current.save(
        { ...previous, name: "Latest" },
        previous,
      );
    });
    expect(latest?.name).toBe("Latest");
    expect(mount.result.current.status).toBe("saved");
    expect(fetchCalls).toHaveLength(2);
  });

  it("maps 401 to auth, 404 to deleted, and network/500 failures to failed without writing storage", async () => {
    const mount = await mountSave(cloud());
    const previous = makeDraft({ id: "cloud-4" });
    const draft = { ...previous, name: "Unsaved" };

    stubFetch(() => jsonResponse({ error: "unauthorized" }, { status: 401 }));
    let result: HeroDraft | undefined;
    await act(async () => {
      result = await mount.result.current.save(draft, previous);
    });
    expect(result).toBeUndefined();
    expect(mount.result.current.status).toBe("failed");
    expect(mount.result.current.errorKind).toBe("auth");
    expect(mount.result.current.error).toBe(
      "Your session expired. Sign in again to save, or export JSON to keep your changes.",
    );
    expect(localStorage.getItem(heroKey("cloud-4"))).toBeNull();

    stubFetch(() => jsonResponse({ error: "not_found" }, { status: 404 }));
    await act(async () => {
      result = await mount.result.current.save(draft, previous);
    });
    expect(mount.result.current.status).toBe("failed");
    expect(mount.result.current.errorKind).toBe("deleted");
    expect(mount.result.current.error).toBe(
      "This hero was deleted on another device. Export JSON or save it as a new copy.",
    );

    let attempts = 0;
    const { calls } = stubFetch(() => {
      attempts++;
      if (attempts === 1) throw new TypeError("Failed to fetch");
      if (attempts === 2)
        return jsonResponse({ error: "internal" }, { status: 500 });
      return jsonResponse({ id: "cloud-4", shareId: "share-4" });
    });
    await act(async () => {
      result = await mount.result.current.save(draft, previous);
    });
    expect(mount.result.current.status).toBe("failed");
    expect(mount.result.current.errorKind).toBe("network");
    expect(mount.result.current.error).toBe(
      "Couldn’t save this hero to your account. Check your connection and retry; export JSON to keep your changes.",
    );
    await act(async () => {
      result = await mount.result.current.save(draft, previous);
    });
    expect(mount.result.current.errorKind).toBe("network");
    await act(async () => {
      result = await mount.result.current.save(draft, previous);
    });
    expect(result?.name).toBe("Unsaved");
    expect(calls).toHaveLength(3);
    expect(mount.result.current.status).toBe("saved");
    expect(mount.result.current.errorKind).toBeUndefined();
    expect(mount.result.current.error).toBe("");
  });

  it("fails invalid success JSON as failed and ignores a late ack after clear", async () => {
    const gate = deferred<Response>();
    const { calls } = stubFetch(() => gate.promise);
    const mount = await mountSave(cloud());
    const previous = makeDraft({ id: "cloud-5" });
    let pending!: Promise<HeroDraft | undefined>;
    await actAndSettle(() => {
      pending = mount.result.current.save(previous, previous);
    });
    await actAndSettle(() => {
      mount.result.current.clear();
    });
    expect(mount.result.current.status).toBe("editing");
    await act(async () => {
      gate.resolve(new Response("<html>", { status: 200 }));
      await pending;
    });
    expect(calls).toHaveLength(1);
    expect(mount.result.current.status).toBe("editing");
    expect(mount.result.current.error).toBe("");
    expect(mount.result.current.errorKind).toBeUndefined();
  });

  it("binds saves to the pinned account and blocks an account switch", async () => {
    const { calls } = stubFetch(() =>
      jsonResponse({ id: "cloud-6", shareId: "share-6" }),
    );
    const mount = await mountSave(cloud("user-a"));
    const previous = makeDraft({ id: "cloud-6" });

    let saved: HeroDraft | undefined;
    await act(async () => {
      saved = await mount.result.current.save(previous, previous);
    });
    expect(saved?.id).toBe("cloud-6");
    expect(calls).toHaveLength(1);
    expect(headersOf(calls[0].init)["X-Account-Id"]).toBe("user-a");

    await mount.setSession(cloud("user-b"));
    await act(async () => {
      saved = await mount.result.current.save(previous, previous);
    });
    expect(saved).toBeUndefined();
    expect(mount.result.current.status).toBe("failed");
    expect(mount.result.current.errorKind).toBe("auth");
    expect(calls).toHaveLength(1);

    await mount.setSession(makeSession("local"));
    await actAndSettle(() => {
      saved = mount.result.current.edit(makeDraft({ id: "local-after" }));
    });
    expect(saved).toBeDefined();
    expect(localStorage.getItem(heroKey("local-after"))).not.toBeNull();
    expect(localStorage.getItem(heroKey(previous.id))).toBeNull();

    await mount.setSession(cloud("user-a"));
    await act(async () => {
      saved = await mount.result.current.save(previous, previous);
    });
    expect(saved?.id).toBe("cloud-6");
    expect(calls).toHaveLength(2);
    expect(headersOf(calls[1].init)["X-Account-Id"]).toBe("user-a");
  });

  it("rejects a mismatched explicit account or missing session account without fetching", async () => {
    const { mock } = stubFetch(() => jsonResponse({}));
    const mismatch = await mountSave(cloud("user-a"), "user-b");
    let saved: HeroDraft | undefined;
    await act(async () => {
      saved = await mismatch.result.current.save(makeDraft({ id: "m" }));
    });
    expect(saved).toBeUndefined();
    expect(mismatch.result.current.status).toBe("failed");
    expect(mismatch.result.current.errorKind).toBe("auth");

    const noAccount = await mountSave({
      status: "signedIn",
      user: null,
      mode: "cloud",
    });
    await act(async () => {
      saved = await noAccount.result.current.save(makeDraft({ id: "n" }));
    });
    expect(saved).toBeUndefined();
    expect(noAccount.result.current.errorKind).toBe("auth");
    expect(mock).not.toHaveBeenCalled();
  });

  it("never writes on pagehide, unmount, or timers", async () => {
    vi.useFakeTimers();
    const { calls } = stubFetch(() => jsonResponse({}));
    const mount = await mountSave(cloud());
    const draft = makeDraft({ id: "cloud-7" });
    await actAndSettle(() => {
      mount.result.current.edit(draft);
    });
    await actAndSettle(() => {
      window.dispatchEvent(new Event("pagehide"));
    });
    await vi.advanceTimersByTimeAsync(5000);
    await actAndSettle(() => {
      mount.result.current.edit({ ...draft, name: "Edited" });
    });
    await mount.unmount();
    await vi.advanceTimersByTimeAsync(5000);
    expect(calls).toHaveLength(0);
    expect(localStorage.getItem(heroKey("cloud-7"))).toBeNull();
  });
});
