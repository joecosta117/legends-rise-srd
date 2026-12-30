import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import {
  BAD_REQUEST_BODY,
  CookieJar,
  NOT_FOUND_BODY,
  startHarness,
} from "./helpers/harness.mjs";
import {
  assertSameHeaders,
  expectJsonBody,
  expectOpaque,
  expectStatus,
  jsonEqual,
  parseJson,
} from "./helpers/assertions.mjs";

let harness;
let jarA;
let jarB;
let userB;
let emailB;
const trackedIds = new Set();

const jsonHeaders = { "Content-Type": "application/json" };

const notFound = (label, response, text, responses) => {
  expectOpaque(response, text, 404, NOT_FOUND_BODY, label);
  if (responses) responses.push(response);
};

async function seedSheet() {
  const uuid1 = crypto.randomUUID();
  trackedIds.add(uuid1);
  const body1 = JSON.stringify({ id: uuid1, name: "Sheet One", version: 1 });
  const put = await harness.requestText(`/api/sheets/${uuid1}`, {
    jar: jarA,
    method: "PUT",
    headers: jsonHeaders,
    body: body1,
  });
  expectStatus(put.response, 200, "seed PUT sheet", put.text);
  const shareId = parseJson(put.text, "seed PUT sheet").shareId;
  return { uuid1, body1, shareId };
}

async function putAccess(uuid1, patch, label) {
  const result = await harness.requestText(`/api/sheets/${uuid1}/access`, {
    jar: jarA,
    method: "PUT",
    headers: jsonHeaders,
    body: JSON.stringify(patch),
  });
  expectStatus(result.response, 200, label, result.text);
  return { ...result, json: parseJson(result.text, label) };
}

async function claimGrantViaShare(uuid1, shareId) {
  await putAccess(uuid1, { public: false, inviteEmails: [emailB] }, "seed invite for B");
  const view = await harness.requestText(`/api/share/${shareId}`, { jar: jarB });
  expectStatus(view.response, 200, "seed B GET share claim", view.text);
}

before(async () => {
  harness = await startHarness();
  jarA = new CookieJar();
  jarB = new CookieJar();
  emailB = harness.email("b");
  await harness.authenticate(jarA, { name: "User A", email: harness.email("a") });
  userB = await harness.authenticate(jarB, { name: "User B", email: emailB });
});

after(async () => {
  if (harness) {
    for (const id of trackedIds) {
      await harness
        .requestText(`/api/sheets/${id}`, { jar: jarA, method: "DELETE" })
        .catch(() => {});
    }
  }
  await harness?.stop();
});

test("sharing access state: starts private with empty invites and grants", async () => {
  const { uuid1, shareId } = await seedSheet();
  const access = await harness.requestText(`/api/sheets/${uuid1}/access`, { jar: jarA });
  expectStatus(access.response, 200, "A GET access", access.text);
  const parsed = parseJson(access.text, "A GET access");
  assert.ok(jsonEqual(parsed, { shareId, public: false, invites: [], grants: [] }));
});

test("sharing public/private: public share visible; private/unknown/malformed -> identical opaque 404", async () => {
  const { uuid1, shareId } = await seedSheet();
  const on = await putAccess(uuid1, { public: true }, "A PUT access public:true");
  assert.ok(
    jsonEqual(on.json, { shareId, public: true, invites: [], grants: [] }),
    `access response mismatch: ${on.text}`,
  );

  const pub = await harness.requestText(`/api/share/${shareId}`);
  expectStatus(pub.response, 200, "anonymous GET public share", pub.text);
  const shared = parseJson(pub.text, "anonymous GET public share");
  assert.ok(jsonEqual(Object.keys(shared).sort(), ["canEdit", "shareId", "sheet", "title"]));
  assert.equal(shared.shareId, shareId);
  assert.equal(shared.title, "Sheet One");
  assert.equal(shared.canEdit, false);
  assert.ok(shared.sheet && typeof shared.sheet === "object" && !Array.isArray(shared.sheet));
  assert.equal(shared.sheet.id, uuid1);

  const bView = await harness.requestText(`/api/share/${shareId}`, { jar: jarB });
  expectStatus(bView.response, 200, "B GET public share", bView.text);
  assert.equal(parseJson(bView.text, "B GET public share").canEdit, false);

  const ownerView = await harness.requestText(`/api/share/${shareId}`, { jar: jarA });
  expectStatus(ownerView.response, 200, "A GET public share", ownerView.text);
  assert.equal(parseJson(ownerView.text, "A GET public share").canEdit, true);

  const off = await putAccess(uuid1, { public: false }, "A PUT access public:false");
  assert.equal(off.json.public, false);

  const responses = [];
  const anonPriv = await harness.requestText(`/api/share/${shareId}`);
  notFound("anonymous GET private share", anonPriv.response, anonPriv.text, responses);
  const bPriv = await harness.requestText(`/api/share/${shareId}`, { jar: jarB });
  notFound("B GET private share without grant", bPriv.response, bPriv.text, responses);
  const unknown = await harness.requestText("/api/share/AAAAAAAAAAAA");
  notFound("anonymous GET unknown share", unknown.response, unknown.text, responses);
  const malformed = await harness.requestText("/api/share/bad$id");
  notFound("anonymous GET malformed share", malformed.response, malformed.text, responses);
  const shortShare = await harness.requestText("/api/share/short");
  notFound("anonymous GET short share", shortShare.response, shortShare.text, responses);
  assertSameHeaders(responses, ["content-type", "cache-control"], "share 404 headers");

  const ownerPrivate = await harness.requestText(`/api/share/${shareId}`, { jar: jarA });
  expectStatus(ownerPrivate.response, 200, "A GET private share as owner", ownerPrivate.text);
  assert.equal(parseJson(ownerPrivate.text, "A GET private share as owner").canEdit, true);

  const sharedList = await harness.requestText("/api/sheets/shared", { jar: jarB });
  expectStatus(sharedList.response, 200, "B GET /api/sheets/shared private", sharedList.text);
  const privateRows = parseJson(sharedList.text, "B GET /api/sheets/shared private").sheets.filter(
    (entry) => entry.shareId === shareId,
  );
  assert.deepEqual(privateRows, [], "private unshared sheet must not appear in shared list");
});

test("sharing opacity: foreign owner routes, unknown and malformed ids -> identical opaque 404", async () => {
  const { uuid1, body1 } = await seedSheet();
  const unknownUuid = crypto.randomUUID();
  const responses = [];
  const cases = [
    ["B GET A sheet", `/api/sheets/${uuid1}`, { jar: jarB, method: "GET" }],
    [
      "B PUT A sheet",
      `/api/sheets/${uuid1}`,
      {
        jar: jarB,
        method: "PUT",
        headers: jsonHeaders,
        body: JSON.stringify({ id: uuid1, name: "Hijack", version: 1 }),
      },
    ],
    ["B DELETE A sheet", `/api/sheets/${uuid1}`, { jar: jarB, method: "DELETE" }],
    ["B GET A access", `/api/sheets/${uuid1}/access`, { jar: jarB, method: "GET" }],
    [
      "B PUT A access",
      `/api/sheets/${uuid1}/access`,
      {
        jar: jarB,
        method: "PUT",
        headers: jsonHeaders,
        body: JSON.stringify({ public: true }),
      },
    ],
    ["A GET unknown uuid", `/api/sheets/${unknownUuid}`, { jar: jarA, method: "GET" }],
    [
      "A PUT bad$id",
      "/api/sheets/bad$id",
      {
        jar: jarA,
        method: "PUT",
        headers: jsonHeaders,
        body: JSON.stringify({ id: "bad$id", name: "x", version: 1 }),
      },
    ],
    ["A DELETE unknown uuid", `/api/sheets/${unknownUuid}`, { jar: jarA, method: "DELETE" }],
    ["A GET access unknown uuid", `/api/sheets/${unknownUuid}/access`, { jar: jarA, method: "GET" }],
    [
      "A PUT access unknown uuid",
      `/api/sheets/${unknownUuid}/access`,
      {
        jar: jarA,
        method: "PUT",
        headers: jsonHeaders,
        body: JSON.stringify({ public: true }),
      },
    ],
    ["A GET bad$id", "/api/sheets/bad$id", { jar: jarA, method: "GET" }],
    ["A DELETE bad$id", "/api/sheets/bad$id", { jar: jarA, method: "DELETE" }],
    ["A GET access bad$id", "/api/sheets/bad$id/access", { jar: jarA, method: "GET" }],
  ];

  for (const [label, pathname, options] of cases) {
    const { response, text } = await harness.requestText(pathname, options);
    notFound(label, response, text, responses);
  }
  assertSameHeaders(responses, ["content-type", "cache-control"], "owner 404 headers");

  const own = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(own.response, 200, "A GET own sheet after foreign attempts", own.text);
  assert.equal(own.text, body1, "foreign PUT mutated A's sheet");
  const access = await harness.requestText(`/api/sheets/${uuid1}/access`, { jar: jarA });
  expectStatus(access.response, 200, "A GET own access after foreign attempts", access.text);
  assert.equal(parseJson(access.text, "A GET own access after foreign attempts").public, false);
});

test("sharing invites: email normalization/claim via share view, grant e-mail/user id, shared list", async () => {
  const { uuid1, shareId } = await seedSheet();
  const rawInvite = ` ${emailB.toUpperCase()} `;
  const invite = await putAccess(
    uuid1,
    { public: false, inviteEmails: [rawInvite, emailB, "", emailB.toUpperCase()] },
    "A PUT access inviteEmails",
  );
  assert.ok(jsonEqual(invite.json.invites, [emailB]), `expected normalized [${emailB}]`);
  assert.ok(jsonEqual(invite.json.grants, []));

  const view = await harness.requestText(`/api/share/${shareId}`, { jar: jarB });
  expectStatus(view.response, 200, "B GET share after invite", view.text);
  assert.equal(parseJson(view.text, "B GET share after invite").canEdit, false);

  const access = await harness.requestText(`/api/sheets/${uuid1}/access`, { jar: jarA });
  expectStatus(access.response, 200, "A GET access after claim", access.text);
  const accessJson = parseJson(access.text, "A GET access after claim");
  assert.ok(Array.isArray(accessJson.invites) && accessJson.invites.length === 0);
  assert.ok(Array.isArray(accessJson.grants) && accessJson.grants.length === 1);
  assert.equal(accessJson.grants[0].userId, userB.id);
  assert.equal(accessJson.grants[0].email, emailB);

  const sharedList = await harness.requestText("/api/sheets/shared", { jar: jarB });
  expectStatus(sharedList.response, 200, "B GET /api/sheets/shared", sharedList.text);
  const sharedJson = parseJson(sharedList.text, "B GET /api/sheets/shared");
  assert.ok(Array.isArray(sharedJson.sheets));
  const rows = sharedJson.sheets.filter((entry) => entry.shareId === shareId);
  assert.equal(rows.length, 1, "shared list should contain the claimed sheet once");
  const row = rows[0];
  assert.deepEqual(Object.keys(row).sort(), ["shareId", "title", "updatedAt"]);
  assert.equal(row.title, "Sheet One");
  assert.equal(typeof row.updatedAt, "string");
});

test("sharing revoke + second viewer path: revoke kills access; invite claims via GET /api/sheets/shared", async () => {
  const { uuid1, shareId } = await seedSheet();
  await claimGrantViaShare(uuid1, shareId);

  const revoke = await putAccess(
    uuid1,
    { revokeUserIds: [userB.id] },
    "A PUT access revokeUserIds",
  );
  assert.ok(jsonEqual(revoke.json.grants, []));
  assert.ok(jsonEqual(revoke.json.invites, []));

  const revokedView = await harness.requestText(`/api/share/${shareId}`, { jar: jarB });
  expectOpaque(revokedView.response, revokedView.text, 404, NOT_FOUND_BODY, "B GET share after revoke");
  const emptyList = await harness.requestText("/api/sheets/shared", { jar: jarB });
  expectStatus(emptyList.response, 200, "B GET shared after revoke", emptyList.text);
  const emptyRows = parseJson(emptyList.text, "B GET shared after revoke").sheets.filter(
    (entry) => entry.shareId === shareId,
  );
  assert.deepEqual(emptyRows, [], "revoked sheet still listed in shared list");

  const reinvite = await putAccess(uuid1, { inviteEmails: [emailB] }, "A PUT access re-invite");
  assert.ok(jsonEqual(reinvite.json.invites, [emailB]));

  // Claiming through the shared-list path (not the share view).
  const claimedList = await harness.requestText("/api/sheets/shared", { jar: jarB });
  expectStatus(claimedList.response, 200, "B GET shared claims invite", claimedList.text);
  const claimedJson = parseJson(claimedList.text, "B GET shared claims invite");
  assert.ok(Array.isArray(claimedJson.sheets));
  const claimedRows = claimedJson.sheets.filter((entry) => entry.shareId === shareId);
  assert.equal(claimedRows.length, 1, "shared-list claim did not surface the sheet");

  const access = await harness.requestText(`/api/sheets/${uuid1}/access`, { jar: jarA });
  expectStatus(access.response, 200, "A GET access after shared-list claim", access.text);
  const accessJson = parseJson(access.text, "A GET access after shared-list claim");
  assert.ok(jsonEqual(accessJson.invites, []));
  assert.ok(Array.isArray(accessJson.grants) && accessJson.grants.length === 1);
  assert.equal(accessJson.grants[0].userId, userB.id);
  assert.equal(accessJson.grants[0].email, emailB);

  const view = await harness.requestText(`/api/share/${shareId}`, { jar: jarB });
  expectStatus(view.response, 200, "B GET share after shared-list claim", view.text);
  assert.equal(parseJson(view.text, "B GET share after shared-list claim").canEdit, false);
});

test("sharing access boundary: invalid owned access patches -> 400 bad_request without changing state", async () => {
  const { uuid1 } = await seedSheet();
  const before = await harness.requestText(`/api/sheets/${uuid1}/access`, { jar: jarA });
  expectStatus(before.response, 200, "A GET access before invalid patches", before.text);
  const beforeJson = parseJson(before.text, "A GET access before invalid patches");

  const invalidBodies = [
    ["invalid JSON", "{"],
    ["array JSON", "[]"],
    ["public non-boolean", JSON.stringify({ public: "yes" })],
    ["inviteEmails non-string item", JSON.stringify({ inviteEmails: [emailB, 5] })],
    ["inviteEmails non-array", JSON.stringify({ inviteEmails: emailB })],
    ["revokeUserIds non-array", JSON.stringify({ revokeUserIds: userB.id })],
    ["rotateShareLink non-boolean", JSON.stringify({ rotateShareLink: "yes" })],
  ];
  for (const [label, body] of invalidBodies) {
    const { response, text } = await harness.requestText(`/api/sheets/${uuid1}/access`, {
      jar: jarA,
      method: "PUT",
      headers: jsonHeaders,
      body,
    });
    expectOpaque(response, text, 400, BAD_REQUEST_BODY, `PUT access ${label}`);
  }

  const after = await harness.requestText(`/api/sheets/${uuid1}/access`, { jar: jarA });
  expectStatus(after.response, 200, "A GET access after invalid patches", after.text);
  assert.ok(
    jsonEqual(parseJson(after.text, "A GET access after invalid patches"), beforeJson),
    "invalid access patches mutated state",
  );
});

test("sharing rotate: rotateShareLink invalidates old URL for anonymous/grantee; new URL works", async () => {
  const { uuid1, shareId } = await seedSheet();
  await claimGrantViaShare(uuid1, shareId);

  const rotate = await putAccess(
    uuid1,
    { public: true, rotateShareLink: true },
    "A PUT access rotateShareLink",
  );
  assert.match(rotate.json.shareId, /^[A-Za-z0-9_-]{12}$/);
  assert.notEqual(rotate.json.shareId, shareId, "rotateShareLink did not change shareId");
  assert.equal(rotate.json.public, true);
  assert.ok(jsonEqual(rotate.json.grants, [{ userId: userB.id, email: emailB }]));

  const oldShareId = shareId;
  const newShareId = rotate.json.shareId;

  const oldShare = await harness.requestText(`/api/share/${oldShareId}`);
  expectOpaque(oldShare.response, oldShare.text, 404, NOT_FOUND_BODY, "anonymous GET old share");
  const oldGrantee = await harness.requestText(`/api/share/${oldShareId}`, { jar: jarB });
  expectOpaque(oldGrantee.response, oldGrantee.text, 404, NOT_FOUND_BODY, "B GET old share");

  const newAnon = await harness.requestText(`/api/share/${newShareId}`);
  expectStatus(newAnon.response, 200, "anonymous GET new share", newAnon.text);
  assert.equal(parseJson(newAnon.text, "anonymous GET new share").canEdit, false);

  const newGrantee = await harness.requestText(`/api/share/${newShareId}`, { jar: jarB });
  expectStatus(newGrantee.response, 200, "B GET new share", newGrantee.text);
  assert.equal(parseJson(newGrantee.text, "B GET new share").canEdit, false);

  const newOwner = await harness.requestText(`/api/share/${newShareId}`, { jar: jarA });
  expectStatus(newOwner.response, 200, "A GET new share", newOwner.text);
  assert.equal(parseJson(newOwner.text, "A GET new share").canEdit, true);
});

test("sharing delete cascade: delete removes R2 draft, permissions, grants, invites and shared list rows", async () => {
  const { uuid1, body1, shareId } = await seedSheet();
  await claimGrantViaShare(uuid1, shareId);

  // Ensure both a claimed grant (B) and pending invite (ghost) exist before delete.
  const seeded = await putAccess(
    uuid1,
    { public: false, inviteEmails: ["ghost@test.local"] },
    "A PUT access seed invite",
  );
  assert.ok(jsonEqual(seeded.json.invites, ["ghost@test.local"]));
  assert.ok(Array.isArray(seeded.json.grants) && seeded.json.grants.length === 1);

  const oldShareId = shareId;
  const del = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA, method: "DELETE" });
  expectStatus(del.response, 200, "A DELETE sheet", del.text);
  expectJsonBody(del.text, { ok: true }, "A DELETE sheet");

  const got = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectOpaque(got.response, got.text, 404, NOT_FOUND_BODY, "A GET deleted sheet");
  const access = await harness.requestText(`/api/sheets/${uuid1}/access`, { jar: jarA });
  expectOpaque(access.response, access.text, 404, NOT_FOUND_BODY, "A GET deleted access");
  const share = await harness.requestText(`/api/share/${oldShareId}`);
  expectOpaque(share.response, share.text, 404, NOT_FOUND_BODY, "anonymous GET deleted share");
  const grantee = await harness.requestText(`/api/share/${oldShareId}`, { jar: jarB });
  expectOpaque(grantee.response, grantee.text, 404, NOT_FOUND_BODY, "B GET deleted share");
  const shared = await harness.requestText("/api/sheets/shared", { jar: jarB });
  expectStatus(shared.response, 200, "B GET shared after delete", shared.text);
  const deletedRows = parseJson(shared.text, "B GET shared after delete").sheets.filter(
    (entry) => entry.shareId === oldShareId,
  );
  assert.deepEqual(deletedRows, [], "deleted sheet still listed in shared list");

  // Recreating the same UUID must be clean: no stale grants or pending invites survived.
  const recreate = await harness.requestText(`/api/sheets/${uuid1}`, {
    jar: jarA,
    method: "PUT",
    headers: jsonHeaders,
    body: body1,
  });
  expectStatus(recreate.response, 200, "A recreate deleted UUID", recreate.text);
  const recreated = parseJson(recreate.text, "A recreate deleted UUID");
  assert.notEqual(recreated.shareId, oldShareId);

  const freshAccess = await harness.requestText(`/api/sheets/${uuid1}/access`, { jar: jarA });
  expectStatus(freshAccess.response, 200, "A GET recreated access", freshAccess.text);
  assert.ok(
    jsonEqual(parseJson(freshAccess.text, "A GET recreated access"), {
      shareId: recreated.shareId,
      public: false,
      invites: [],
      grants: [],
    }),
  );

  const bRecreated = await harness.requestText(`/api/share/${recreated.shareId}`, { jar: jarB });
  expectOpaque(bRecreated.response, bRecreated.text, 404, NOT_FOUND_BODY, "B GET recreated private share");
  const sharedAfter = await harness.requestText("/api/sheets/shared", { jar: jarB });
  expectStatus(sharedAfter.response, 200, "B GET shared after recreate", sharedAfter.text);
  const recreatedRows = parseJson(sharedAfter.text, "B GET shared after recreate").sheets.filter(
    (entry) => entry.shareId === recreated.shareId,
  );
  assert.deepEqual(recreatedRows, [], "stale grant survived delete/recreate");

  const cleanup = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA, method: "DELETE" });
  expectStatus(cleanup.response, 200, "A DELETE recreated sheet", cleanup.text);
});
