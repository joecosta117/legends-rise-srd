# Backend design proposal: login-backed, shareable character sheets

Status: **proposal for review** — implementation lives on branch `backend/persistence-design` (worktree `../legends-rise-srd-persist`); see `worker/README.md` for local dev, deploy, and handoff setup. Source constraints: `backend-design.md` (final plan section). Update: R2 art endpoint removed (Option A approved): portraits stay inline in the draft JSON.

Goal: swap localStorage for a tiny API (Cloudflare Worker, Hono + Effect v4) that stores HeroDraft JSON in R2, ownership/sharing in Turso (SQLite), Google login via BetterAuth, character portraits stored inline in the hero JSON, and opaque status codes. No schema or API versioning.

## 1. What exists today (verified in `src/`)

- **Single persistence module** `src/character/drafts.ts`: `readDrafts()`, `saveDraft()`, `deleteDraft()`, `duplicateDraft()`, `parseDraft()`; synchronous; one localStorage key per hero: `legends-rise:hero:<uuid>` (`:491`). No TTL. Optimistic concurrency = JSON-string compare of the previous saved copy (`checkStored` `:514-526`, throws "Saved hero changed").
- **Stored shape is `HeroDraft`** (`drafts.ts:67-96`): `version: 1`, `id` (client `crypto.randomUUID()`), `name`, `level`, `state`, `notes`, `sources`, `overrides`, optional `sheet` (`SheetData`), `equipment`, choices. Validation lives here (`isDraft`) and in `src/character/validateSheet.ts`; `parseDraft` is the only gate and throws `"Invalid or unsupported hero draft"`. No owner/user field. Typical JSON size is small (KB to low tens of KB; unmeasured).
- **`portrait?: string`** exists on `CharacterConfig` (`model.ts:202`, validated only as optional text, `validateSheet.ts:157`). Main's browser-side cropper/compressor (`src/character/portraitUpload.ts`, `AdjustPortrait`) sets it as an inline base64 data URL, rendered via `portraitSource`/`HeroPortrait` (`portraitSource` rejects anything that isn't a verified ≤2 MiB raster data URL). The portrait is *inside* the hero JSON.
- **Consumers (all synchronous reads at mount):** `HeroEditor/index.tsx` (library read `:81`; save via `useHeroSave`), `ManageHeroes.tsx` (list, duplicate, delete, export), `CharacterSheet/index.tsx` (`PlaySheet` `:437`, autosave per edit `:463-483`), `PrintableSheets/Populated.tsx` (`:26-30`), `HeroSave/useHeroSave.ts`. Export = `download.ts` (pretty JSON blob); import = `HeroEditor/index.tsx:202-217` (always mints a new UUID).
- **Routing** (`src/App.tsx`): `createBrowserRouter`, every page `lazy()`, no `:param` routes. Hero is selected by query only: `/hero-editor?hero=<id>`, `/character-sheet?hero=<id>`, `/printable-character-sheets?hero=<id>&page=`. `netlify.toml` rewrites `/*` -> `/index.html` (200), so a new `/share/:shareId` route works with no host change.
- **No auth, no env vars, no API calls** except a stale Render email form (`EmailForm/index.tsx`).
- **Checks:** `npm run lint`, `npm run build` (`tsc -b && vite build`), `npm run check:content` (Vite SSR script `scripts/check-character-content.mjs`, includes `scripts/check-drafts.mjs` which mocks localStorage), and Playwright scripts (`scripts/check-sheet-recovery.mjs` etc.) that seed `legends-rise:hero:*` and test widths 320/360/375/390/768/1280. Node here is v20.16.0 (wrangler 4.177 requires Node >= 22.19 — install Node 22 before building the worker).

## 2. Topology and auth

**One origin for the browser: proxy `/api/*` from Netlify to the Worker** (recommended, see open decision 1).

```toml
# netlify.toml, BEFORE the existing /* -> /index.html rule
[[redirects]]
  from = "/api/*"
  to = "https://legends-rise-api.<subaccount>.workers.dev/api/:splat"
  status = 200
  force = true
```

Why: `*.netlify.app` and `*.workers.dev` are different sites, so BetterAuth cookies would be third-party (`SameSite=None` + CHIPS; Safari ITP drops them, and the OAuth state cookie breaks with `state_mismatch`). With the proxy the browser only ever talks to the Netlify origin: first-party `SameSite=Lax` cookies (BetterAuth default), no CORS, no `credentials` hacks, OAuth callback is `https://<netlify-site>/api/auth/callback/google`. Local dev mirrors this: Vite `server.proxy` sends `/api` to `http://localhost:8787` (`wrangler dev`), so the SPA always fetches relative `/api/...` and BetterAuth `baseURL` is `http://localhost:5173` in dev.

BetterAuth (v1.7.x) in the Worker:
- `app.all("/api/auth/*", (c) => auth.handler(c.req.raw))`, mounted before other routes.
- `betterAuth({ baseURL, secret, trustedOrigins: [siteOrigin, "http://localhost:5173"], database: drizzleAdapter(db, { provider: "sqlite", schema }), socialProviders: { google: { clientId, clientSecret } }, advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } }, rateLimit: { storage: "database" } })`. `compatibility_flags: ["nodejs_compat"]` (BetterAuth uses `node:crypto` + AsyncLocalStorage).
- Session read in API routes: `auth.api.getSession({ headers: c.req.raw.headers })` -> `{ session, user } | null`; `user` has `id, email, emailVerified, name, image`. Sessions are DB rows (omitting `database` gives stateless cookie-cache sessions with no server-side revocation — not acceptable here). Optional later: `session.cookieCache` (300 s) to skip one DB round-trip per API call, at the cost of delayed revocation until the cache expires.
- SPA: `createAuthClient` from `better-auth/react` with empty baseURL (same origin); `useSession()`, `signIn.social({ provider: "google", callbackURL: "/hero-editor" })` (relative is fine same-origin; absolute URLs must be in `trustedOrigins`), `signOut()`. Login button in `Navigation`.
- Google Cloud: one OAuth Web client, redirect URI `https://<site>/api/auth/callback/google` (+ `http://localhost:5173/api/auth/callback/google` for dev).

## 3. Data model

**Turso (libSQL, SQLite)** — BetterAuth owns the auth tables; BetterAuth's `user` table **is** `userInfo`; no duplicate table. BetterAuth tables (SQLite defaults, exactly what the Drizzle `sqlite` adapter expects; `npx auth generate --adapter drizzle --dialect sqlite` emits them as `auth-schema.ts`, `--adapter kysely` emits `schema.sql`; `npx auth migrate` only works with Kysely, so **we** create the tables — commit generated SQL in `worker/schema.sql` and apply with `turso db shell`): `user(id PK, name, email UNIQUE, emailVerified, image, createdAt, updatedAt)`; `session(id PK, token UNIQUE, userId FK, expiresAt, ipAddress, userAgent, createdAt, updatedAt)` — `token` is `generateId(32)` stored **raw** (not hashed) and the cookie holds the signed opaque `session_token`; `account(id PK, accountId, providerId, userId FK, accessToken, refreshToken, idToken, accessTokenExpiresAt, refreshTokenExpiresAt, scope, password, createdAt, updatedAt)` — Google tokens live here; `verification(id PK, identifier, value, expiresAt, createdAt, updatedAt)` — OAuth state/PKCE; plus `rateLimit(key UNIQUE, count, lastRequest)` only when `rateLimit.storage === "database"`. Logout/revoke (`signOut`, `revokeSession`, `revokeSessions`) deletes the `session` row and clears the cookie; an expired row past `updateAge` (default 86400 s, `expiresIn` default 604800 s) is refreshed on use unless `disableSessionRefresh`.

Two app tables (snake_case SQL, mapped in the one repository module):

```sql
CREATE TABLE sheet_permissions (
  sheet_id   TEXT PRIMARY KEY,      -- characterGUID (client uuid, same as R2 key)
  owner_id   TEXT NOT NULL,         -- BetterAuth user.id
  public     INTEGER NOT NULL DEFAULT 0,
  share_id   TEXT NOT NULL UNIQUE,  -- 12-char base64url random (~72 bits), used in /share/:shareId
  title      TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);
CREATE INDEX sheet_permissions_owner ON sheet_permissions(owner_id);

CREATE TABLE sheet_grants (
  sheet_id TEXT NOT NULL,
  user_id  TEXT NOT NULL,           -- BetterAuth user.id (claimed once from an email invite)
  PRIMARY KEY (sheet_id, user_id)
);
CREATE INDEX sheet_grants_user ON sheet_grants(user_id);

CREATE TABLE sheet_invites (
  sheet_id TEXT NOT NULL,
  email    TEXT NOT NULL,           -- lowercased pending invite, claimed on first matching sign-in
  PRIMARY KEY (sheet_id, email)
);
CREATE INDEX sheet_invites_email ON sheet_invites(email);
```

Justification: `share_id` makes share URLs opaque and rotatable without exposing GUIDs; `title` + `updated_at` are denormalized on save so "my sheets" and "shared with me" lists are one DB query (no R2 reads). `sheet_invites` is the pending email allowlist; the first signed-in user whose email matches claims it into `sheet_grants` (keyed on `user.id`, so later email changes keep access and no view-time email matching is needed). Everything else lives in the JSON blob.

**R2** (binding `BUCKET`, bucket `legends-rise-sheets`):
- `sheets/<ownerId>/<sheetId>.json` — the `HeroDraft` JSON verbatim (no wrapper, no version prefix, per `backend-design.md`).

Portraits are embedded in the draft JSON, not stored as separate R2 objects: Joe's cropper produces a square ≤512 px WebP/PNG/JPEG compressed to ≤150 KiB (~205 KB base64), well under the worker's 1 MiB draft cap.

**DB behind one seam:** all SQL sits in `worker/src/repo.ts` (Drizzle + `@libsql/client/web`), exposed through a single Effect `Db` service. Swapping Turso <-> D1 later changes that file, the wrangler binding, and `schema.sql` only (see 3b).

### 3b. Turso vs Cloudflare D1 (decision: narrow and swappable)

| | Turso (libSQL) — **recommended, user's default** | Cloudflare D1 |
|---|---|---|
| BetterAuth | `drizzleAdapter(db, {provider:"sqlite"})` + `drizzle-orm/libsql`, `@libsql/client/web` | same adapter + `drizzle-orm/d1`; official CF guide |
| Worker access | HTTP client per request (extra ~10–30 ms round-trip; stateless, no pool issues) | in-worker binding, faster, no token |
| Local dev / prod debugging | `turso db shell` / dump, DB copy/fork to point dev at prod-like data | `wrangler dev` local SQLite; prod via `wrangler d1 execute --remote`; clone = export SQL + import local |
| Effect v4 | `@effect/sql-libsql` exists (not needed; plain client + `Effect.tryPromise` is enough) | `@effect/sql-d1` exists |
| Free tier | 100 DBs, 5 GB, 500M reads, 10M writes /mo | ~5 GB, ~5M reads/day, ~100k writes/day (plenty) |
| Ops / handoff | one extra account + `TURSO_AUTH_TOKEN` secret | zero extra platforms; binding in `wrangler.jsonc` |

**Recommendation: keep Turso.** The user's two stated priorities — cheap prod forks for local testing and poking at session rows when a friend's login breaks — are Turso's differentiator; the cost is one account and one secret, and BetterAuth/Drizzle support is first-class. Choose D1 only if "one platform for the next owner" outweighs that. User should decide (open decision 5), but the plan assumes Turso.

## 4. API surface (Hono, JSON unless noted)

| Method | Path | Auth | Purpose |
|---|---|---|---|
| ALL | `/api/auth/*` | — | BetterAuth handler |
| GET | `/api/sheets` | session | own sheets: `{sheets:[{id,title,updatedAt,public,shareId}]}` (DB only) |
| GET | `/api/sheets/:sheetId` | session | own `HeroDraft` + `ETag` (R2) |
| PUT | `/api/sheets/:sheetId` | session | save `HeroDraft` (body <= 1 MiB, JSON object); without `If-Match` = create-or-replace for owner (used by import); with `If-Match` = update only: 412 on stale, 404 if deleted (never recreate) |
| DELETE | `/api/sheets/:sheetId` | session | delete JSON + DB rows |
| PUT | `/api/sheets/:sheetId/access` | session | body `{public?: boolean, inviteEmails?: string[], revokeUserIds?: string[], rotateShareLink?: boolean}` -> sets public, replaces pending `sheet_invites`, revokes claimed grants -> `{shareId}` |
| GET | `/api/sheets/:sheetId/access` | session | own access state: `{shareId, public, invites, grants:[{userId,email}]}` (404 if not owner) |
| GET | `/api/sheets/shared` | session | claim pending email invites for `lower(user.email)`, then list sheets granted to my `user.id`: `{sheets:[{shareId,title,updatedAt}]}` |
| GET | `/api/share/:shareId` | optional | claim pending email invites for the signed-in email, then shared view `{shareId, title, canEdit, sheet: HeroDraft}` if owner/public/granted, else 404 (invite email used once; no `emailVerified` gating) |
| GET | `/api/health` | — | `{ok:true}` |

Register `/api/sheets/shared` before `/api/sheets/:sheetId`. No route for duplicate (client clones the draft + PUTs a new id) or `/api/me` (`useSession` uses `/api/auth/get-session`). No schema validation server-side: the worker checks "JSON object, under cap"; `parseDraft` in the SPA stays the single validator (per the no-versioning decision).

**Where the checks live:** one `repo` query per route. Owner route: `WHERE sheet_id = ? AND owner_id = ?` (row or `NotFound`). Share: `SELECT owner_id, public, EXISTS(grant for session user_id) ... WHERE share_id = ?`, then `public || owner || granted`. No route ever returns 403.

## 5. Opaque status policy

Rule: **a response may depend on whether a resource exists only if the caller is already authorized to see it.**

- **404** `{"error":"not_found"}` — identical status, body and headers for: unknown `shareId`, private sheet without grant, someone else's `sheetId` on an owner route, malformed id.
- **401** `{"error":"unauthorized"}` — only "no/invalid session" on session-required routes, decided before any sheet id is touched (so it is identical for every id). Never used on share routes: logged-out visitors just get 404 (or 200 if public).
- **400 / 412 / 413** (`bad_request`, `conflict`, `too_large`) — only after the caller is proven owner of that sheet (own-body problems leak nothing).
- **429** `{"error":"rate_limited"}` — uniform. **500** `{"error":"internal"}` — generic body, real cause logged with `Effect.logError`.
- **No 403, no distinct bodies.** SPA maps every 404 to one "Sheet not available" view (identical for deleted / private / typo). On a share 404 while logged out the page may show a "Sign in" button ("If a friend shared this with you, sign in with the email they added.") — shown for *all* 404s, so it leaks nothing.
- Rate limiting: BetterAuth `rateLimit` with `storage: "database"` (the in-memory default is per-isolate on Workers) covers `/api/auth/*`. Share ids are 72-bit random so enumeration is not feasible; no extra per-route limiter in v1 (add the Workers rate-limit binding later if needed).

## 6. Sharing and share URLs

- **Share URL**: `https://<site>/share/<shareId>` — one link per sheet, reused for both modes. It resolves when the sheet is public **or** the signed-in user's `user.id` is in `sheet_grants` **or** the user is the owner. Toggling `public` off or revoking a grant kills access immediately (same URL then 404s). "Reset link" sets `rotateShareLink: true` -> new `share_id`, old link dead. Never put `sheetId` or owner id in a URL.
- **Invite claim (email used once, no view-time email matching)**: the owner adds emails; the worker stores `lower(trim(email))` in `sheet_invites`. On the two viewer paths (`GET /api/share/:shareId`, `GET /api/sheets/shared`), a signed-in caller's `lower(user.email)` claims matching invites in one batch (`INSERT INTO sheet_grants(sheet_id, user_id) SELECT sheet_id, ? FROM sheet_invites WHERE email = ?; DELETE FROM sheet_invites WHERE email = ?`). No `emailVerified` gating: BetterAuth maps Google's `email_verified` claim straight to `user.emailVerified`, and a false claim still creates a session by default, so gating would add a failure mode without changing trust. After claiming, access is by `user.id`, so a later email change keeps access; invites for emails nobody signs in with simply sit unclaimed. No invitation emails; the owner tells the friend out-of-band.
- **SPA routes**: new lazy route `/share/:shareId` -> `src/pages/SharedSheet/index.tsx` rendering the existing sheet read-only (reuse `CharacterSheet`/`PlaySheet` with a `readOnly` flag: no save, no export/edit actions, no autosave; portraits are inline data URLs rendered through the same `portraitSource`/`HeroPortrait` pipeline as the editable view). `ManageHeroes` gets a "Shared with me" section (from `/api/sheets/shared`, each row links to `/share/<shareId>`), and a per-sheet "Share" dialog (public toggle, email list, copy link, reset link) calling `PUT /api/sheets/:sheetId/access`. Public visitors never see edit affordances.
- **Portraits on shared views**: `/api/share/:shareId` returns the `HeroDraft` with its inline `portrait` data URL, so the read-only view renders the same `portraitSource`/`HeroPortrait` path as the owner's sheet; no separate image request is made.

## 7. Character portraits

- **Inline in the hero JSON (Option A, approved):** portraits stay in `HeroDraft.portrait` / `sheet.portrait` as base64 data URLs, exactly as merged from main. No separate R2 art objects, no art upload/fetch routes.
- **Browser-side crop + compress (main's pipeline):** `portraitUpload.ts` / `AdjustPortrait` / `HeroPortrait` sniff magic bytes and reject animated images, bake in EXIF orientation, crop to a square ≤512 px, and compress to ≤150 KiB (WebP/PNG/JPEG, quality ladder). `portraitSource` validates the data URL (declared type, base64, ≤2 MiB, raster signature) before render.
- **Import:** accepts drafts with embedded portrait data URLs up to 2 MiB; normal stored portraits are ≤150 KiB (~205 KB base64).
- **Why not separate art storage:** an earlier R2 `PUT /api/sheets/:sheetId/art` + `GET /api/share/:shareId/art/:version` stack was built and then removed after review because inline ≤150 KiB portraits fit comfortably under the 1 MiB worker draft cap, keeping R2 cost at $0 at friends scale.
- **No Cloudflare Images / Transformations** and no worker-side image processing.

## 8. Effect v4 shape

`effect@4.2.2` (stable, Sept 2026). Use v4 names: `Context.Service` (not `Context.Tag`/`Effect.Service`), `Effect.catch` (not `catchAll`), `Schema.TaggedError`, `ManagedRuntime`. No official Effect/Hono adapter exists — a module-scope `ManagedRuntime` + a small `run()` helper is the idiomatic minimal pattern. Effect v4 does ship an official Workers-capable fetch handler, `HttpRouter.toWebHandler(appLayer)` from `effect/http` (build at module scope, optionally with `Scheduler.MixedScheduler("sync")`; per-request values via the handler's `context` arg or `Effect.provideService`); that would replace Hono entirely. We keep Hono because BetterAuth mounts as a raw Fetch handler (`auth.handler(req)`) and the surface is ~10 routes. With Hono + ManagedRuntime, per-request values are injected with `Effect.provideService(Service, value)` before `runtime.runPromise(effect)`, or read once from the `cloudflare:workers` `env` export at module scope. No `@effect/platform-cloudflare` needed (it is DO/cluster + tracer only).

```
worker/
  package.json  wrangler.jsonc  tsconfig.json  schema.sql  README.md
  src/index.ts     Hono app, module-scope runtime, routes
  src/services.ts  Context.Service: Auth, Db, Sheets  (+ Layers from cloudflare:workers env)
  src/repo.ts      all SQL (Drizzle + @libsql/client/web)
  src/errors.ts    NotFound | Unauthorized | InvalidBody | TooLarge | Conflict (Schema.TaggedError)
  src/http.ts      run(): Effect -> Response, error -> status mapping
```

```ts
// src/http.ts — the whole Effect<->Hono bridge
export const run = <A>(effect: Effect.Effect<A, AppError, AppServices>) =>
  runtime.runPromise(effect).then(
    (value) => Response.json(value),
    (error) => {
      switch (error._tag) {
        case "NotFound": return Response.json({ error: "not_found" }, { status: 404 })
        case "Unauthorized": return Response.json({ error: "unauthorized" }, { status: 401 })
        case "InvalidBody": return Response.json({ error: "bad_request" }, { status: 400 })
        case "TooLarge": return Response.json({ error: "too_large" }, { status: 413 })
        case "Conflict": return Response.json({ error: "conflict" }, { status: 412 })
        default: return Response.json({ error: "internal" }, { status: 500 })
      }
    },
  )
```

```ts
// src/index.ts — route shape
const runtime = ManagedRuntime.make(AppLive) // module scope, lazy, cached per isolate
app.get("/api/sheets", (c) =>
  run(Effect.gen(function* () {
    const auth = yield* Auth
    const user = yield* auth.requireUser(c.req.raw.headers)
    const sheets = yield* Sheets
    return { sheets: yield* sheets.listOwn(user.id) }
  })))
```

`env` is read once at module scope via `import { env } from "cloudflare:workers"` (compat date 2026-12-29; enables `nodejs_compat` by default). Services wrap async calls with `Effect.tryPromise({ try, catch })` and map to tagged errors; ownership/visibility logic lives in `Sheets`/`repo` so Hono handlers stay ~5 lines. Prefer `effect` named imports (esbuild is not on Effect's verified list for tree-shaking; check bundle size, switch to `effect/Effect` subpaths if needed).

## 9. Provisioning, local dev, handoff

**Recommendation: plain `wrangler` CLI + committed `wrangler.jsonc`/`schema.sql` + a `worker/README.md` checklist — not an IaC tool.** Effect-native Cloudflare IaC exists (Alchemy v2, `@alchemy.run/cloudflare` 2.0.0-beta.x; `@distilled.cloud/cloudflare` RC) but is beta and heavy for 1 Worker + 1 bucket; the stable, portable standard a successor will recognize is wrangler.

One-time setup (documented in `worker/README.md`, optionally packaged as `scripts/provision-backend.sh`):

```sh
# Node 22.19+ (wrangler 4.177 requirement)
npm i -g wrangler && wrangler login
wrangler r2 bucket create legends-rise-sheets
npm --prefix worker i && npm --prefix worker run types   # wrangler types -> worker-configuration.d.ts

turso auth login
turso db create legends-rise
turso db show legends-rise --url
turso db tokens create legends-rise
turso db shell legends-rise < worker/schema.sql

wrangler secret put BETTER_AUTH_SECRET   # openssl rand -base64 32 (via stdin)
wrangler secret put GOOGLE_CLIENT_ID
wrangler secret put GOOGLE_CLIENT_SECRET
wrangler secret put TURSO_DATABASE_URL
wrangler secret put TURSO_AUTH_TOKEN
# non-secret vars in wrangler.jsonc: BETTER_AUTH_URL, APP_ORIGIN
wrangler deploy
```

- `worker/wrangler.jsonc`: `name`, `main: "src/index.ts"`, `compatibility_date: "2026-12-29"`, `compatibility_flags: ["nodejs_compat"]`, `r2_buckets: [{binding:"BUCKET", bucket_name:"legends-rise-sheets"}]`, `vars: { BETTER_AUTH_URL, APP_ORIGIN }`. No `assets` (SPA stays on Netlify).
- Netlify: add the `/api/*` redirect above; point it at the Worker URL. (Alternative: `routes: [{pattern: "api.<domain>", custom_domain: true}]` if a custom domain is chosen.)
- Google Cloud: OAuth Web client, redirect URI(s) as in section 2.
- Local: `wrangler dev` (port 8787) + `.dev.vars` (gitignored; same keys as secrets, `BETTER_AUTH_URL=http://localhost:5173`, `APP_ORIGIN=http://localhost:5173`); Vite `server.proxy` `{ "/api": "http://localhost:8787" }`; local Turso = a forked or second DB, or `turso dev` local server.
- Worker scripts in `worker/package.json`: `dev`, `deploy`, `types`, `check` (`tsc --noEmit`); root `package.json` delegates (`worker:dev`, `worker:deploy`, `worker:check`). ESLint: add `worker/**` as its own override (worker globals, no React rules) or ignore it, and give `worker/` its own `tsconfig.json` so `tsc -b` of the app doesn't change.
- **Handoff note** (in `worker/README.md`): the 6 secrets + where they come from, the 2 Netlify/Google console settings, how to run `schema.sql` on a fresh Turso DB, how to export/restore a sheet (`wrangler r2 object get`), and how to rotate a leaked secret (`wrangler secret put`, `turso db tokens create` + replace).

## 10. Frontend changes (follows repo conventions)

**Mode rule:** Exclusive binary storage via a new `src/character/useSheetSession.ts` hook wrapping BetterAuth `useSession()`. Signed-out runs today's synchronous `src/character/drafts.ts` `localStorage` path unchanged; signed-in uses `src/character/api.ts` exclusively with zero hero `localStorage` reads/writes after migration. Hero pages render a neutral loading shell while `isPending` (non-JSON/error on `/api/auth/get-session` resolves to signed-out so static previews and existing Playwright scripts never hang); rules pages never wait on auth.

**Automatic one-way import:** When `session.user.id` resolves, `useSheetSession` runs a single-flight `migrateLocalDrafts(userId)` before hero pages become `ready` (so `?hero=<id>` deep links wait). Each parseable `legends-rise:hero:*` key is uploaded via unconditional `PUT /api/sheets/:id` under its existing UUID (idempotent; owner's local copy wins; foreign-owned UUID gets opaque `404` and stays local). Each key is deleted immediately on `2xx`; corrupt keys are skipped untouched; failed keys stay local with an inline `"N local heroes couldn't upload — Retry"` alert in `ManageHeroes`/`HeroEditor` and auto-retry on next boot. No owner-tagging in `localStorage` (sign-out warns if failed uploads remain).

**Modules & components:**
- Keep `src/character/drafts.ts`, `validateSheet.ts`, and `download.ts` untouched (preserves `scripts/check-drafts.mjs`, `scripts/check-sheet-recovery.mjs`, and all 8 signed-out Playwright scripts).
- Add `src/character/api.ts` (`listSheets`, `getSheet`, `saveSheet`, `deleteSheet`, `setAccess`, `listShared`, `getSharedSheet`). Keep main's `src/character/portrait.ts` (`rasterType`/`portraitSource` only), `portraitUpload.ts`, and `AdjustPortrait`/`HeroPortrait` as the inline portrait pipeline; no art upload/downsample code is added.
- Update `src/components/HeroSave/useHeroSave.ts`: sync `drafts.ts` when signed-out; debounced (~400 ms, flush on manual save/`pagehide`/sign-out) async `PUT` with `If-Match` when signed-in, pinning `expectedUserId` to block cross-account replay.
- Update `HeroEditor`, `ManageHeroes`, `CharacterSheet`, `PrintableSheets` to load through `useSheetSession` (keyed to remount on `userA -> userB` or `user -> null`, never on `null -> user`), keeping `?hero=<id>` links and lazy routes intact.
- Add lazy `/share/:shareId` (`src/pages/SharedSheet/index.tsx`) reusing `CharacterSheet` in `readOnly` mode (with an `"Edit hero"` link when `canEdit`), plus `"Shared with me"` and a Share dialog in `ManageHeroes`.

| Scenario | Behavior |
|---|---|
| Signed-out (new, existing, Vesper, print) | Identical to today (`drafts.ts`); corrupt keys warn & stay; local save failure keeps existing Export/Retry UX. |
| First sign-in (with or without local heroes) | Single-flight auto-import before library/editor read; `?hero=<id>` waits; no local keys -> straight to cloud. |
| In-memory draft across sign-in | OAuth preserves `?hero=<id>` via `callbackURL`; in-tab `null -> user` keeps active draft in memory, next save goes to cloud. |
| Partial import failure / retry | Succeeded keys removed; failed keys kept with inline Retry + auto-retry on boot; sign-out warns if any remain. |
| Signed-in normal / multi-device | Cloud-only reads/writes; same library across devices; no hero `localStorage` access. |
| Sign-out (clean or mid-edit) | Flush pending cloud save first (abort on failure); reset to signed-out mode (no local dump); copy notes heroes stay in account. |
| Session expires (`401`) / account switch | Draft stays in memory; Retry allowed only for same `user.id`, else Export JSON; account switch remounts editor cleanly. |
| Foreign `?hero=<id>` or deleted sheet | `404` -> uniform unavailable message + fresh new-UUID draft; `404` on open-tab `If-Match` save offers Export / Save as new copy (no recreate). |
| Concurrent edit (`412`) | `If-Match` mismatch maps to existing `"changed in another tab"` recovery UI (Export / Reload). |
| `/share/:shareId` (public, granted, owner, 404) | Read-only view (owner sees Edit link; granted appears in `"Shared with me"`; no shared print in v1); unauthorized/unknown -> opaque `404` with uniform signed-out sign-in hint; never writes `localStorage`. |

## 11. Implementation workstreams (parallelizable)

| # | Workstream | Deps | Size | Done when |
|---|---|---|---|---|
| 1 | **Bootstrap/infra**: `worker/` package, `wrangler.jsonc`, `schema.sql`, provisioning README/script, `wrangler dev` hello + `/api/health`, Netlify redirect, Vite proxy, root scripts, Node 22 | — | S | `curl localhost:8787/api/health` 200; `npm run build`/`lint` unchanged; `wrangler deploy --dry-run` clean |
| 2 | **Worker core (Effect + repo + R2)**: services/layers, error->status helper, `GET/PUT/DELETE /api/sheets`, share route + access query, opaque policy, ETag/If-Match | 1 (schema) | M | curl matrix: no session->401 on owner routes; other owner / bad id / unknown share -> identical 404; own CRUD round-trips in R2 + DB |
| 3 | **Auth**: BetterAuth config + Google provider, Hono mount, `Auth` service, SPA auth client + Navigation login/logout, dev `.dev.vars`/Google redirect | 1 | M | Browser: Google login on localhost -> `useSession` populated; logout clears; `/api/sheets` with cookie returns 200 |
| 4 | **Permissions/sharing**: `PUT .../access`, `GET /api/sheets/shared`, `/share/:shareId` read-only page, share dialog, shared-with-me list | 2,3 | M | two Google accounts: grant -> second sees sheet read-only; remove -> 404; public toggle -> logged-out view; rotate -> old link 404 |
| 5 | **Frontend swap**: `api.ts`, `useSheetSession` mode hook (local signed-out / cloud signed-in), async `useHeroSave` (debounced, If-Match, pinned user id), async editor/sheet/print/manage, auto-import of local heroes, sign-in/out UI | 2,3 | L | Signed-out path identical (existing SSR + Playwright storage scripts pass unchanged); signed-in: save/reload/duplicate/delete/import/export work; auto-import removes each key only after 2xx, failed keys retryable; 412/401/404 recovery paths work |
| 6 | **Portraits (inline, Option A)**: separate R2 art stack dropped after review; use main's browser cropper (`AdjustPortrait`/`portraitUpload.ts`, ≤512 px, ≤150 KiB) + `portraitSource`/`HeroPortrait` + read-only render on shared view; draft cap 1 MiB | 2,3 | S | Uploaded portrait saved inline as data URL; draft PUT under 1 MiB cap; renders on own and shared read-only views; portrait validation/rejection paths verified |
| 7 | **Verification/hardening**: opaque-status curl matrix script, Playwright viewport checks at 320/360/375/390/768/1280 (signed-out scripts unchanged + API-mocked signed-in pass), lint/build/`git diff --check`, fresh-account provisioning dry-run | all | M | all checks green; matrix script committed; cleanup notes in docs |

Verification approach: `wrangler dev` + `curl` for status/header matrix (opaque 404s, 401s, 304s); browser checks per AGENTS.md viewport list using the existing Playwright + Vite preview pattern (`PLAYWRIGHT_MODULE`), with `page.route` or a dev-only seed to avoid live accounts where possible; `npm run lint -- --max-warnings 0`, `npm run build`, `npm run check:content`, `git diff --check`.

## 12. Decisions

- **Locked — API origin/cookies:** Netlify `/api/*` 200-proxy (first-party `SameSite=Lax` cookies, no CORS; verify cookie forwarding in workstream 1; fallback = custom subdomains or bearer plugin).
- **Locked — Editing model:** View-only sharing for non-owners (no multi-user edit conflicts).
- **Locked — Database:** Turso (libSQL, SQLite) behind `worker/src/repo.ts` (forkable prod copies, direct session inspection).
- **Locked — Worker runtime:** Hono + Effect v4 `ManagedRuntime` bridge (`run()` helper, `Schema.TaggedError` -> opaque status mapping).
- **Locked — Grant identity:** `sheet_grants` keyed on BetterAuth `user.id`, populated via one-time email invite claim.
- **Decision 5 (recommended, awaiting confirmation) — Signed-in/out behavior & migration:** Keep signed-out on today's `localStorage` (`drafts.ts`), cloud-only when signed in, and auto-import local heroes on sign-in (deleting each key on `2xx` with Retry on failure). Simplest coherent model with zero signed-out regression and zero Playwright churn; tradeoff is an empty local library after sign-out and unowned leftovers if a partial failure is abandoned on a shared browser.
- **Locked — Portraits (Option A):** Inline in the hero JSON via main's browser-side cropper (`AdjustPortrait`/`portraitUpload.ts`: square ≤512 px, ≤150 KiB, data URL); `portraitSource` validates the ≤2 MiB accepted data URL on render. Separate R2 art endpoint removed; worker draft cap back to 1 MiB.

## 13. Risks and gotchas

- **Cross-site cookies/OAuth state** break on Safari if the SPA calls the Worker directly; solved by the proxy (or bearer plugin fallback). `trustedOrigins` and `baseURL` must match the *browser-facing* origin.
- **Workers Free limits**: 10 ms CPU, 128 MB memory, 50 subrequests, 100 MB body, 100k req/day. Fine for JSON + Turso HTTP + R2; any worker-side image processing is not (portraits are processed in the browser by main's cropper pipeline).
- **Node 22.19+** required by wrangler 4.177 (current Node 20).
- Invite claim is email-once: whoever first signs in with a matching `lower(trim(email))` claims the grant, so an invite to a mistyped address can be claimed by that address's owner (same as email-based sharing anywhere). Claims run only on the two viewer paths (`/api/share/:shareId`, `/api/sheets/shared`), never as a per-request write; a sheet granted but never viewed shows up the first time the grantee opens the shared list or link. After claiming, access follows `user.id`, not email.
- `turso auth token` (platform login token) != DB token: use `turso db tokens create`.
- `wrangler.json` overrides `wrangler.jsonc` if both exist; `wrangler types` replaces `@cloudflare/workers-types`.
- `If-None-Match`: compare `obj.httpEtag` yourself and return 304 (R2 `onlyIf` path returns 412).
- Autosave on every edit must be debounced/coalesced or PUT-per-keystroke will hammer the API; keep `If-Match` conflict handling and the save-failure recovery UI.
- `portrait` is now an inline data URL validated by `portraitSource` (magic-byte/type match, base64, max 2 MiB accepted on import, normally ≤150 KiB from the cropper); the worker draft cap is 1 MiB, so oversized portraits are rejected client-side or on import before save.
- R2 free tier (10 GB, 1M Class A, 10M Class B/month, free egress) is far beyond needs. No Workers Caching on authed routes (revocation correctness); sheet JSON ETag is enough.
- Many existing browser regression scripts seed `legends-rise:hero:*`; they need an API mock or a storage adapter or they will fail after the swap (workstream 7).
- Effect v4 newer API surface: don't copy v3 examples (`Context.Tag`, `catchAll`, `@effect/platform`). `@effect/platform-cloudflare` is not needed and has no HTTP/R2 bindings.

## 14. Not verified

- Netlify 200-rewrite proxy behavior for Set-Cookie/cookies and POST bodies (documented feature, not tested on this site); fallback is custom subdomains or the BetterAuth bearer plugin.
- No snippet in this doc was compiled or executed; exact BetterAuth CLI SQL output and `sheet_permissions` DDL were not run against a Turso DB.
- Turso CLI DB "fork" command name and D1 free-tier exact quotas (web-sourced, not Context7).
- `effect` named-import bundle size under Wrangler/esbuild (guidance: switch to `effect/Effect` subpaths if large).
