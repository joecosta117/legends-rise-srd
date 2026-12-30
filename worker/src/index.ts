import { Effect } from "effect"
import { Hono } from "hono"
import { auth } from "./auth.js"
import { jsonResponse, notFoundResponse, run, runRaw } from "./http.js"
import { Auth, Sheets } from "./services.js"
import type { SessionUser, SheetsShape } from "./services.js"

const app = new Hono()

const withOwner = <A, E>(
  headers: Headers,
  callback: (user: SessionUser, sheets: SheetsShape) => Effect.Effect<A, E>,
) =>
  Effect.gen(function* () {
    const authService = yield* Auth
    const user = yield* authService.requireUser(headers)
    const sheets = yield* Sheets
    return yield* callback(user, sheets)
  })

app.on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw))

app.get("/api/health", (c) => c.json({ ok: true }, 200, { "Cache-Control": "no-store" }))

app.get("/api/sheets", (c) =>
  run(
    withOwner(c.req.raw.headers, (user, sheets) =>
      Effect.map(sheets.listOwn(user.id), (list) => ({ sheets: list })),
    ),
  ),
)

app.get("/api/sheets/shared", (c) =>
  run(
    withOwner(c.req.raw.headers, (user, sheets) =>
      Effect.map(sheets.listShared(user.id, user.email), (list) => ({ sheets: list })),
    ),
  ),
)

app.get("/api/sheets/:sheetId", (c) =>
  runRaw(
    withOwner(c.req.raw.headers, (user, sheets) =>
      Effect.map(
        sheets.getOwn(user.id, c.req.param("sheetId")),
        (found) =>
          new Response(found.body, {
            status: 200,
            headers: {
              "Content-Type": "application/json",
              ETag: found.etag,
              "Cache-Control": "no-store",
            },
          }),
      ),
    ),
  ),
)

app.put("/api/sheets/:sheetId", (c) =>
  runRaw(
    withOwner(c.req.raw.headers, (user, sheets) =>
      Effect.map(sheets.save(user.id, c.req.param("sheetId"), c.req.raw), (saved) =>
        jsonResponse(
          {
            etag: saved.etag,
            shareId: saved.shareId,
            title: saved.title,
            updatedAt: saved.updatedAt,
          },
          200,
          { ETag: saved.etag },
        ),
      ),
    ),
  ),
)

app.delete("/api/sheets/:sheetId", (c) =>
  run(
    withOwner(c.req.raw.headers, (user, sheets) =>
      Effect.map(sheets.remove(user.id, c.req.param("sheetId")), () => ({ ok: true })),
    ),
  ),
)

app.get("/api/sheets/:sheetId/access", (c) =>
  run(
    withOwner(c.req.raw.headers, (user, sheets) =>
      sheets.getAccess(user.id, c.req.param("sheetId")),
    ),
  ),
)

app.put("/api/sheets/:sheetId/access", (c) =>
  run(
    withOwner(c.req.raw.headers, (user, sheets) =>
      sheets.setAccess(user.id, c.req.param("sheetId"), c.req.raw),
    ),
  ),
)

app.get("/api/share/:shareId", (c) =>
  run(
    Effect.gen(function* () {
      const authService = yield* Auth
      const viewer = yield* authService.session(c.req.raw.headers)
      const sheets = yield* Sheets
      return yield* sheets.viewShare(c.req.param("shareId"), viewer)
    }),
  ),
)

app.all("/api/*", () => notFoundResponse())
app.notFound(() => notFoundResponse())

export default app
