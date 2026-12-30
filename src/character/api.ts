import { parseDraft, type HeroDraft } from "./drafts";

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
  inviteEmails?: string[];
  revokeUserIds?: string[];
  rotateShareLink?: boolean;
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

async function request(path: string, init?: RequestInit): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(path, { ...init, credentials: "same-origin" });
  } catch {
    throw new ApiError(0, "network");
  }
  if (!response.ok) throw await errorFromResponse(response);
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

function normalizeEtag(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .trim()
    .replace(/^W\//, "")
    .replace(/^"|"$/g, "");
}

function sheetPath(id: string): string {
  return `/api/sheets/${encodeURIComponent(id)}`;
}

export async function listSheets(): Promise<SheetSummary[]> {
  const response = await request("/api/sheets");
  const body = await readJson<{ sheets?: SheetSummary[] }>(response);
  return Array.isArray(body.sheets) ? body.sheets : [];
}

export async function getSheet(
  id: string,
): Promise<{ draft: HeroDraft; etag: string }> {
  const response = await request(sheetPath(id));
  const text = await readText(response);
  const draft = parseDraft(text);
  return { draft, etag: normalizeEtag(response.headers.get("ETag")) };
}

export async function createSheet(
  draft: HeroDraft,
): Promise<{ etag: string; shareId: string }> {
  const response = await request(sheetPath(draft.id), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(draft),
  });
  const body = await readJson<{ etag?: string; shareId?: string }>(response);
  return {
    etag: normalizeEtag(body.etag ?? response.headers.get("ETag")),
    shareId: body.shareId ?? "",
  };
}

export async function updateSheet(
  id: string,
  draft: HeroDraft,
  etag: string,
): Promise<{ etag: string; shareId: string }> {
  const response = await request(sheetPath(id), {
    method: "PUT",
    headers: { "Content-Type": "application/json", "If-Match": etag },
    body: JSON.stringify(draft),
  });
  const body = await readJson<{ etag?: string; shareId?: string }>(response);
  return {
    etag: normalizeEtag(body.etag ?? response.headers.get("ETag")),
    shareId: body.shareId ?? "",
  };
}

export async function deleteSheet(id: string): Promise<void> {
  await request(sheetPath(id), { method: "DELETE" });
}

export async function getSheetAccess(id: string): Promise<SheetAccess> {
  const response = await request(`${sheetPath(id)}/access`);
  return readJson<SheetAccess>(response);
}

export async function setSheetAccess(
  id: string,
  update: AccessUpdate,
): Promise<SheetAccess> {
  const response = await request(`${sheetPath(id)}/access`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(update),
  });
  return readJson<SheetAccess>(response);
}

export async function listShared(): Promise<SharedSummary[]> {
  const response = await request("/api/sheets/shared");
  const body = await readJson<{ sheets?: SharedSummary[] }>(response);
  return Array.isArray(body.sheets) ? body.sheets : [];
}

export async function getSharedSheet(
  shareId: string,
): Promise<{
  shareId: string;
  title: string;
  canEdit: boolean;
  sheet: HeroDraft;
}> {
  const response = await request(`/api/share/${encodeURIComponent(shareId)}`);
  const body = await readJson<{
    shareId: string;
    title: string;
    canEdit: boolean;
    sheet: unknown;
  }>(response);
  const sheet = parseDraft(JSON.stringify(body.sheet));
  return {
    shareId: body.shareId ?? shareId,
    title: body.title,
    canEdit: body.canEdit,
    sheet,
  };
}

export async function uploadArt(
  sheetId: string,
  blob: Blob,
): Promise<{ version: string; portrait: string }> {
  const response = await request(`${sheetPath(sheetId)}/art`, {
    method: "PUT",
    headers: { "Content-Type": blob.type || "application/octet-stream" },
    body: blob,
  });
  return readJson<{ version: string; portrait: string }>(response);
}

export function artUrl(shareId: string, version: string): string {
  return `/api/share/${encodeURIComponent(shareId)}/art/${encodeURIComponent(version)}`;
}

export async function putSheetText(id: string, text: string): Promise<void> {
  await request(sheetPath(id), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: text,
  });
}
