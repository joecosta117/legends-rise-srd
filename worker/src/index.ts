import { Effect } from "effect"
import { Hono } from "hono"
import { auth } from "./auth.js"
import { notFoundResponse, run, runRaw } from "./http.js"
import { Art, Auth, Sheets } from "./services.js"
import type { SessionUser } from "./services.js"

const app = new Hono()

const withUser = <A, E>(
  headers: Headers,
  mode: "read" | "mutate",
  callback: (user: SessionUser) => Effect.Effect<A, E, Sheets | Art>,
) =>
  Effect.gen(function* () {
    const authService = yield* Auth
    const user =
      mode === "mutate"
        ? yield* authService.requireMutationUser(headers)
        : yield* authService.requireUser(headers)
    return yield* callback(user)
  })

const binaryResponse = (result: { bytes: ArrayBuffer; contentType: string }): Response =>
  new Response(result.bytes, {
    status: 200,
    headers: {
      "Content-Type": result.contentType,
      "Cache-Control": "no-store",
    },
  })

app.on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw))

app.get("/api/health", (c) => c.json({ ok: true }, 200, { "Cache-Control": "no-store" }))

app.get("/api/sheets", (c) =>
  run(
    withUser(c.req.raw.headers, "read", (user) =>
      Effect.gen(function* () {
        const sheets = yield* Sheets
        return { sheets: yield* sheets.listOwn(user.id) }
      }),
    ),
  ),
)

app.get("/api/sheets/shared", (c) =>
  run(
    withUser(c.req.raw.headers, "read", (user) =>
      Effect.gen(function* () {
        const sheets = yield* Sheets
        return { sheets: yield* sheets.listShared(user) }
      }),
    ),
  ),
)

app.post("/api/sheets/:sheetId", (c) =>
  run(
    withUser(c.req.raw.headers, "mutate", (user) =>
      Effect.gen(function* () {
        const sheets = yield* Sheets
        return yield* sheets.create(user.id, c.req.param("sheetId"), c.req.raw)
      }),
    ),
  ),
)

app.get("/api/sheets/:sheetId", (c) =>
  runRaw(
    withUser(c.req.raw.headers, "read", (user) =>
      Effect.gen(function* () {
        const sheets = yield* Sheets
        const found = yield* sheets.getOwn(user.id, c.req.param("sheetId"))
        return new Response(found.body, {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-store",
          },
        })
      }),
    ),
  ),
)

app.put("/api/sheets/:sheetId", (c) =>
  run(
    withUser(c.req.raw.headers, "mutate", (user) =>
      Effect.gen(function* () {
        const sheets = yield* Sheets
        return yield* sheets.update(user.id, c.req.param("sheetId"), c.req.raw)
      }),
    ),
  ),
)

app.delete("/api/sheets/:sheetId", (c) =>
  run(
    withUser(c.req.raw.headers, "mutate", (user) =>
      Effect.gen(function* () {
        const sheets = yield* Sheets
        yield* sheets.remove(user.id, c.req.param("sheetId"))
        return { ok: true }
      }),
    ),
  ),
)

app.get("/api/sheets/:sheetId/access", (c) =>
  run(
    withUser(c.req.raw.headers, "read", (user) =>
      Effect.gen(function* () {
        const sheets = yield* Sheets
        return yield* sheets.getAccess(user.id, c.req.param("sheetId"))
      }),
    ),
  ),
)

app.put("/api/sheets/:sheetId/access", (c) =>
  run(
    withUser(c.req.raw.headers, "mutate", (user) =>
      Effect.gen(function* () {
        const sheets = yield* Sheets
        return yield* sheets.setAccess(user.id, c.req.param("sheetId"), c.req.raw)
      }),
    ),
  ),
)

app.post("/api/sheets/:sheetId/access/invites", (c) =>
  run(
    withUser(c.req.raw.headers, "mutate", (user) =>
      Effect.gen(function* () {
        const sheets = yield* Sheets
        return yield* sheets.addInvite(user.id, c.req.param("sheetId"), c.req.raw)
      }),
    ),
  ),
)

app.delete("/api/sheets/:sheetId/access/invites", (c) =>
  run(
    withUser(c.req.raw.headers, "mutate", (user) =>
      Effect.gen(function* () {
        const sheets = yield* Sheets
        return yield* sheets.removeInvite(user.id, c.req.param("sheetId"), c.req.raw)
      }),
    ),
  ),
)

app.post("/api/sheets/:sheetId/art", (c) =>
  run(
    withUser(c.req.raw.headers, "mutate", (user) =>
      Effect.gen(function* () {
        const art = yield* Art
        return yield* art.upload(user.id, c.req.param("sheetId"), c.req.raw)
      }),
    ),
  ),
)

app.get("/api/sheets/:sheetId/art/:version", (c) =>
  runRaw(
    withUser(c.req.raw.headers, "read", (user) =>
      Effect.gen(function* () {
        const art = yield* Art
        const result = yield* art.getOwn(user.id, c.req.param("sheetId"), c.req.param("version"))
        return binaryResponse(result)
      }),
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

app.get("/api/share/:shareId/art/:version", (c) =>
  runRaw(
    Effect.gen(function* () {
      const authService = yield* Auth
      const viewer = yield* authService.session(c.req.raw.headers)
      const art = yield* Art
      const result = yield* art.getShare(
        c.req.param("shareId"),
        c.req.param("version"),
        viewer,
      )
      return binaryResponse(result)
    }),
  ),
)

app.all("/api/*", () => notFoundResponse())
app.notFound(() => notFoundResponse())

export default app
