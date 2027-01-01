import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import {
  BAD_REQUEST_BODY,
  CookieJar,
  NOT_FOUND_BODY,
  TOO_LARGE_BODY,
  startHarness,
} from "./helpers/harness.mjs";
import {
  expectOpaque,
  expectStatus,
  parseJson,
} from "./helpers/assertions.mjs";

let harness;
let jarA;
let jarB;
let userA;
let userB;
let emailB;
const trackedIds = new Set();

const jsonHeaders = { "Content-Type": "application/json" };
const headersFor = (user, extra = {}) => ({
  ...jsonHeaders,
  "X-Account-Id": user.id,
  ...extra,
});

function webp(size = 32, fill = 0x20) {
  const bytes = new Uint8Array(size).fill(fill);
  bytes.set(Buffer.from("RIFF"), 0);
  bytes.set(Buffer.from("WEBP"), 8);
  return bytes;
}

function png(size = 32, fill = 0x30) {
  const bytes = new Uint8Array(size).fill(fill);
  bytes.set(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), 0);
  return bytes;
}

function jpeg(size = 32, fill = 0x40) {
  const bytes = new Uint8Array(size).fill(fill);
  bytes.set(Buffer.from([0xff, 0xd8, 0xff]), 0);
  return bytes;
}

async function uploadArt(id, bytes, type, jar = jarA, user = userA) {
  return harness.requestText(`/api/sheets/${id}/art`, {
    jar,
    method: "POST",
    headers: { "Content-Type": type, "X-Account-Id": user.id },
    body: bytes,
  });
}

async function fetchArt(pathname, options = {}) {
  const response = await harness.request(pathname, options);
  const buffer = Buffer.from(await response.arrayBuffer());
  return {
    response,
    bytes: buffer,
    text: response.status === 200 ? null : buffer.toString("utf8"),
    contentType: response.headers.get("content-type"),
  };
}

async function createSheet(id, body, jar = jarA, user = userA) {
  trackedIds.add(id);
  const result = await harness.requestText(`/api/sheets/${id}`, {
    jar,
    method: "POST",
    headers: headersFor(user),
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  return {
    ...result,
    json: result.response.status === 200 ? parseJson(result.text, "create sheet") : null,
  };
}

async function updateSheet(id, body, jar = jarA, user = userA) {
  return harness.requestText(`/api/sheets/${id}`, {
    jar,
    method: "PUT",
    headers: headersFor(user),
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

async function putAccess(id, patch, jar = jarA, user = userA) {
  const result = await harness.requestText(`/api/sheets/${id}/access`, {
    jar,
    method: "PUT",
    headers: headersFor(user),
    body: JSON.stringify(patch),
  });
  expectStatus(result.response, 200, "PUT access", result.text);
  return parseJson(result.text, "PUT access");
}

async function addInvite(id, email) {
  const result = await harness.requestText(`/api/sheets/${id}/access/invites`, {
    jar: jarA,
    method: "POST",
    headers: headersFor(userA),
    body: JSON.stringify({ email }),
  });
  expectStatus(result.response, 200, "POST invite", result.text);
  return parseJson(result.text, "POST invite");
}

before(async () => {
  harness = await startHarness();
  jarA = new CookieJar();
  jarB = new CookieJar();
  emailB = harness.email("b");
  userA = await harness.authenticate(jarA, { name: "User A", email: harness.email("a") });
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

test("art staged upload: valid id before initial save, owner GET works, compressed formats and 150 KiB cap enforced", async () => {
  const id = crypto.randomUUID();
  const bytes = webp(64, 0x21);
  const uploaded = await uploadArt(id, bytes, "image/webp");
  expectStatus(uploaded.response, 200, "A POST staged art", uploaded.text);
  const uploadedJson = parseJson(uploaded.text, "A POST staged art");
  assert.deepEqual(Object.keys(uploadedJson), ["portrait"]);
  assert.match(uploadedJson.portrait, /^art:[a-f0-9]{8}\.webp$/);
  const version = uploadedJson.portrait.slice(4);

  const got = await fetchArt(`/api/sheets/${id}/art/${version}`, { jar: jarA });
  expectStatus(got.response, 200, "A GET staged art", got.text ?? "");
  assert.equal(Buffer.compare(got.bytes, Buffer.from(bytes)), 0, "staged art bytes differ");
  assert.equal(got.contentType, "image/webp");
  assert.equal(got.response.headers.get("cache-control"), "no-store");

  for (const [type, data, expected] of [
    ["image/png", png(), "png"],
    ["image/jpeg", jpeg(), "jpg"],
  ]) {
    const result = await uploadArt(id, data, type);
    expectStatus(result.response, 200, `A POST ${type}`, result.text);
    const portrait = parseJson(result.text, `A POST ${type}`).portrait;
    assert.match(portrait, new RegExp(`^art:[a-f0-9]{8}\\.${expected}$`));
    const fetched = await fetchArt(`/api/sheets/${id}/art/${portrait.slice(4)}`, { jar: jarA });
    expectStatus(fetched.response, 200, `A GET ${type}`, fetched.text ?? "");
    assert.equal(fetched.contentType, type);
    assert.equal(Buffer.compare(fetched.bytes, Buffer.from(data)), 0);
  }

  const exact = webp(150 * 1024, 0x22);
  const exactUpload = await uploadArt(id, exact, "image/webp");
  expectStatus(exactUpload.response, 200, "A POST exact 150 KiB art", exactUpload.text);
  const over = webp(150 * 1024 + 1, 0x23);
  const overUpload = await uploadArt(id, over, "image/webp");
  expectOpaque(overUpload.response, overUpload.text, 413, TOO_LARGE_BODY, "A POST 150 KiB + 1");

  const badType = await uploadArt(id, webp(), "image/svg+xml");
  expectOpaque(badType.response, badType.text, 400, BAD_REQUEST_BODY, "A POST unsupported type");
  const badMagic = await uploadArt(id, Buffer.from("not-wave"), "image/webp");
  expectOpaque(badMagic.response, badMagic.text, 400, BAD_REQUEST_BODY, "A POST bad magic");
  const mismatch = await uploadArt(id, png(), "image/webp");
  expectOpaque(mismatch.response, mismatch.text, 400, BAD_REQUEST_BODY, "A POST mismatched magic");

  const malformedId = await uploadArt("bad$id", webp(), "image/webp");
  expectOpaque(malformedId.response, malformedId.text, 404, NOT_FOUND_BODY, "A POST malformed art id");
  const malformedVersion = await fetchArt(`/api/sheets/${id}/art/not-a-version`, { jar: jarA });
  expectOpaque(malformedVersion.response, malformedVersion.text, 404, NOT_FOUND_BODY, "A GET malformed version");
  const unknownVersion = await fetchArt(`/api/sheets/${id}/art/deadbeef.webp`, { jar: jarA });
  expectOpaque(unknownVersion.response, unknownVersion.text, 404, NOT_FOUND_BODY, "A GET unknown version");
});

test("art foreign ids: known foreign sheet rejects upload and owner fetch opaquely without overwriting", async () => {
  const id = crypto.randomUUID();
  const original = webp(48, 0x51);
  const created = await createSheet(id, { id, name: "Art Foreign", version: 1 });
  expectStatus(created.response, 200, "seed art sheet", created.text);
  const uploaded = await uploadArt(id, original, "image/webp");
  expectStatus(uploaded.response, 200, "A upload own art", uploaded.text);
  const portrait = parseJson(uploaded.text, "A upload own art").portrait;
  const version = portrait.slice(4);

  const foreignUpload = await uploadArt(id, webp(48, 0x52), "image/webp", jarB, userB);
  expectOpaque(foreignUpload.response, foreignUpload.text, 404, NOT_FOUND_BODY, "B POST A art");
  const foreignFetch = await fetchArt(`/api/sheets/${id}/art/${version}`, { jar: jarB });
  expectOpaque(foreignFetch.response, foreignFetch.text, 404, NOT_FOUND_BODY, "B GET A art");
  const stillOwn = await fetchArt(`/api/sheets/${id}/art/${version}`, { jar: jarA });
  expectStatus(stillOwn.response, 200, "A GET art after foreign upload", stillOwn.text ?? "");
  assert.equal(Buffer.compare(stillOwn.bytes, Buffer.from(original)), 0);

  const stagedId = crypto.randomUUID();
  const bStaged = await uploadArt(stagedId, webp(40, 0x53), "image/webp", jarB, userB);
  expectStatus(bStaged.response, 200, "B staged art before sheet exists", bStaged.text);
  const bVersion = parseJson(bStaged.text, "B staged art").portrait.slice(4);
  await createSheet(stagedId, { id: stagedId, name: "A owns now", version: 1 });
  const bNowForeign = await uploadArt(stagedId, webp(40, 0x54), "image/webp", jarB, userB);
  expectOpaque(bNowForeign.response, bNowForeign.text, 404, NOT_FOUND_BODY, "B upload after A owns id");
  const bFetchNowForeign = await fetchArt(`/api/sheets/${stagedId}/art/${bVersion}`, { jar: jarB });
  expectOpaque(bFetchNowForeign.response, bFetchNowForeign.text, 404, NOT_FOUND_BODY, "B fetch known foreign id art");
});

test("art committed current portrait: share route serves only the committed portrait version; owner sees staged/old versions", async () => {
  const id = crypto.randomUUID();
  const v1Bytes = webp(64, 0x61);
  const staged = await uploadArt(id, v1Bytes, "image/webp");
  expectStatus(staged.response, 200, "stage v1", staged.text);
  const portrait1 = parseJson(staged.text, "stage v1").portrait;
  const version1 = portrait1.slice(4);

  const created = await createSheet(id, {
    id,
    name: "Committed Portrait",
    version: 1,
    portrait: portrait1,
    custom: "preserved",
  });
  expectStatus(created.response, 200, "create with staged portrait", created.text);
  await putAccess(id, { public: true });

  const shareV1 = await fetchArt(`/api/share/${created.json.shareId}/art/${version1}`);
  expectStatus(shareV1.response, 200, "anonymous GET share art v1", shareV1.text ?? "");
  assert.equal(Buffer.compare(shareV1.bytes, Buffer.from(v1Bytes)), 0);
  assert.equal(shareV1.contentType, "image/webp");

  const v2Bytes = jpeg(72, 0x62);
  const uploaded2 = await uploadArt(id, v2Bytes, "image/jpeg");
  expectStatus(uploaded2.response, 200, "upload v2", uploaded2.text);
  const portrait2 = parseJson(uploaded2.text, "upload v2").portrait;
  const version2 = portrait2.slice(4);

  const ownerV2 = await fetchArt(`/api/sheets/${id}/art/${version2}`, { jar: jarA });
  expectStatus(ownerV2.response, 200, "owner GET staged/uploaded v2", ownerV2.text ?? "");
  assert.equal(Buffer.compare(ownerV2.bytes, Buffer.from(v2Bytes)), 0);
  const shareV2BeforeCommit = await fetchArt(`/api/share/${created.json.shareId}/art/${version2}`);
  expectOpaque(
    shareV2BeforeCommit.response,
    shareV2BeforeCommit.text,
    404,
    NOT_FOUND_BODY,
    "share GET v2 before committing portrait",
  );

  const updated = await updateSheet(id, {
    id,
    name: "Committed Portrait",
    version: 1,
    portrait: portrait2,
  });
  expectStatus(updated.response, 200, "PUT sheet with portrait v2", updated.text);
  const shareV2 = await fetchArt(`/api/share/${created.json.shareId}/art/${version2}`);
  expectStatus(shareV2.response, 200, "anonymous GET share art v2", shareV2.text ?? "");
  assert.equal(Buffer.compare(shareV2.bytes, Buffer.from(v2Bytes)), 0);
  const shareV1After = await fetchArt(`/api/share/${created.json.shareId}/art/${version1}`);
  expectOpaque(shareV1After.response, shareV1After.text, 404, NOT_FOUND_BODY, "share GET old v1");
  const ownerV1After = await fetchArt(`/api/sheets/${id}/art/${version1}`, { jar: jarA });
  expectStatus(ownerV1After.response, 200, "owner GET old v1 still staged/available", ownerV1After.text ?? "");

  const sheetId = crypto.randomUUID();
  const sheetBytes = png(80, 0x63);
  const sheetStaged = await uploadArt(sheetId, sheetBytes, "image/png");
  expectStatus(sheetStaged.response, 200, "stage sheet-level portrait", sheetStaged.text);
  const sheetPortrait = parseJson(sheetStaged.text, "stage sheet-level portrait").portrait;
  const sheetCreated = await createSheet(sheetId, {
    id: sheetId,
    name: "Sheet Portrait",
    version: 1,
    portrait: "art:stale000.webp",
    sheet: { portrait: sheetPortrait, customSheet: true },
  });
  expectStatus(sheetCreated.response, 200, "create with sheet.portrait", sheetCreated.text);
  await putAccess(sheetId, { public: true });
  const shareSheetPortrait = await fetchArt(
    `/api/share/${sheetCreated.json.shareId}/art/${sheetPortrait.slice(4)}`,
  );
  expectStatus(shareSheetPortrait.response, 200, "share GET sheet.portrait art", shareSheetPortrait.text ?? "");
  assert.equal(Buffer.compare(shareSheetPortrait.bytes, Buffer.from(sheetBytes)), 0);
});

test("art share authorization: public/granted/owner rules; revocation, rotation, malformed and opaque 404s", async () => {
  const id = crypto.randomUUID();
  const bytes = webp(50, 0x71);
  const staged = await uploadArt(id, bytes, "image/webp");
  expectStatus(staged.response, 200, "stage auth art", staged.text);
  const portrait = parseJson(staged.text, "stage auth art").portrait;
  const version = portrait.slice(4);
  const created = await createSheet(id, { id, name: "Art Auth", version: 1, portrait });
  expectStatus(created.response, 200, "seed auth sheet", created.text);
  const shareId = created.json.shareId;

  const privateAnon = await fetchArt(`/api/share/${shareId}/art/${version}`);
  expectOpaque(privateAnon.response, privateAnon.text, 404, NOT_FOUND_BODY, "anon private share art");
  const privateB = await fetchArt(`/api/share/${shareId}/art/${version}`, { jar: jarB });
  expectOpaque(privateB.response, privateB.text, 404, NOT_FOUND_BODY, "B private share art");
  const ownerPrivate = await fetchArt(`/api/share/${shareId}/art/${version}`, { jar: jarA });
  expectStatus(ownerPrivate.response, 200, "owner private share art", ownerPrivate.text ?? "");

  await addInvite(id, emailB);
  const grantedB = await fetchArt(`/api/share/${shareId}/art/${version}`, { jar: jarB });
  expectStatus(grantedB.response, 200, "B granted share art", grantedB.text ?? "");
  const revoke = await harness.requestText(`/api/sheets/${id}/access/invites`, {
    jar: jarA,
    method: "DELETE",
    headers: headersFor(userA),
    body: JSON.stringify({ email: emailB }),
  });
  expectStatus(revoke.response, 200, "revoke B", revoke.text);
  const revokedB = await fetchArt(`/api/share/${shareId}/art/${version}`, { jar: jarB });
  expectOpaque(revokedB.response, revokedB.text, 404, NOT_FOUND_BODY, "B revoked share art");

  const rotated = await harness.requestText(`/api/sheets/${id}/access`, {
    jar: jarA,
    method: "PUT",
    headers: headersFor(userA),
    body: JSON.stringify({ public: true, rotateShareLink: true }),
  });
  expectStatus(rotated.response, 200, "rotate public", rotated.text);
  const newShareId = parseJson(rotated.text, "rotate public").shareId;
  const oldShareArt = await fetchArt(`/api/share/${shareId}/art/${version}`);
  expectOpaque(oldShareArt.response, oldShareArt.text, 404, NOT_FOUND_BODY, "old share art after rotate");
  const newShareArt = await fetchArt(`/api/share/${newShareId}/art/${version}`);
  expectStatus(newShareArt.response, 200, "new share art", newShareArt.text ?? "");

  const opaqueResponses = [];
  for (const [label, pathname] of [
    ["malformed share", `/api/share/bad$id/art/${version}`],
    ["short share", `/api/share/short/art/${version}`],
    ["unknown share", `/api/share/AAAAAAAAAAAA/art/${version}`],
    ["malformed version", `/api/share/${newShareId}/art/not-a-version`],
    ["unknown version", `/api/share/${newShareId}/art/deadbeef.webp`],
  ]) {
    const result = await fetchArt(pathname);
    expectOpaque(result.response, result.text, 404, NOT_FOUND_BODY, label);
    opaqueResponses.push(result.response);
  }
  for (const response of opaqueResponses) {
    assert.match(response.headers.get("content-type") || "", /^application\/json\b/);
    assert.equal(response.headers.get("cache-control"), "no-store");
  }
});

test("art delete and copy: DELETE removes sheet and art bytes; cloud copies with art must reupload into fresh id", async () => {
  const id = crypto.randomUUID();
  const bytes = webp(44, 0x81);
  const uploaded = await uploadArt(id, bytes, "image/webp");
  expectStatus(uploaded.response, 200, "upload delete art", uploaded.text);
  const portrait = parseJson(uploaded.text, "upload delete art").portrait;
  const version = portrait.slice(4);
  const created = await createSheet(id, { id, name: "Delete Art", version: 1, portrait });
  expectStatus(created.response, 200, "create delete-art sheet", created.text);
  await putAccess(id, { public: true });
  const del = await harness.requestText(`/api/sheets/${id}`, {
    jar: jarA,
    method: "DELETE",
    headers: { "X-Account-Id": userA.id },
  });
  expectStatus(del.response, 200, "DELETE sheet with art", del.text);

  const ownerAfterDelete = await fetchArt(`/api/sheets/${id}/art/${version}`, { jar: jarA });
  expectOpaque(ownerAfterDelete.response, ownerAfterDelete.text, 404, NOT_FOUND_BODY, "owner GET deleted art");
  const shareAfterDelete = await fetchArt(`/api/share/${created.json.shareId}/art/${version}`);
  expectOpaque(shareAfterDelete.response, shareAfterDelete.text, 404, NOT_FOUND_BODY, "share GET deleted art");

  const sourceId = crypto.randomUUID();
  const sourceBytes = webp(46, 0x82);
  const sourceUpload = await uploadArt(sourceId, sourceBytes, "image/webp");
  expectStatus(sourceUpload.response, 200, "upload source art", sourceUpload.text);
  const sourcePortrait = parseJson(sourceUpload.text, "upload source art").portrait;
  const sourceVersion = sourcePortrait.slice(4);
  const sourceCreated = await createSheet(sourceId, {
    id: sourceId,
    name: "Source Copy",
    version: 1,
    portrait: sourcePortrait,
  });
  expectStatus(sourceCreated.response, 200, "create source sheet", sourceCreated.text);
  await putAccess(sourceId, { public: true });

  const copyResponse = await fetchArt(`/api/share/${sourceCreated.json.shareId}/art/${sourceVersion}`);
  expectStatus(copyResponse.response, 200, "download source art", copyResponse.text ?? "");
  const copiedBytes = new Uint8Array(copyResponse.bytes);

  const copyId = crypto.randomUUID();
  const copyCreate = await createSheet(copyId, {
    id: copyId,
    name: "Copied",
    version: 1,
    portrait: sourcePortrait,
  });
  expectStatus(copyCreate.response, 200, "create copied sheet with old ref", copyCreate.text);
  await putAccess(copyId, { public: true });
  const oldRefOnCopy = await fetchArt(
    `/api/share/${copyCreate.json.shareId}/art/${sourceVersion}`,
  );
  expectOpaque(
    oldRefOnCopy.response,
    oldRefOnCopy.text,
    404,
    NOT_FOUND_BODY,
    "copied sheet with old art ref before reupload",
  );

  const copyUpload = await uploadArt(copyId, copiedBytes, "image/webp");
  expectStatus(copyUpload.response, 200, "reupload art into fresh id", copyUpload.text);
  const copyPortrait = parseJson(copyUpload.text, "reupload art into fresh id").portrait;
  const copyUpdate = await updateSheet(copyId, {
    id: copyId,
    name: "Copied",
    version: 1,
    portrait: copyPortrait,
  });
  expectStatus(copyUpdate.response, 200, "commit reuploaded portrait on copy", copyUpdate.text);
  const copiedShareArt = await fetchArt(
    `/api/share/${copyCreate.json.shareId}/art/${copyPortrait.slice(4)}`,
  );
  expectStatus(copiedShareArt.response, 200, "copied sheet art after fresh upload", copiedShareArt.text ?? "");
  assert.equal(Buffer.compare(copiedShareArt.bytes, Buffer.from(copiedBytes)), 0);
});
