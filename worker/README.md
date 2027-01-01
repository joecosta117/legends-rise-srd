# Legends Rise API Worker

`legends-rise-api` is the Cloudflare Worker backing signed-in character sheets: Hono routing, Effect v4 services, BetterAuth (Google OAuth), Turso (libSQL) for accounts, sheet ownership and access, and R2 for draft JSON plus separately stored portrait art. The SPA stays on Netlify and reaches the Worker through a same-origin `/api/*` proxy.

The browser talks only to relative `/api/*` paths on the Netlify origin. Every app mutation also sends `X-Account-Id` with the signed-in account ID; the Worker rejects missing or stale headers with the same opaque `401 {"error":"unauthorized"}`.

## Routes

All app mutations require a session **and** `X-Account-Id` matching the session user ID; missing/mismatched headers return opaque `401 {"error":"unauthorized"}`. Read routes require a session except public/granted share reads. No sheet/share route returns 403.

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET, POST | `/api/auth/*` | — | BetterAuth handler (mounted before API routes; BetterAuth owns its responses) |
| GET | `/api/health` | — | `{ok:true}` |
| GET | `/api/sheets` | session | own sheets `{sheets:[{id,title,updatedAt,public,shareId}]}`; `title` from R2 draft, `updatedAt` from R2 upload |
| GET | `/api/sheets/shared` | session | claims pending invites for a verified email, then `{sheets:[{shareId,title,updatedAt}]}` (registered before `:sheetId`) |
| POST | `/api/sheets/:sheetId` | session + `X-Account-Id` | create from client-generated fresh UUID; returns `200 {id,shareId}`; existing own ID is idempotent and does not overwrite stored bytes; foreign/malformed opaque 404 |
| GET | `/api/sheets/:sheetId` | session | owner's raw draft JSON; 404 if unknown/foreign or R2 missing |
| PUT | `/api/sheets/:sheetId` | session + `X-Account-Id` | update existing owner sheet only (404 missing/foreign), JSON object ≤1 MiB; last-write-wins, no ETag/If-Match; returns `200 {id,shareId}` |
| DELETE | `/api/sheets/:sheetId` | session + `X-Account-Id` | delete draft, DB sheet/access rows, and all art objects; `{ok:true}`; missing/foreign 404 |
| GET | `/api/sheets/:sheetId/access` | session | owner access state `{shareId,public,invites,grants:[{userId,email}]}` |
| PUT | `/api/sheets/:sheetId/access` | session + `X-Account-Id` | patch `{public?,rotateShareLink?}`; returns access state |
| POST | `/api/sheets/:sheetId/access/invites` | session + `X-Account-Id` | body `{email}`: add normalized email invite row; returns access state |
| DELETE | `/api/sheets/:sheetId/access/invites` | session + `X-Account-Id` | body `{email}`: remove pending invite or claimed grant for that email; returns access state |
| POST | `/api/sheets/:sheetId/art` | session + `X-Account-Id` | raw image body ≤150 KiB, Content-Type `image/webp|jpeg|png|gif`, magic bytes verified; returns `{portrait:"art:<sha256-8>.<ext>"}` |
| GET | `/api/sheets/:sheetId/art/:version` | session | owner artwork bytes (404 foreign/missing) |
| GET | `/api/share/:shareId` | optional | `{shareId,title,canEdit,sheet}` or opaque 404; `canEdit` is always `false`, even for the owner; shared projection clears backstory and campaign notes, empties planning notes (`notes`) to `{}`, and removes adjustment notes (`adjustments.notes`) |
| GET | `/api/share/:shareId/art/:version` | optional | artwork bytes when caller is owner/public/granted and the sheet's current portrait ref is exactly `art:<version>`; otherwise opaque 404 |

Storage:

- **Turso tables**: BetterAuth owns `user`, `session`, `account`, `verification`, and `rate_limit`. App tables are only:
  - `sheet(id PRIMARY KEY, owner_id, share_id UNIQUE, public)` with index `sheet_owner(owner_id)`.
  - `sheet_access(sheet_id, email, claimed_by)` primary key `(sheet_id, email)` with indexes `sheet_access_email(email)` and `sheet_access_claimed_by(claimed_by)`. `claimed_by IS NULL` is a pending email invite; a signed-in user whose email is verified claims it to their account ID. Revoking removes the row by email.
- **R2 bucket `legends-rise-sheets`**:
  - Deterministic draft key: `sheets/<ownerId>/<sheetId>.json` — raw `HeroDraft` JSON, 1 MiB cap.
  - Separate art objects: `art/<ownerId>/<sheetId>/<version>` where `<version>` is the first 8 hex chars of the SHA-256 of the bytes plus extension (`webp`, `jpg`, `png`, `gif`). Portrait refs in drafts are `art:<version>`; legacy inline `data:` portraits are stripped by the Worker (the frontend uploads legacy/copied portraits and writes `art:` refs). Owner and share art GET routes append `/art/:version` to the sheet/share route.

## Layout

- `src/index.ts` — Hono app, route table, BetterAuth mount, opaque 404 fallbacks (uses the runtime through `http.ts`).
- `src/auth.ts` — BetterAuth config (Google, Drizzle adapter, trusted origins, database rate limit, test-auth seam; test-auth new users are marked email-verified so invite-claim tests work).
- `src/services.ts` — Effect `Context.Service` definitions/layers (`Auth`, `Sheets`, `Art`) and module-scope `ManagedRuntime`.
- `src/db.ts` / `src/schema.ts` / `schema.sql` — libSQL client + Drizzle instance, Drizzle schema, SQL applied to Turso.
- `src/repo.ts` — all SQL (Drizzle + `@libsql/client/web`); the only place to swap SQLite providers.
- `src/http.ts` — `run`/`runRaw` Effect-to-Response bridge using the runtime from `services.ts`, error tag to opaque status mapping.
- `src/env.ts` / `src/errors.ts` — `cloudflare:workers` env typing, `Schema.TaggedError` error tags.
- `scripts/check-api.mjs` — compatibility wrapper for the contract suite (isolated by default; legacy `BASE_URL` live target).
- `test/*.test.mjs`, `test/helpers/harness.mjs` — isolated contract suite and temp Turso/Wrangler harness.

## Environment

Non-secret vars (`wrangler.jsonc` in prod, `.dev.vars` locally):

| Var | Prod value | Purpose |
| --- | --- | --- |
| `BETTER_AUTH_URL` | `https://<site>.netlify.app` | Browser-facing BetterAuth base URL |
| `APP_ORIGIN` | `https://<site>.netlify.app` | Trusted SPA origin |
| `ENABLE_TEST_AUTH` | `"0"` | **Must stay `"0"` in production**; `"1"` enables the email/password test seam for tests/`check-api.mjs` |

Secrets (`wrangler secret put <NAME>`; never commit or paste into chat):

| Secret | Source |
| --- | --- |
| `BETTER_AUTH_SECRET` | Generate once: `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` | Google Cloud OAuth Web client |
| `GOOGLE_CLIENT_SECRET` | Same OAuth client (secret shown at creation; rotate via "Add secret") |
| `TURSO_DATABASE_URL` | `turso db show legends-rise --url` |
| `TURSO_AUTH_TOKEN` | `turso db tokens create legends-rise` (DB token, **not** `turso auth token`) |

## Local dev and contract checks

Requires Node ≥22.19 (Node 24), the Turso CLI, and wrangler (local devDependency or global).

```sh
# 1. Install and generate Worker types (in worker/)
(cd worker && npm install && npx wrangler types)

# 2. Configure local env: copy the example and fill in values (.dev.vars is gitignored, mode 0600)
(cd worker && cp .dev.vars.example .dev.vars && chmod 600 .dev.vars)
#    Local defaults: BETTER_AUTH_URL=http://localhost:5173, APP_ORIGIN=http://localhost:5173,
#    ENABLE_TEST_AUTH=1, TURSO_DATABASE_URL=http://127.0.0.1:8080, TURSO_AUTH_TOKEN= (empty).
#    BETTER_AUTH_URL must match the browser-facing origin for Google OAuth redirects
#    (http://localhost:5173 in dev). Local dev/test
#    effective origins stay on localhost; only an explicit production deploy overrides vars.

# 3. Type-check the Worker (from the repo root)
npm --prefix worker run check

# 4. Run the isolated Worker contract suite (from the repo root; no running stack needed)
npm --prefix worker run test:worker
# Compatibility wrapper; same isolated suite by default:
npm --prefix worker run check:api

# 5. Optional manual stack: local Turso + schema, Worker, SPA
turso dev --db-file .dev/test.db --port 8080
turso db shell http://127.0.0.1:8080 < worker/schema.sql
(cd worker && npx wrangler dev --port 8787)
npm run dev   # SPA on http://localhost:5173

# 6. Optional legacy live-target contract check against the running Worker above
#    (requires ENABLE_TEST_AUTH=1 on that Worker and its configured local DB)
BASE_URL=http://127.0.0.1:8787 npm --prefix worker run check:api
```

`test:worker` runs the `node:test` suite. Each test harness starts its own isolated `turso dev` + `wrangler dev` on ephemeral ports with a throwaway temp DB/config/`.dev.vars`, applies `schema.sql`, and shuts its child processes down afterwards, so it does not disturb a running local stack or `worker/.dev.vars`. It requires Node ≥22.19, the `turso` CLI and worker dependencies.

`check-api.mjs` (directly or via `npm --prefix worker run check:api`) defaults to the same isolated suite. Setting `BASE_URL` selects the legacy live-target mode: it talks to an already-running worker with `ENABLE_TEST_AUTH=1`, uses per-run random test accounts and sheet UUIDs (no database reset needed), sends `Origin: http://localhost:5173` unless `WORKER_TEST_EXTERNAL_ORIGIN` overrides it, and never starts or stops server processes. See the script's `--help` for exact usage.

## Deploy

Upload secrets with `wrangler secret put <NAME>` via stdin/prompt, then deploy explicitly with the site origin for both config vars:

```sh
cd worker
wrangler deploy --var BETTER_AUTH_URL:https://<site>.netlify.app --var APP_ORIGIN:https://<site>.netlify.app
```

## Operations

- **Backup/restore one sheet:** the R2 object at `sheets/<ownerId>/<sheetId>.json` in bucket `legends-rise-sheets` is the raw `HeroDraft` JSON; use `wrangler r2 object get` / `put` against that key. Portrait art objects are separate at `art/<ownerId>/<sheetId>/<version>`; copy or restore them with the draft refs that name them.
- **Rotate secrets:** update `worker/.dev.vars` (mode `0600`) and run `wrangler secret put <NAME>` for each value via stdin. `TURSO_AUTH_TOKEN` comes from `turso db tokens create legends-rise`; rotate a Google client secret via "Add secret" then disable the old one. Rotating `BETTER_AUTH_SECRET` invalidates existing sessions.

## Security notes

- Opaque sheet/share status policy: on sheet/share routes, 404 `{"error":"not_found"}` is identical for unknown/private/foreign/malformed ids and 401 `{"error":"unauthorized"}` is only for missing sessions or missing/mismatched `X-Account-Id` on mutations; no sheet/share route returns 403. BetterAuth owns `/api/auth/*` responses.
- Invites are normalized lowercase emails stored as pending rows in `sheet_access`; only a signed-in account with a verified email claims them (`claimed_by` becomes the account ID), and revoking by email removes pending or claimed access. Share reads always return `canEdit: false` (even for the owner), clear backstory and campaign notes, empty planning notes (`notes`) to `{}`, and remove adjustment notes (`adjustments.notes`).
- Secrets are never committed; `.dev.vars`, `.dev/`, `.wrangler/` are gitignored. Never print, log, or pass secret values on the command line.
- Test seam must stay disabled in production (`ENABLE_TEST_AUTH="0"` in `wrangler.jsonc`).
