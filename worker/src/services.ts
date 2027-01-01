import { Context, Effect, Layer, ManagedRuntime } from "effect"
import { auth } from "./auth.js"
import { appEnv } from "./env.js"
import { Internal, InvalidBody, NotFound, TooLarge, Unauthorized } from "./errors.js"
import * as repo from "./repo.js"
import type { GrantView, OwnSheet, SheetRow, SharedSheet } from "./repo.js"

const SHEET_ID_RE = /^[A-Za-z0-9_-]{1,64}$/
const SHARE_ID_RE = /^[A-Za-z0-9_-]{12}$/
const ART_VERSION_RE = /^[a-f0-9]{8}\.(?:webp|jpg|jpeg|png|gif)$/
const MAX_SHEET_BYTES = 1_048_576
const MAX_ACCESS_BYTES = 4096
const MAX_ART_BYTES = 150 * 1024
const MAX_EMAIL_LENGTH = 320

export type SessionUser = {
  readonly id: string
  readonly email: string
  readonly emailVerified: boolean
}

type AccessView = {
  readonly shareId: string
  readonly public: boolean
  readonly invites: string[]
  readonly grants: GrantView[]
}

type SharedView = {
  readonly shareId: string
  readonly title: string
  readonly canEdit: boolean
  readonly sheet: Record<string, unknown>
}

type SheetWrite = {
  readonly id: string
  readonly shareId: string
}

type BinaryResult = {
  readonly bytes: ArrayBuffer
  readonly contentType: string
}

const isInlinePortrait = (value: unknown): boolean =>
  typeof value === "string" && /^\s*data:/i.test(value)

const stripInlinePortrait = (body: Record<string, unknown>): boolean => {
  let changed = false
  if (isInlinePortrait(body.portrait)) {
    delete body.portrait
    changed = true
  }
  const sheet = body.sheet
  if (isRecord(sheet) && isInlinePortrait(sheet.portrait)) {
    delete sheet.portrait
    changed = true
  }
  return changed
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

const parseObjectText = (text: string): Record<string, unknown> | null => {
  try {
    const parsed: unknown = JSON.parse(text)
    return isRecord(parsed) ? parsed : null
  } catch {
    return null
  }
}

const titleFor = (body: Record<string, unknown>): string =>
  typeof body.name === "string" ? body.name.trim().slice(0, 120) || "Unnamed Hero" : "Unnamed Hero"

const currentPortrait = (body: Record<string, unknown>): unknown => {
  const sheet = body.sheet
  if (sheet) return isRecord(sheet) ? sheet.portrait : undefined
  return body.portrait
}

const projectSharedSheet = (body: Record<string, unknown>): Record<string, unknown> => {
  let projected = body
  const copy = () => {
    if (projected === body) projected = { ...body }
    return projected
  }
  if ("notes" in projected) {
    const notes = projected.notes
    if (!isRecord(notes) || Object.keys(notes).length > 0) copy().notes = {}
  }
  const state = projected.state
  if (isRecord(state) && (state.backstory !== "" || state.campaignNotes !== "")) {
    copy().state = { ...state, backstory: "", campaignNotes: "" }
  }
  const adjustments = projected.adjustments
  if (isRecord(adjustments) && "notes" in adjustments) {
    const { notes: _private, ...rest } = adjustments
    copy().adjustments = rest
  }
  return projected
}

const sheetKey = (ownerId: string, sheetId: string): string => `sheets/${ownerId}/${sheetId}.json`
const artKey = (ownerId: string, sheetId: string, version: string): string =>
  `art/${ownerId}/${sheetId}/${version}`
const artPrefix = (ownerId: string, sheetId: string): string => `art/${ownerId}/${sheetId}/`

const attempt = <A>(thunk: () => Promise<A>): Effect.Effect<A, Internal> =>
  Effect.tryPromise({
    try: thunk,
    catch: () => new Internal(),
  })

const readStreamCapped = async (
  request: Request,
  limit: number,
): Promise<Uint8Array | "too_large"> => {
  const stream = request.body
  if (stream === null) return new Uint8Array(0)
  const reader = stream.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      if (value === undefined || value === null) continue
      total += value.byteLength
      if (total > limit) {
        await reader.cancel().catch(() => {})
        return "too_large"
      }
      chunks.push(value)
    }
  } finally {
    try {
      reader.releaseLock()
    } catch {
      // The stream is already closed/cancelled.
    }
  }
  const out = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    out.set(chunk, offset)
    offset += chunk.byteLength
  }
  return out
}

const readBody = (
  request: Request,
  limit: number,
): Effect.Effect<Uint8Array, TooLarge | Internal> =>
  Effect.gen(function* () {
    const declared = request.headers.get("content-length")
    if (declared !== null) {
      const length = Number(declared)
      if (Number.isFinite(length) && length > limit) return yield* Effect.fail(new TooLarge())
    }
    const raw = yield* attempt(() => readStreamCapped(request, limit))
    if (raw === "too_large") return yield* Effect.fail(new TooLarge())
    return raw
  })

const parseJsonObject = (
  bytes: Uint8Array,
): Effect.Effect<Record<string, unknown>, InvalidBody | Internal> =>
  Effect.gen(function* () {
    let parsed: unknown
    try {
      parsed = JSON.parse(new TextDecoder().decode(bytes))
    } catch {
      return yield* Effect.fail(new InvalidBody())
    }
    if (!isRecord(parsed)) return yield* Effect.fail(new InvalidBody())
    return parsed
  })

const prepareSheet = (
  request: Request,
): Effect.Effect<Uint8Array, InvalidBody | TooLarge | Internal> =>
  Effect.gen(function* () {
    const raw = yield* readBody(request, MAX_SHEET_BYTES)
    const parsed = yield* parseJsonObject(raw)
    if (!stripInlinePortrait(parsed)) return raw
    return new TextEncoder().encode(JSON.stringify(parsed))
  })

const normalizeEmail = (value: string): string => value.trim().toLowerCase()

const parseInviteEmail = (body: Record<string, unknown>): string | null => {
  if (typeof body.email !== "string") return null
  const email = normalizeEmail(body.email)
  if (email === "" || email.length > MAX_EMAIL_LENGTH) return null
  if (!/^[^\s@]+@[^\s@]+$/.test(email)) return null
  return email
}

type AccessPatch = {
  readonly public?: boolean
  readonly rotateShareLink?: boolean
}

const parseAccessPatch = (body: Record<string, unknown>): AccessPatch | null => {
  if (Object.keys(body).some((key) => key !== "public" && key !== "rotateShareLink")) {
    return null
  }
  const { public: isPublic, rotateShareLink } = body
  if (isPublic !== undefined && typeof isPublic !== "boolean") return null
  if (rotateShareLink !== undefined && typeof rotateShareLink !== "boolean") return null
  return { public: isPublic, rotateShareLink }
}

const allowedFor = (
  row: SheetRow,
  viewer: SessionUser | null,
): Effect.Effect<boolean, Internal> =>
  Effect.gen(function* () {
    if (row.public) return true
    if (viewer === null) return false
    if (viewer.id === row.ownerId) return true
    if (!viewer.emailVerified) return false
    return yield* attempt(() => repo.accessGranted(row.id, viewer.id))
  })

interface AuthShape {
  readonly session: (headers: Headers) => Effect.Effect<SessionUser | null, Internal>
  readonly requireUser: (headers: Headers) => Effect.Effect<SessionUser, Unauthorized | Internal>
  readonly requireMutationUser: (
    headers: Headers,
  ) => Effect.Effect<SessionUser, Unauthorized | Internal>
}

export class Auth extends Context.Service<Auth, AuthShape>()("Auth.Auth") {}

const fetchSession = (
  headers: Headers,
): Effect.Effect<SessionUser | null, Internal> =>
  Effect.gen(function* () {
    const result = yield* attempt(() => auth.api.getSession({ headers }))
    if (result === null) return null
    return {
      id: result.user.id,
      email: result.user.email,
      emailVerified: Boolean(result.user.emailVerified),
    }
  })

const AuthLive = Layer.succeed(Auth, {
  session: Effect.fn("Auth.session")(function* (headers: Headers) {
    return yield* fetchSession(headers)
  }),
  requireUser: Effect.fn("Auth.requireUser")(function* (headers: Headers) {
    const user = yield* fetchSession(headers)
    if (user === null) return yield* Effect.fail(new Unauthorized())
    return user
  }),
  requireMutationUser: Effect.fn("Auth.requireMutationUser")(function* (headers: Headers) {
    const user = yield* fetchSession(headers)
    if (user === null) return yield* Effect.fail(new Unauthorized())
    if (headers.get("X-Account-Id") !== user.id) {
      return yield* Effect.fail(new Unauthorized())
    }
    return user
  }),
})

const listBucketObjects = (
  bucket: R2Bucket,
  prefix: string,
): Effect.Effect<R2Object[], Internal> =>
  Effect.gen(function* () {
    const objects: R2Object[] = []
    let cursor: string | undefined
    do {
      const page = yield* attempt(() =>
        cursor === undefined
          ? bucket.list({ prefix, limit: 1000 })
          : bucket.list({ prefix, limit: 1000, cursor }),
      )
      objects.push(...page.objects)
      cursor = page.truncated ? page.cursor : undefined
    } while (cursor !== undefined)
    return objects
  })

const listArtKeys = (
  bucket: R2Bucket,
  ownerId: string,
  sheetId: string,
): Effect.Effect<string[], Internal> =>
  Effect.map(listBucketObjects(bucket, artPrefix(ownerId, sheetId)), (objects) =>
    objects.map((object) => object.key),
  )

const r2UpdatedAt = (object: R2Object): string => object.uploaded.toISOString()

interface SheetsShape {
  readonly listOwn: (ownerId: string) => Effect.Effect<OwnSheet[], Internal>
  readonly listShared: (user: SessionUser) => Effect.Effect<SharedSheet[], Internal>
  readonly getOwn: (
    ownerId: string,
    sheetId: string,
  ) => Effect.Effect<{ readonly body: ArrayBuffer }, NotFound | Internal>
  readonly create: (
    ownerId: string,
    sheetId: string,
    request: Request,
  ) => Effect.Effect<SheetWrite, NotFound | InvalidBody | TooLarge | Internal>
  readonly update: (
    ownerId: string,
    sheetId: string,
    request: Request,
  ) => Effect.Effect<SheetWrite, NotFound | InvalidBody | TooLarge | Internal>
  readonly remove: (ownerId: string, sheetId: string) => Effect.Effect<void, NotFound | Internal>
  readonly getAccess: (
    ownerId: string,
    sheetId: string,
  ) => Effect.Effect<AccessView, NotFound | Internal>
  readonly setAccess: (
    ownerId: string,
    sheetId: string,
    request: Request,
  ) => Effect.Effect<AccessView, NotFound | InvalidBody | TooLarge | Internal>
  readonly addInvite: (
    ownerId: string,
    sheetId: string,
    request: Request,
  ) => Effect.Effect<AccessView, NotFound | InvalidBody | TooLarge | Internal>
  readonly removeInvite: (
    ownerId: string,
    sheetId: string,
    request: Request,
  ) => Effect.Effect<AccessView, NotFound | InvalidBody | TooLarge | Internal>
  readonly viewShare: (
    shareId: string,
    viewer: SessionUser | null,
  ) => Effect.Effect<SharedView, NotFound | Internal>
}

export class Sheets extends Context.Service<Sheets, SheetsShape>()("Sheets.Sheets") {}

const requireOwnedRow = (
  ownerId: string,
  sheetId: string,
): Effect.Effect<SheetRow, NotFound | Internal> =>
  Effect.gen(function* () {
    if (!SHEET_ID_RE.test(sheetId)) return yield* Effect.fail(new NotFound())
    const row = yield* attempt(() => repo.getOwnRow(ownerId, sheetId))
    if (row === null) return yield* Effect.fail(new NotFound())
    return row
  })

const SheetsLive = Layer.effect(
  Sheets,
  Effect.gen(function* () {
    const bucket = appEnv().BUCKET

    const accessView = (ownerId: string, row: SheetRow): Effect.Effect<AccessView, Internal> =>
      Effect.gen(function* () {
        const rows = yield* attempt(() => repo.listAccessForOwner(ownerId, row.id))
        const invites = rows
          .filter((entry) => entry.claimedBy === null)
          .map((entry) => entry.email)
        const grants = rows
          .filter((entry): entry is { email: string; claimedBy: string } => entry.claimedBy !== null)
          .map((entry) => ({ userId: entry.claimedBy, email: entry.email }))
          .sort((left, right) => left.userId.localeCompare(right.userId) || left.email.localeCompare(right.email))
        return { shareId: row.shareId, public: Boolean(row.public), invites, grants }
      })

    const listOwn = Effect.fn("Sheets.listOwn")(function* (ownerId: string) {
      const rows = yield* attempt(() => repo.listOwnRows(ownerId))
      if (rows.length === 0) return []
      const byId = new Map(rows.map((row) => [row.id, row]))
      const prefix = `sheets/${ownerId}/`
      const objects = yield* listBucketObjects(bucket, prefix)
      const sheets: OwnSheet[] = []
      for (const object of objects) {
        if (!object.key.startsWith(prefix) || !object.key.endsWith(".json")) continue
        const id = object.key.slice(prefix.length, -5)
        const row = byId.get(id)
        if (row === undefined || !SHEET_ID_RE.test(id)) continue
        const stored = yield* attempt(() => bucket.get(object.key))
        if (stored === null) continue
        const text = yield* attempt(() => stored.text())
        const body = parseObjectText(text)
        sheets.push({
          id,
          title: body === null ? "Unnamed Hero" : titleFor(body),
          updatedAt: r2UpdatedAt(object),
          public: Boolean(row.public),
          shareId: row.shareId,
        })
      }
      sheets.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
      return sheets
    })

    const listShared = Effect.fn("Sheets.listShared")(function* (user: SessionUser) {
      if (!user.emailVerified) return []
      yield* attempt(() => repo.claimInvitesByEmail(normalizeEmail(user.email), user.id))
      const rows = yield* attempt(() => repo.listSharedRows(user.id))
      const sheets: SharedSheet[] = []
      for (const row of rows) {
        const stored = yield* attempt(() => bucket.get(sheetKey(row.ownerId, row.id)))
        if (stored === null) continue
        const text = yield* attempt(() => stored.text())
        const body = parseObjectText(text)
        sheets.push({
          shareId: row.shareId,
          title: body === null ? "Unnamed Hero" : titleFor(body),
          updatedAt: r2UpdatedAt(stored),
        })
      }
      sheets.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
      return sheets
    })

    const getOwn = Effect.fn("Sheets.getOwn")(function* (ownerId: string, sheetId: string) {
      yield* requireOwnedRow(ownerId, sheetId)
      const stored = yield* attempt(() => bucket.get(sheetKey(ownerId, sheetId)))
      if (stored === null) return yield* Effect.fail(new NotFound())
      const body = yield* attempt(() => stored.arrayBuffer())
      return { body }
    })

    const create = Effect.fn("Sheets.create")(function* (
      ownerId: string,
      sheetId: string,
      request: Request,
    ) {
      if (!SHEET_ID_RE.test(sheetId)) return yield* Effect.fail(new NotFound())
      const existing = yield* attempt(() => repo.getRow(sheetId))
      if (existing !== null && existing.ownerId !== ownerId) {
        return yield* Effect.fail(new NotFound())
      }
      const bytes = yield* prepareSheet(request)
      if (existing !== null) {
        const stored = yield* attempt(() => bucket.head(sheetKey(ownerId, sheetId)))
        if (stored === null) {
          yield* attempt(() =>
            bucket.put(sheetKey(ownerId, sheetId), bytes, {
              httpMetadata: { contentType: "application/json" },
            }),
          )
        }
        return { id: sheetId, shareId: existing.shareId }
      }
      const inserted = yield* attempt(() =>
        repo.insertRow({ id: sheetId, ownerId, shareId: repo.newShareId() }),
      )
      if (inserted === null) {
        const current = yield* attempt(() => repo.getRow(sheetId))
        if (current === null) return yield* Effect.fail(new NotFound())
        if (current.ownerId !== ownerId) return yield* Effect.fail(new NotFound())
        return { id: sheetId, shareId: current.shareId }
      }
      yield* attempt(() =>
        bucket.put(sheetKey(ownerId, sheetId), bytes, {
          httpMetadata: { contentType: "application/json" },
        }),
      )
      return { id: sheetId, shareId: inserted.shareId }
    })

    const update = Effect.fn("Sheets.update")(function* (
      ownerId: string,
      sheetId: string,
      request: Request,
    ) {
      const row = yield* requireOwnedRow(ownerId, sheetId)
      const bytes = yield* prepareSheet(request)
      yield* attempt(() =>
        bucket.put(sheetKey(ownerId, sheetId), bytes, {
          httpMetadata: { contentType: "application/json" },
        }),
      )
      return { id: sheetId, shareId: row.shareId }
    })

    const remove = Effect.fn("Sheets.remove")(function* (ownerId: string, sheetId: string) {
      yield* requireOwnedRow(ownerId, sheetId)
      yield* attempt(() => repo.deleteSheetRows(ownerId, sheetId))
      yield* attempt(() => bucket.delete(sheetKey(ownerId, sheetId)))
      const keys = yield* listArtKeys(bucket, ownerId, sheetId)
      for (let index = 0; index < keys.length; index += 1000) {
        const chunk = keys.slice(index, index + 1000)
        yield* attempt(() => bucket.delete(chunk))
      }
    })

    const getAccess = Effect.fn("Sheets.getAccess")(function* (ownerId: string, sheetId: string) {
      const row = yield* requireOwnedRow(ownerId, sheetId)
      return yield* accessView(ownerId, row)
    })

    const setAccess = Effect.fn("Sheets.setAccess")(function* (
      ownerId: string,
      sheetId: string,
      request: Request,
    ) {
      const row = yield* requireOwnedRow(ownerId, sheetId)
      const raw = yield* readBody(request, MAX_ACCESS_BYTES)
      const body = yield* parseJsonObject(raw)
      const patch = parseAccessPatch(body)
      if (patch === null) return yield* Effect.fail(new InvalidBody())
      if (patch.public !== undefined) {
        yield* attempt(() => repo.setPublic(ownerId, sheetId, patch.public ?? false))
      }
      if (patch.rotateShareLink === true) {
        yield* attempt(() => repo.setShareId(ownerId, sheetId, repo.newShareId()))
      }
      const updated = yield* attempt(() => repo.getOwnRow(ownerId, sheetId))
      if (updated === null) return yield* Effect.fail(new NotFound())
      return yield* accessView(ownerId, updated ?? row)
    })

    const addInvite = Effect.fn("Sheets.addInvite")(function* (
      ownerId: string,
      sheetId: string,
      request: Request,
    ) {
      const row = yield* requireOwnedRow(ownerId, sheetId)
      const raw = yield* readBody(request, MAX_ACCESS_BYTES)
      const body = yield* parseJsonObject(raw)
      const email = parseInviteEmail(body)
      if (email === null) return yield* Effect.fail(new InvalidBody())
      const inserted = yield* attempt(() => repo.addInvite(ownerId, sheetId, email))
      if (!inserted) return yield* Effect.fail(new NotFound())
      return yield* accessView(ownerId, row)
    })

    const removeInvite = Effect.fn("Sheets.removeInvite")(function* (
      ownerId: string,
      sheetId: string,
      request: Request,
    ) {
      const row = yield* requireOwnedRow(ownerId, sheetId)
      const raw = yield* readBody(request, MAX_ACCESS_BYTES)
      const body = yield* parseJsonObject(raw)
      const email = parseInviteEmail(body)
      if (email === null) return yield* Effect.fail(new InvalidBody())
      yield* attempt(() => repo.removeAccess(ownerId, sheetId, email))
      return yield* accessView(ownerId, row)
    })

    const viewShare = Effect.fn("Sheets.viewShare")(function* (
      shareId: string,
      viewer: SessionUser | null,
    ) {
      if (!SHARE_ID_RE.test(shareId)) return yield* Effect.fail(new NotFound())
      const row = yield* attempt(() => repo.getRowByShareId(shareId))
      if (row === null) return yield* Effect.fail(new NotFound())
      if (viewer !== null && viewer.emailVerified) {
        yield* attempt(() => repo.claimInvitesByEmail(normalizeEmail(viewer.email), viewer.id))
      }
      const allowed = yield* allowedFor(row, viewer)
      if (!allowed) return yield* Effect.fail(new NotFound())
      const stored = yield* attempt(() => bucket.get(sheetKey(row.ownerId, row.id)))
      if (stored === null) return yield* Effect.fail(new NotFound())
      const text = yield* attempt(() => stored.text())
      const parsed = parseObjectText(text)
      if (parsed === null) return yield* Effect.fail(new Internal())
      return {
        shareId,
        title: titleFor(parsed),
        canEdit: false,
        sheet: projectSharedSheet(parsed),
      }
    })

    return Sheets.of({
      listOwn,
      listShared,
      getOwn,
      create,
      update,
      remove,
      getAccess,
      setAccess,
      addInvite,
      removeInvite,
      viewShare,
    })
  }),
)

const ART_TYPES: Record<string, { ext: string; matches: (bytes: Uint8Array) => boolean }> = {
  "image/webp": {
    ext: "webp",
    matches: (bytes) =>
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50,
  },
  "image/jpeg": {
    ext: "jpg",
    matches: (bytes) => bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  },
  "image/png": {
    ext: "png",
    matches: (bytes) =>
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a,
  },
  "image/gif": {
    ext: "gif",
    matches: (bytes) =>
      bytes.length >= 6 &&
      bytes[0] === 0x47 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x38 &&
      (bytes[4] === 0x37 || bytes[4] === 0x39) &&
      bytes[5] === 0x61,
  },
}

const contentTypeForVersion = (version: string): string => {
  if (version.endsWith(".png")) return "image/png"
  if (version.endsWith(".gif")) return "image/gif"
  if (version.endsWith(".jpg") || version.endsWith(".jpeg")) return "image/jpeg"
  return "image/webp"
}

const hex = (buffer: ArrayBuffer): string =>
  Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("")

interface ArtShape {
  readonly upload: (
    ownerId: string,
    sheetId: string,
    request: Request,
  ) => Effect.Effect<{ readonly portrait: string }, NotFound | InvalidBody | TooLarge | Internal>
  readonly getOwn: (
    ownerId: string,
    sheetId: string,
    version: string,
  ) => Effect.Effect<BinaryResult, NotFound | Internal>
  readonly getShare: (
    shareId: string,
    version: string,
    viewer: SessionUser | null,
  ) => Effect.Effect<BinaryResult, NotFound | Internal>
}

export class Art extends Context.Service<Art, ArtShape>()("Art.Art") {}

const ArtLive = Layer.effect(
  Art,
  Effect.gen(function* () {
    const bucket = appEnv().BUCKET

    const upload = Effect.fn("Art.upload")(function* (
      ownerId: string,
      sheetId: string,
      request: Request,
    ) {
      if (!SHEET_ID_RE.test(sheetId)) return yield* Effect.fail(new NotFound())
      const existing = yield* attempt(() => repo.getRow(sheetId))
      if (existing !== null && existing.ownerId !== ownerId) {
        return yield* Effect.fail(new NotFound())
      }
      const header = (request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase()
      const media = header === "image/jpg" ? ART_TYPES["image/jpeg"] : ART_TYPES[header]
      if (media === undefined) return yield* Effect.fail(new InvalidBody())
      const raw = yield* readBody(request, MAX_ART_BYTES)
      if (!media.matches(raw)) return yield* Effect.fail(new InvalidBody())
      const digest = yield* attempt(() => crypto.subtle.digest("SHA-256", raw))
      const version = `${hex(digest).slice(0, 8)}.${media.ext}`
      yield* attempt(() =>
        bucket.put(artKey(ownerId, sheetId, version), raw, {
          httpMetadata: { contentType: header === "image/jpg" ? "image/jpeg" : header },
        }),
      )
      return { portrait: `art:${version}` }
    })

    const getOwn = Effect.fn("Art.getOwn")(function* (
      ownerId: string,
      sheetId: string,
      version: string,
    ) {
      if (!SHEET_ID_RE.test(sheetId) || !ART_VERSION_RE.test(version)) {
        return yield* Effect.fail(new NotFound())
      }
      const existing = yield* attempt(() => repo.getRow(sheetId))
      if (existing !== null && existing.ownerId !== ownerId) {
        return yield* Effect.fail(new NotFound())
      }
      const stored = yield* attempt(() => bucket.get(artKey(ownerId, sheetId, version)))
      if (stored === null) return yield* Effect.fail(new NotFound())
      const bytes = yield* attempt(() => stored.arrayBuffer())
      return {
        bytes,
        contentType: stored.httpMetadata?.contentType ?? contentTypeForVersion(version),
      }
    })

    const getShare = Effect.fn("Art.getShare")(function* (
      shareId: string,
      version: string,
      viewer: SessionUser | null,
    ) {
      if (!SHARE_ID_RE.test(shareId) || !ART_VERSION_RE.test(version)) {
        return yield* Effect.fail(new NotFound())
      }
      const row = yield* attempt(() => repo.getRowByShareId(shareId))
      if (row === null) return yield* Effect.fail(new NotFound())
      if (viewer !== null && viewer.emailVerified) {
        yield* attempt(() => repo.claimInvitesByEmail(normalizeEmail(viewer.email), viewer.id))
      }
      const allowed = yield* allowedFor(row, viewer)
      if (!allowed) return yield* Effect.fail(new NotFound())
      const storedSheet = yield* attempt(() => bucket.get(sheetKey(row.ownerId, row.id)))
      if (storedSheet === null) return yield* Effect.fail(new NotFound())
      const text = yield* attempt(() => storedSheet.text())
      const parsed = parseObjectText(text)
      if (parsed === null) return yield* Effect.fail(new Internal())
      if (currentPortrait(parsed) !== `art:${version}`) {
        return yield* Effect.fail(new NotFound())
      }
      const stored = yield* attempt(() => bucket.get(artKey(row.ownerId, row.id, version)))
      if (stored === null) return yield* Effect.fail(new NotFound())
      const bytes = yield* attempt(() => stored.arrayBuffer())
      return {
        bytes,
        contentType: stored.httpMetadata?.contentType ?? contentTypeForVersion(version),
      }
    })

    return Art.of({ upload, getOwn, getShare })
  }),
)

const AppLive = Layer.mergeAll(AuthLive, SheetsLive, ArtLive)

export type AppServices = Auth | Sheets | Art

export const runtime = ManagedRuntime.make(AppLive)
