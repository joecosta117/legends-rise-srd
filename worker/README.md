# Legends Rise API Worker

`legends-rise-api` is the Cloudflare Worker backing signed-in character sheets: Hono routing, Effect v4 services, BetterAuth (Google OAuth), Turso (libSQL) for ownership/sharing, and R2 for sheet JSON + character art. The SPA stays on Netlify and reaches the Worker through a same-origin `/api/*` proxy.

## Routes

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| ALL | `/api/auth/*` | — | BetterAuth handler (mounted before API routes) |
| GET | `/api/health` | — | `{ok:true}` |
| GET | `/api/sheets` | session | own sheets `{sheets:[{id,title,updatedAt,public,shareId}]}` |
| GET | `/api/sheets/shared` | session | claims pending email invites, then `{sheets:[{shareId,title,updatedAt}]}` (registered before `:sheetId`) |
| GET | `/api/sheets/:sheetId` | session | own draft JSON + `ETag` |
| PUT | `/api/sheets/:sheetId` | session | save draft; no `If-Match` = create-or-replace, with `If-Match` = update only (412 stale, 404 missing) |
| DELETE | `/api/sheets/:sheetId` | session | delete draft, art objects, and DB rows |
| GET | `/api/sheets/:sheetId/access` | session | owner access state `{shareId,public,invites,grants}` |
| PUT | `/api/sheets/:sheetId/access` | session | public toggle, invite emails, revoke grants, rotate share link |
| PUT | `/api/sheets/:sheetId/art` | session | WebP/JPEG <= 512 KiB, magic-checked -> `{version,portrait}` |
| GET | `/api/share/:shareId` | optional | `{shareId,title,canEdit,sheet}` or opaque 404 |
| GET | `/api/share/:shareId/art/:version` | optional | art bytes, `ETag`/304, same visibility as share |

## Layout

- `src/index.ts` — Hono app, module-scope Effect runtime, route table, BetterAuth mount.
- `src/auth.ts` — BetterAuth config (Google, Drizzle adapter, trusted origins, test-auth seam).
- `src/services.ts` — Effect `Context.Service` definitions/layers (`Auth`, `Db`, `Sheets`, `Art`).
- `src/repo.ts` — all SQL (Drizzle + `@libsql/client/web`); the only place to swap Turso/D1.
- `src/http.ts` — Effect-to-Response bridge, error tag to opaque status mapping.
- `src/env.ts` / `src/schema.ts` / `schema.sql` — env typing, Drizzle schema, SQL applied to Turso.
- `scripts/check-api.mjs` — zero-dependency HTTP contract check (Node ESM, global fetch).

## Environment

Non-secret vars (`wrangler.jsonc` in prod, `.dev.vars` locally):

| Var | Prod value | Purpose |
| --- | --- | --- |
| `BETTER_AUTH_URL` | `https://<site>.netlify.app` | Browser-facing BetterAuth base URL |
| `APP_ORIGIN` | `https://<site>.netlify.app` | Trusted SPA origin |
| `ENABLE_TEST_AUTH` | `"0"` | **Must stay `"0"` in production**; `"1"` enables the email/password test seam for `check-api.mjs` |

Secrets (`wrangler secret put <NAME>`; never commit or paste into chat):

| Secret | Source (see `docs/setup-runbook.md`) |
| --- | --- |
| `BETTER_AUTH_SECRET` | Generate once: `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` | Google Cloud OAuth Web client (`docs/setup-runbook.md` A5) |
| `GOOGLE_CLIENT_SECRET` | Same OAuth client (secret shown at creation; rotate via "Add secret") |
| `TURSO_DATABASE_URL` | `turso db show legends-rise --url` (runbook A4) |
| `TURSO_AUTH_TOKEN` | `turso db tokens create legends-rise` (DB token, **not** `turso auth token`) |

## Local dev and contract check

Requires Node >= 22.19 (Node 24), Turso CLI, and wrangler from `worker/` dependencies.

```sh
# 1. Install and generate Worker types (from worker/)
cd worker
npm install
npx wrangler types

# 2. Configure local env: copy the example and fill in values (.dev.vars is gitignored)
cp .dev.vars.example .dev.vars
#    Local defaults: BETTER_AUTH_URL=http://localhost:5173, APP_ORIGIN=http://localhost:5173,
#    ENABLE_TEST_AUTH=1, TURSO_DATABASE_URL=http://127.0.0.1:8080, TURSO_AUTH_TOKEN= (empty).
#    BETTER_AUTH_URL must match the browser-facing origin for Google OAuth redirects
#    (http://localhost:5173 in dev, served through the Vite /api proxy). check-api.mjs
#    calls the worker directly and also passes with this value (APP_ORIGIN is trusted).

# 3. Start local Turso and apply the schema (from the repo root; or adjust paths from worker/)
turso dev --db-file .dev/test.db --port 8080
turso db shell http://127.0.0.1:8080 < worker/schema.sql

# 4. Start the Worker (from worker/, uses wrangler.jsonc + .dev.vars)
npx wrangler dev --port 8787

# 5. Run the HTTP contract check (from worker/; optional BASE_URL override)
node scripts/check-api.mjs
# or: BASE_URL=http://127.0.0.1:8787 node scripts/check-api.mjs

# 6. Optional: SPA on http://localhost:5173 (root) — Vite proxies /api to localhost:8787
npm run dev
```

Reset between contract runs: stop `turso dev`, `rm -f .dev/test.db*`, restart `turso dev`, and re-apply `schema.sql` (the check assumes a clean DB with fixed test users `a@test.local` / `b@test.local` and unique sheet UUIDs per run).

## Deploy

1. Set `BETTER_AUTH_URL` and `APP_ORIGIN` in `wrangler.jsonc` to the Netlify site origin (replace `REPLACE-ME`).
2. From `worker/`: `npx wrangler deploy` -> prints `https://legends-rise-api.<subdomain>.workers.dev`.
3. Set the 5 secrets (values from `docs/setup-runbook.md`, typed at the prompt): `wrangler secret put BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`.
4. Apply the schema to production Turso (from `worker/`): `turso db shell legends-rise < schema.sql` (from repo root: `... < worker/schema.sql`).
5. Verify: `curl -i https://legends-rise-api.<subdomain>.workers.dev/api/health` -> `200 {"ok":true}`.

## Netlify proxy

Commit the `[[redirects]]` rule to `netlify.toml` **before** the existing `/* -> /index.html` rule (a commented template is already in `netlify.toml`; `netlify.toml` overrides dashboard redirects):

```toml
[[redirects]]
  from = "/api/*"
  to = "https://legends-rise-api.<subdomain>.workers.dev/api/:splat"
  status = 200
  force = true
```

Merge/deploy, then verify `curl -i https://<site>/api/health` returns the Worker JSON (not SPA HTML) and `/` still serves the app.

## Handoff to the repo owner (fast follow)

Recreate the same infrastructure under the owner's accounts, following `docs/setup-runbook.md` for exact commands:

1. Cloudflare: login, enable R2, create bucket `legends-rise-sheets`, claim a `workers.dev` subdomain.
2. Turso: create DB `legends-rise`, apply `schema.sql`, capture the DB URL and DB token.
3. Google Cloud: OAuth Web client with redirect URIs `https://<site>/api/auth/callback/google` and `http://localhost:5173/api/auth/callback/google`.
4. Worker: update `wrangler.jsonc` vars `BETTER_AUTH_URL`/`APP_ORIGIN` to the site origin, deploy `legends-rise-api`, set all 5 secrets.
5. Netlify: set the `/api/*` redirect target to the owner's Worker URL (before `/*`), deploy, and verify `https://<site>/api/health` through the site.

## Security notes

- Opaque status policy: 404 `{"error":"not_found"}` is identical for unknown/private/foreign/malformed ids; 401 `{"error":"unauthorized"}` only for missing sessions; no 403 anywhere.
- Secrets are never committed; `.dev.vars`, `.dev/`, `.wrangler/` are gitignored. Test seam must stay disabled in production (`ENABLE_TEST_AUTH="0"`).
- Art responses are `Cache-Control: private` so share revocation takes effect immediately; ETags are versioned by content hash.
