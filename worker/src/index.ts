import { Hono } from "hono"
import { Effect } from "effect"
import { auth } from "./auth.js"
import { jsonResponse, notFoundResponse, run, runRaw } from "./http.js"
import { Art, Auth, Sheets } from "./services.js"

const app = new Hono()

app.on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw))

app.get("/api/health", (c) => c.json({ ok: true }, 200, { "Cache-Control": "no-store" }))

app.get("/api/sheets", (c) =>
  run(
    Effect.gen(function* () {
      const authService = yield* Auth
      const user = yield* authService.requireUser(c.req.raw.headers)
      const sheets = yield* Sheets
      return { sheets: yield* sheets.listOwn(user.id) }
    }),
  ),
)

app.get("/api/sheets/shared", (c) =>
  run(
    Effect.gen(function* () {
      const authService = yield* Auth
      const user = yield* authService.requireUser(c.req.raw.headers)
      const sheets = yield* Sheets
      return { sheets: yield* sheets.listShared(user.id, user.email) }
    }),
  ),
)

app.get("/api/sheets/:sheetId", (c) =>
  runRaw(
    Effect.gen(function* () {
      const authService = yield* Auth
      const user = yield* authService.requireUser(c.req.raw.headers)
      const sheets = yield* Sheets
      const found = yield* sheets.getOwn(user.id, c.req.param("sheetId"))
      return new Response(found.body, {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ETag: found.etag,
          "Cache-Control": "no-store",
        },
      })
    }),
  ),
)

app.put("/api/sheets/:sheetId", (c) =>
  runRaw(
    Effect.gen(function* () {
      const authService = yield* Auth
      const user = yield* authService.requireUser(c.req.raw.headers)
      const sheets = yield* Sheets
      const saved = yield* sheets.save(user.id, c.req.param("sheetId"), c.req.raw)
      return jsonResponse(
        {
          etag: saved.etag,
          shareId: saved.shareId,
          title: saved.title,
          updatedAt: saved.updatedAt,
        },
        200,
        { ETag: saved.etag },
      )
    }),
  ),
)

app.delete("/api/sheets/:sheetId", (c) =>
  run(
    Effect.gen(function* () {
      const authService = yield* Auth
      const user = yield* authService.requireUser(c.req.raw.headers)
      const sheets = yield* Sheets
      yield* sheets.remove(user.id, c.req.param("sheetId"))
      return { ok: true }
    }),
  ),
)

app.get("/api/sheets/:sheetId/access", (c) =>
  run(
    Effect.gen(function* () {
      const authService = yield* Auth
      const user = yield* authService.requireUser(c.req.raw.headers)
      const sheets = yield* Sheets
      return yield* sheets.getAccess(user.id, c.req.param("sheetId"))
    }),
  ),
)

app.put("/api/sheets/:sheetId/access", (c) =>
  run(
    Effect.gen(function* () {
      const authService = yield* Auth
      const user = yield* authService.requireUser(c.req.raw.headers)
      const sheets = yield* Sheets
      return yield* sheets.setAccess(user.id, c.req.param("sheetId"), c.req.raw)
    }),
  ),
)

app.put("/api/sheets/:sheetId/art", (c) =>
  run(
    Effect.gen(function* () {
      const authService = yield* Auth
      const user = yield* authService.requireUser(c.req.raw.headers)
      const art = yield* Art
      return yield* art.upload(user.id, c.req.param("sheetId"), c.req.raw)
    }),
  ),
)

app.get("/api/share/:shareId/art/:version", (c) =>
  runRaw(
    Effect.gen(function* () {
      const authService = yield* Auth
      const viewer = yield* authService.session(c.req.raw.headers)
      const art = yield* Art
      const result = yield* art.get(
        c.req.param("shareId"),
        c.req.param("version"),
        viewer,
        c.req.header("if-none-match") ?? null,
      )
      if (result.kind === "not_modified") {
        return new Response(null, { status: 304, headers: { ETag: result.etag } })
      }
      return new Response(result.bytes, {
        status: 200,
        headers: {
          "Content-Type": result.contentType,
          ETag: result.etag,
          "Cache-Control": "private, max-age=3600",
        },
      })
    }),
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
