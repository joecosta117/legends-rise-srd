import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ApiError,
  createSheet,
  deleteSheet,
  getSharedSheet,
  getSheet,
  getSheetAccess,
  listShared,
  listSheets,
  putSheetText,
  setSheetAccess,
  updateSheet,
} from "../api";
import { makeDraft } from "./fixtures";
import { jsonResponse, stubFetch } from "./fetchStub";

afterEach(() => {
  vi.unstubAllGlobals();
});

const headersOf = (init?: RequestInit) =>
  (init?.headers ?? {}) as Record<string, string>;

describe("api.ts", () => {
  it("lists own sheets with same-origin credentials and falls back to []", async () => {
    const sheets = [
      {
        id: "hero-1",
        title: "Aria",
        updatedAt: "2026-01-01T00:00:00.000Z",
        public: false,
        shareId: "abc123",
      },
    ];
    const { calls } = stubFetch(() => jsonResponse({ sheets }));
    await expect(listSheets()).resolves.toEqual(sheets);
    expect(calls[0].url).toBe("/api/sheets");
    expect(calls[0].init?.method).toBeUndefined();
    expect(calls[0].init?.credentials).toBe("same-origin");

    stubFetch(() => jsonResponse({}));
    await expect(listSheets()).resolves.toEqual([]);
    stubFetch(() => jsonResponse({ sheets: "nope" }));
    await expect(listSheets()).resolves.toEqual([]);
  });

  it("gets a draft and normalizes weak/quoted ETags", async () => {
    const draft = makeDraft();
    const { calls } = stubFetch(() =>
      jsonResponse(draft, { headers: { ETag: 'W/"abc123"' } }),
    );
    const result = await getSheet("a/b c");
    expect(calls[0].url).toBe("/api/sheets/a%2Fb%20c");
    expect(calls[0].init?.credentials).toBe("same-origin");
    expect(result.draft).toEqual(draft);
    expect(result.etag).toBe("abc123");

    stubFetch(() => jsonResponse(draft, { headers: { ETag: '"quoted"' } }));
    await expect(getSheet(draft.id)).resolves.toMatchObject({ etag: "quoted" });

    stubFetch(() => jsonResponse(draft));
    await expect(getSheet(draft.id)).resolves.toMatchObject({ etag: "" });
  });

  it("rejects an invalid draft returned by getSheet", async () => {
    stubFetch(() => new Response(JSON.stringify({ nope: true })));
    await expect(getSheet("hero")).rejects.toThrow(
      "Invalid or unsupported hero draft",
    );
  });

  it("maps a failed text read on getSheet to a network ApiError", async () => {
    stubFetch(() => {
      const response = new Response("{}");
      response.text = () => Promise.reject(new Error("boom"));
      return response;
    });
    await expect(getSheet("hero")).rejects.toMatchObject({
      name: "ApiError",
      status: 0,
      code: "network",
    });
  });

  it("creates a sheet with an unconditional PUT and reads etag/shareId", async () => {
    const draft = makeDraft({ id: "hero/1" });
    const { calls } = stubFetch(() =>
      jsonResponse(
        { etag: '"body-etag"', shareId: "share-1" },
        { headers: { ETag: '"header-etag"' } },
      ),
    );
    await expect(createSheet(draft)).resolves.toEqual({
      etag: "body-etag",
      shareId: "share-1",
    });
    expect(calls[0].url).toBe("/api/sheets/hero%2F1");
    expect(calls[0].init?.method).toBe("PUT");
    expect(calls[0].init?.credentials).toBe("same-origin");
    expect(headersOf(calls[0].init)).toEqual({
      "Content-Type": "application/json",
    });
    expect(calls[0].init?.body).toBe(JSON.stringify(draft));

    stubFetch(() =>
      jsonResponse({}, { headers: { ETag: 'W/"header-etag"' } }),
    );
    await expect(createSheet(draft)).resolves.toEqual({
      etag: "header-etag",
      shareId: "",
    });
  });

  it("updates a sheet with If-Match and returns the new etag/shareId", async () => {
    const draft = makeDraft({ id: "hero-1" });
    const { calls } = stubFetch(() =>
      jsonResponse({ etag: '"next"', shareId: "share-2" }),
    );
    await expect(updateSheet("hero-1", draft, '"prev"')).resolves.toEqual({
      etag: "next",
      shareId: "share-2",
    });
    expect(calls[0].url).toBe("/api/sheets/hero-1");
    expect(calls[0].init?.method).toBe("PUT");
    expect(headersOf(calls[0].init)).toEqual({
      "Content-Type": "application/json",
      "If-Match": '"prev"',
    });
    expect(calls[0].init?.body).toBe(JSON.stringify(draft));

    stubFetch(() =>
      jsonResponse({}, { headers: { ETag: 'W/"header-etag"' } }),
    );
    await expect(updateSheet("hero-1", draft, "etag")).resolves.toEqual({
      etag: "header-etag",
      shareId: "",
    });

    stubFetch(() => jsonResponse({}));
    await expect(updateSheet("hero-1", draft, "etag")).resolves.toEqual({
      etag: "",
      shareId: "",
    });
  });

  it("deletes a sheet with DELETE", async () => {
    const { calls } = stubFetch(() => new Response(null, { status: 204 }));
    await expect(deleteSheet("hero 1")).resolves.toBeUndefined();
    expect(calls[0].url).toBe("/api/sheets/hero%201");
    expect(calls[0].init?.method).toBe("DELETE");
    expect(calls[0].init?.credentials).toBe("same-origin");
  });

  it("reads and updates sheet access", async () => {
    const access = {
      shareId: "sr1",
      public: false,
      invites: ["a@example.com"],
      grants: [{ userId: "u1", email: "a@example.com" }],
    };
    const { calls } = stubFetch(() => jsonResponse(access));
    await expect(getSheetAccess("hero-1")).resolves.toEqual(access);
    expect(calls[0].url).toBe("/api/sheets/hero-1/access");
    expect(calls[0].init?.method).toBeUndefined();

    const update = {
      public: true,
      inviteEmails: ["b@example.com"],
      revokeUserIds: ["u2"],
      rotateShareLink: true,
    };
    const { calls: putCalls } = stubFetch(() => jsonResponse(access));
    await expect(setSheetAccess("hero-1", update)).resolves.toEqual(access);
    expect(putCalls[0].url).toBe("/api/sheets/hero-1/access");
    expect(putCalls[0].init?.method).toBe("PUT");
    expect(headersOf(putCalls[0].init)).toEqual({
      "Content-Type": "application/json",
    });
    expect(putCalls[0].init?.body).toBe(JSON.stringify(update));
  });

  it("lists shared sheets with same-origin credentials and fallback", async () => {
    const sheets = [
      { shareId: "s1", title: "Shared", updatedAt: "2026-01-02T00:00:00.000Z" },
    ];
    const { calls } = stubFetch(() => jsonResponse({ sheets }));
    await expect(listShared()).resolves.toEqual(sheets);
    expect(calls[0].url).toBe("/api/sheets/shared");
    expect(calls[0].init?.credentials).toBe("same-origin");

    stubFetch(() => jsonResponse({}));
    await expect(listShared()).resolves.toEqual([]);
  });

  it("gets a shared sheet, validates the nested draft and falls back shareId", async () => {
    const sheet = makeDraft({ id: "shared-hero" });
    const { calls } = stubFetch(() =>
      jsonResponse({ title: "Shared", canEdit: false, sheet }),
    );
    await expect(getSharedSheet("a/b")).resolves.toEqual({
      shareId: "a/b",
      title: "Shared",
      canEdit: false,
      sheet,
    });
    expect(calls[0].url).toBe("/api/share/a%2Fb");
    expect(calls[0].init?.credentials).toBe("same-origin");

    stubFetch(() =>
      jsonResponse({ shareId: "srv", title: "T", canEdit: true, sheet }),
    );
    await expect(getSharedSheet("s")).resolves.toMatchObject({
      shareId: "srv",
      canEdit: true,
    });

    stubFetch(() =>
      jsonResponse({ shareId: "s", title: "T", canEdit: false, sheet: {} }),
    );
    await expect(getSharedSheet("s")).rejects.toThrow(
      "Invalid or unsupported hero draft",
    );
  });

  it("uploads raw draft text with an unconditional PUT", async () => {
    const text = '{"version":1}';
    const { calls } = stubFetch(() => new Response(null, { status: 204 }));
    await expect(putSheetText("hero-1", text)).resolves.toBeUndefined();
    expect(calls[0].url).toBe("/api/sheets/hero-1");
    expect(calls[0].init?.method).toBe("PUT");
    expect(headersOf(calls[0].init)).toEqual({
      "Content-Type": "application/json",
    });
    expect(calls[0].init?.body).toBe(text);
  });

  it("parses API error codes and falls back by status", async () => {
    stubFetch(() => jsonResponse({ error: "custom" }, { status: 400 }));
    await expect(listSheets()).rejects.toMatchObject({
      name: "ApiError",
      status: 400,
      code: "custom",
      message: "custom",
    });

    const cases: [number, string][] = [
      [400, "bad_request"],
      [401, "unauthorized"],
      [404, "not_found"],
      [412, "conflict"],
      [413, "too_large"],
      [429, "rate_limited"],
      [418, "bad_request"],
      [500, "internal"],
      [503, "internal"],
    ];
    for (const [status, code] of cases) {
      stubFetch(() => new Response("not json", { status }));
      await expect(listSheets()).rejects.toMatchObject({ status, code });
    }

    stubFetch(() => jsonResponse({ error: 42 }, { status: 404 }));
    await expect(listSheets()).rejects.toMatchObject({
      status: 404,
      code: "not_found",
    });
  });

  it("maps fetch rejection and invalid success JSON to ApiError", async () => {
    stubFetch(() => {
      throw new TypeError("Failed to fetch");
    });
    const failure = await listSheets().catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(ApiError);
    expect(failure).toMatchObject({ status: 0, code: "network" });

    stubFetch(() => new Response("<html>not json</html>", { status: 200 }));
    await expect(listSheets()).rejects.toMatchObject({
      status: 200,
      code: "invalid_response",
    });
  });
});
