import { Context, Effect, Layer, ManagedRuntime } from "effect"
import { auth } from "./auth.js"
import { appEnv } from "./env.js"
import { Conflict, InvalidBody, Internal, NotFound, TooLarge, Unauthorized } from "./errors.js"
import type { Internal as InternalError } from "./errors.js"
import * as repo from "./repo.js"
import type { GrantView, OwnSheet, SheetRow, SharedSheet } from "./repo.js"

const SHEET_ID_RE = /^[A-Za-z0-9_-]{1,64}$/
const SHARE_ID_RE = /^[A-Za-z0-9_-]{12}$/
const ART_VERSION_RE = /^[a-f0-9]{8}\.(webp|jpg)$/
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/

// 4 MiB: allows sheet JSON with an embedded portrait data URL (up to ~2.7 MB base64).
const MAX_SHEET_BYTES = 4_194_304
const MAX_ART_BYTES = 524_288

export type SessionUser = {
  readonly id: string
  readonly email: string
  readonly name: string
}

export type SavedSheet = {
  readonly etag: string
  readonly shareId: string
  readonly title: string
  readonly updatedAt: string
}

export type AccessView = {
  readonly shareId: string
  readonly public: boolean
  readonly invites: string[]
  readonly grants: GrantView[]
}

export type SharedView = {
  readonly shareId: string
  readonly title: string
  readonly canEdit: boolean
  readonly sheet: Record<string, unknown>
}

export type ArtResult =
  | { readonly kind: "not_modified"; readonly etag: string }
  | { readonly kind: "ok"; readonly bytes: ArrayBuffer; readonly etag: string; readonly contentType: string }

const failureMessage = (cause: unknown): string => (cause instanceof Error ? cause.message : String(cause))

const attempt = <A>(label: string, thunk: () => Promise<A>): Effect.Effect<A, InternalError> =>
  Effect.tryPromise({
    try: thunk,
    catch: (cause) => new Internal({ message: `${label}: ${failureMessage(cause)}` }),
  })

const readBody = (
  request: Request,
  limit: number,
): Effect.Effect<Uint8Array, TooLarge | InternalError> =>
  Effect.gen(function* () {
    const declared = request.headers.get("content-length")
    if (declared !== null) {
      const length = Number(declared)
      if (Number.isFinite(length) && length > limit) return yield* Effect.fail(new TooLarge())
    }
    const buffer = yield* attempt("request.arrayBuffer", () => request.arrayBuffer())
    if (buffer.byteLength > limit) return yield* Effect.fail(new TooLarge())
    return new Uint8Array(buffer)
  })

const parseJsonObject = (
  bytes: Uint8Array,
): Effect.Effect<Record<string, unknown>, InvalidBody | InternalError> =>
  Effect.gen(function* () {
    let parsed: unknown
    try {
      parsed = JSON.parse(new TextDecoder().decode(bytes))
    } catch {
      return yield* Effect.fail(new InvalidBody())
    }
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return yield* Effect.fail(new InvalidBody())
    }
    return parsed as Record<string, unknown>
  })

const sheetMeta = (body: Record<string, unknown>): { title: string; updatedAt: string } => {
  const title =
    typeof body.name === "string" ? body.name.trim().slice(0, 120) || "Unnamed Hero" : "Unnamed Hero"
  const raw = body.modifiedAt
  const updatedAt =
    typeof raw === "string" && ISO_DATE_RE.test(raw) && !Number.isNaN(Date.parse(raw))
      ? raw
      : new Date().toISOString()
  return { title, updatedAt }
}

const normalizeEtag = (value: string): string => {
  let out = value.trim()
  if (out.startsWith("W/")) out = out.slice(2).trim()
  else if (out.startsWith("Weak/")) out = out.slice(5).trim()
  if (out.length >= 2 && out.startsWith('"') && out.endsWith('"')) out = out.slice(1, -1)
  return out
}

const sheetKey = (ownerId: string, sheetId: string): string => `sheets/${ownerId}/${sheetId}.json`
const artKey = (ownerId: string, sheetId: string, version: string): string =>
  `art/${ownerId}/${sheetId}-${version}`
const artPrefix = (ownerId: string, sheetId: string): string => `art/${ownerId}/${sheetId}-`

const normalizeEmails = (value: unknown): string[] | null => {
  if (!Array.isArray(value)) return null
  if (!value.every((item): item is string => typeof item === "string")) return null
  const seen = new Set<string>()
  const out: string[] = []
  for (const item of value) {
    const email = item.trim().toLowerCase()
    if (email === "" || seen.has(email)) continue
    seen.add(email)
    out.push(email)
  }
  return out
}

const parseStringList = (value: unknown): string[] | null => {
  if (!Array.isArray(value)) return null
  if (!value.every((item): item is string => typeof item === "string")) return null
  return value
}

type AccessPatch = {
  readonly public?: boolean
  readonly inviteEmails?: string[]
  readonly revokeUserIds?: string[]
  readonly rotateShareLink?: boolean
}

const parseAccessPatch = (
  body: Record<string, unknown>,
): Effect.Effect<AccessPatch, InvalidBody> =>
  Effect.gen(function* () {
    const patch: {
      public?: boolean
      inviteEmails?: string[]
      revokeUserIds?: string[]
      rotateShareLink?: boolean
    } = {}
    if ("public" in body) {
      if (typeof body.public !== "boolean") return yield* Effect.fail(new InvalidBody())
      patch.public = body.public
    }
    if ("inviteEmails" in body) {
      const emails = normalizeEmails(body.inviteEmails)
      if (emails === null) return yield* Effect.fail(new InvalidBody())
      patch.inviteEmails = emails
    }
    if ("revokeUserIds" in body) {
      const ids = parseStringList(body.revokeUserIds)
      if (ids === null) return yield* Effect.fail(new InvalidBody())
      patch.revokeUserIds = ids
    }
    if ("rotateShareLink" in body) {
      if (typeof body.rotateShareLink !== "boolean") return yield* Effect.fail(new InvalidBody())
      patch.rotateShareLink = body.rotateShareLink
    }
    return patch
  })

const allowedFor = (
  row: SheetRow,
  viewer: SessionUser | null,
): Effect.Effect<boolean, InternalError> =>
  Effect.gen(function* () {
    if (row.public) return true
    if (viewer === null) return false
    if (viewer.id === row.ownerId) return true
    return yield* attempt("repo.grantExists", () => repo.grantExists(row.sheetId, viewer.id))
  })

export interface AuthShape {
  readonly session: (headers: Headers) => Effect.Effect<SessionUser | null, InternalError>
  readonly requireUser: (headers: Headers) => Effect.Effect<SessionUser, Unauthorized | InternalError>
}

export class Auth extends Context.Service<Auth, AuthShape>()("Auth.Auth") {}

export const AuthLive = Layer.succeed(Auth, {
  session: Effect.fn("Auth.session")(function* (headers: Headers) {
    const result = yield* attempt("auth.getSession", () => auth.api.getSession({ headers }))
    if (result === null) return null
    return { id: result.user.id, email: result.user.email, name: result.user.name }
  }),
  requireUser: Effect.fn("Auth.requireUser")(function* (headers: Headers) {
    const result = yield* attempt("auth.getSession", () => auth.api.getSession({ headers }))
    if (result === null) return yield* Effect.fail(new Unauthorized())
    return { id: result.user.id, email: result.user.email, name: result.user.name }
  }),
})

export interface SheetsShape {
  readonly listOwn: (ownerId: string) => Effect.Effect<OwnSheet[], InternalError>
  readonly getOwn: (
    ownerId: string,
    sheetId: string,
  ) => Effect.Effect<{ body: ArrayBuffer; etag: string }, NotFound | InternalError>
  readonly save: (
    ownerId: string,
    sheetId: string,
    request: Request,
  ) => Effect.Effect<SavedSheet, NotFound | InvalidBody | TooLarge | Conflict | InternalError>
  readonly remove: (ownerId: string, sheetId: string) => Effect.Effect<void, NotFound | InternalError>
  readonly getAccess: (
    ownerId: string,
    sheetId: string,
  ) => Effect.Effect<AccessView, NotFound | InternalError>
  readonly setAccess: (
    ownerId: string,
    sheetId: string,
    request: Request,
  ) => Effect.Effect<AccessView, NotFound | InvalidBody | TooLarge | InternalError>
  readonly listShared: (
    userId: string,
    email: string,
  ) => Effect.Effect<SharedSheet[], InternalError>
  readonly viewShare: (
    shareId: string,
    viewer: SessionUser | null,
  ) => Effect.Effect<SharedView, NotFound | InternalError>
}

export class Sheets extends Context.Service<Sheets, SheetsShape>()("Sheets.Sheets") {}

export const SheetsLive = Layer.effect(
  Sheets,
  Effect.gen(function* () {
    const bucket = appEnv().BUCKET

    const accessView = (row: SheetRow): Effect.Effect<AccessView, InternalError> =>
      Effect.gen(function* () {
        const invites = yield* attempt("repo.listInvites", () => repo.listInvites(row.sheetId))
        const grants = yield* attempt("repo.listGrants", () => repo.listGrants(row.sheetId))
        return { shareId: row.shareId, public: row.public, invites, grants }
      })

    const listOwn = Effect.fn("Sheets.listOwn")(function* (ownerId: string) {
      return yield* attempt("repo.listOwn", () => repo.listOwn(ownerId))
    })

    const getOwn = Effect.fn("Sheets.getOwn")(function* (ownerId: string, sheetId: string) {
      if (!SHEET_ID_RE.test(sheetId)) return yield* Effect.fail(new NotFound())
      const row = yield* attempt("repo.getOwnRow", () => repo.getOwnRow(ownerId, sheetId))
      if (row === null) return yield* Effect.fail(new NotFound())
      const obj = yield* attempt("r2.get", () => bucket.get(sheetKey(ownerId, sheetId)))
      if (obj === null) return yield* Effect.fail(new NotFound())
      const body = yield* attempt("r2.arrayBuffer", () => obj.arrayBuffer())
      return { body, etag: obj.httpEtag }
    })

    const save = Effect.fn("Sheets.save")(function* (
      ownerId: string,
      sheetId: string,
      request: Request,
    ) {
      if (!SHEET_ID_RE.test(sheetId)) return yield* Effect.fail(new NotFound())
      const ifMatch = request.headers.get("if-match")
      const existing = yield* attempt("repo.getRow", () => repo.getRow(sheetId))
      if (existing !== null && existing.ownerId !== ownerId) {
        return yield* Effect.fail(new NotFound())
      }
      if (ifMatch !== null && existing === null) return yield* Effect.fail(new NotFound())
      const key = sheetKey(ownerId, sheetId)
      if (ifMatch !== null) {
        const head = yield* attempt("r2.head", () => bucket.head(key))
        if (head === null) return yield* Effect.fail(new NotFound())
        if (normalizeEtag(ifMatch) !== normalizeEtag(head.httpEtag)) {
          return yield* Effect.fail(new Conflict())
        }
      }
      const raw = yield* readBody(request, MAX_SHEET_BYTES)
      const parsed = yield* parseJsonObject(raw)
      const { title, updatedAt } = sheetMeta(parsed)
      const put = yield* attempt("r2.put", () =>
        bucket.put(key, raw, { httpMetadata: { contentType: "application/json" } }),
      )
      if (existing === null) {
        const inserted = yield* attempt("repo.insertRow", () =>
          repo.insertRow({
            sheetId,
            ownerId,
            shareId: repo.newShareId(),
            title,
            updatedAt,
          }),
        )
        if (inserted === null) {
          const current = yield* attempt("repo.getRow", () => repo.getRow(sheetId))
          if (current === null || current.ownerId !== ownerId) {
            return yield* Effect.fail(new NotFound())
          }
          yield* attempt("repo.updateRowMeta", () =>
            repo.updateRowMeta(ownerId, sheetId, title, updatedAt),
          )
          return { etag: put.httpEtag, shareId: current.shareId, title, updatedAt }
        }
        return { etag: put.httpEtag, shareId: inserted.shareId, title, updatedAt }
      }
      yield* attempt("repo.updateRowMeta", () =>
        repo.updateRowMeta(ownerId, sheetId, title, updatedAt),
      )
      return { etag: put.httpEtag, shareId: existing.shareId, title, updatedAt }
    })

    const remove = Effect.fn("Sheets.remove")(function* (ownerId: string, sheetId: string) {
      if (!SHEET_ID_RE.test(sheetId)) return yield* Effect.fail(new NotFound())
      const row = yield* attempt("repo.getOwnRow", () => repo.getOwnRow(ownerId, sheetId))
      if (row === null) return yield* Effect.fail(new NotFound())
      yield* attempt("r2.deleteSheet", () => bucket.delete(sheetKey(ownerId, sheetId)))
      const prefix = artPrefix(ownerId, sheetId)
      const keys: string[] = []
      let cursor: string | undefined = undefined
      do {
        const listed = yield* attempt("r2.list", () =>
          bucket.list(cursor === undefined ? { prefix, limit: 1000 } : { prefix, limit: 1000, cursor }),
        )
        for (const object of listed.objects) keys.push(object.key)
        cursor = listed.truncated ? listed.cursor : undefined
      } while (cursor !== undefined)
      for (let index = 0; index < keys.length; index += 1000) {
        const chunk = keys.slice(index, index + 1000)
        yield* attempt("r2.deleteArt", () => bucket.delete(chunk))
      }
      yield* attempt("repo.deleteSheetRows", () => repo.deleteSheetRows(sheetId))
    })

    const getAccess = Effect.fn("Sheets.getAccess")(function* (ownerId: string, sheetId: string) {
      if (!SHEET_ID_RE.test(sheetId)) return yield* Effect.fail(new NotFound())
      const row = yield* attempt("repo.getOwnRow", () => repo.getOwnRow(ownerId, sheetId))
      if (row === null) return yield* Effect.fail(new NotFound())
      return yield* accessView(row)
    })

    const setAccess = Effect.fn("Sheets.setAccess")(function* (
      ownerId: string,
      sheetId: string,
      request: Request,
    ) {
      if (!SHEET_ID_RE.test(sheetId)) return yield* Effect.fail(new NotFound())
      const row = yield* attempt("repo.getOwnRow", () => repo.getOwnRow(ownerId, sheetId))
      if (row === null) return yield* Effect.fail(new NotFound())
      const raw = yield* readBody(request, Number.POSITIVE_INFINITY)
      const body = yield* parseJsonObject(raw)
      const patch = yield* parseAccessPatch(body)
      if (patch.public !== undefined) {
        yield* attempt("repo.setPublic", () => repo.setPublic(sheetId, patch.public ?? false))
      }
      if (patch.inviteEmails !== undefined) {
        yield* attempt("repo.replaceInvites", () =>
          repo.replaceInvites(sheetId, patch.inviteEmails ?? []),
        )
      }
      if (patch.revokeUserIds !== undefined) {
        yield* attempt("repo.revokeGrants", () =>
          repo.revokeGrants(sheetId, patch.revokeUserIds ?? []),
        )
      }
      if (patch.rotateShareLink === true) {
        yield* attempt("repo.setShareId", () => repo.setShareId(sheetId, repo.newShareId()))
      }
      const updated = yield* attempt("repo.getOwnRow", () => repo.getOwnRow(ownerId, sheetId))
      if (updated === null) return yield* Effect.fail(new NotFound())
      return yield* accessView(updated)
    })

    const listShared = Effect.fn("Sheets.listShared")(function* (userId: string, email: string) {
      yield* attempt("repo.claimInvites", () => repo.claimInvites(userId, email.toLowerCase()))
      return yield* attempt("repo.listShared", () => repo.listShared(userId))
    })

    const viewShare = Effect.fn("Sheets.viewShare")(function* (
      shareId: string,
      viewer: SessionUser | null,
    ) {
      if (!SHARE_ID_RE.test(shareId)) return yield* Effect.fail(new NotFound())
      const row = yield* attempt("repo.getRowByShareId", () => repo.getRowByShareId(shareId))
      if (row === null) return yield* Effect.fail(new NotFound())
      if (viewer !== null) {
        yield* attempt("repo.claimInvites", () =>
          repo.claimInvites(viewer.id, viewer.email.toLowerCase()),
        )
      }
      const allowed = yield* allowedFor(row, viewer)
      if (!allowed) return yield* Effect.fail(new NotFound())
      const obj = yield* attempt("r2.get", () =>
        bucket.get(sheetKey(row.ownerId, row.sheetId)),
      )
      if (obj === null) return yield* Effect.fail(new NotFound())
      const text = yield* attempt("r2.text", () => obj.text())
      let parsed: unknown
      try {
        parsed = JSON.parse(text)
      } catch (cause) {
        return yield* Effect.fail(
          new Internal({ message: `stored sheet JSON: ${failureMessage(cause)}` }),
        )
      }
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        return yield* Effect.fail(new Internal({ message: "stored sheet is not a JSON object" }))
      }
      return {
        shareId,
        title: row.title,
        canEdit: viewer !== null && viewer.id === row.ownerId,
        sheet: parsed as Record<string, unknown>,
      }
    })

    return Sheets.of({ listOwn, getOwn, save, remove, getAccess, setAccess, listShared, viewShare })
  }),
)

export interface ArtShape {
  readonly upload: (
    ownerId: string,
    sheetId: string,
    request: Request,
  ) => Effect.Effect<
    { version: string; portrait: string },
    NotFound | InvalidBody | TooLarge | InternalError
  >
  readonly get: (
    shareId: string,
    version: string,
    viewer: SessionUser | null,
    ifNoneMatch: string | null,
  ) => Effect.Effect<ArtResult, NotFound | InternalError>
}

export class Art extends Context.Service<Art, ArtShape>()("Art.Art") {}

const matchesMagic = (bytes: Uint8Array, ext: "webp" | "jpg"): boolean => {
  if (ext === "webp") {
    return (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    )
  }
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
}

export const ArtLive = Layer.effect(
  Art,
  Effect.gen(function* () {
    const bucket = appEnv().BUCKET

    const upload = Effect.fn("Art.upload")(function* (
      ownerId: string,
      sheetId: string,
      request: Request,
    ) {
      if (!SHEET_ID_RE.test(sheetId)) return yield* Effect.fail(new NotFound())
      const row = yield* attempt("repo.getOwnRow", () => repo.getOwnRow(ownerId, sheetId))
      if (row === null) return yield* Effect.fail(new NotFound())
      const contentType = request.headers.get("content-type")
      if (contentType !== "image/webp" && contentType !== "image/jpeg") {
        return yield* Effect.fail(new InvalidBody())
      }
      const raw = yield* readBody(request, MAX_ART_BYTES)
      const ext: "webp" | "jpg" = contentType === "image/webp" ? "webp" : "jpg"
      if (!matchesMagic(raw, ext)) return yield* Effect.fail(new InvalidBody())
      const digest = yield* attempt("crypto.digest", () =>
        crypto.subtle.digest("SHA-256", raw),
      )
      const hex = Array.from(new Uint8Array(digest), (byte) =>
        byte.toString(16).padStart(2, "0"),
      ).join("")
      const version = `${hex.slice(0, 8)}.${ext}`
      yield* attempt("r2.put", () =>
        bucket.put(artKey(ownerId, sheetId, version), raw, {
          httpMetadata: { contentType },
        }),
      )
      return { version, portrait: `art:${version}` }
    })

    const get = Effect.fn("Art.get")(function* (
      shareId: string,
      version: string,
      viewer: SessionUser | null,
      ifNoneMatch: string | null,
    ) {
      if (!SHARE_ID_RE.test(shareId) || !ART_VERSION_RE.test(version)) {
        return yield* Effect.fail(new NotFound())
      }
      const row = yield* attempt("repo.getRowByShareId", () => repo.getRowByShareId(shareId))
      if (row === null) return yield* Effect.fail(new NotFound())
      const allowed = yield* allowedFor(row, viewer)
      if (!allowed) return yield* Effect.fail(new NotFound())
      const obj = yield* attempt("r2.get", () =>
        bucket.get(artKey(row.ownerId, row.sheetId, version)),
      )
      if (obj === null) return yield* Effect.fail(new NotFound())
      if (ifNoneMatch !== null && ifNoneMatch === obj.httpEtag) {
        return { kind: "not_modified", etag: obj.httpEtag } as const
      }
      const bytes = yield* attempt("r2.arrayBuffer", () => obj.arrayBuffer())
      return {
        kind: "ok",
        bytes,
        etag: obj.httpEtag,
        contentType: obj.httpMetadata?.contentType ?? "image/webp",
      } as const
    })

    return Art.of({ upload, get })
  }),
)

export const AppLive = Layer.mergeAll(AuthLive, SheetsLive, ArtLive)

export type AppServices = Auth | Sheets | Art

export const runtime = ManagedRuntime.make(AppLive)
