import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ApiError,
  createSheet,
  deleteSheet,
  getSharedSheet,
  getSheet,
  getSheetAccess,
  inviteSheetEmail,
  listShared,
  listSheets,
  portraitUrl,
  revokeSheetEmail,
  setSheetAccess,
  updateSheet,
  uploadSheetPortrait,
} from "../api";
import { maxArtBytes } from "../portrait";
import { makeDraft } from "./fixtures";
import { headersOf, jsonResponse, stubFetch } from "./fetchStub";

afterEach(() => {
  vi.unstubAllGlobals();
});

const pngBytes = "\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR";
const pngDataUrl = `data:image/png;base64,${btoa(pngBytes)}`;

function bodyOf(init?: RequestInit): string {
  return typeof init?.body === "string" ? init.body : "";
}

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

  it("gets a draft from either wrapper or raw JSON without an ETag", async () => {
    const draft = makeDraft();
    const { calls } = stubFetch(() => jsonResponse({ draft }));
    await expect(getSheet("a/b c")).resolves.toEqual({ draft });
    expect(calls[0].url).toBe("/api/sheets/a%2Fb%20c");
    expect(calls[0].init?.credentials).toBe("same-origin");
    expect(calls[0].init?.headers).toBeUndefined();

    stubFetch(() => jsonResponse(draft));
    await expect(getSheet(draft.id)).resolves.toEqual({ draft });
  });

  it("rejects an invalid draft returned by getSheet", async () => {
    stubFetch(() => new Response(JSON.stringify({ nope: true })));
    await expect(getSheet("hero")).rejects.toThrow(
      "Invalid or unsupported hero draft",
    );
    stubFetch(() => new Response("{not json"));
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

  it("creates a sheet with POST using draft.id and the account header", async () => {
    const draft = makeDraft({ id: "hero/1" });
    const { calls } = stubFetch((_url, init) => {
      const body = JSON.parse(bodyOf(init));
      return jsonResponse({ id: body.id, shareId: "share-1" });
    });
    await expect(createSheet(draft, "acct-1")).resolves.toEqual({
      id: "hero/1",
      shareId: "share-1",
    });
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("/api/sheets/hero%2F1");
    expect(calls[0].init?.method).toBe("POST");
    expect(calls[0].init?.credentials).toBe("same-origin");
    expect(headersOf(calls[0].init)).toEqual({
      "Content-Type": "application/json",
      "X-Account-Id": "acct-1",
    });
    expect(JSON.parse(bodyOf(calls[0].init))).toEqual(draft);
    expect((calls[0].init?.headers as Record<string, string>)["If-Match"]).toBe(
      undefined,
    );

    stubFetch(() => jsonResponse({ shareId: "only-share" }));
    await expect(createSheet(draft, "acct-1")).resolves.toEqual({
      id: "hero/1",
      shareId: "only-share",
    });
  });

  it("keeps a server-ready staged art reference with a single POST", async () => {
    const draft = makeDraft({ id: "staged-sheet", portrait: "art:staged.webp" });
    const { calls } = stubFetch(() =>
      jsonResponse({ id: "staged-sheet", shareId: "share-1" }),
    );
    await expect(createSheet(draft, "acct-1")).resolves.toEqual({
      id: "staged-sheet",
      shareId: "share-1",
    });
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("/api/sheets/staged-sheet");
    expect(calls[0].init?.method).toBe("POST");
    expect(JSON.parse(bodyOf(calls[0].init)).portrait).toBe("art:staged.webp");
  });

  it("requires an exact 200 status for create and update writes", async () => {
    for (const status of [201, 202, 204]) {
      const stub = () =>
        new Response(
          status === 204 ? null : JSON.stringify({ id: "h", shareId: "s" }),
          { status },
        );
      stubFetch(stub);
      await expect(
        createSheet(makeDraft({ id: "h" }), "acct-1"),
      ).rejects.toMatchObject({ status, code: "invalid_response" });
      stubFetch(stub);
      await expect(
        updateSheet("h", makeDraft({ id: "h" }), "acct-1"),
      ).rejects.toMatchObject({ status, code: "invalid_response" });
    }
  });

  it("rejects a blank account before every mutation", async () => {
    const { mock } = stubFetch(() => jsonResponse({}));
    const draft = makeDraft();
    for (const call of [
      () => createSheet(draft, " "),
      () => updateSheet("id", draft, ""),
      () => deleteSheet("id", ""),
      () => setSheetAccess("id", { public: true }, ""),
      () => inviteSheetEmail("id", "a@example.com", ""),
      () => revokeSheetEmail("id", "a@example.com", ""),
      () => uploadSheetPortrait("id", new Blob(["x"]), " "),
    ])
      await expect(call()).rejects.toMatchObject({
        status: 0,
        code: "account_required",
      });
    expect(mock).not.toHaveBeenCalled();
  });

  it("updates a sheet with PUT and the account header, matching the path ID", async () => {
    const draft = makeDraft({ id: "different-id" });
    const { calls } = stubFetch(() =>
      jsonResponse({ id: "hero-1", shareId: "share-2" }),
    );
    await expect(updateSheet("hero-1", draft, "acct-1")).resolves.toEqual({
      id: "hero-1",
      shareId: "share-2",
    });
    expect(calls[0].url).toBe("/api/sheets/hero-1");
    expect(calls[0].init?.method).toBe("PUT");
    expect(headersOf(calls[0].init)).toEqual({
      "Content-Type": "application/json",
      "X-Account-Id": "acct-1",
    });
    expect(JSON.parse(bodyOf(calls[0].init))).toEqual({
      ...draft,
      id: "hero-1",
    });
  });

  it("deletes a sheet with DELETE and the account header", async () => {
    const { calls } = stubFetch(() => new Response(null, { status: 204 }));
    await expect(deleteSheet("hero 1", "acct-1")).resolves.toBeUndefined();
    expect(calls[0].url).toBe("/api/sheets/hero%201");
    expect(calls[0].init?.method).toBe("DELETE");
    expect(calls[0].init?.credentials).toBe("same-origin");
    expect(headersOf(calls[0].init)).toEqual({ "X-Account-Id": "acct-1" });
  });

  it("reads access, updates public/rotate, and invites or revokes one email", async () => {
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
    expect(calls[0].init?.headers).toBeUndefined();

    const update = { public: true, rotateShareLink: true };
    const { calls: putCalls } = stubFetch(() => jsonResponse(access));
    await expect(
      setSheetAccess("hero-1", update, "acct-1"),
    ).resolves.toEqual(access);
    expect(putCalls[0].url).toBe("/api/sheets/hero-1/access");
    expect(putCalls[0].init?.method).toBe("PUT");
    expect(headersOf(putCalls[0].init)).toEqual({
      "Content-Type": "application/json",
      "X-Account-Id": "acct-1",
    });
    expect(putCalls[0].init?.body).toBe(JSON.stringify(update));

    const { calls: inviteCalls } = stubFetch(() => jsonResponse(access));
    await expect(
      inviteSheetEmail("hero-1", " b@example.com ", "acct-1"),
    ).resolves.toEqual(access);
    expect(inviteCalls[0].url).toBe("/api/sheets/hero-1/access/invites");
    expect(inviteCalls[0].init?.method).toBe("POST");
    expect(headersOf(inviteCalls[0].init)).toEqual({
      "Content-Type": "application/json",
      "X-Account-Id": "acct-1",
    });
    expect(inviteCalls[0].init?.body).toBe(
      JSON.stringify({ email: " b@example.com " }),
    );

    const { calls: revokeCalls } = stubFetch(() => jsonResponse(access));
    await expect(
      revokeSheetEmail("hero-1", "a@example.com", "acct-1"),
    ).resolves.toEqual(access);
    expect(revokeCalls[0].url).toBe("/api/sheets/hero-1/access/invites");
    expect(revokeCalls[0].init?.method).toBe("DELETE");
    expect(headersOf(revokeCalls[0].init)).toEqual({
      "Content-Type": "application/json",
      "X-Account-Id": "acct-1",
    });
    expect(revokeCalls[0].init?.body).toBe(
      JSON.stringify({ email: "a@example.com" }),
    );
  });

  it("uploads a raw portrait Blob up to 150 KiB and returns its art reference", async () => {
    const blob = new Blob([pngBytes], { type: "image/png" });
    const { calls } = stubFetch(() =>
      jsonResponse({ portrait: "art:abcd1234.webp" }),
    );
    await expect(
      uploadSheetPortrait("hero-1", blob, "acct-1"),
    ).resolves.toEqual({ portrait: "art:abcd1234.webp" });
    expect(calls[0].url).toBe("/api/sheets/hero-1/art");
    expect(calls[0].init?.method).toBe("POST");
    expect(headersOf(calls[0].init)).toEqual({
      "Content-Type": "image/png",
      "X-Account-Id": "acct-1",
    });
    expect(calls[0].init?.body).toBe(blob);

    const { mock } = stubFetch(() => jsonResponse({}));
    await expect(
      uploadSheetPortrait(
        "hero-1",
        new Blob([new Uint8Array(maxArtBytes + 1)]),
        "acct-1",
      ),
    ).rejects.toMatchObject({ status: 413, code: "too_large" });
    await expect(
      uploadSheetPortrait("hero-1", new Blob([]), "acct-1"),
    ).rejects.toMatchObject({ status: 400, code: "bad_request" });
    expect(mock).not.toHaveBeenCalled();
  });

  it("stages an inline portrait under the target ID before the single create POST", async () => {
    const inlineDraft = makeDraft({
      id: "inline-create",
      portrait: pngDataUrl,
    });
    const { calls } = stubFetch((url, init) => {
      if (url.endsWith("/art"))
        return jsonResponse({ portrait: "art:imported.webp" });
      if (init?.method === "POST") {
        const body = JSON.parse(bodyOf(init));
        return jsonResponse({ id: body.id, shareId: "share-1" });
      }
      throw new Error("unexpected " + url);
    });
    const created = await createSheet(inlineDraft, "acct-1");
    expect(created).toMatchObject({
      id: "inline-create",
      shareId: "share-1",
    });
    expect(created.draft?.portrait).toBe("art:imported.webp");
    expect(calls).toHaveLength(2);
    expect(calls[0].url).toBe("/api/sheets/inline-create/art");
    expect(calls[0].init?.method).toBe("POST");
    expect(calls[0].init?.body).toBeInstanceOf(Blob);
    expect((calls[0].init?.body as Blob).type).toBe("image/png");
    expect((calls[0].init?.body as Blob).size).toBe(pngBytes.length);
    expect(calls[1].url).toBe("/api/sheets/inline-create");
    expect(calls[1].init?.method).toBe("POST");
    const body = JSON.parse(bodyOf(calls[1].init));
    expect(body.id).toBe("inline-create");
    expect(body.portrait).toBe("art:imported.webp");
  });

  it("strips inline portraits at both portrait fields and stages the active one", async () => {
    const draft = makeDraft({
      id: "both-fields",
      portrait: pngDataUrl,
      sheet: { portrait: pngDataUrl } as never,
    });
    const { calls } = stubFetch((url, init) => {
      if (url.endsWith("/art"))
        return jsonResponse({ portrait: "art:active.webp" });
      if (init?.method === "POST") {
        const body = JSON.parse(bodyOf(init));
        return jsonResponse({ id: body.id, shareId: "share-both" });
      }
      throw new Error("unexpected " + url);
    });
    const created = await createSheet(draft, "acct-1");
    expect(calls).toHaveLength(2);
    expect(calls[0].url).toBe("/api/sheets/both-fields/art");
    expect(calls[0].init?.method).toBe("POST");
    const body = JSON.parse(bodyOf(calls[1].init));
    expect("portrait" in body).toBe(false);
    expect(body.sheet.portrait).toBe("art:active.webp");
    expect(created.draft?.sheet?.portrait).toBe("art:active.webp");
    expect("portrait" in (created.draft ?? {})).toBe(false);
  });

  it("stages a legacy inline portrait before updating with one PUT", async () => {
    const updatedDraft = makeDraft({ id: "hero-update", portrait: pngDataUrl });
    const { calls } = stubFetch((url, init) => {
      if (url.endsWith("/art"))
        return jsonResponse({ portrait: "art:updated.webp" });
      expect(init?.method).toBe("PUT");
      return jsonResponse({ id: "hero-update", shareId: "share-2" });
    });
    const result = await updateSheet("hero-update", updatedDraft, "acct-1");
    expect(result).toMatchObject({
      id: "hero-update",
      shareId: "share-2",
    });
    expect(result.draft?.portrait).toBe("art:updated.webp");
    expect(calls.map((call) => `${call.init?.method} ${call.url}`)).toEqual([
      "POST /api/sheets/hero-update/art",
      "PUT /api/sheets/hero-update",
    ]);
    const body = JSON.parse(bodyOf(calls[1].init));
    expect(body.portrait).toBe("art:updated.webp");
    expect(body.id).toBe("hero-update");
  });

  it("reuploads copied remote art under the target ID before the single create POST", async () => {
    const draft = makeDraft({
      id: "copy-target",
      sheet: {
        abilities: [],
        ancestry: [],
        class: "",
        equipment: { weapons: [], armor: [], items: [] },
        experiences: [],
        level: 1,
        notes: {},
        portrait: "art:abcd1234.webp",
        sources: [],
        statistics: {},
      } as never,
    });
    const { calls } = stubFetch((url, init) => {
      if (url.endsWith("/art/abcd1234.webp"))
        return new Response(new Blob(["art-bytes"], { type: "image/webp" }), {
          status: 200,
          headers: { "Content-Type": "image/webp" },
        });
      if (url.endsWith("/art") && init?.method === "POST")
        return jsonResponse({ portrait: "art:newcopy.webp" });
      if (init?.method === "POST") {
        const body = JSON.parse(bodyOf(init));
        return jsonResponse({ id: body.id, shareId: "share-copy" });
      }
      throw new Error("unexpected " + url);
    });
    const result = await createSheet(draft, "acct-1", { sheetId: "source-1" });
    expect(result).toMatchObject({ id: "copy-target", shareId: "share-copy" });
    expect(result.draft?.sheet?.portrait).toBe("art:newcopy.webp");
    expect(
      calls.map((call) => `${call.init?.method ?? "GET"} ${call.url}`),
    ).toEqual([
      "GET /api/sheets/source-1/art/abcd1234.webp",
      "POST /api/sheets/copy-target/art",
      "POST /api/sheets/copy-target",
    ]);
    expect((calls[1].init?.body as Blob).type).toBe("image/webp");
    const createdBody = JSON.parse(bodyOf(calls[2].init));
    expect(createdBody.sheet.portrait).toBe("art:newcopy.webp");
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

  it("gets a read-only shared sheet with the current response shape", async () => {
    const sheet = makeDraft({ id: "shared-hero" });
    const { calls } = stubFetch(() =>
      jsonResponse({ title: "Shared", canEdit: true, sheet }),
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
      jsonResponse({ shareId: "srv", title: "T", canEdit: false, sheet }),
    );
    await expect(getSharedSheet("s")).resolves.toMatchObject({
      shareId: "srv",
      canEdit: false,
    });

    stubFetch(() =>
      jsonResponse({ shareId: "s", title: "T", canEdit: false, sheet: {} }),
    );
    await expect(getSharedSheet("s")).rejects.toThrow(
      "Invalid or unsupported hero draft",
    );
  });

  it("exposes portrait URLs for sheet and shared art references", () => {
    expect(portraitUrl("art:abcd1234.webp", { sheetId: "a/b" })).toBe(
      "/api/sheets/a%2Fb/art/abcd1234.webp",
    );
    expect(portraitUrl("art:abcd1234.webp", { shareId: "a/b" })).toBe(
      "/api/share/a%2Fb/art/abcd1234.webp",
    );
    expect(portraitUrl("art:abcd1234.webp", undefined)).toBeUndefined();
    expect(portraitUrl(undefined, { sheetId: "s" })).toBeUndefined();
    expect(portraitUrl(pngDataUrl, { sheetId: "s" })).toBe(pngDataUrl);
    expect(portraitUrl("javascript:alert(1)", { sheetId: "s" })).toBeUndefined();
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
