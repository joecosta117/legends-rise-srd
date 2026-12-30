import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { migrateLocalDrafts } from "../importLocal";
import { heroKey, makeDraft } from "./fixtures";
import { deferred, jsonResponse, stubFetch } from "./fetchStub";

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("migrateLocalDrafts", () => {
  it("does nothing when there are no local hero keys", async () => {
    localStorage.setItem("legends-rise:settings", "{}");
    const { mock } = stubFetch(() => jsonResponse({}));
    await expect(migrateLocalDrafts()).resolves.toEqual({
      imported: 0,
      failed: 0,
    });
    expect(mock).not.toHaveBeenCalled();
  });

  it("uploads a valid draft under its UUID, then removes the local key", async () => {
    const draft = makeDraft({ id: "hero-1", name: "Local Hero" });
    const text = JSON.stringify(draft);
    localStorage.setItem(heroKey("legacy-key-name"), text);
    const { calls } = stubFetch(() => new Response(null, { status: 204 }));

    await expect(migrateLocalDrafts()).resolves.toEqual({
      imported: 1,
      failed: 0,
    });
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("/api/sheets/hero-1");
    expect(calls[0].init?.method).toBe("PUT");
    expect(calls[0].init?.credentials).toBe("same-origin");
    expect(calls[0].init?.headers).toEqual({
      "Content-Type": "application/json",
    });
    expect(calls[0].init?.body).toBe(text);
    expect(localStorage.getItem(heroKey("legacy-key-name"))).toBeNull();
  });

  it("keeps failed keys, removes imported keys, and reports partial results", async () => {
    const good = makeDraft({ id: "good", name: "Good" });
    const bad = makeDraft({ id: "bad", name: "Bad" });
    localStorage.setItem(heroKey("good"), JSON.stringify(good));
    localStorage.setItem(heroKey("bad"), JSON.stringify(bad));
    stubFetch((url) =>
      url.endsWith("/good")
        ? new Response(null, { status: 204 })
        : jsonResponse({ error: "internal" }, { status: 500 }),
    );

    await expect(migrateLocalDrafts()).resolves.toEqual({
      imported: 1,
      failed: 1,
    });
    expect(localStorage.getItem(heroKey("good"))).toBeNull();
    expect(localStorage.getItem(heroKey("bad"))).toBe(JSON.stringify(bad));
  });

  it("leaves corrupt records untouched and does not count them as failed", async () => {
    localStorage.setItem(heroKey("broken-json"), "{not json");
    localStorage.setItem(heroKey("broken-shape"), JSON.stringify({ version: 1 }));
    const { mock } = stubFetch(() => jsonResponse({}));

    await expect(migrateLocalDrafts()).resolves.toEqual({
      imported: 0,
      failed: 0,
    });
    expect(mock).not.toHaveBeenCalled();
    expect(localStorage.getItem(heroKey("broken-json"))).toBe("{not json");
    expect(
      localStorage.getItem(heroKey("broken-shape")),
    ).toBe(JSON.stringify({ version: 1 }));
  });

  it("retains the key when the upload is rejected or the network fails", async () => {
    const rejected = makeDraft({ id: "foreign", name: "Foreign" });
    localStorage.setItem(heroKey("foreign"), JSON.stringify(rejected));
    stubFetch(() => jsonResponse({ error: "not_found" }, { status: 404 }));
    await expect(migrateLocalDrafts()).resolves.toEqual({
      imported: 0,
      failed: 1,
    });
    expect(localStorage.getItem(heroKey("foreign"))).toBe(
      JSON.stringify(rejected),
    );
    localStorage.removeItem(heroKey("foreign"));

    const offline = makeDraft({ id: "offline", name: "Offline" });
    localStorage.setItem(heroKey("offline"), JSON.stringify(offline));
    stubFetch(() => {
      throw new TypeError("Failed to fetch");
    });
    await expect(migrateLocalDrafts()).resolves.toEqual({
      imported: 0,
      failed: 1,
    });
    expect(localStorage.getItem(heroKey("offline"))).toBe(
      JSON.stringify(offline),
    );
  });

  it("is single-flight while a migration is running, then allows retry", async () => {
    const draft = makeDraft({ id: "single", name: "Single" });
    localStorage.setItem(heroKey("single"), JSON.stringify(draft));
    const gate = deferred<Response>();
    const { mock } = stubFetch(() => gate.promise);

    const first = migrateLocalDrafts();
    const second = migrateLocalDrafts();
    expect(second).toBe(first);
    await Promise.resolve();
    expect(mock).toHaveBeenCalledTimes(1);

    // Fail the first attempt: the key stays put and the in-flight slot clears.
    gate.resolve(jsonResponse({ error: "internal" }, { status: 500 }));
    await expect(first).resolves.toEqual({ imported: 0, failed: 1 });
    expect(localStorage.getItem(heroKey("single"))).toBe(JSON.stringify(draft));

    // Retry runs a fresh scan and removes the key on success.
    const retryGate = deferred<Response>();
    const retry = stubFetch(() => retryGate.promise);
    const third = migrateLocalDrafts();
    expect(third).not.toBe(first);
    await Promise.resolve();
    expect(retry.mock).toHaveBeenCalledTimes(1);
    retryGate.resolve(new Response(null, { status: 204 }));
    await expect(third).resolves.toEqual({ imported: 1, failed: 0 });
    expect(localStorage.getItem(heroKey("single"))).toBeNull();

    // After settling, a new call starts a new (empty) run.
    const { mock: empty } = stubFetch(() => jsonResponse({}));
    const fourth = migrateLocalDrafts();
    expect(fourth).not.toBe(third);
    await expect(fourth).resolves.toEqual({ imported: 0, failed: 0 });
    expect(empty).not.toHaveBeenCalled();
  });

  it("keeps the import counted when removing the local key fails", async () => {
    const draft = makeDraft({ id: "remove-fails", name: "Remove Fails" });
    localStorage.setItem(heroKey("remove-fails"), JSON.stringify(draft));
    stubFetch(() => new Response(null, { status: 204 }));
    const removeItem = vi
      .spyOn(localStorage, "removeItem")
      .mockImplementation(() => {
        throw new DOMException("blocked", "SecurityError");
      });
    try {
      await expect(migrateLocalDrafts()).resolves.toEqual({
        imported: 1,
        failed: 0,
      });
    } finally {
      removeItem.mockRestore();
    }
    expect(localStorage.getItem(heroKey("remove-fails"))).toBe(
      JSON.stringify(draft),
    );
  });

  it("reports an unreadable key as failed and aborts when storage is unavailable", async () => {
    localStorage.setItem(heroKey("unreadable"), "x");
    const getItem = vi
      .spyOn(localStorage, "getItem")
      .mockImplementation(() => {
        throw new DOMException("blocked", "SecurityError");
      });
    const { mock } = stubFetch(() => jsonResponse({}));
    try {
      await expect(migrateLocalDrafts()).resolves.toEqual({
        imported: 0,
        failed: 1,
      });
      expect(mock).not.toHaveBeenCalled();
    } finally {
      getItem.mockRestore();
    }

    const key = vi.spyOn(localStorage, "key").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    try {
      await expect(migrateLocalDrafts()).resolves.toEqual({
        imported: 0,
        failed: 0,
      });
    } finally {
      key.mockRestore();
    }
  });
});
