# Legends Rise API Worker

`legends-rise-api` is the Cloudflare Worker backing signed-in character sheets: Hono routing, Effect v4 services, BetterAuth (Google OAuth), Turso (libSQL) for ownership/sharing, and R2 for sheet draft JSON (including inline portraits). The SPA stays on Netlify and reaches the Worker through a same-origin `/api/*` proxy.

## Bootstrap first (recommended)

`worker/scripts/bootstrap.sh` provisions the user-owned pieces idempotently and safely. Run it from anywhere (paths resolve from the script location):

```sh
# 1. Read-only verification and plan; makes no live changes and does not touch localhost:5173
SITE_URL=https://<site>.netlify.app bash worker/scripts/bootstrap.sh --dry-run

# 2. Real provision + deploy (same site URL; --site-url also works)
SITE_URL=https://<site>.netlify.app bash worker/scripts/bootstrap.sh
```

Flags: `--dry-run`, `--env-file PATH` (default `worker/.dev.vars`; must exist, be gitignored, and have mode `0600`), `--site-url URL` (or `SITE_URL`), `--force-secrets`. `--force-secrets` re-uploads all five secrets; without it only missing secret names are uploaded. Relative `--env-file` paths resolve from your current directory.

What the script does, in order:

1. **Preflight**: Node >= 22.19, `wrangler` and `turso` presence, login via `wrangler whoami` and `turso auth whoami`, env file is gitignored and `0600`, site URL is an HTTPS origin, Worker config/schema exist, `ENABLE_TEST_AUTH` is `"0"` and the R2 binding is `legends-rise-sheets`.
2. **R2**: lists buckets; creates `legends-rise-sheets` if missing (with subscription guidance on failure).
3. **Turso**: lists databases; creates `legends-rise` if missing (default libSQL, no `--tursodb`); reads the URL with `turso db show legends-rise --url`; reuses a compatible existing `TURSO_AUTH_TOKEN` (env URL matches `legends-rise`), or creates a fresh token (output captured internally, never forwarded) and appends it to the env file under `0600`. If `TURSO_DATABASE_URL` points at a different **remote** database while `TURSO_AUTH_TOKEN` is set, it fails closed and asks for a separate gitignored `0600` env file instead of retargeting. Only `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` are synced; `BETTER_AUTH_URL`, `APP_ORIGIN`, and `ENABLE_TEST_AUTH` are left untouched.
4. **Schema**: applies `worker/schema.sql` via `turso db shell` and verifies exactly 8 tables and 6 indexes, including `rate_limit`, `sheet_permissions`, `sheet_grants`, and `sheet_invites`.
5. **Deploy**: `wrangler deploy --var BETTER_AUTH_URL:$SITE --var APP_ORIGIN:$SITE` (these override the `REPLACE-ME` values in `wrangler.jsonc`; no config edit needed).
6. **Secrets**: lists Worker secret names and puts only missing secrets (or all five with `--force-secrets`) via each secret's stdin. Values are never printed, logged, or placed in argv. On a fresh account deploy happens before secrets because `wrangler secret put` before the first deploy creates a draft stub Worker; secrets survive later deploys.
7. **Verify**: `GET $WORKER_URL/api/health` -> `200 {"ok":true}`, `GET $WORKER_URL/api/sheets` signed out -> `401 {"error":"unauthorized"}`, `GET $WORKER_URL/api/share/AAAAAAAAAAAA` signed out -> `404 {"error":"not_found"}`.
8. **Print**: Worker URL, version/rollback hints, and the exact Netlify `[[redirects]]` snippet.

Dry-run only performs read-only verification (lists/read-only queries) and prints what would change. It never creates resources, writes the env file, deploys, uploads secrets, or disturbs a local `localhost:5173` dev server.

Failure/recovery behavior:

- Deploy failure leaves the previous deployment active (if the Worker existed) and does not upload secrets; fix the error and rerun (schema/R2/Turso steps are idempotent).
- Secret upload failure stops immediately; already-uploaded secrets are preserved. Rerun the script to upload only missing secret names.
- Verification failure after deploy: inspect `wrangler deployments list`, `wrangler versions view <version-id>`, or `wrangler tail`, then roll back with `wrangler rollback <version-id>`.

### Manual prerequisites (one time, in your own accounts)

Do these console steps first; the bootstrap script cannot create subscriptions, OAuth clients, or claim your `workers.dev` subdomain.

1. **Site URL from the repo owner**: get the exact production URL (`https://<site>.netlify.app`). It is the origin for `BETTER_AUTH_URL`/`APP_ORIGIN` and Google's redirect URI. Do not guess the site name.
2. **Cloudflare + R2 subscription checkout**: sign up/log in at https://dash.cloudflare.com (Free plan). Open **Storage & databases -> R2 -> Overview** and complete the **R2 subscription checkout**. R2 requires a payment method even on the free tier (metered free allowances; stay on **Standard** storage class; Infrequent Access has no free tier).
3. **Claim your `workers.dev` subdomain**: **Workers & Pages -> Change** (next to "Your subdomain") -> choose a name. Your Worker URL will be `https://legends-rise-api.<that-name>.workers.dev`. Do not deploy a placeholder Worker; the script deploys the real one.
4. **Turso**: `turso auth signup` (new) or `turso auth login` (GitHub OAuth; free plan, no card). The script creates `legends-rise`; the DB token is `turso db tokens create`, **not** `turso auth token`.
5. **Google Cloud OAuth client** (needs the site URL):
   - Create a project (e.g. `Legends Rise Auth`, Location "No organization") at https://console.cloud.google.com/projectcreate.
   - Open **Google Auth Platform** (former "OAuth consent screen"; `APIs & Services -> OAuth consent screen` lands there) -> **Get started**: App name `Legends Rise`; user support email and contact = your email; **Audience: External** (not "Personal"); agree -> Create.
   - **Data Access**: confirm `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile` are listed; save.
   - **Audience**: **Publish app** -> confirm (Testing works only for added test users; publish before friends sign in). Basic sign-in scopes need no verification and no 7-day re-auth rule applies here.
   - **Clients -> Create client**: Application type **Web application**; Name `Legends Rise Web`; Authorized JavaScript origins empty (server-side code flow); **Authorized redirect URIs** (exact, add both):
     - `https://<site>/api/auth/callback/google`
     - `http://localhost:5173/api/auth/callback/google`
     Create -> copy the Client ID (`...apps.googleusercontent.com`) and Client secret (`GOCSPX-...`) immediately (the full secret is shown only at creation; rotate later with "Add secret"). Redirect-URI edits can take minutes to hours to apply.
6. **Local tools + env file**:
   ```sh
   nvm use 24 && nvm alias default 24       # Node >= 22.19 required by wrangler 4.x
   node -v
   npm install -g wrangler                  # verify: wrangler --version
   # Turso CLI (macOS): brew install tursodatabase/tap/turso   (or: brew upgrade turso)
   turso version                            # verify: turso auth whoami
   npm --prefix worker install
   wrangler login && wrangler whoami
   turso auth login && turso auth whoami
   cp worker/.dev.vars.example worker/.dev.vars
   chmod 600 worker/.dev.vars
   ```
   Fill `worker/.dev.vars` (`BETTER_AUTH_SECRET` from `openssl rand -base64 32`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) with your editor or a secret prompt; never commit it, paste it into chat, or pass values on a command line. `TURSO_DATABASE_URL`/`TURSO_AUTH_TOKEN` may start empty—the script syncs them to the production `legends-rise` database. Note: that makes the env file point at production Turso; for local `turso dev` keep a separate ignored file or restore the local URL/token afterward. Check `git check-ignore worker/.dev.vars`.

### After bootstrap: Netlify redirect, Google sign-in, smoke checks

The repo owner owns Netlify. Send them the printed Worker URL and this rule, which must sit **before** the existing `/* -> /index.html` fallback in `netlify.toml` (it overrides dashboard redirects; do not add it only in the dashboard):

```toml
[[redirects]]
  from = "/api/*"
  to = "https://legends-rise-api.<that-name>.workers.dev/api/:splat"
  status = 200
  force = true
```

After the owner merges/deploys Netlify, verify through the site origin (not just `workers.dev`):

```sh
curl -i https://<site>.netlify.app/api/health   # 200 {"ok":true} (Worker JSON, not SPA HTML)
curl -s https://<site>.netlify.app/ | head      # app still served
curl -i https://<site>.netlify.app/api/sheets   # 401 {"error":"unauthorized"} signed out
curl -i https://<site>.netlify.app/api/share/AAAAAAAAAAAA   # 404 {"error":"not_found"} signed out
```

**Google sign-in**: open `https://<site>.netlify.app/`, click **Sign in with Google**, choose the account, complete consent, and confirm Google redirects back through `https://<site>.netlify.app/api/auth/callback/google` to the app with a session. Signed-out owner routes must stay `401`; unknown/private share links must stay opaque `404`. Cookies are first-party because the browser only talks to the site origin.

### Pasteable owner-agent handoff

Paste this to an agent working in a checkout of this repo (the owner supplies secret values through the local file/prompts; never paste secrets into chat):

```text
You are helping the Legends Rise repo owner provision and verify their own backend infrastructure.
Do not ask for secrets in chat and never print, log, echo, or pass secret values as command-line arguments. Work from the repo root.

1. Preconditions and CLIs (Node >= 22.19):
   - nvm use 24 && nvm alias default 24; node -v
   - npm install -g wrangler; wrangler --version
   - Ensure Turso CLI is installed (macOS: brew install tursodatabase/tap/turso, or brew upgrade turso); turso version
   - npm --prefix worker install

2. Logins:
   - wrangler login; wrangler whoami
   - turso auth login; turso auth whoami

3. Manual console items (owner must do or confirm in the browser):
   - Cloudflare dashboard -> Storage & databases -> R2 -> Overview: complete the R2 subscription checkout (payment card required even on the free tier; stay on Standard storage class).
   - Cloudflare dashboard -> Workers & Pages -> Change (next to "Your subdomain"): claim the workers.dev subdomain.
   - Google Cloud: project, Google Auth Platform -> Get started with App name "Legends Rise", Audience "External"; Data Access has openid, userinfo.email, userinfo.profile; Audience -> Publish app -> confirm.
   - Google Cloud -> Clients -> Create client: Web application, name "Legends Rise Web", empty JS origins, Authorized redirect URIs exactly:
       https://<site>/api/auth/callback/google
       http://localhost:5173/api/auth/callback/google
     Create and save the client ID and client secret locally (never paste them into chat).

4. Local env file:
   - cp worker/.dev.vars.example worker/.dev.vars && chmod 600 worker/.dev.vars
   - Fill BETTER_AUTH_SECRET (openssl rand -base64 32), GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET locally. TURSO_DATABASE_URL/TURSO_AUTH_TOKEN may be empty; bootstrap syncs them for legends-rise.
   - Confirm: git check-ignore worker/.dev.vars (must be ignored and untracked; mode 0600).

5. Dry run (verification only, no mutations, no localhost:5173 changes):
   - SITE_URL=https://<site> bash worker/scripts/bootstrap.sh --dry-run
   - Review the plan/findings. Do not proceed past blockers.

6. Real bootstrap:
   - SITE_URL=https://<site> bash worker/scripts/bootstrap.sh
   - It lists/creates R2 bucket legends-rise-sheets, lists/creates Turso DB legends-rise, syncs TURSO_DATABASE_URL/TURSO_AUTH_TOKEN into the 0600 env file, applies worker/schema.sql, deploys legends-rise-api with --var BETTER_AUTH_URL:$SITE --var APP_ORIGIN:$SITE, uploads only missing secrets (or all with --force-secrets) via stdin, and prints the Worker URL plus Netlify snippet.

7. Verify after bootstrap (replace <worker-url> with the printed URL):
   - curl -i <worker-url>/api/health                         # 200 {"ok":true}
   - curl -i <worker-url>/api/sheets                         # 401 {"error":"unauthorized"}
   - curl -i <worker-url>/api/share/AAAAAAAAAAAA             # 404 {"error":"not_found"}
   - Schema check:
     turso db shell legends-rise "SELECT type, name FROM sqlite_master WHERE type IN ('table','index') AND name NOT LIKE 'sqlite_%' ORDER BY type, name;"
     Expect 8 tables (account, rate_limit, session, sheet_grants, sheet_invites, sheet_permissions, user, verification) and 6 indexes (account_user_id, session_user_id, sheet_grants_user, sheet_invites_email, sheet_permissions_owner, verification_identifier).
   - Secret names only: (cd worker && wrangler secret list --format json) shows BETTER_AUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, TURSO_DATABASE_URL, TURSO_AUTH_TOKEN; it never shows values.

8. Repo-owner Netlify coordination:
   - Ask the repo owner to add this rule ABOVE [[redirects]] "/* -> /index.html" in netlify.toml, then merge/deploy:
       [[redirects]]
         from = "/api/*"
         to = "<worker-url>/api/:splat"
         status = 200
         force = true
   - Verify through the site: curl -i https://<site>/api/health returns 200 {"ok":true}; https://<site>/ still serves the app; signed-out /api/sheets is 401 and /api/share/AAAAAAAAAAAA is 404.

9. Google sign-in smoke test:
   - Open https://<site>/ in a browser, click Sign in with Google, complete consent, and confirm the callback reaches https://<site>/api/auth/callback/google and returns signed in. Sign out and confirm signed-out behavior above.

10. Worker contract tests (from repo root; local prerequisites are in worker/README.md):
   - npm --prefix worker run test:worker
   - npm --prefix worker run check:api   # compatibility wrapper for the HTTP contract check

If any step fails: do not use --force-secrets blindly and do not paste secrets. For deploy issues use (cd worker && wrangler deployments list), (cd worker && wrangler versions view <version-id>), and wrangler rollback <version-id>; for partial secret uploads rerun the bootstrap (it uploads only missing names). If bootstrap refuses a remote TURSO_DATABASE_URL with TURSO_AUTH_TOKEN set, use a separate gitignored 0600 env file with --env-file instead of mixing local and prod Turso settings.
```

## Routes

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| ALL | `/api/auth/*` | — | BetterAuth handler (mounted before API routes) |
| GET | `/api/health` | — | `{ok:true}` |
| GET | `/api/sheets` | session | own sheets `{sheets:[{id,title,updatedAt,public,shareId}]}` |
| GET | `/api/sheets/shared` | session | claims pending email invites, then `{sheets:[{shareId,title,updatedAt}]}` (registered before `:sheetId`) |
| GET | `/api/sheets/:sheetId` | session | own draft JSON + `ETag` |
| PUT | `/api/sheets/:sheetId` | session | save draft; no `If-Match` = create-or-replace, with `If-Match` = update only (412 stale, 404 missing) |
| DELETE | `/api/sheets/:sheetId` | session | delete draft JSON and DB rows |
| GET | `/api/sheets/:sheetId/access` | session | owner access state `{shareId,public,invites,grants}` |
| PUT | `/api/sheets/:sheetId/access` | session | public toggle, invite emails, revoke grants, rotate share link |
| GET | `/api/share/:shareId` | optional | `{shareId,title,canEdit,sheet}` or opaque 404 |

R2 stores each owner's draft JSON at `sheets/<ownerId>/<sheetId>.json`, with a 1 MiB request body cap. Portraits are stored inline in the draft JSON as a data URL (cropped client-side, <= 150 KiB raw / ~205 KB base64); there is no separate art endpoint or object prefix.

## Layout

- `src/index.ts` — Hono app, module-scope Effect runtime, route table, BetterAuth mount.
- `src/auth.ts` — BetterAuth config (Google, Drizzle adapter, trusted origins, test-auth seam).
- `src/services.ts` — Effect `Context.Service` definitions/layers (`Auth`, `Sheets`).
- `src/repo.ts` — all SQL (Drizzle + `@libsql/client/web`); the only place to swap Turso/D1.
- `src/http.ts` — Effect-to-Response bridge, error tag to opaque status mapping.
- `src/env.ts` / `src/schema.ts` / `schema.sql` — env typing, Drizzle schema, SQL applied to Turso.
- `scripts/bootstrap.sh` — idempotent provisioning/deploy script (`--dry-run` first).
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

## Local dev and contract checks

Requires Node >= 22.19 (Node 24), Turso CLI, and wrangler (local devDependency or global).

```sh
# 1. Install and generate Worker types (from worker/)
cd worker
npm install
npx wrangler types

# 2. Configure local env: copy the example and fill in values (.dev.vars is gitignored, mode 0600)
cp .dev.vars.example .dev.vars
chmod 600 .dev.vars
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

# 5. Run the Worker contract suite (from the repo root)
npm --prefix worker run test:worker
# Compatibility wrapper for the HTTP contract check:
npm --prefix worker run check:api

# 6. Optional: SPA on http://localhost:5173 (root) — Vite proxies /api to localhost:8787
npm run dev
```

`npm --prefix worker run test:worker` is the primary contract suite command: it starts an isolated `turso dev` + `wrangler dev` harness on ephemeral ports with a throwaway temp DB/config/`.dev.vars`, applies `schema.sql`, and shuts its child processes down after the suite, so it does not disturb your running local dev stack or `worker/.dev.vars`. It requires Node >= 22.19, `turso` CLI, and `npm --prefix worker install`.

The HTTP contract check (`worker/scripts/check-api.mjs`, run directly or through the compatibility wrapper `npm --prefix worker run check:api`) requires a manually running local worker with `ENABLE_TEST_AUTH=1` and a fresh/reset database with fixed test users `a@test.local` / `b@test.local` and unique sheet UUIDs per run. Reset between contract runs: stop `turso dev`, `rm -f .dev/test.db*`, restart `turso dev`, and re-apply `schema.sql`.

## Deploy

Bootstrap-first: follow [Bootstrap first](#bootstrap-first-recommended) above. The manual equivalent, in order:

1. Deploy first so the Worker exists (deploying before `wrangler secret put` avoids creating a draft stub Worker on a fresh account), passing the site origin for both config vars:
   ```sh
   cd worker
   wrangler deploy --var BETTER_AUTH_URL:https://<site>.netlify.app --var APP_ORIGIN:https://<site>.netlify.app
   ```
2. List secret names (`wrangler secret list` prints names only; secrets survive code deploys), then put only missing secrets via stdin (or type at the prompt): `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`.
3. Apply/verify the schema: `turso db shell legends-rise < schema.sql`, then check 8 tables/6 indexes.
4. Verify direct Worker: `curl -i https://legends-rise-api.<subdomain>.workers.dev/api/health` -> `200 {"ok":true}`; signed-out `/api/sheets` -> `401 {"error":"unauthorized"}`; signed-out `/api/share/AAAAAAAAAAAA` -> `404 {"error":"not_found"}`.
5. Recovery: if deploy fails the previous version stays active (`wrangler deployments list`, `wrangler versions view <version-id>`, `wrangler rollback <version-id>`); if a secret upload fails, rerun bootstrap to fill missing names.

## Netlify proxy

The repo owner adds the `[[redirects]]` rule to `netlify.toml` **before** the existing `/* -> /index.html` rule (a commented template is already in `netlify.toml`; `netlify.toml` overrides dashboard redirects):

```toml
[[redirects]]
  from = "/api/*"
  to = "https://legends-rise-api.<subdomain>.workers.dev/api/:splat"
  status = 200
  force = true
```

Merge/deploy, then verify `curl -i https://<site>/api/health` returns the Worker JSON (not SPA HTML), `/` still serves the app, signed-out `/api/sheets` is `401`, and unknown share links are `404`. Then test Google sign-in from `https://<site>/` through `https://<site>/api/auth/callback/google`.

## Handoff to the repo owner (fast follow)

Recreate the same infrastructure under the owner's accounts by running the bootstrap script from this repo (see [Bootstrap first](#bootstrap-first-recommended) and the pasteable handoff block). The manual console checklist is:

1. Cloudflare: complete the R2 subscription checkout, create bucket `legends-rise-sheets`, claim a `workers.dev` subdomain.
2. Turso: create DB `legends-rise`, apply `schema.sql`, capture the DB URL and DB token.
3. Google Cloud: OAuth Web client `Legends Rise Web` with redirect URIs `https://<site>/api/auth/callback/google` and `http://localhost:5173/api/auth/callback/google`, then Publish the app.
4. Worker: run bootstrap (or deploy `legends-rise-api` with `--var BETTER_AUTH_URL`/`APP_ORIGIN` set to the site origin, then set all 5 secrets via stdin).
5. Netlify: set the `/api/*` redirect target to the owner's Worker URL (before `/*`), deploy, and verify `https://<site>/api/health` plus Google sign-in through the site.

## Security notes

- Opaque status policy: 404 `{"error":"not_found"}` is identical for unknown/private/foreign/malformed ids; 401 `{"error":"unauthorized"}` only for missing sessions; no 403 anywhere.
- Secrets are never committed; `.dev.vars`, `.dev/`, `.wrangler/` are gitignored. The bootstrap script reads `.dev.vars` without evaluating it, requires mode `0600` and gitignored status, disables shell tracing (`set +x`) around secret handling, suppresses raw CLI output for token creation/`secret put`, uploads secret values only via stdin, and never prints or passes them in argv. Env updates are appended under existing `0600` permissions (no plaintext temp file). It syncs only `TURSO_DATABASE_URL`/`TURSO_AUTH_TOKEN` into the env file.
- Test seam must stay disabled in production (`ENABLE_TEST_AUTH="0"` in `wrangler.jsonc`; bootstrap preflight rejects any other value).
