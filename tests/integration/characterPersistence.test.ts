import { act, createElement, type ReactNode } from "react";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  CookieJar,
  startNodeHarness,
} from "../../worker/test/helpers/node-integration.mjs";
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
} from "../../src/character/api";
import {
  copyLocalHero,
  listLocalCopyOffers,
} from "../../src/character/importLocal";
import { parseDraft, saveDraft, type HeroDraft } from "../../src/character/drafts";
import { maxArtBytes } from "../../src/character/portrait";
import { SheetSessionContext, type SheetSession } from "../../src/character/sheetSession";
import { useHeroSave } from "../../src/components/HeroSave/useHeroSave";
import { renderHook } from "../../src/character/__tests__/renderHook";
import {
  createSameOriginFetchAdapter,
  type CookieJarLike,
} from "./support/sameOriginFetch";
import {
  makeCappedUserDraft,
  makeUserDraft,
  ONE_MIB,
  utf8ByteLength,
} from "./support/heroDraftFixture";
import { installDomEnvironment } from "./support/domEnvironment";

const NOT_FOUND_BODY = '{"error":"not_found"}';
const UNAUTHORIZED_BODY = '{"error":"unauthorized"}';

type AuthenticatedUser = { id: string; email: string; name: string };
type TestHarness = {
  baseUrl: string;
  trustedOrigin: string;
  password: string;
  email(label: string): string;
  authenticate(
    jar: CookieJarLike,
    user: { name: string; email: string },
  ): Promise<AuthenticatedUser>;
  requestText(
    pathname: string,
    options?: {
      jar?: CookieJarLike | null;
      method?: string;
      headers?: Record<string, string>;
      body?: BodyInit | null;
      origin?: boolean;
    },
  ): Promise<{ response: Response; text: string }>;
  sql(statement: string): Promise<void>;
  stop(): Promise<void>;
};

const PNG_HEADER = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  0x49, 0x48, 0x44, 0x52,
]);

function pngBytes(...extra: number[]) {
  return new Uint8Array([...PNG_HEADER, ...extra]);
}

let harness: TestHarness;
let runtime: ReturnType<typeof createSameOriginFetchAdapter>;
let dom: ReturnType<typeof installDomEnvironment> | undefined;
let jarA: CookieJarLike;
let jarB: CookieJarLike;
let anonJar: CookieJarLike;
let userA: AuthenticatedUser;
let userB: AuthenticatedUser;
let emailA: string;
let emailB: string;

async function expectApiError(
  promise: Promise<unknown>,
  status: number,
  code: string,
): Promise<void> {
  const error = await promise.then(
    () => undefined,
    (reason: unknown) => reason,
  );
  expect(error).toBeInstanceOf(ApiError);
  expect(error).toMatchObject({ name: "ApiError", status, code });
}

async function expectOpaque(
  response: Response,
  status: number,
  text: string,
): Promise<void> {
  expect(response.status).toBe(status);
  expect(await response.text()).toBe(text);
}

function expectOpaqueText(
  result: { response: Response; text: string },
  status: number,
  text: string,
): void {
  expect(result.response.status).toBe(status);
  expect(result.text).toBe(text);
}

function signedInSession(user: AuthenticatedUser): SheetSession {
  return { status: "signedIn", user, mode: "cloud" };
}

async function mountSave(initial: SheetSession, accountId?: string) {
  let current = initial;
  const Wrapper = ({ children }: { children: ReactNode }) =>
    createElement(
      SheetSessionContext.Provider,
      { value: current },
      children,
    );
  const handle = await renderHook(
    () => useHeroSave(accountId),
    { wrapper: Wrapper },
  );
  return {
    result: handle.result,
    setSession: async (next: SheetSession) => {
      current = next;
      await handle.rerender();
    },
    unmount: handle.unmount,
  };
}

async function expectImage(
  response: Response,
  bytes: Uint8Array,
  contentType = "image/png",
): Promise<void> {
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toBe(contentType);
  expect(new Uint8Array(await response.arrayBuffer())).toEqual(bytes);
}

beforeAll(async () => {
  dom = installDomEnvironment();
  harness = (await startNodeHarness()) as TestHarness;
  runtime = createSameOriginFetchAdapter(harness);
  jarA = new CookieJar();
  jarB = new CookieJar();
  anonJar = new CookieJar();
  emailA = harness.email("a");
  emailB = harness.email("b");
  userA = await harness.authenticate(jarA, { name: "User A", email: emailA });
  userB = await harness.authenticate(jarB, { name: "User B", email: emailB });
}, 120_000);

afterAll(async () => {
  await harness?.stop();
  await dom?.cleanup();
});

describe("character persistence integration", () => {
  it("manually saves a cloud draft through useHeroSave and receives the real Worker acknowledgement", async () => {
    const draft = makeUserDraft("Hooked");
    const mount = await mountSave(signedInSession(userA), userA.id);
    try {
      let saved: HeroDraft | undefined;
      await runtime.runAs(jarA, async () => {
        await act(async () => {
          saved = await mount.result.current.save(draft);
        });
        expect(mount.result.current.status).toBe("saved");
        expect(mount.result.current.errorKind).toBeUndefined();
        expect(saved?.id).toBe(draft.id);
        expect(saved?.id).toMatch(
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
        );
        expect(saved?.name).toBe(draft.name);
        expect((await getSheet(saved!.id)).draft).toEqual(saved);

        const revised = { ...saved!, name: "Hooked Revised" };
        let updated: HeroDraft | undefined;
        await act(async () => {
          updated = await mount.result.current.save(revised, saved);
        });
        expect(mount.result.current.status).toBe("saved");
        expect(updated?.id).toBe(saved!.id);
        expect(updated?.name).toBe("Hooked Revised");
        expect((await getSheet(saved!.id)).draft).toEqual(updated);
      });
    } finally {
      await mount.unmount();
    }
  });

  it("saves with last-write-wins updates and returns 200 {id,shareId} without ETags", async () => {
    const draft = makeUserDraft("LWW");
    const created = await runtime.runAs(jarA, () =>
      createSheet(draft, userA.id),
    );
    expect(Object.keys(created).sort()).toEqual(["id", "shareId"]);
    expect(created.id).toBe(draft.id);
    expect(created.shareId).toMatch(/^[A-Za-z0-9_-]{12}$/);

    const firstWrite: HeroDraft = {
      ...draft,
      id: created.id,
      name: "First write",
    };
    const firstResult = await runtime.runAs(jarA, () =>
      updateSheet(created.id, firstWrite, userA.id),
    );
    expect(firstResult).toEqual({ id: created.id, shareId: created.shareId });

    const lastWrite: HeroDraft = { ...firstWrite, name: "Last write wins" };
    const lastResult = await runtime.runAs(jarA, () =>
      updateSheet(created.id, lastWrite, userA.id),
    );
    expect(lastResult).toEqual(firstResult);

    const got = await runtime.runAs(jarA, () => getSheet(created.id));
    expect(got).toEqual({ draft: lastWrite });
  });

  it("rejects stale-account mutations and blocks the hook after an account switch", async () => {
    const draft = makeUserDraft("Stale");
    const created = await runtime.runAs(jarA, () =>
      createSheet(draft, userA.id),
    );
    const stored: HeroDraft = { ...draft, id: created.id };
    const json = { "Content-Type": "application/json" };
    const stale = { ...json, "X-Account-Id": userB.id };
    const freshId = crypto.randomUUID();
    const portaitBytes = pngBytes(1, 2, 3);

    const mutations: {
      label: string;
      path: string;
      method: string;
      headers: Record<string, string>;
      body?: BodyInit;
    }[] = [
      {
        label: "create",
        path: `/api/sheets/${freshId}`,
        method: "POST",
        headers: stale,
        body: JSON.stringify({ ...draft, id: freshId }),
      },
      {
        label: "update",
        path: `/api/sheets/${created.id}`,
        method: "PUT",
        headers: stale,
        body: JSON.stringify({ ...stored, name: "Hijack" }),
      },
      {
        label: "delete",
        path: `/api/sheets/${created.id}`,
        method: "DELETE",
        headers: stale,
      },
      {
        label: "public access",
        path: `/api/sheets/${created.id}/access`,
        method: "PUT",
        headers: stale,
        body: JSON.stringify({ public: true }),
      },
      {
        label: "invite",
        path: `/api/sheets/${created.id}/access/invites`,
        method: "POST",
        headers: stale,
        body: JSON.stringify({ email: emailB }),
      },
      {
        label: "revoke",
        path: `/api/sheets/${created.id}/access/invites`,
        method: "DELETE",
        headers: stale,
        body: JSON.stringify({ email: emailB }),
      },
      {
        label: "portrait",
        path: `/api/sheets/${created.id}/art`,
        method: "POST",
        headers: { "Content-Type": "image/png", "X-Account-Id": userB.id },
        body: portaitBytes,
      },
    ];

    for (const mutation of mutations) {
      const result = await harness.requestText(mutation.path, {
        jar: jarA,
        method: mutation.method,
        headers: mutation.headers,
        body: mutation.body,
      });
      expectOpaqueText(result, 401, UNAUTHORIZED_BODY);
    }
    const missingHeader = await harness.requestText(
      `/api/sheets/${created.id}`,
      {
        jar: jarA,
        method: "PUT",
        headers: json,
        body: JSON.stringify({ ...stored, name: "No header" }),
      },
    );
    expectOpaqueText(missingHeader, 401, UNAUTHORIZED_BODY);
    const anonymous = await harness.requestText(`/api/sheets/${created.id}`, {
      method: "DELETE",
      headers: { "X-Account-Id": userA.id },
    });
    expectOpaqueText(anonymous, 401, UNAUTHORIZED_BODY);

    expect((await runtime.runAs(jarA, () => getSheet(created.id))).draft).toEqual(
      stored,
    );
    expect(
      (await runtime.runAs(jarA, () => listSheets())).some(
        (sheet) => sheet.id === freshId,
      ),
    ).toBe(false);

    const hookDraft = makeUserDraft("Stale Hook");
    const mount = await mountSave(signedInSession(userA));
    try {
      await mount.setSession(signedInSession(userB));
      let saved: HeroDraft | undefined;
      await act(async () => {
        saved = await mount.result.current.save(hookDraft);
      });
      expect(saved).toBeUndefined();
      expect(mount.result.current.status).toBe("failed");
      expect(mount.result.current.errorKind).toBe("auth");
      expect(
        (await runtime.runAs(jarA, () => listSheets())).some(
          (sheet) => sheet.title === hookDraft.name,
        ),
      ).toBe(false);
    } finally {
      await mount.unmount();
    }
  });

  it("invites by email, claims only for a verified email, and revokes by email", async () => {
    const draft = makeUserDraft("Invite");
    const created = await runtime.runAs(jarA, () =>
      createSheet(draft, userA.id),
    );
    expect(
      await runtime.runAs(jarA, () => getSheetAccess(created.id)),
    ).toEqual({
      shareId: created.shareId,
      public: false,
      invites: [],
      grants: [],
    });

    const invited = await runtime.runAs(jarA, () =>
      inviteSheetEmail(
        created.id,
        `  ${emailB.toUpperCase()}  `,
        userA.id,
      ),
    );
    expect(invited).toEqual({
      shareId: created.shareId,
      public: false,
      invites: [emailB],
      grants: [],
    });

    await harness.sql(
      `UPDATE user SET email_verified = 0 WHERE id = '${userB.id}'`,
    );
    await expectApiError(
      runtime.runAs(jarB, () => getSharedSheet(created.shareId)),
      404,
      "not_found",
    );
    expect(
      (await runtime.runAs(jarB, () => listShared())).some(
        (row) => row.shareId === created.shareId,
      ),
    ).toBe(false);
    expect(
      (await runtime.runAs(jarA, () => getSheetAccess(created.id))).invites,
    ).toEqual([emailB]);

    await harness.sql(
      `UPDATE user SET email_verified = 1 WHERE id = '${userB.id}'`,
    );
    const viewed = await runtime.runAs(jarB, () =>
      getSharedSheet(created.shareId),
    );
    expect(viewed).toMatchObject({
      shareId: created.shareId,
      title: draft.name,
      canEdit: false,
    });
    expect(viewed.sheet).toEqual({ ...draft, id: created.id });
    expect(
      await runtime.runAs(jarA, () => getSheetAccess(created.id)),
    ).toEqual({
      shareId: created.shareId,
      public: false,
      invites: [],
      grants: [{ userId: userB.id, email: emailB }],
    });
    expect(
      (await runtime.runAs(jarB, () => listShared())).find(
        (row) => row.shareId === created.shareId,
      ),
    ).toMatchObject({ shareId: created.shareId, title: draft.name });

    const revoked = await runtime.runAs(jarA, () =>
      revokeSheetEmail(created.id, emailB, userA.id),
    );
    expect(revoked).toEqual({
      shareId: created.shareId,
      public: false,
      invites: [],
      grants: [],
    });
    await expectApiError(
      runtime.runAs(jarB, () => getSharedSheet(created.shareId)),
      404,
      "not_found",
    );
    expect(
      (await runtime.runAs(jarB, () => listShared())).some(
        (row) => row.shareId === created.shareId,
      ),
    ).toBe(false);

    const pending = await runtime.runAs(jarA, () =>
      inviteSheetEmail(created.id, "  GHOST@Test.Local ", userA.id),
    );
    expect(pending.invites).toEqual(["ghost@test.local"]);
    const pendingRevoked = await runtime.runAs(jarA, () =>
      revokeSheetEmail(created.id, "ghost@test.local", userA.id),
    );
    expect(pendingRevoked.invites).toEqual([]);
  });

  it("offers local heroes opt-in and creates a fresh cloud copy each repeat without deleting the local hero", async () => {
    const local = makeUserDraft("Local Offer");
    const savedLocal = saveDraft(local);
    const key = `legends-rise:hero:${local.id}`;
    expect(localStorage.getItem(key)).toBe(JSON.stringify(savedLocal));

    let offers = listLocalCopyOffers(userA.id);
    expect(offers).toHaveLength(1);
    expect(offers[0].draft).toEqual(savedLocal);
    expect(offers[0].status).toBe("new");

    const first = await runtime.runAs(jarA, () =>
      copyLocalHero(savedLocal, userA.id),
    );
    expect(first.id).not.toBe(savedLocal.id);
    expect(first.shareId).toMatch(/^[A-Za-z0-9_-]{12}$/);
    expect(localStorage.getItem(key)).toBe(JSON.stringify(savedLocal));
    expect(listLocalCopyOffers(userA.id)).toEqual([]);
    expect(listLocalCopyOffers(userB.id)).toHaveLength(1);

    const firstCloud = await runtime.runAs(jarA, () => getSheet(first.id));
    expect(firstCloud.draft).toMatchObject({
      id: first.id,
      name: savedLocal.name,
    });
    expect(firstCloud.draft.modifiedAt).toEqual(expect.any(String));

    const changed: HeroDraft = { ...savedLocal, name: "Local Offer Changed" };
    localStorage.setItem(key, JSON.stringify(changed));
    offers = listLocalCopyOffers(userA.id);
    expect(offers).toHaveLength(1);
    expect(offers[0]).toMatchObject({
      status: "changed",
      cloudId: first.id,
      draft: changed,
    });

    const second = await runtime.runAs(jarA, () =>
      copyLocalHero(offers[0].draft, userA.id),
    );
    expect(second.id).not.toBe(first.id);
    expect(listLocalCopyOffers(userA.id)).toEqual([]);
    expect(localStorage.getItem(key)).not.toBeNull();
    const cloudIds = (await runtime.runAs(jarA, () => listSheets())).map(
      (sheet) => sheet.id,
    );
    expect(cloudIds).toEqual(expect.arrayContaining([first.id, second.id]));
  });

  it("deletes a sheet and its share route, while foreign and repeated deletes are opaque 404s", async () => {
    const draft = makeUserDraft("Delete");
    const created = await runtime.runAs(jarA, () =>
      createSheet(draft, userA.id),
    );
    await runtime.runAs(jarA, () =>
      setSheetAccess(created.id, { public: true }, userA.id),
    );
    await expectApiError(
      runtime.runAs(jarB, () => deleteSheet(created.id, userB.id)),
      404,
      "not_found",
    );

    await runtime.runAs(jarA, () => deleteSheet(created.id, userA.id));
    await expectApiError(
      runtime.runAs(jarA, () => getSheet(created.id)),
      404,
      "not_found",
    );
    await expectApiError(
      runtime.runAs(jarA, () => getSheetAccess(created.id)),
      404,
      "not_found",
    );
    expect(
      (await runtime.runAs(jarA, () => listSheets())).some(
        (sheet) => sheet.id === created.id,
      ),
    ).toBe(false);
    await expectApiError(
      runtime.runAs(jarA, () => deleteSheet(created.id, userA.id)),
      404,
      "not_found",
    );
    await expectApiError(
      runtime.runAs(anonJar, () => getSharedSheet(created.shareId)),
      404,
      "not_found",
    );
  });

  it("accepts exactly 1 MiB and rejects 1 MiB + 1 without mutating the stored sheet", async () => {
    const exact = makeCappedUserDraft("Cap Exact", ONE_MIB);
    const created = await runtime.runAs(jarA, () =>
      createSheet(exact.draft, userA.id),
    );
    expect(created.shareId).toMatch(/^[A-Za-z0-9_-]{12}$/);
    const stored = await runtime.runAs(jarA, () => getSheet(created.id));
    expect(stored.draft).toEqual({ ...exact.draft, id: created.id });

    const overDraft = parseDraft(
      JSON.stringify({
        ...exact.draft,
        id: created.id,
        notes: {
          ...exact.draft.notes,
          identity: `${exact.draft.notes.identity ?? ""}x`,
        },
      }),
    );
    expect(utf8ByteLength(JSON.stringify(overDraft))).toBe(ONE_MIB + 1);
    await expectApiError(
      runtime.runAs(jarA, () => updateSheet(created.id, overDraft, userA.id)),
      413,
      "too_large",
    );
    expect(
      (await runtime.runAs(jarA, () => getSheet(created.id))).draft,
    ).toEqual(stored.draft);

    const overCreate = makeCappedUserDraft("Cap Over Create", ONE_MIB + 1);
    await expectApiError(
      runtime.runAs(jarA, () => createSheet(overCreate.draft, userA.id)),
      413,
      "too_large",
    );
    expect(
      (await runtime.runAs(jarA, () => listSheets())).some(
        (sheet) => sheet.title === overCreate.draft.name,
      ),
    ).toBe(false);
  });

  it("stores portrait refs and enforces owner, share, and current-version authorization", async () => {
    const draft = makeUserDraft("Portrait");
    const created = await runtime.runAs(jarA, () =>
      createSheet(draft, userA.id),
    );
    const image = pngBytes(1, 2, 3);
    const uploaded = await runtime.runAs(jarA, () =>
      uploadSheetPortrait(
        created.id,
        new Blob([image], { type: "image/png" }),
        userA.id,
      ),
    );
    expect(uploaded.portrait).toMatch(/^art:[a-f0-9]{8}\.png$/);
    const version = uploaded.portrait.slice(4);
    const withPortrait: HeroDraft = {
      ...draft,
      id: created.id,
      portrait: uploaded.portrait,
    };
    expect(
      await runtime.runAs(jarA, () =>
        updateSheet(created.id, withPortrait, userA.id),
      ),
    ).toEqual({ id: created.id, shareId: created.shareId });
    expect(
      (await runtime.runAs(jarA, () => getSheet(created.id))).draft.portrait,
    ).toBe(uploaded.portrait);

    const ownerPath = portraitUrl(uploaded.portrait, {
      sheetId: created.id,
    })!;
    const sharePath = portraitUrl(uploaded.portrait, {
      shareId: created.shareId,
    })!;
    expect(ownerPath).toBe(
      `/api/sheets/${created.id}/art/${version}`,
    );
    expect(sharePath).toBe(
      `/api/share/${created.shareId}/art/${version}`,
    );

    await expectImage(
      await runtime.runAs(jarA, () => fetch(ownerPath)),
      image,
    );
    await expectOpaque(
      await runtime.runAs(anonJar, () => fetch(ownerPath)),
      401,
      UNAUTHORIZED_BODY,
    );
    await expectOpaque(
      await runtime.runAs(jarB, () => fetch(ownerPath)),
      404,
      NOT_FOUND_BODY,
    );

    await runtime.runAs(jarA, () =>
      setSheetAccess(created.id, { public: true }, userA.id),
    );
    expect(
      (await runtime.runAs(jarB, () => getSharedSheet(created.shareId))).sheet
        .portrait,
    ).toBe(uploaded.portrait);
    await expectImage(
      await runtime.runAs(anonJar, () => fetch(sharePath)),
      image,
    );

    await runtime.runAs(jarA, () =>
      setSheetAccess(created.id, { public: false }, userA.id),
    );
    await expectOpaque(
      await runtime.runAs(anonJar, () => fetch(sharePath)),
      404,
      NOT_FOUND_BODY,
    );
    await expectOpaque(
      await runtime.runAs(jarB, () => fetch(sharePath)),
      404,
      NOT_FOUND_BODY,
    );
    await runtime.runAs(jarA, () =>
      inviteSheetEmail(created.id, emailB, userA.id),
    );
    await expectImage(
      await runtime.runAs(jarB, () => fetch(sharePath)),
      image,
    );

    const image2 = pngBytes(9, 9);
    const uploaded2 = await runtime.runAs(jarA, () =>
      uploadSheetPortrait(
        created.id,
        new Blob([image2], { type: "image/png" }),
        userA.id,
      ),
    );
    expect(uploaded2.portrait).not.toBe(uploaded.portrait);
    await runtime.runAs(jarA, () =>
      updateSheet(
        created.id,
        { ...withPortrait, portrait: uploaded2.portrait },
        userA.id,
      ),
    );
    await expectOpaque(
      await runtime.runAs(jarB, () => fetch(sharePath)),
      404,
      NOT_FOUND_BODY,
    );
    const newSharePath = portraitUrl(uploaded2.portrait, {
      shareId: created.shareId,
    })!;
    await expectImage(
      await runtime.runAs(jarB, () => fetch(newSharePath)),
      image2,
    );

    await expectApiError(
      runtime.runAs(jarA, () =>
        uploadSheetPortrait(
          created.id,
          new Blob([new Uint8Array(maxArtBytes + 1)], { type: "image/png" }),
          userA.id,
        ),
      ),
      413,
      "too_large",
    );
    await expectApiError(
      runtime.runAs(jarA, () =>
        uploadSheetPortrait(
          created.id,
          new Blob([new Uint8Array([1, 2, 3])], { type: "image/png" }),
          userA.id,
        ),
      ),
      400,
      "bad_request",
    );

    const inline = makeUserDraft("Inline Portrait");
    inline.portrait = `data:image/png;base64,${btoa(String.fromCharCode(...PNG_HEADER))}`;
    const inlineCreated = await runtime.runAs(jarA, () =>
      createSheet(inline, userA.id),
    );
    const inlineStored = await runtime.runAs(jarA, () =>
      getSheet(inlineCreated.id),
    );
    expect(inlineStored.draft.portrait).toMatch(/^art:[a-f0-9]{8}\.png$/);

    await runtime.runAs(jarA, () => deleteSheet(created.id, userA.id));
    await expectOpaque(
      await runtime.runAs(jarA, () => fetch(ownerPath)),
      404,
      NOT_FOUND_BODY,
    );
  });
});
