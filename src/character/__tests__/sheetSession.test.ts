import { act, createElement, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SheetSessionProvider } from "../useSheetSession";
import { useSheetSession, type SheetSession } from "../sheetSession";
import { heroKey, makeDraft } from "./fixtures";
import { deferred, jsonResponse, stubFetch } from "./fetchStub";
import {
  actAndSettle,
  renderHook,
  settle,
  type RenderHookResult,
} from "./renderHook";

const openHooks: RenderHookResult<SheetSession>[] = [];

function mountProvider() {
  const Wrapper = ({ children }: { children: ReactNode }) =>
    createElement(SheetSessionProvider, null, children);
  return renderHook(() => useSheetSession(), { wrapper: Wrapper });
}

async function mountSession() {
  const handle = await mountProvider();
  openHooks.push(handle);
  return {
    ...handle,
    unmount: async () => {
      const index = openHooks.indexOf(handle);
      if (index >= 0) openHooks.splice(index, 1);
      await handle.unmount();
    },
  };
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(async () => {
  for (const handle of openHooks.splice(0)) {
    await handle.unmount();
  }
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("SheetSessionProvider", () => {
  it("transitions pending -> signedIn -> importing -> ready and deletes imported keys", async () => {
    const draft = makeDraft({ id: "session-hero", name: "Session Hero" });
    localStorage.setItem(heroKey("session-hero"), JSON.stringify(draft));
    const sessionGate = deferred<Response>();
    const putGate = deferred<Response>();
    const { calls } = stubFetch((url) => {
      if (url === "/api/auth/get-session") return sessionGate.promise;
      return putGate.promise;
    });

    const handle = await mountSession();
    expect(handle.result.current).toMatchObject({
      status: "pending",
      user: null,
      mode: null,
      ready: false,
      importState: { status: "idle", imported: 0, failed: 0 },
    });
    expect(calls[0].url).toBe("/api/auth/get-session");
    expect(calls[0].init?.credentials).toBe("same-origin");

    // Retrying while pending is a no-op.
    handle.result.current.retryImport();
    expect(handle.result.current.importState.status).toBe("idle");

    await actAndSettle(async () => {
      sessionGate.resolve(
        jsonResponse({
          user: { id: "user-a", name: "Aria", email: "aria@example.com" },
        }),
      );
      for (let i = 0; i < 10; i++) await Promise.resolve();
    });
    expect(handle.result.current).toMatchObject({
      status: "signedIn",
      mode: "cloud",
      user: { id: "user-a", name: "Aria", email: "aria@example.com" },
      ready: false,
      importState: { status: "running", imported: 0, failed: 0 },
    });
    expect(calls[1].url).toBe("/api/sheets/session-hero");
    expect(calls[1].init?.method).toBe("PUT");

    await actAndSettle(() => {
      putGate.resolve(new Response(null, { status: 204 }));
    });
    expect(handle.result.current).toMatchObject({
      status: "signedIn",
      mode: "cloud",
      ready: true,
      importState: { status: "done", imported: 1, failed: 0 },
    });
    expect(localStorage.getItem(heroKey("session-hero"))).toBeNull();
    await handle.unmount();
  });

  it("signedIn with no local drafts becomes ready after an empty import", async () => {
    stubFetch((url) =>
      url === "/api/auth/get-session"
        ? jsonResponse({
            user: { id: "user-a", name: "Aria", email: "aria@example.com" },
          })
        : new Response(null, { status: 204 }),
    );
    const handle = await mountSession();
    await settle();
    expect(handle.result.current).toMatchObject({
      status: "signedIn",
      mode: "cloud",
      ready: true,
      importState: { status: "done", imported: 0, failed: 0 },
    });
  });

  it.each([
    ["null body", () => jsonResponse(null)],
    ["empty object", () => jsonResponse({})],
    ["invalid user", () => jsonResponse({ user: { id: 1 } })],
    ["non-ok response", () => jsonResponse({ error: "internal" }, { status: 500 })],
    [
      "network failure",
      () => {
        throw new TypeError("Failed to fetch");
      },
    ],
  ])("treats %s as signed out and ready", async (_label, response) => {
    const { mock } = stubFetch(() => response());
    const handle = await mountSession();
    await settle();
    expect(handle.result.current).toMatchObject({
      status: "signedOut",
      mode: "local",
      user: null,
      ready: true,
      importState: { status: "idle", imported: 0, failed: 0 },
    });
    expect(mock).toHaveBeenCalledTimes(1);

    // retryImport is ignored while signed out.
    handle.result.current.retryImport();
    await settle();
    expect(handle.result.current.importState.status).toBe("idle");
    expect(mock).toHaveBeenCalledTimes(1);
  });

  it("keeps failed local heroes and retries them on demand", async () => {
    const draft = makeDraft({ id: "retry-hero", name: "Retry Hero" });
    localStorage.setItem(heroKey("retry-hero"), JSON.stringify(draft));
    const retryGate = deferred<Response>();
    let puts = 0;
    stubFetch((url) => {
      if (url === "/api/auth/get-session") {
        return jsonResponse({
          user: { id: "user-a", name: "Aria", email: "aria@example.com" },
        });
      }
      puts++;
      return puts === 1
        ? jsonResponse({ error: "internal" }, { status: 500 })
        : retryGate.promise;
    });

    const handle = await mountSession();
    await settle();
    expect(handle.result.current).toMatchObject({
      status: "signedIn",
      mode: "cloud",
      ready: true,
      importState: { status: "done", imported: 0, failed: 1 },
    });
    expect(localStorage.getItem(heroKey("retry-hero"))).toBe(
      JSON.stringify(draft),
    );

    await act(async () => {
      handle.result.current.retryImport();
      await Promise.resolve();
    });
    expect(handle.result.current).toMatchObject({
      ready: false,
      importState: { status: "running", imported: 0, failed: 0 },
    });

    await actAndSettle(() => {
      retryGate.resolve(new Response(null, { status: 204 }));
    });
    expect(puts).toBe(2);
    expect(handle.result.current).toMatchObject({
      status: "signedIn",
      ready: true,
      importState: { status: "done", imported: 1, failed: 0 },
    });
    expect(localStorage.getItem(heroKey("retry-hero"))).toBeNull();
  });

  it("ignores late session responses after unmount", async () => {
    const gate = deferred<Response>();
    stubFetch(() => gate.promise);
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const handle = await mountSession();
    expect(handle.result.current.status).toBe("pending");
    await handle.unmount();
    gate.resolve(
      jsonResponse({
        user: { id: "user-a", name: "Aria", email: "aria@example.com" },
      }),
    );
    await settle();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("throws useSheetSession outside of the provider", async () => {
    await expect(renderHook(() => useSheetSession())).rejects.toThrow(
      "useSheetSession must be used inside a SheetSessionProvider.",
    );
  });
});
