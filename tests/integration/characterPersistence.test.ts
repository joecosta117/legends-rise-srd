import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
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
  listShared,
  listSheets,
  putSheetText,
  setSheetAccess,
  updateSheet,
} from "../../src/character/api";
import { fetchSession, signOut } from "../../src/character/authClient";
import { migrateLocalDrafts } from "../../src/character/importLocal";
import { parseDraft, saveDraft, type HeroDraft } from "../../src/character/drafts";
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
      body?: string | null;
      origin?: boolean;
    },
  ): Promise<{ response: Response; text: string }>;
  fetch(request: Request): Promise<Response>;
  stop(): Promise<void>;
};

let harness: TestHarness;
let runtime: ReturnType<typeof createSameOriginFetchAdapter>;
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

async function signInExistingUser(
  jar: CookieJarLike,
  email: string,
): Promise<void> {
  const signIn = await harness.requestText("/api/auth/sign-in/email", {
    jar,
    method: "POST",
    origin: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: harness.password }),
  });
  expect(signIn.response.status, signIn.text).toBe(200);
}

async function createOwnedSheet(jar: CookieJarLike, label: string) {
  const draft = makeUserDraft(label);
  const created = await runtime.runAs(jar, () => createSheet(draft));
  return { draft, created };
}

beforeAll(async () => {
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
});

describe("character persistence integration", () => {
  it("serves health and fails closed on absolute, non-same-origin, and redirect requests", async () => {
    expect(harness.baseUrl).toBe("http://127.0.0.1");
    expect(harness.trustedOrigin).toBe("http://127.0.0.1");

    const health = await harness.requestText("/api/health");
    expect(health.response.status).toBe(200);
    expect(health.text).toBe('{"ok":true}');
    expect(health.response.headers.get("content-type")).toMatch(
      /^application\/json\b/,
    );
    expect(health.response.headers.get("cache-control")).toBe("no-store");

    const relativeHealth = await runtime.runAs(anonJar, () =>
      fetch("/api/health", { credentials: "same-origin" }),
    );
    expect(relativeHealth.status).toBe(200);
    expect(await relativeHealth.json()).toEqual({ ok: true });

    await expect(
      runtime.runAs(anonJar, () =>
        fetch("https://example.test/api/health"),
      ),
    ).rejects.toThrow(/relative \/api\//);
    await expect(
      runtime.runAs(anonJar, () => fetch(`${harness.baseUrl}/api/health`)),
    ).rejects.toThrow(/relative \/api\//);
    await expect(
      runtime.runAs(anonJar, () => fetch("//127.0.0.1/api/health")),
    ).rejects.toThrow(/relative \/api\//);
    await expect(
      runtime.runAs(anonJar, () => fetch("/api/../health")),
    ).rejects.toThrow(/non-same-origin path/);
    await expect(
      runtime.runAs(anonJar, () =>
        fetch("/api/health", { redirect: "follow" }),
      ),
    ).rejects.toThrow(/redirect/i);
  });

  it("dispatches through node harness without calling native fetch", async () => {
    const originalFetch = globalThis.fetch;
    const nativeFetchGuard = vi.fn(() => {
      throw new Error("Native network fetch is forbidden in integration tests");
    });
    globalThis.fetch = nativeFetchGuard as unknown as typeof fetch;
    try {
      const health = await runtime.runAs(anonJar, () =>
        fetch("/api/health", { credentials: "same-origin" }),
      );
      expect(health.status).toBe(200);
      expect(await health.json()).toEqual({ ok: true });
      const sheets = await runtime.runAs(jarA, () => listSheets());
      expect(Array.isArray(sheets)).toBe(true);
      expect(nativeFetchGuard).not.toHaveBeenCalled();
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("uses real auth session cookies, signs out, and returns 401 for unauthenticated API calls", async () => {
    expect(await runtime.runAs(anonJar, () => fetchSession())).toBeNull();
    await expectApiError(
      runtime.runAs(anonJar, () => listSheets()),
      401,
      "unauthorized",
    );
    await expectApiError(
      runtime.runAs(anonJar, () => getSheet(crypto.randomUUID())),
      401,
      "unauthorized",
    );
    const anonymousDraft = makeUserDraft("Anonymous Create");
    await expectApiError(
      runtime.runAs(anonJar, () => createSheet(anonymousDraft)),
      401,
      "unauthorized",
    );

    const rawUnauthorized = await harness.requestText("/api/sheets");
    expect(rawUnauthorized.response.status).toBe(401);
    expect(rawUnauthorized.text).toBe(UNAUTHORIZED_BODY);

    const session = await runtime.runAs(jarA, () => fetchSession());
    expect(session?.user).toMatchObject({
      id: userA.id,
      email: emailA,
      name: "User A",
    });

    await runtime.runAs(jarA, () => signOut());
    expect(await runtime.runAs(jarA, () => fetchSession())).toBeNull();
    await expectApiError(
      runtime.runAs(jarA, () => listSheets()),
      401,
      "unauthorized",
    );

    await signInExistingUser(jarA, emailA);
    expect(
      (await runtime.runAs(jarA, () => fetchSession()))?.user.id,
    ).toBe(userA.id);
  });

  it("creates, reads, lists, updates with ETag, rejects stale ETag with 412, and deletes", async () => {
    const { draft, created } = await createOwnedSheet(jarA, "CRUD");
    expect(created.etag).toBeTruthy();
    expect(created.shareId).toMatch(/^[A-Za-z0-9_-]{12}$/);

    const got = await runtime.runAs(jarA, () => getSheet(draft.id));
    expect(got.draft).toEqual(draft);
    expect(got.etag).toBe(created.etag);

    const list = await runtime.runAs(jarA, () => listSheets());
    expect(list).toContainEqual({
      id: draft.id,
      title: draft.name,
      updatedAt: draft.modifiedAt,
      public: false,
      shareId: created.shareId,
    });

    const access = await runtime.runAs(jarA, () =>
      getSheetAccess(draft.id),
    );
    expect(access).toEqual({
      shareId: created.shareId,
      public: false,
      invites: [],
      grants: [],
    });

    const revised: HeroDraft = {
      ...draft,
      name: `${draft.name} Revised`,
      notes: { ...draft.notes, identity: "Revised note" },
    };
    const updated = await runtime.runAs(jarA, () =>
      updateSheet(draft.id, revised, created.etag),
    );
    expect(updated.etag).toBeTruthy();
    expect(updated.etag).not.toBe(created.etag);
    expect(updated.shareId).toBe(created.shareId);

    await expectApiError(
      runtime.runAs(jarA, () => updateSheet(draft.id, draft, created.etag)),
      412,
      "conflict",
    );
    const afterStale = await runtime.runAs(jarA, () => getSheet(draft.id));
    expect(afterStale.draft).toEqual(revised);
    expect(afterStale.etag).toBe(updated.etag);

    await runtime.runAs(jarA, () => deleteSheet(draft.id));
    await expectApiError(
      runtime.runAs(jarA, () => getSheet(draft.id)),
      404,
      "not_found",
    );
    const afterDelete = await runtime.runAs(jarA, () => listSheets());
    expect(afterDelete.some((entry) => entry.id === draft.id)).toBe(false);
  });

  it("returns identical opaque 404 body and contract headers for missing own, foreign own, and unknown share targets", async () => {
    const { draft, created } = await createOwnedSheet(jarA, "Opaque");
    const unknownId = crypto.randomUUID();
    const cases: {
      label: string;
      pathname: string;
      options: { jar?: CookieJarLike };
    }[] = [
      {
        label: "missing own",
        pathname: `/api/sheets/${unknownId}`,
        options: { jar: jarA },
      },
      {
        label: "foreign own",
        pathname: `/api/sheets/${draft.id}`,
        options: { jar: jarB },
      },
      {
        label: "unknown share",
        pathname: "/api/share/AAAAAAAAAAAA",
        options: {},
      },
    ];

    const signatures: {
      label: string;
      contentType: string | null;
      cacheControl: string | null;
      etag: string | null;
    }[] = [];
    for (const { label, pathname, options } of cases) {
      const { response, text } = await harness.requestText(pathname, options);
      expect(response.status, label).toBe(404);
      expect(text, label).toBe(NOT_FOUND_BODY);
      signatures.push({
        label,
        contentType: response.headers.get("content-type"),
        cacheControl: response.headers.get("cache-control"),
        etag: response.headers.get("etag"),
      });
    }
    const first = signatures[0];
    for (const signature of signatures) {
      expect(signature.contentType, signature.label).toBe(first.contentType);
      expect(signature.cacheControl, signature.label).toBe(first.cacheControl);
      expect(signature.etag, signature.label).toBe(first.etag);
    }
    expect(first.contentType).toMatch(/^application\/json\b/);
    expect(first.cacheControl).toBe("no-store");
    expect(first.etag).toBeNull();

    await expectApiError(
      runtime.runAs(jarA, () => getSheet(unknownId)),
      404,
      "not_found",
    );
    await expectApiError(
      runtime.runAs(jarB, () => getSheet(draft.id)),
      404,
      "not_found",
    );
    await expectApiError(
      runtime.runAs(jarB, () =>
        updateSheet(draft.id, draft, created.etag),
      ),
      404,
      "not_found",
    );
    await expectApiError(
      runtime.runAs(jarB, () => deleteSheet(draft.id)),
      404,
      "not_found",
    );
    await expectApiError(
      runtime.runAs(jarB, () =>
        setSheetAccess(draft.id, { public: true }),
      ),
      404,
      "not_found",
    );
    await expectApiError(
      runtime.runAs(anonJar, () => getSharedSheet("AAAAAAAAAAAA")),
      404,
      "not_found",
    );

    const own = await runtime.runAs(jarA, () => getSheet(draft.id));
    expect(own.draft).toEqual(draft);
    expect(own.etag).toBe(created.etag);
    const ownAccess = await runtime.runAs(jarA, () =>
      getSheetAccess(draft.id),
    );
    expect(ownAccess.public).toBe(false);
  });

  it("normalizes invites and claims them for a logged-in viewer, exposing read-only shared list and view", async () => {
    const { draft, created } = await createOwnedSheet(jarA, "Invite");
    await expectApiError(
      runtime.runAs(anonJar, () => getSharedSheet(created.shareId)),
      404,
      "not_found",
    );

    const access = await runtime.runAs(jarA, () =>
      setSheetAccess(draft.id, {
        public: false,
        inviteEmails: [
          `  ${emailB.toUpperCase()}  `,
          emailB,
          "",
          emailB.toUpperCase(),
        ],
      }),
    );
    expect(access).toEqual({
      shareId: created.shareId,
      public: false,
      invites: [emailB],
      grants: [],
    });

    const bSession = await runtime.runAs(jarB, () => fetchSession());
    expect(bSession?.user).toMatchObject({
      id: userB.id,
      email: emailB,
      name: "User B",
    });

    const viewed = await runtime.runAs(jarB, () =>
      getSharedSheet(created.shareId),
    );
    expect(viewed).toMatchObject({
      shareId: created.shareId,
      title: draft.name,
      canEdit: false,
    });
    expect(viewed.sheet).toEqual(draft);

    const afterClaim = await runtime.runAs(jarA, () =>
      getSheetAccess(draft.id),
    );
    expect(afterClaim.invites).toEqual([]);
    expect(afterClaim.grants).toEqual([
      { userId: userB.id, email: emailB },
    ]);

    const shared = await runtime.runAs(jarB, () => listShared());
    const rows = shared.filter((row) => row.shareId === created.shareId);
    expect(rows).toHaveLength(1);
    expect(Object.keys(rows[0]).sort()).toEqual([
      "shareId",
      "title",
      "updatedAt",
    ]);
    expect(rows[0]).toEqual({
      shareId: created.shareId,
      title: draft.name,
      updatedAt: draft.modifiedAt,
    });

    await expectApiError(
      runtime.runAs(jarB, () =>
        updateSheet(draft.id, { ...draft, name: "Hijack" }, created.etag),
      ),
      404,
      "not_found",
    );
    await expectApiError(
      runtime.runAs(jarB, () => deleteSheet(draft.id)),
      404,
      "not_found",
    );
    await expectApiError(
      runtime.runAs(jarB, () => getSheetAccess(draft.id)),
      404,
      "not_found",
    );
    await expectApiError(
      runtime.runAs(jarB, () =>
        setSheetAccess(draft.id, { public: true }),
      ),
      404,
      "not_found",
    );

    const stillOwned = await runtime.runAs(jarA, () => getSheet(draft.id));
    expect(stillOwned.draft).toEqual(draft);
    const stillAccess = await runtime.runAs(jarA, () =>
      getSheetAccess(draft.id),
    );
    expect(stillAccess.public).toBe(false);
    expect(stillAccess.grants).toEqual([
      { userId: userB.id, email: emailB },
    ]);
  });

  it("rotates share links, revokes grants, and allows re-invite claim via shared list", async () => {
    const { draft, created } = await createOwnedSheet(jarA, "Rotate");
    const oldShareId = created.shareId;
    await runtime.runAs(jarA, () =>
      setSheetAccess(draft.id, { inviteEmails: [emailB] }),
    );
    const claimed = await runtime.runAs(jarB, () =>
      getSharedSheet(oldShareId),
    );
    expect(claimed.canEdit).toBe(false);

    const rotated = await runtime.runAs(jarA, () =>
      setSheetAccess(draft.id, { public: true, rotateShareLink: true }),
    );
    expect(rotated.shareId).toMatch(/^[A-Za-z0-9_-]{12}$/);
    expect(rotated.shareId).not.toBe(oldShareId);
    expect(rotated.public).toBe(true);
    expect(rotated.grants).toEqual([
      { userId: userB.id, email: emailB },
    ]);
    const newShareId = rotated.shareId;

    await expectApiError(
      runtime.runAs(anonJar, () => getSharedSheet(oldShareId)),
      404,
      "not_found",
    );
    await expectApiError(
      runtime.runAs(jarB, () => getSharedSheet(oldShareId)),
      404,
      "not_found",
    );
    const anonNew = await runtime.runAs(anonJar, () =>
      getSharedSheet(newShareId),
    );
    expect(anonNew.canEdit).toBe(false);
    const bNew = await runtime.runAs(jarB, () =>
      getSharedSheet(newShareId),
    );
    expect(bNew.canEdit).toBe(false);
    const aNew = await runtime.runAs(jarA, () =>
      getSharedSheet(newShareId),
    );
    expect(aNew.canEdit).toBe(true);

    const bListAfterRotate = await runtime.runAs(jarB, () => listShared());
    expect(
      bListAfterRotate.filter((row) => row.shareId === newShareId),
    ).toHaveLength(1);
    expect(bListAfterRotate.some((row) => row.shareId === oldShareId)).toBe(
      false,
    );

    const revoked = await runtime.runAs(jarA, () =>
      setSheetAccess(draft.id, {
        public: false,
        revokeUserIds: [userB.id],
      }),
    );
    expect(revoked.public).toBe(false);
    expect(revoked.grants).toEqual([]);
    expect(revoked.invites).toEqual([]);

    await expectApiError(
      runtime.runAs(jarB, () => getSharedSheet(newShareId)),
      404,
      "not_found",
    );
    expect(
      (await runtime.runAs(jarB, () => listShared())).some(
        (row) => row.shareId === newShareId,
      ),
    ).toBe(false);

    const reinvited = await runtime.runAs(jarA, () =>
      setSheetAccess(draft.id, { inviteEmails: [emailB] }),
    );
    expect(reinvited.invites).toEqual([emailB]);

    const bListClaim = await runtime.runAs(jarB, () => listShared());
    expect(
      bListClaim.filter((row) => row.shareId === newShareId),
    ).toHaveLength(1);
    const claimedAccess = await runtime.runAs(jarA, () =>
      getSheetAccess(draft.id),
    );
    expect(claimedAccess.invites).toEqual([]);
    expect(claimedAccess.grants).toEqual([
      { userId: userB.id, email: emailB },
    ]);
    const viewerAfterReclaim = await runtime.runAs(jarB, () =>
      getSharedSheet(newShareId),
    );
    expect(viewerAfterReclaim.canEdit).toBe(false);
  });

  it("accepts exactly 1 MiB and rejects 1 MiB + 1 with 413 without mutating the stored sheet", async () => {
    const exact = makeCappedUserDraft("Cap Exact", ONE_MIB);
    const created = await runtime.runAs(jarA, () =>
      createSheet(exact.draft),
    );
    expect(created.etag).toBeTruthy();

    const got = await runtime.runAs(jarA, () => getSheet(exact.draft.id));
    expect(got.draft).toEqual(exact.draft);
    expect(got.etag).toBe(created.etag);

    const overDraft = parseDraft(
      JSON.stringify({
        ...exact.draft,
        notes: {
          ...exact.draft.notes,
          identity: `${exact.draft.notes.identity ?? ""}x`,
        },
      }),
    );
    const overText = JSON.stringify(overDraft);
    expect(utf8ByteLength(overText)).toBe(ONE_MIB + 1);

    const overCreate = makeCappedUserDraft(
      "Cap Over Create",
      ONE_MIB + 1,
    );
    await expectApiError(
      runtime.runAs(jarA, () => createSheet(overCreate.draft)),
      413,
      "too_large",
    );
    expect(
      (await runtime.runAs(jarA, () => listSheets())).some(
        (entry) => entry.id === overCreate.draft.id,
      ),
    ).toBe(false);

    await expectApiError(
      runtime.runAs(jarA, () =>
        updateSheet(exact.draft.id, overDraft, created.etag),
      ),
      413,
      "too_large",
    );
    await expectApiError(
      runtime.runAs(jarA, () =>
        putSheetText(exact.draft.id, overText),
      ),
      413,
      "too_large",
    );

    const after = await runtime.runAs(jarA, () =>
      getSheet(exact.draft.id),
    );
    expect(after.draft).toEqual(exact.draft);
    expect(after.etag).toBe(created.etag);
  });

  it("migrates real local drafts, deleting successful keys and keeping failed keys", async () => {
    const successDraft = makeUserDraft("Migrate Success");
    const savedSuccess = saveDraft(successDraft);
    const successKey = `legends-rise:hero:${successDraft.id}`;
    const settingsKey = "legends-rise:settings";
    localStorage.setItem(settingsKey, '{"theme":"dark"}');
    expect(localStorage.getItem(successKey)).toBe(
      JSON.stringify(savedSuccess),
    );

    const migrated = await runtime.runAs(jarA, () =>
      migrateLocalDrafts(),
    );
    expect(migrated).toEqual({ imported: 1, failed: 0 });
    expect(localStorage.getItem(successKey)).toBeNull();
    expect(localStorage.getItem(settingsKey)).toBe('{"theme":"dark"}');
    const uploaded = await runtime.runAs(jarA, () =>
      getSheet(successDraft.id),
    );
    expect(uploaded.draft).toEqual(savedSuccess);

    const failureDraft = makeUserDraft("Migrate Failure");
    const savedFailure = saveDraft(failureDraft);
    const failureKey = `legends-rise:hero:${failureDraft.id}`;
    const failureText = JSON.stringify(savedFailure);
    expect(localStorage.getItem(failureKey)).toBe(failureText);

    const foreignCreated = await runtime.runAs(jarB, () =>
      createSheet(failureDraft),
    );
    expect(foreignCreated.shareId).toMatch(/^[A-Za-z0-9_-]{12}$/);

    const failed = await runtime.runAs(jarA, () => migrateLocalDrafts());
    expect(failed).toEqual({ imported: 0, failed: 1 });
    expect(localStorage.getItem(failureKey)).toBe(failureText);
    await expectApiError(
      runtime.runAs(jarA, () => getSheet(failureDraft.id)),
      404,
      "not_found",
    );
    const foreignOwn = await runtime.runAs(jarB, () =>
      getSheet(failureDraft.id),
    );
    expect(foreignOwn.draft).toEqual(failureDraft);
  });
});
