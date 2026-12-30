import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import {
  BAD_REQUEST_BODY,
  CookieJar,
  NOT_FOUND_BODY,
  startHarness,
} from "./helpers/harness.mjs";
import {
  expectJsonBody,
  expectOpaque,
  expectStatus,
  parseJson,
} from "./helpers/assertions.mjs";

let harness;
let jarA;
let jarB;
let userA;
let userB;
let emailA;
let emailB;
const trackedIds = new Set();

const jsonHeaders = { "Content-Type": "application/json" };
const headersFor = (user, extra = {}) => ({
  ...jsonHeaders,
  "X-Account-Id": user.id,
  ...extra,
});

async function createSheet(name = "Sheet One", extra = {}, id = crypto.randomUUID()) {
  trackedIds.add(id);
  const body = JSON.stringify({ id, name, version: 1, ...extra });
  const created = await harness.requestText(`/api/sheets/${id}`, {
    jar: jarA,
    method: "POST",
    headers: headersFor(userA),
    body,
  });
  if (created.response.status !== 200) {
    throw new Error(`seed POST sheet ${id} failed: ${created.response.status} ${created.text}`);
  }
  const json = parseJson(created.text, "seed POST sheet");
  return { uuid1: id, body1: body, shareId: json.shareId };
}

async function putAccess(uuid1, patch, label) {
  const result = await harness.requestText(`/api/sheets/${uuid1}/access`, {
    jar: jarA,
    method: "PUT",
    headers: headersFor(userA),
    body: JSON.stringify(patch),
  });
  expectStatus(result.response, 200, label, result.text);
  return { ...result, json: parseJson(result.text, label) };
}

async function addInvite(uuid1, email, label = "A POST invite") {
  const result = await harness.requestText(`/api/sheets/${uuid1}/access/invites`, {
    jar: jarA,
    method: "POST",
    headers: headersFor(userA),
    body: JSON.stringify({ email }),
  });
  expectStatus(result.response, 200, label, result.text);
  return { ...result, json: parseJson(result.text, label) };
}

async function removeInvite(uuid1, email, label = "A DELETE invite") {
  const result = await harness.requestText(`/api/sheets/${uuid1}/access/invites`, {
    jar: jarA,
    method: "DELETE",
    headers: headersFor(userA),
    body: JSON.stringify({ email }),
  });
  expectStatus(result.response, 200, label, result.text);
  return { ...result, json: parseJson(result.text, label) };
}

async function accessOf(uuid1) {
  const result = await harness.requestText(`/api/sheets/${uuid1}/access`, { jar: jarA });
  expectStatus(result.response, 200, "A GET access", result.text);
  return parseJson(result.text, "A GET access");
}

before(async () => {
  harness = await startHarness();
  jarA = new CookieJar();
  jarB = new CookieJar();
  emailA = harness.email("a");
  emailB = harness.email("b");
  userA = await harness.authenticate(jarA, { name: "User A", email: emailA });
  userB = await harness.authenticate(jarB, { name: "User B", email: emailB });
});

after(async () => {
  if (harness) {
    for (const id of trackedIds) {
      await harness
        .requestText(`/api/sheets/${id}`, {
          jar: jarA,
          method: "DELETE",
          headers: { "X-Account-Id": userA.id },
        })
        .catch(() => {});
    }
  }
  await harness?.stop();
});

test("sharing access state: starts private with empty invites and grants", async () => {
  const { uuid1, shareId } = await createSheet();
  assert.deepEqual(await accessOf(uuid1), {
    shareId,
    public: false,
    invites: [],
    grants: [],
  });
});

test("sharing public/private: public share projection is read-only; private/unknown/malformed -> identical opaque 404", async () => {
  const { uuid1, shareId } = await createSheet("Projected Sheet", {
    notes: { identity: "private planning note", class: "secret" },
    customTop: "preserved",
    state: {
      hp: 1,
      temporaryHP: 0,
      recoveries: 1,
      heroPoints: 0,
      extras: {},
      gold: 0,
      aligned: [],
      backstory: "Shared backstory",
      campaignNotes: "Shared campaign notes",
      expended: [],
    },
  });
  const on = await putAccess(uuid1, { public: true }, "A PUT access public:true");
  assert.deepEqual(on.json, { shareId, public: true, invites: [], grants: [] });

  const pub = await harness.requestText(`/api/share/${shareId}`);
  expectStatus(pub.response, 200, "anonymous GET public share", pub.text);
  const shared = parseJson(pub.text, "anonymous GET public share");
  assert.deepEqual(Object.keys(shared).sort(), ["canEdit", "shareId", "sheet", "title"]);
  assert.equal(shared.shareId, shareId);
  assert.equal(shared.title, "Projected Sheet");
  assert.equal(shared.canEdit, false);
  assert.ok(shared.sheet && typeof shared.sheet === "object" && !Array.isArray(shared.sheet));
  assert.equal(shared.sheet.id, uuid1);
  assert.equal(shared.sheet.customTop, "preserved");
  assert.deepEqual(shared.sheet.notes, {}, "shared projection must remove private planning notes");
  assert.equal(shared.sheet.state.backstory, "", "shared projection must hide backstory");
  assert.equal(shared.sheet.state.campaignNotes, "", "shared projection must hide campaign notes");
  assert.equal(
    JSON.stringify(shared).includes("private planning note"),
    false,
    "private notes leaked in shared response",
  );
  assert.equal(JSON.stringify(shared).includes("Shared backstory"), false);
  assert.equal(JSON.stringify(shared).includes("Shared campaign notes"), false);

  const bView = await harness.requestText(`/api/share/${shareId}`, { jar: jarB });
  expectStatus(bView.response, 200, "B GET public share", bView.text);
  assert.equal(parseJson(bView.text, "B GET public share").canEdit, false);

  const ownerView = await harness.requestText(`/api/share/${shareId}`, { jar: jarA });
  expectStatus(ownerView.response, 200, "A GET public share", ownerView.text);
  assert.equal(parseJson(ownerView.text, "A GET public share").canEdit, false);

  const off = await putAccess(uuid1, { public: false }, "A PUT access public:false");
  assert.equal(off.json.public, false);

  const responses = [];
  const notFound = (label, response, text) => {
    expectOpaque(response, text, 404, NOT_FOUND_BODY, label);
    responses.push(response);
  };
  const anonPriv = await harness.requestText(`/api/share/${shareId}`);
  notFound("anonymous GET private share", anonPriv.response, anonPriv.text);
  const bPriv = await harness.requestText(`/api/share/${shareId}`, { jar: jarB });
  notFound("B GET private share without grant", bPriv.response, bPriv.text);
  const unknown = await harness.requestText("/api/share/AAAAAAAAAAAA");
  notFound("anonymous GET unknown share", unknown.response, unknown.text);
  const malformed = await harness.requestText("/api/share/bad$id");
  notFound("anonymous GET malformed share", malformed.response, malformed.text);
  const shortShare = await harness.requestText("/api/share/short");
  notFound("anonymous GET short share", shortShare.response, shortShare.text);
  for (const response of responses) {
    assert.match(response.headers.get("content-type") || "", /^application\/json\b/);
    assert.equal(response.headers.get("cache-control"), "no-store");
  }

  const ownerPrivate = await harness.requestText(`/api/share/${shareId}`, { jar: jarA });
  expectStatus(ownerPrivate.response, 200, "A GET private share as owner", ownerPrivate.text);
  assert.equal(parseJson(ownerPrivate.text, "A GET private share as owner").canEdit, false);

  const sharedList = await harness.requestText("/api/sheets/shared", { jar: jarB });
  expectStatus(sharedList.response, 200, "B GET /api/sheets/shared private", sharedList.text);
  assert.deepEqual(
    parseJson(sharedList.text, "B GET /api/sheets/shared private").sheets.filter(
      (entry) => entry.shareId === shareId,
    ),
    [],
    "private unshared sheet must not appear in shared list",
  );
});

test("sharing opacity: foreign owner routes, unknown and malformed ids -> identical opaque 404", async () => {
  const { uuid1, body1 } = await createSheet();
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
        headers: headersFor(userB),
        body: JSON.stringify({ id: uuid1, name: "Hijack", version: 1 }),
      },
    ],
    ["B DELETE A sheet", `/api/sheets/${uuid1}`, { jar: jarB, method: "DELETE", headers: headersFor(userB) }],
    ["B GET A access", `/api/sheets/${uuid1}/access`, { jar: jarB, method: "GET" }],
    [
      "B PUT A access",
      `/api/sheets/${uuid1}/access`,
      { jar: jarB, method: "PUT", headers: headersFor(userB), body: JSON.stringify({ public: true }) },
    ],
    [
      "B POST A invite",
      `/api/sheets/${uuid1}/access/invites`,
      {
        jar: jarB,
        method: "POST",
        headers: headersFor(userB),
        body: JSON.stringify({ email: emailB }),
      },
    ],
    [
      "B DELETE A invite",
      `/api/sheets/${uuid1}/access/invites`,
      {
        jar: jarB,
        method: "DELETE",
        headers: headersFor(userB),
        body: JSON.stringify({ email: emailB }),
      },
    ],
    ["A GET unknown uuid", `/api/sheets/${unknownUuid}`, { jar: jarA, method: "GET" }],
    [
      "A POST bad$id",
      "/api/sheets/bad$id",
      {
        jar: jarA,
        method: "POST",
        headers: headersFor(userA),
        body: JSON.stringify({ id: "bad$id", name: "x", version: 1 }),
      },
    ],
    ["A GET bad$id", "/api/sheets/bad$id", { jar: jarA, method: "GET" }],
  ];
  for (const [label, pathname, options] of cases) {
    const { response, text } = await harness.requestText(pathname, options);
    expectOpaque(response, text, 404, NOT_FOUND_BODY, label);
    responses.push(response);
  }
  for (const response of responses) {
    assert.match(response.headers.get("content-type") || "", /^application\/json\b/);
    assert.equal(response.headers.get("cache-control"), "no-store");
  }

  const own = await harness.requestText(`/api/sheets/${uuid1}`, { jar: jarA });
  expectStatus(own.response, 200, "A GET own after foreign attempts", own.text);
  assert.equal(own.text, body1, "foreign PUT mutated A's sheet");
  assert.equal((await accessOf(uuid1)).public, false);
});

test("sharing invites: POST/DELETE add and revoke normalized emails with the same access payload", async () => {
  const { uuid1, shareId } = await createSheet("Invite Sheet");
  const rawInvite = ` ${emailB.toUpperCase()} `;
  const invited = await addInvite(uuid1, rawInvite, "A POST normalized invite");
  assert.deepEqual(invited.json, {
    shareId,
    public: false,
    invites: [emailB],
    grants: [],
  });
  const duplicate = await addInvite(uuid1, emailB.toUpperCase(), "A POST duplicate invite");
  assert.deepEqual(duplicate.json.invites, [emailB]);
  assert.deepEqual(await accessOf(uuid1), invited.json);

  const invalidBodies = [
    ["invalid JSON", "{"],
    ["array JSON", "[]"],
    ["missing email", JSON.stringify({})],
    ["non-string email", JSON.stringify({ email: 5 })],
    ["blank email", JSON.stringify({ email: "   " })],
    ["spaces in email", JSON.stringify({ email: "a b@test.local" })],
    ["missing at", JSON.stringify({ email: "not-an-email" })],
    ["overlong email", JSON.stringify({ email: `${"a".repeat(310)}@test.local` })],
  ];
  for (const [label, body] of invalidBodies) {
    const { response, text } = await harness.requestText(`/api/sheets/${uuid1}/access/invites`, {
      jar: jarA,
      method: "POST",
      headers: headersFor(userA),
      body,
    });
    expectOpaque(response, text, 400, BAD_REQUEST_BODY, `POST invite ${label}`);
  }

  const removed = await removeInvite(uuid1, rawInvite, "A DELETE pending invite");
  assert.deepEqual(removed.json, { shareId, public: false, invites: [], grants: [] });
  const removedAgain = await removeInvite(uuid1, emailB, "A DELETE missing invite is idempotent");
  assert.deepEqual(removedAgain.json, { shareId, public: false, invites: [], grants: [] });
});

test("sharing claims verified-only: share access/list/sign-in claim; revocation deletes the same row and re-invite starts fresh", async () => {
  const { uuid1, shareId } = await createSheet("Claim Sheet");
  const invited = await addInvite(uuid1, ` ${emailB.toUpperCase()} `, "invite B");
  assert.deepEqual(invited.json.invites, [emailB]);

  const view = await harness.requestText(`/api/share/${shareId}`, { jar: jarB });
  expectStatus(view.response, 200, "B GET share after invite claims", view.text);
  assert.equal(parseJson(view.text, "B GET share after invite").canEdit, false);

  const access = await accessOf(uuid1);
  assert.deepEqual(access.invites, []);
  assert.deepEqual(access.grants, [{ userId: userB.id, email: emailB }]);

  const sharedList = await harness.requestText("/api/sheets/shared", { jar: jarB });
  expectStatus(sharedList.response, 200, "B GET /api/sheets/shared", sharedList.text);
  const rows = parseJson(sharedList.text, "B GET /api/sheets/shared").sheets.filter(
    (entry) => entry.shareId === shareId,
  );
  assert.equal(rows.length, 1, "shared list should contain the claimed sheet once");
  assert.deepEqual(Object.keys(rows[0]).sort(), ["shareId", "title", "updatedAt"]);
  assert.equal(rows[0].title, "Claim Sheet");
  assert.equal(typeof rows[0].updatedAt, "string");

  const revoked = await removeInvite(uuid1, emailB, "revoke claimed grant by email");
  assert.deepEqual(revoked.json, { shareId, public: false, invites: [], grants: [] });
  const revokedView = await harness.requestText(`/api/share/${shareId}`, { jar: jarB });
  expectOpaque(revokedView.response, revokedView.text, 404, NOT_FOUND_BODY, "B GET share after revoke");
  const emptyList = await harness.requestText("/api/sheets/shared", { jar: jarB });
  expectStatus(emptyList.response, 200, "B GET shared after revoke", emptyList.text);
  assert.deepEqual(
    parseJson(emptyList.text, "B GET shared after revoke").sheets.filter(
      (entry) => entry.shareId === shareId,
    ),
    [],
  );

  const reinvited = await addInvite(uuid1, emailB, "re-invite B");
  assert.deepEqual(reinvited.json, { shareId, public: false, invites: [emailB], grants: [] });
  const claimedList = await harness.requestText("/api/sheets/shared", { jar: jarB });
  expectStatus(claimedList.response, 200, "B GET shared claims re-invite", claimedList.text);
  assert.equal(
    parseJson(claimedList.text, "B GET shared claims re-invite").sheets.filter(
      (entry) => entry.shareId === shareId,
    ).length,
    1,
  );
  const reclaimed = await accessOf(uuid1);
  assert.deepEqual(reclaimed.invites, []);
  assert.deepEqual(reclaimed.grants, [{ userId: userB.id, email: emailB }]);
});

test("sharing claims on sign-in and never for unverified accounts", async () => {
  const { uuid1, shareId } = await createSheet("Sign-in Claim");

  const emailC = harness.email("c");
  await addInvite(uuid1, emailC, "invite future user C");
  const jarC = new CookieJar();
  const userC = await harness.authenticate(jarC, { name: "User C", email: emailC });
  const accessC = await accessOf(uuid1);
  assert.deepEqual(accessC.grants, [{ userId: userC.id, email: emailC }]);
  assert.deepEqual(accessC.invites, []);
  assert.equal(
    parseJson(
      (await harness.requestText("/api/sheets/shared", { jar: jarC })).text,
      "C shared list",
    ).sheets.some((entry) => entry.shareId === shareId),
    true,
  );

  if (!harness.details) return;
  const emailD = harness.email("d");
  const jarD = new CookieJar();
  const userD = await harness.authenticate(jarD, { name: "User D", email: emailD });
  await harness.sql(`UPDATE user SET email_verified = 0 WHERE id = '${userD.id}'`);
  await addInvite(uuid1, emailD, "invite unverified user D");
  const unverifiedView = await harness.requestText(`/api/share/${shareId}`, { jar: jarD });
  expectOpaque(unverifiedView.response, unverifiedView.text, 404, NOT_FOUND_BODY, "unverified D share");
  const unverifiedList = await harness.requestText("/api/sheets/shared", { jar: jarD });
  expectStatus(unverifiedList.response, 200, "unverified D shared list", unverifiedList.text);
  assert.equal(
    parseJson(unverifiedList.text, "unverified D shared list").sheets.some(
      (entry) => entry.shareId === shareId,
    ),
    false,
  );
  const stillPending = await accessOf(uuid1);
  assert.deepEqual(stillPending.invites, [emailD]);
  assert.equal(stillPending.grants.some((grant) => grant.userId === userD.id), false);

  await harness.sql(`UPDATE user SET email_verified = 1 WHERE id = '${userD.id}'`);
  const verifiedList = await harness.requestText("/api/sheets/shared", { jar: jarD });
  expectStatus(verifiedList.response, 200, "verified D shared list", verifiedList.text);
  assert.equal(
    parseJson(verifiedList.text, "verified D shared list").sheets.some(
      (entry) => entry.shareId === shareId,
    ),
    true,
  );
  const verifiedAccess = await accessOf(uuid1);
  assert.deepEqual(verifiedAccess.invites, []);
  assert.ok(verifiedAccess.grants.some((grant) => grant.userId === userD.id && grant.email === emailD));

  await harness.sql(`UPDATE user SET email_verified = 0 WHERE id = '${userD.id}'`);
  const revokedVerificationShare = await harness.requestText(`/api/share/${shareId}`, { jar: jarD });
  expectOpaque(
    revokedVerificationShare.response,
    revokedVerificationShare.text,
    404,
    NOT_FOUND_BODY,
    "unverified grantee share read",
  );
  const revokedVerificationList = await harness.requestText("/api/sheets/shared", { jar: jarD });
  expectStatus(revokedVerificationList.response, 200, "unverified grantee shared list", revokedVerificationList.text);
  assert.equal(
    parseJson(revokedVerificationList.text, "unverified grantee shared list").sheets.some(
      (entry) => entry.shareId === shareId,
    ),
    false,
  );
  await harness.sql(`UPDATE user SET email_verified = 1 WHERE id = '${userD.id}'`);
});

test("sharing claims stay off plain saves and rejected mutations", async () => {
  const { uuid1, shareId } = await createSheet("No Write Save");
  const ownInvite = await addInvite(uuid1, emailA, "invite A to own sheet");
  assert.deepEqual(ownInvite.json.invites, [emailA]);

  const save = await harness.requestText(`/api/sheets/${uuid1}`, {
    jar: jarA,
    method: "PUT",
    headers: headersFor(userA),
    body: JSON.stringify({ id: uuid1, name: "No Write Save", version: 1, notes: {} }),
  });
  expectStatus(save.response, 200, "A PUT save", save.text);
  assert.deepEqual((await accessOf(uuid1)).invites, [emailA], "plain save claimed an invite");

  const mismatch = await harness.requestText(`/api/sheets/${uuid1}`, {
    jar: jarA,
    method: "PUT",
    headers: headersFor(userB),
    body: JSON.stringify({ id: uuid1, name: "Rejected", version: 1 }),
  });
  expectOpaque(mismatch.response, mismatch.text, 401, '{"error":"unauthorized"}', "mismatched account save");
  assert.deepEqual((await accessOf(uuid1)).invites, [emailA], "rejected mutation claimed an invite");

  const list = await harness.requestText("/api/sheets/shared", { jar: jarA });
  expectStatus(list.response, 200, "A GET shared list claims own invite", list.text);
  const accessAfterList = await accessOf(uuid1);
  assert.deepEqual(accessAfterList.invites, []);
  assert.deepEqual(accessAfterList.grants, [{ userId: userA.id, email: emailA }]);
  const view = await harness.requestText(`/api/share/${shareId}`, { jar: jarA });
  expectStatus(view.response, 200, "A GET own share", view.text);
  assert.equal(parseJson(view.text, "A GET own share").canEdit, false);
});

test("sharing access boundary: PUT access accepts only {public?,rotateShareLink?} and returns 400/413 without state changes", async () => {
  const { uuid1, shareId } = await createSheet("Access Validation");
  const before = await accessOf(uuid1);
  assert.equal(before.shareId, shareId);

  const invalidBodies = [
    ["invalid JSON", "{"],
    ["array JSON", "[]"],
    ["null JSON", "null"],
    ["public non-boolean", JSON.stringify({ public: "yes" })],
    ["rotateShareLink non-boolean", JSON.stringify({ rotateShareLink: "yes" })],
    ["legacy inviteEmails", JSON.stringify({ inviteEmails: [emailB] })],
    ["legacy revokeUserIds", JSON.stringify({ revokeUserIds: [userB.id] })],
    ["unknown key", JSON.stringify({ public: true, inviteEmails: [] })],
  ];
  for (const [label, body] of invalidBodies) {
    const { response, text } = await harness.requestText(`/api/sheets/${uuid1}/access`, {
      jar: jarA,
      method: "PUT",
      headers: headersFor(userA),
      body,
    });
    expectOpaque(response, text, 400, BAD_REQUEST_BODY, `PUT access ${label}`);
  }

  const oversized = JSON.stringify({ public: true, filler: "A".repeat(1_048_576) });
  const over = await harness.requestText(`/api/sheets/${uuid1}/access`, {
    jar: jarA,
    method: "PUT",
    headers: headersFor(userA),
    body: oversized,
  });
  expectOpaque(over.response, over.text, 413, '{"error":"too_large"}', "PUT access oversize");

  assert.deepEqual(await accessOf(uuid1), before, "invalid access patches mutated state");
});

test("sharing rotate: rotateShareLink invalidates old URL for anonymous/grantee; new URL works and grants survive", async () => {
  const { uuid1, shareId } = await createSheet("Rotate Sheet");
  await addInvite(uuid1, emailB, "invite B");
  await harness.requestText(`/api/share/${shareId}`, { jar: jarB });
  assert.deepEqual((await accessOf(uuid1)).grants, [{ userId: userB.id, email: emailB }]);

  const rotate = await putAccess(
    uuid1,
    { public: true, rotateShareLink: true },
    "A PUT access rotateShareLink",
  );
  assert.match(rotate.json.shareId, /^[A-Za-z0-9_-]{12}$/);
  assert.notEqual(rotate.json.shareId, shareId, "rotateShareLink did not change shareId");
  assert.equal(rotate.json.public, true);
  assert.deepEqual(rotate.json.grants, [{ userId: userB.id, email: emailB }]);
  const newShareId = rotate.json.shareId;

  const oldShare = await harness.requestText(`/api/share/${shareId}`);
  expectOpaque(oldShare.response, oldShare.text, 404, NOT_FOUND_BODY, "anonymous GET old share");
  const oldGrantee = await harness.requestText(`/api/share/${shareId}`, { jar: jarB });
  expectOpaque(oldGrantee.response, oldGrantee.text, 404, NOT_FOUND_BODY, "B GET old share");

  const newAnon = await harness.requestText(`/api/share/${newShareId}`);
  expectStatus(newAnon.response, 200, "anonymous GET new share", newAnon.text);
  assert.equal(parseJson(newAnon.text, "anonymous GET new share").canEdit, false);
  const newGrantee = await harness.requestText(`/api/share/${newShareId}`, { jar: jarB });
  expectStatus(newGrantee.response, 200, "B GET new share", newGrantee.text);
  assert.equal(parseJson(newGrantee.text, "B GET new share").canEdit, false);
  const newOwner = await harness.requestText(`/api/share/${newShareId}`, { jar: jarA });
  expectStatus(newOwner.response, 200, "A GET new share", newOwner.text);
  assert.equal(parseJson(newOwner.text, "A GET new share").canEdit, false);

  const bListAfterRotate = await harness.requestText("/api/sheets/shared", { jar: jarB });
  expectStatus(bListAfterRotate.response, 200, "B shared after rotate", bListAfterRotate.text);
  assert.equal(
    parseJson(bListAfterRotate.text, "B shared after rotate").sheets.some(
      (entry) => entry.shareId === newShareId,
    ),
    true,
  );
  assert.equal(
    parseJson(bListAfterRotate.text, "B shared after rotate").sheets.some(
      (entry) => entry.shareId === shareId,
    ),
    false,
  );
});

test("sharing delete cascade: delete removes rows, grants, invites and shared list rows; recreate is clean", async () => {
  const { uuid1, body1, shareId } = await createSheet("Delete Cascade");
  await addInvite(uuid1, emailB, "invite B");
  await harness.requestText(`/api/share/${shareId}`, { jar: jarB });
  await addInvite(uuid1, "ghost@test.local", "invite ghost");
  const seeded = await accessOf(uuid1);
  assert.deepEqual(seeded.invites, ["ghost@test.local"]);
  assert.deepEqual(seeded.grants, [{ userId: userB.id, email: emailB }]);

  const oldShareId = shareId;
  const del = await harness.requestText(`/api/sheets/${uuid1}`, {
    jar: jarA,
    method: "DELETE",
    headers: { "X-Account-Id": userA.id },
  });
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
  assert.deepEqual(
    parseJson(shared.text, "B GET shared after delete").sheets.filter(
      (entry) => entry.shareId === oldShareId,
    ),
    [],
  );

  const recreate = await harness.requestText(`/api/sheets/${uuid1}`, {
    jar: jarA,
    method: "POST",
    headers: headersFor(userA),
    body: body1,
  });
  expectStatus(recreate.response, 200, "A recreate deleted UUID", recreate.text);
  const recreated = parseJson(recreate.text, "A recreate deleted UUID");
  assert.notEqual(recreated.shareId, oldShareId);
  assert.deepEqual(await accessOf(uuid1), {
    shareId: recreated.shareId,
    public: false,
    invites: [],
    grants: [],
  });
  const bRecreated = await harness.requestText(`/api/share/${recreated.shareId}`, { jar: jarB });
  expectOpaque(bRecreated.response, bRecreated.text, 404, NOT_FOUND_BODY, "B GET recreated private share");
  const sharedAfter = await harness.requestText("/api/sheets/shared", { jar: jarB });
  expectStatus(sharedAfter.response, 200, "B GET shared after recreate", sharedAfter.text);
  assert.deepEqual(
    parseJson(sharedAfter.text, "B GET shared after recreate").sheets.filter(
      (entry) => entry.shareId === recreated.shareId,
    ),
    [],
  );
});
