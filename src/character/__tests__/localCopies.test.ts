import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { copyLocalHero, listLocalCopyOffers } from "../localCopies";
import { makeDraft, heroKey } from "./fixtures";
import { headersOf, jsonResponse, stubFetch } from "./fetchStub";

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function seed(draft = makeDraft({ id: "local-1", name: "Local Hero" })) {
  const text = JSON.stringify(draft);
  localStorage.setItem(heroKey(draft.id), text);
  return { draft, text };
}

function bodyOf(init?: RequestInit) {
  return typeof init?.body === "string" ? init.body : "";
}

describe("local copy offers", () => {
  it("offers uncopied local drafts without touching the originals", () => {
    const { draft, text } = seed();
    const offers = listLocalCopyOffers("acct-a");
    expect(offers).toHaveLength(1);
    expect(offers[0].draft).toEqual(draft);
    expect(offers[0].status).toBe("new");
    expect(offers[0].copiedAt).toBeUndefined();
    expect(localStorage.getItem(heroKey(draft.id))).toBe(text);
  });

  it("copies with a fresh cloud UUID, binds the account, and keeps the original", async () => {
    const { draft, text } = seed();
    const { calls } = stubFetch((_url, init, call) => {
      const body = JSON.parse(bodyOf(init));
      return jsonResponse({ id: body.id, shareId: `share-${call}` });
    });
    const created = await copyLocalHero(draft, "acct-a");
    expect(created.id).not.toBe(draft.id);
    expect(created.shareId).toBe("share-1");
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(`/api/sheets/${created.id}`);
    expect(calls[0].init?.method).toBe("POST");
    expect(headersOf(calls[0].init)["X-Account-Id"]).toBe("acct-a");
    const sent = JSON.parse(bodyOf(calls[0].init));
    expect(sent.id).toBe(created.id);
    expect(sent.name).toBe("Local Hero");
    expect(sent.modifiedAt).toEqual(expect.any(String));
    expect(localStorage.getItem(heroKey(draft.id))).toBe(text);
    expect(listLocalCopyOffers("acct-a")).toEqual([]);
  });

  it("tracks copies separately per account and offers changed heroes again", async () => {
    const { draft, text } = seed();
    stubFetch((_url, init, call) => {
      const body = JSON.parse(bodyOf(init));
      return jsonResponse({ id: body.id, shareId: `share-${call}` });
    });
    const first = await copyLocalHero(draft, "acct-a");
    expect(listLocalCopyOffers("acct-b")).toHaveLength(1);
    expect(listLocalCopyOffers("acct-b")[0].status).toBe("new");

    const changed = { ...draft, name: "Changed Hero" };
    localStorage.setItem(heroKey(draft.id), JSON.stringify(changed));
    const offers = listLocalCopyOffers("acct-a");
    expect(offers).toHaveLength(1);
    expect(offers[0].status).toBe("changed");
    expect(offers[0].cloudId).toBe(first.id);
    expect(offers[0].copiedAt).toEqual(expect.any(String));

    const second = await copyLocalHero(changed, "acct-a");
    expect(second.id).not.toBe(first.id);
    expect(listLocalCopyOffers("acct-a")).toEqual([]);
    expect(localStorage.getItem(heroKey(draft.id))).toBe(
      JSON.stringify(changed),
    );
    expect(localStorage.getItem(heroKey(draft.id))).not.toBe(text);
  });

  it("ignores an unchanged draft whose modifiedAt timestamp changed", async () => {
    const { draft } = seed();
    stubFetch((_url, init) => {
      const body = JSON.parse(bodyOf(init));
      return jsonResponse({ id: body.id, shareId: "share-1" });
    });
    await copyLocalHero(draft, "acct-a");
    localStorage.setItem(
      heroKey(draft.id),
      JSON.stringify({ ...draft, modifiedAt: "2026-12-30T00:00:00.000Z" }),
    );
    expect(listLocalCopyOffers("acct-a")).toEqual([]);
  });

  it("keeps the offer when the cloud copy fails", async () => {
    const { draft, text } = seed();
    stubFetch(() => jsonResponse({ error: "internal" }, { status: 500 }));
    await expect(copyLocalHero(draft, "acct-a")).rejects.toMatchObject({
      status: 500,
      code: "internal",
    });
    expect(localStorage.getItem(heroKey(draft.id))).toBe(text);
    expect(listLocalCopyOffers("acct-a")).toHaveLength(1);
    expect(listLocalCopyOffers("acct-a")[0].status).toBe("new");
  });

  it("rejects a missing account locally and ignores corrupt trackers", async () => {
    const { draft } = seed();
    const { mock } = stubFetch(() => jsonResponse({}));
    await expect(copyLocalHero(draft, " ")).rejects.toMatchObject({
      status: 0,
      code: "account_required",
    });
    expect(listLocalCopyOffers("")).toEqual([]);
    expect(mock).not.toHaveBeenCalled();

    localStorage.setItem(
      "legends-rise:local-copies:acct-a",
      "{not json",
    );
    expect(listLocalCopyOffers("acct-a")).toHaveLength(1);
  });

  it("ignores corrupt local records and skips storage errors", () => {
    localStorage.setItem(heroKey("broken"), "{not json");
    expect(listLocalCopyOffers("acct-a")).toEqual([]);

    seed();
    const key = vi.spyOn(localStorage, "key").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    try {
      expect(listLocalCopyOffers("acct-a")).toEqual([]);
    } finally {
      key.mockRestore();
    }
  });

  it("imports a local inline portrait to R2 when copying", async () => {
    const png = "\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR";
    const { draft } = seed(
      makeDraft({
        id: "portrait-local",
        name: "Portrait Hero",
        portrait: `data:image/png;base64,${btoa(png)}`,
      }),
    );
    const { calls } = stubFetch((url, init) => {
      if (url.endsWith("/art"))
        return jsonResponse({ portrait: "art:localcopy.webp" });
      if (init?.method === "POST") {
        const body = JSON.parse(bodyOf(init));
        return jsonResponse({ id: body.id, shareId: "share-portrait" });
      }
      return jsonResponse({ id: "x", shareId: "share-portrait" });
    });
    const created = await copyLocalHero(draft, "acct-a");
    expect(created.shareId).toBe("share-portrait");
    expect(created.id).not.toBe(draft.id);
    expect(calls.map((call) => `${call.init?.method} ${call.url}`)).toEqual([
      `POST /api/sheets/${created.id}/art`,
      `POST /api/sheets/${created.id}`,
    ]);
    expect(JSON.parse(bodyOf(calls[1].init)).portrait).toBe(
      "art:localcopy.webp",
    );
    expect(localStorage.getItem(heroKey(draft.id))).not.toBeNull();
  });

  it("forwards sheet source context and stages copied art under the fresh copy ID", async () => {
    const draft = makeDraft({
      id: "local-art",
      name: "Art Hero",
      sheet: { portrait: "art:abcd1234.webp" } as never,
    });
    seed(draft);
    const { calls } = stubFetch((url, init) => {
      if (url.endsWith("/art/abcd1234.webp"))
        return new Response(new Blob(["source-art"], { type: "image/webp" }), {
          status: 200,
          headers: { "Content-Type": "image/webp" },
        });
      if (url.endsWith("/art") && init?.method === "POST")
        return jsonResponse({ portrait: "art:copied.webp" });
      if (init?.method === "POST") {
        const body = JSON.parse(bodyOf(init));
        return jsonResponse({ id: body.id, shareId: "share-art" });
      }
      throw new Error("unexpected " + url);
    });
    const created = await copyLocalHero(draft, "acct-a", {
      sheetId: "source-sheet",
    });
    expect(created.id).not.toBe(draft.id);
    expect(created.shareId).toBe("share-art");
    expect(
      calls.map((call) => `${call.init?.method ?? "GET"} ${call.url}`),
    ).toEqual([
      "GET /api/sheets/source-sheet/art/abcd1234.webp",
      `POST /api/sheets/${created.id}/art`,
      `POST /api/sheets/${created.id}`,
    ]);
    expect(JSON.parse(bodyOf(calls[2].init)).sheet.portrait).toBe(
      "art:copied.webp",
    );
    expect(localStorage.getItem(heroKey(draft.id))).not.toBeNull();
  });
});
