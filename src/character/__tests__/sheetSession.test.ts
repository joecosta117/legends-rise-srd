import { createElement, type ReactNode } from "react";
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
});

describe("SheetSessionProvider", () => {
  it("transitions pending -> signedIn with cloud mode and no automatic import", async () => {
    const draft = makeDraft({ id: "session-hero", name: "Session Hero" });
    const text = JSON.stringify(draft);
    localStorage.setItem(heroKey("session-hero"), text);
    const sessionGate = deferred<Response>();
    const { calls } = stubFetch((url) => {
      if (url === "/api/auth/get-session") return sessionGate.promise;
      throw new Error("unexpected request " + url);
    });

    const handle = await mountSession();
    expect(handle.result.current).toEqual({
      status: "pending",
      user: null,
      mode: null,
    });
    expect("ready" in handle.result.current).toBe(false);
    expect("importState" in handle.result.current).toBe(false);
    expect("retryImport" in handle.result.current).toBe(false);
    expect(calls[0].url).toBe("/api/auth/get-session");
    expect(calls[0].init?.credentials).toBe("same-origin");

    await actAndSettle(async () => {
      sessionGate.resolve(
        jsonResponse({
          user: { id: "user-a", name: "Aria", email: "aria@example.com" },
        }),
      );
      for (let i = 0; i < 10; i++) await Promise.resolve();
    });
    expect(handle.result.current).toEqual({
      status: "signedIn",
      mode: "cloud",
      user: { id: "user-a", name: "Aria", email: "aria@example.com" },
    });
    expect(calls).toHaveLength(1);
    expect(localStorage.getItem(heroKey("session-hero"))).toBe(text);
    await handle.unmount();
  });

  it("signedIn has no local draft keys left behind or removed", async () => {
    const draft = makeDraft({ id: "session-2", name: "Session Two" });
    const text = JSON.stringify(draft);
    localStorage.setItem(heroKey("session-2"), text);
    const { calls } = stubFetch((url) =>
      url === "/api/auth/get-session"
        ? jsonResponse({
            user: { id: "user-a", name: "Aria", email: "aria@example.com" },
          })
        : jsonResponse({}),
    );
    const handle = await mountSession();
    await settle();
    expect(handle.result.current).toMatchObject({
      status: "signedIn",
      mode: "cloud",
    });
    expect(calls.map((call) => call.url)).toEqual([
      "/api/auth/get-session",
    ]);
    expect(localStorage.getItem(heroKey("session-2"))).toBe(text);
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
  ])("treats %s as signed out and local mode", async (_label, response) => {
    const { mock } = stubFetch(() => response());
    const handle = await mountSession();
    await settle();
    expect(handle.result.current).toEqual({
      status: "signedOut",
      mode: "local",
      user: null,
    });
    expect(mock).toHaveBeenCalledTimes(1);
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
