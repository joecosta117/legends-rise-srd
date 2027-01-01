import { parseDraft, type HeroDraft } from "./drafts";
import {
  artPortraitVersion,
  maxArtBytes,
  portraitBlob,
  portraitUrl,
  type PortraitUrlContext,
} from "./portrait";

export { portraitUrl };
export type { PortraitUrlContext };

export type SheetSummary = {
  id: string;
  title: string;
  updatedAt: string;
  public: boolean;
  shareId: string;
};

export type SharedSummary = {
  shareId: string;
  title: string;
  updatedAt: string;
};

export type SheetAccess = {
  shareId: string;
  public: boolean;
  invites: string[];
  grants: { userId: string; email: string }[];
};

export type AccessUpdate = {
  public?: boolean;
  rotateShareLink?: boolean;
};

export type SheetWrite = {
  id: string;
  shareId: string;
  draft?: HeroDraft;
};

export type PortraitSource = {
  sheetId?: string;
  shareId?: string;
};

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string) {
    super(code || "Request failed");
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

function fallbackCode(status: number): string {
  switch (status) {
    case 400:
      return "bad_request";
    case 401:
      return "unauthorized";
    case 404:
      return "not_found";
    case 412:
      return "conflict";
    case 413:
      return "too_large";
    case 429:
      return "rate_limited";
    default:
      return status >= 500 ? "internal" : "bad_request";
  }
}

async function errorFromResponse(response: Response): Promise<ApiError> {
  let code = fallbackCode(response.status);
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof (body as { error: unknown }).error === "string"
    ) {
      code = (body as { error: string }).error;
    }
  } catch {
    // Non-JSON error body: fall back to the status code.
  }
  return new ApiError(response.status, code);
}

async function request(
  path: string,
  init?: RequestInit,
  expectedStatus?: number,
): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(path, { ...init, credentials: "same-origin" });
  } catch {
    throw new ApiError(0, "network");
  }
  if (!response.ok) throw await errorFromResponse(response);
  if (expectedStatus !== undefined && response.status !== expectedStatus)
    throw new ApiError(response.status, "invalid_response");
  return response;
}

async function readText(response: Response): Promise<string> {
  try {
    return await response.text();
  } catch {
    throw new ApiError(0, "network");
  }
}

async function readJson<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch {
    throw new ApiError(response.status, "invalid_response");
  }
}

function requireAccountId(accountId: string): string {
  if (typeof accountId !== "string" || !accountId.trim())
    throw new ApiError(0, "account_required");
  return accountId.trim();
}

function mutationHeaders(
  accountId: string,
  extra: Record<string, string> = {},
): Record<string, string> {
  return { ...extra, "X-Account-Id": requireAccountId(accountId) };
}

function jsonHeaders(accountId: string): Record<string, string> {
  return mutationHeaders(accountId, { "Content-Type": "application/json" });
}

function sheetPath(id: string): string {
  return `/api/sheets/${encodeURIComponent(id)}`;
}

async function readSheetWrite(
  response: Response,
  fallbackId: string,
): Promise<SheetWrite> {
  const body = await readJson<{ id?: unknown; shareId?: unknown }>(response);
  return {
    id: typeof body.id === "string" && body.id ? body.id : fallbackId,
    shareId: typeof body.shareId === "string" ? body.shareId : "",
  };
}

export async function listSheets(): Promise<SheetSummary[]> {
  const response = await request("/api/sheets");
  const body = await readJson<{ sheets?: SheetSummary[] }>(response);
  return Array.isArray(body.sheets) ? body.sheets : [];
}

export async function getSheet(id: string): Promise<{ draft: HeroDraft }> {
  const response = await request(sheetPath(id));
  const text = await readText(response);
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw new Error("Invalid or unsupported hero draft");
  }
  const wrapped =
    typeof body === "object" &&
    body !== null &&
    !Array.isArray(body) &&
    "draft" in body &&
    !("version" in body) &&
    !("id" in body);
  const raw = wrapped ? (body as { draft: unknown }).draft : body;
  return { draft: parseDraft(JSON.stringify(raw)) };
}

type PortraitSlot = "top" | "sheet";

function isInlinePortrait(value: string | undefined): boolean {
  return typeof value === "string" && /^\s*data:/i.test(value);
}

function portraitAt(draft: HeroDraft, slot: PortraitSlot): string | undefined {
  return slot === "sheet" ? draft.sheet?.portrait : draft.portrait;
}

function withPortrait(
  draft: HeroDraft,
  slot: PortraitSlot,
  value: string | undefined,
): HeroDraft {
  if (slot === "sheet") {
    if (!draft.sheet) return draft;
    const sheet = { ...draft.sheet };
    if (value === undefined) delete sheet.portrait;
    else sheet.portrait = value;
    return { ...draft, sheet };
  }
  const next = { ...draft };
  if (value === undefined) delete next.portrait;
  else next.portrait = value;
  return next;
}

async function readSourcePortrait(
  portrait: string,
  source: PortraitSource,
): Promise<Blob | undefined> {
  const version = artPortraitVersion(portrait);
  if (!version) return undefined;
  let path: string;
  if (source.sheetId)
    path = `${sheetPath(source.sheetId)}/art/${encodeURIComponent(version)}`;
  else if (source.shareId)
    path = `/api/share/${encodeURIComponent(source.shareId)}/art/${encodeURIComponent(version)}`;
  else return undefined;
  const response = await request(path);
  let bytes: ArrayBuffer;
  try {
    bytes = await response.arrayBuffer();
  } catch {
    throw new ApiError(0, "network");
  }
  const type = response.headers.get("content-type") || "image/webp";
  return new Blob([bytes], { type });
}

// Stage legacy inline portraits and copied source art under the target sheet
// ID before the single create/update write. Server-ready `art:` references
// already staged for this target are preserved as-is.
async function prepareDraftPortrait(
  targetId: string,
  draft: HeroDraft,
  accountId: string,
  source?: PortraitSource,
): Promise<{ draft: HeroDraft; changed: boolean }> {
  const activeSlot: PortraitSlot =
    draft.sheet !== undefined ? "sheet" : "top";
  const active = portraitAt(draft, activeSlot);
  let preparedActive = active;
  if (active !== undefined) {
    if (isInlinePortrait(active)) {
      const blob = await portraitBlob(active.trim());
      preparedActive = blob
        ? (await uploadSheetPortrait(targetId, blob, accountId)).portrait
        : undefined;
    } else if (active.startsWith("art:") && source) {
      const blob = await readSourcePortrait(active, source);
      if (blob)
        preparedActive = (
          await uploadSheetPortrait(targetId, blob, accountId)
        ).portrait;
    }
  }

  let next = draft;
  let changed = false;
  function apply(slot: PortraitSlot, value: string | undefined) {
    if (portraitAt(next, slot) === value) return;
    next = withPortrait(next, slot, value);
    changed = true;
  }
  apply(activeSlot, preparedActive);
  const otherSlot: PortraitSlot = activeSlot === "sheet" ? "top" : "sheet";
  if (isInlinePortrait(portraitAt(next, otherSlot)))
    apply(otherSlot, undefined);
  return { draft: next, changed };
}

export async function createSheet(
  draft: HeroDraft,
  accountId: string,
  source?: PortraitSource,
): Promise<SheetWrite> {
  const account = requireAccountId(accountId);
  const id = draft.id;
  if (!id) throw new ApiError(0, "invalid_id");
  const prepared = await prepareDraftPortrait(id, draft, account, source);
  const body = { ...prepared.draft, id };
  const response = await request(
    sheetPath(id),
    {
      method: "POST",
      headers: jsonHeaders(account),
      body: JSON.stringify(body),
    },
    200,
  );
  const created = await readSheetWrite(response, id);
  return prepared.changed
    ? { ...created, draft: { ...body, id: created.id } }
    : created;
}

export async function updateSheet(
  id: string,
  draft: HeroDraft,
  accountId: string,
  source?: PortraitSource,
): Promise<SheetWrite> {
  const account = requireAccountId(accountId);
  const prepared = await prepareDraftPortrait(id, draft, account, source);
  const body = { ...prepared.draft, id };
  const response = await request(
    sheetPath(id),
    {
      method: "PUT",
      headers: jsonHeaders(account),
      body: JSON.stringify(body),
    },
    200,
  );
  const result = await readSheetWrite(response, id);
  return prepared.changed
    ? { ...result, draft: { ...body, id: result.id } }
    : result;
}

export async function deleteSheet(
  id: string,
  accountId: string,
): Promise<void> {
  await request(sheetPath(id), {
    method: "DELETE",
    headers: mutationHeaders(accountId),
  });
}

export async function getSheetAccess(id: string): Promise<SheetAccess> {
  const response = await request(`${sheetPath(id)}/access`);
  return readJson<SheetAccess>(response);
}

export async function setSheetAccess(
  id: string,
  update: AccessUpdate,
  accountId: string,
): Promise<SheetAccess> {
  const response = await request(`${sheetPath(id)}/access`, {
    method: "PUT",
    headers: jsonHeaders(accountId),
    body: JSON.stringify(update),
  });
  return readJson<SheetAccess>(response);
}

export async function inviteSheetEmail(
  id: string,
  email: string,
  accountId: string,
): Promise<SheetAccess> {
  const response = await request(`${sheetPath(id)}/access/invites`, {
    method: "POST",
    headers: jsonHeaders(accountId),
    body: JSON.stringify({ email }),
  });
  return readJson<SheetAccess>(response);
}

export async function revokeSheetEmail(
  id: string,
  email: string,
  accountId: string,
): Promise<SheetAccess> {
  const response = await request(`${sheetPath(id)}/access/invites`, {
    method: "DELETE",
    headers: jsonHeaders(accountId),
    body: JSON.stringify({ email }),
  });
  return readJson<SheetAccess>(response);
}

export async function uploadSheetPortrait(
  id: string,
  blob: Blob,
  accountId: string,
): Promise<{ portrait: string }> {
  const account = requireAccountId(accountId);
  if (blob.size > maxArtBytes) throw new ApiError(413, "too_large");
  if (blob.size === 0) throw new ApiError(400, "bad_request");
  const response = await request(`${sheetPath(id)}/art`, {
    method: "POST",
    headers: mutationHeaders(account, {
      "Content-Type": blob.type || "application/octet-stream",
    }),
    body: blob,
  });
  const body = await readJson<{ portrait?: unknown }>(response);
  if (typeof body.portrait !== "string" || !body.portrait)
    throw new ApiError(response.status, "invalid_response");
  return { portrait: body.portrait };
}

export async function listShared(): Promise<SharedSummary[]> {
  const response = await request("/api/sheets/shared");
  const body = await readJson<{ sheets?: SharedSummary[] }>(response);
  return Array.isArray(body.sheets) ? body.sheets : [];
}

export async function getSharedSheet(shareId: string): Promise<{
  shareId: string;
  title: string;
  canEdit: boolean;
  sheet: HeroDraft;
}> {
  const response = await request(`/api/share/${encodeURIComponent(shareId)}`);
  const body = await readJson<{
    shareId?: string;
    title: string;
    canEdit?: boolean;
    sheet: unknown;
  }>(response);
  const sheet = parseDraft(JSON.stringify(body.sheet));
  return {
    shareId: body.shareId ?? shareId,
    title: body.title,
    canEdit: false,
    sheet,
  };
}
