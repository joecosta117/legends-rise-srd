# Legends Rise API Worker

`legends-rise-api` is the Cloudflare Worker backing signed-in character sheets: Hono routing, Effect v4 services, BetterAuth (Google OAuth), Turso (libSQL) for accounts, sheet ownership and access, and R2 for draft JSON plus separately stored portrait art. The SPA stays on Netlify and reaches the Worker through a same-origin `/api/*` proxy (repo-owner rule still pending; see [Deploy and Netlify proxy](#deploy-and-netlify-proxy)).

The browser talks only to relative `/api/*` paths on the Netlify origin. Every app mutation also sends `X-Account-Id` with the signed-in account ID; the Worker rejects missing or stale headers with the same opaque `401 {"error":"unauthorized"}`.

## Bootstrap first (recommended)

`worker/scripts/bootstrap.sh` provisions the user-owned pieces idempotently and safely. Run it from anywhere (paths resolve from the script location):

```sh
# 1. Read-only verification and plan; makes no live changes and does not touch localhost:5173
SITE_URL=https://<site>.netlify.app bash worker/scripts/bootstrap.sh --dry-run

# 2. Provision R2 + Turso + schema and upload/verify secrets; does NOT deploy by default
SITE_URL=https://<site>.netlify.app bash worker/scripts/bootstrap.sh

# 3. Manual explicit deploy when ready (choose one)
(cd worker && wrangler deploy --var BETTER_AUTH_URL:https://<site>.netlify.app --var APP_ORIGIN:https://<site>.netlify.app)
SITE_URL=https://<site>.netlify.app bash worker/scripts/bootstrap.sh --deploy
```

Flags: `--dry-run`, `--env-file PATH` (default `worker/.dev.vars`; must exist, be gitignored, untracked and have mode `0600`), `--site-url URL` (or `SITE_URL`), `--force-secrets`, `--deploy`. `--deploy` is the only way the script deploys; without it the script stops after provisioning and secret upload and prints the exact manual `wrangler deploy` command. Relative `--env-file` paths resolve from your current directory.

What the script does, in order:

1. **Preflight**: Node >= 22.19, `wrangler` and `turso` presence, login via `wrangler whoami` and `turso auth whoami`, env file is gitignored and `0600`, site URL is an HTTPS origin (not localhost/workers.dev), Worker config/schema exist, `ENABLE_TEST_AUTH` is `"0"` and the R2 binding is `legends-rise-sheets`.
2. **R2**: lists buckets; creates `legends-rise-sheets` if missing (with subscription guidance on failure).
3. **Turso**: lists databases; creates `legends-rise` if missing (default libSQL, no `--tursodb`); reads the URL with `turso db show legends-rise --url`; reuses a compatible existing `TURSO_AUTH_TOKEN` (env URL matches `legends-rise`), or creates a fresh token (output captured internally, never forwarded) and appends it to the env file under `0600`. If `TURSO_DATABASE_URL` points at a different **remote** database while `TURSO_AUTH_TOKEN` is set, it fails closed and asks for a separate gitignored `0600` env file instead of retargeting. Only `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` are synced; `BETTER_AUTH_URL`, `APP_ORIGIN`, and `ENABLE_TEST_AUTH` are left untouched.
4. **Schema**: applies `worker/schema.sql` via `turso db shell` and verifies exactly 7 tables and 6 indexes: tables `account, rate_limit, session, sheet, sheet_access, user, verification`; indexes `account_user_id, session_user_id, sheet_access_claimed_by, sheet_access_email, sheet_owner, verification_identifier`. App tables are only `sheet(id, owner_id, share_id, public)` and `sheet_access(sheet_id, email, claimed_by)` plus BetterAuth tables.
5. **Secrets before first deploy**: lists Worker secret names and puts only missing secrets (or all five with `--force-secrets`) via each secret's stdin. If the Worker does not exist yet, all five are uploaded before the first deploy. Values are never printed, logged, or placed in argv.
6. **Deploy (explicit only)**: only with `--deploy`, runs `wrangler deploy --var BETTER_AUTH_URL:$SITE --var APP_ORIGIN:$SITE` (these override the `REPLACE-ME` values in `wrangler.jsonc`; no config edit needed). Without `--deploy`, prints the manual deploy command and skips deployment/verification. `BETTER_AUTH_URL`/`APP_ORIGIN` in `worker/.dev.vars` are not changed, so localhost stays the effective local dev/test origin.
7. **Verify (after `--deploy`)**: `GET $WORKER_URL/api/health` -> `200 {"ok":true}`, `GET $WORKER_URL/api/sheets` signed out -> `401 {"error":"unauthorized"}`, `GET $WORKER_URL/api/share/AAAAAAAAAAAA` signed out -> `404 {"error":"not_found"}`.
8. **Print**: Worker URL, version/rollback hints, and the exact Netlify `[[redirects]]` snippet. Netlify proxy activation remains pending with the repo owner.

Dry-run only performs read-only verification (lists/read-only queries) and prints what would change. It never creates resources, writes the env file, deploys, uploads secrets, or disturbs a local `localhost:5173` dev server.

Failure/recovery behavior:

- Deploy failure leaves the previous deployment active (if the Worker existed); already-uploaded secrets are preserved. Fix the error and rerun or deploy manually (schema/R2/Turso/secret steps are idempotent).
- Secret upload failure stops immediately; already-uploaded secrets are preserved. Rerun the script to upload only missing secret names.
- Verification failure after deploy: inspect `wrangler deployments list`, `wrangler versions view <version-id>`, or `wrangler tail`, then roll back with `wrangler rollback <version-id>`.

### Manual prerequisites (one time, in your own accounts)

Do these console steps first; the bootstrap script cannot create subscriptions, OAuth clients, or claim your `workers.dev` subdomain. Exact console paths and fields are in `docs/setup-runbook.md` Phase A.

1. **Site URL from the repo owner** (`https://<site>.netlify.app`; do not guess the site name). It is the origin for `BETTER_AUTH_URL`/`APP_ORIGIN` and Google's redirect URI (runbook A1).
2. **Cloudflare + R2 subscription checkout**: sign up/log in at https://dash.cloudflare.com (Free plan). Open **Storage & databases -> R2 -> Overview** and complete the **R2 subscription checkout** (payment method required even on the free tier; stay on **Standard** storage class; Infrequent Access has no free tier). Claim your `workers.dev` subdomain via **Workers & Pages -> Change** (next to "Your subdomain"); the Worker URL is `https://legends-rise-api.<that-name>.workers.dev`. Do not deploy a placeholder Worker (runbook A3).
3. **Turso**: `turso auth signup` (new) or `turso auth login` (GitHub OAuth; free plan, no card). Bootstrap creates libSQL DB `legends-rise`; the DB token is `turso db tokens create`, **not** `turso auth token` (runbook A4).
4. **Google Cloud OAuth client** (needs the site URL; runbook A5):
   - Create a project at https://console.cloud.google.com/projectcreate. Open **Google Auth Platform** (former "OAuth consent screen") -> **Get started**: App name `Legends Rise`; support/contact = your email; **Audience: External** (not "Personal"); agree -> Create.
   - **Data Access**: confirm `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile` are listed; save.
   - **Audience**: Add yourself under Test users while testing. **Publish app** -> confirm before friends sign in. Basic sign-in scopes can work for unlisted users even in Testing, but use test users for reliable access; no verification or "unverified app" warning is needed for these scopes and no 7-day re-auth rule applies (no offline access).
   - **Clients -> Create client**: Application type **Web application**; Name `Legends Rise Web`; Authorized JavaScript origins empty (server-side code flow); **Authorized redirect URIs** (exact, add both): `https://<site>/api/auth/callback/google` and `http://localhost:5173/api/auth/callback/google`. Copy the Client ID (`...apps.googleusercontent.com`) and Client secret (`GOCSPX-...`) immediately (shown only at creation; rotate later with "Add secret"). Redirect-URI edits can take minutes to hours.
5. **Local tools + env file** (runbook A2/A6):
   ```sh
   nvm use 24 && nvm alias default 24       # Node >= 22.19 required by wrangler 4.x
   node -v
   npm install -g wrangler                  # verify: wrangler --version
   # Turso CLI (macOS): brew install tursodatabase/tap/turso   (or: brew upgrade turso)
   turso --version                          # verify: turso auth whoami
   npm --prefix worker install
   wrangler login && wrangler whoami
   turso auth login && turso auth whoami
   cp worker/.dev.vars.example worker/.dev.vars
   chmod 600 worker/.dev.vars
   ```
   Fill `worker/.dev.vars` (`BETTER_AUTH_SECRET` from `openssl rand -base64 32`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) with your editor or a secret prompt; never commit it, paste it into chat, or pass values on a command line. `TURSO_DATABASE_URL`/`TURSO_AUTH_TOKEN` may start empty—the script syncs them to production `legends-rise`, so the file then points at production Turso; for local `turso dev` keep a separate ignored file or restore the local URL/token afterward. Check `git check-ignore worker/.dev.vars` and mode `0600`.

### Pasteable owner-agent handoff

Paste this to an agent working in a checkout of this repo (the owner supplies secret values through the local file/prompts; never paste secrets into chat):

```text
You are helping the Legends Rise repo owner provision and verify their own backend infrastructure.
Do not ask for secrets in chat and never print, log, echo, or pass secret values as command-line arguments. Work from the repo root.

1. Preconditions and CLIs (Node >= 22.19):
   - nvm use 24; node -v
   - npm install -g wrangler; wrangler --version
   - Ensure Turso CLI is installed (macOS: brew install tursodatabase/tap/turso, or brew upgrade turso); turso --version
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

6. Real provisioning and secrets (no deploy by default):
   - SITE_URL=https://<site> bash worker/scripts/bootstrap.sh
   - It lists/creates R2 bucket legends-rise-sheets, lists/creates Turso DB legends-rise, syncs TURSO_DATABASE_URL/TURSO_AUTH_TOKEN into the 0600 env file, applies worker/schema.sql (7 tables / 6 indexes: sheet, sheet_access plus BetterAuth tables), and uploads missing secrets (or all with --force-secrets) via stdin BEFORE any deploy.

7. Explicit deploy when ready (manual only):
   - (cd worker && wrangler deploy --var BETTER_AUTH_URL:https://<site> --var APP_ORIGIN:https://<site>)
   - Or pass --deploy to bootstrap: SITE_URL=https://<site> bash worker/scripts/bootstrap.sh --deploy
   - The script only deploys with --deploy; local env values stay on localhost for local dev/tests.

8. Verify after deploy (replace <worker-url> with the printed URL):
   - curl -i <worker-url>/api/health                         # 200 {"ok":true}
   - curl -i <worker-url>/api/sheets                         # 401 {"error":"unauthorized"}
   - curl -i <worker-url>/api/share/AAAAAAAAAAAA             # 404 {"error":"not_found"}
   - Schema check:
     turso db shell legends-rise "SELECT type, name FROM sqlite_master WHERE type IN ('table','index') AND name NOT LIKE 'sqlite_%' ORDER BY type, name;"
     Expect 7 tables (account, rate_limit, session, sheet, sheet_access, user, verification) and 6 indexes (account_user_id, session_user_id, sheet_access_claimed_by, sheet_access_email, sheet_owner, verification_identifier).
   - Secret names only: (cd worker && wrangler secret list --format json) shows BETTER_AUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, TURSO_DATABASE_URL, TURSO_AUTH_TOKEN; it never shows values.

9. Repo-owner Netlify coordination (pending):
   - Ask the repo owner to add this rule ABOVE [[redirects]] "/* -> /index.html" in netlify.toml, then merge/deploy:
       [[redirects]]
         from = "/api/*"
         to = "<worker-url>/api/:splat"
         status = 200
         force = true
   - Verify through the site: curl -i https://<site>/api/health returns 200 {"ok":true}; https://<site>/ still serves the app; signed-out /api/sheets is 401 and /api/share/AAAAAAAAAAAA is 404.

10. Google sign-in smoke test:
   - Open https://<site>/ in a browser, click Sign in with Google, complete consent, and confirm the callback reaches https://<site>/api/auth/callback/google and returns signed in. Sign out and confirm signed-out behavior above.

11. Contract and integration tests (from repo root; isolated by default):
   - npm --prefix worker run test:worker
   - npm --prefix worker run check:api   # compatibility wrapper; same isolated suite by default
   - npm run test:integration            # in-process real frontend -> Worker suite; no credentials

If any step fails: do not use --force-secrets blindly and do not paste secrets. For deploy issues use (cd worker && wrangler deployments list), (cd worker && wrangler versions view <version-id>), and wrangler rollback <version-id>; for partial secret uploads rerun the bootstrap (it uploads only missing names). If bootstrap refuses a remote TURSO_DATABASE_URL with TURSO_AUTH_TOKEN set, use a separate gitignored 0600 env file with --env-file instead of mixing local and prod Turso settings.
```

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
- `scripts/bootstrap.sh` — idempotent provisioning/secrets script (`--dry-run` first; deploy only with `--deploy` or manually).
- `scripts/check-api.mjs` — compatibility wrapper for the contract suite (isolated by default; legacy `BASE_URL` live target).
- `test/*.test.mjs`, `test/helpers/harness.mjs` — isolated contract suite and temp Turso/Wrangler harness.
- `test/helpers/node-integration.mjs`, `node-memory-r2.mjs`, `node-cloudflare-workers.mjs`, `node-libsql.mjs` — shared in-process helpers for `tests/integration/**`.

## Environment

Non-secret vars (`wrangler.jsonc` in prod, `.dev.vars` locally):

| Var | Prod value | Purpose |
| --- | --- | --- |
| `BETTER_AUTH_URL` | `https://<site>.netlify.app` | Browser-facing BetterAuth base URL |
| `APP_ORIGIN` | `https://<site>.netlify.app` | Trusted SPA origin |
| `ENABLE_TEST_AUTH` | `"0"` | **Must stay `"0"` in production**; `"1"` enables the email/password test seam for tests/`check-api.mjs` |

Secrets (`wrangler secret put <NAME>`; never commit or paste into chat):

| Secret | Source (see `docs/setup-runbook.md`) |
| --- | --- |
| `BETTER_AUTH_SECRET` | Generate once: `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` | Google Cloud OAuth Web client (`docs/setup-runbook.md` A5) |
| `GOOGLE_CLIENT_SECRET` | Same OAuth client (secret shown at creation; rotate via "Add secret") |
| `TURSO_DATABASE_URL` | `turso db show legends-rise --url` (runbook A4) |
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
#    (http://localhost:5173 in dev, served through the Vite /api proxy). Local dev/test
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
npm run dev   # SPA on http://localhost:5173; Vite proxies /api to localhost:8787

# 6. Optional legacy live-target contract check against the running Worker above
#    (requires ENABLE_TEST_AUTH=1 on that Worker and its configured local DB)
BASE_URL=http://127.0.0.1:8787 npm --prefix worker run check:api
```

`test:worker` runs the `node:test` suite. Each test harness starts its own isolated `turso dev` + `wrangler dev` on ephemeral ports with a throwaway temp DB/config/`.dev.vars`, applies `schema.sql`, and shuts its child processes down afterwards, so it does not disturb a running local stack or `worker/.dev.vars`. It requires Node ≥22.19, the `turso` CLI and worker dependencies.

`check-api.mjs` (directly or via `npm --prefix worker run check:api`) defaults to the same isolated suite. Setting `BASE_URL` selects the legacy live-target mode: it talks to an already-running worker with `ENABLE_TEST_AUTH=1`, uses per-run random test accounts and sheet UUIDs (no database reset needed), sends `Origin: http://localhost:5173` unless `WORKER_TEST_EXTERNAL_ORIGIN` overrides it, and never starts or stops server processes. See the script's `--help` for exact usage.

## Integration CI check

The `Validate` workflow's `integration` job runs on Node 24 and `ubuntu-24.04`, installs root and worker dependencies with `npm ci`, and runs `npm run test:integration`. The suite dispatches `Request` objects directly to the real Worker Hono/Effect/auth/repo stack in Node, applies the same `schema.sql` to a temporary file through the shared Node libSQL helper, and uses an in-memory R2 binding. It needs no HTTP listener, daemon, or Cloudflare, Turso, Google, or Netlify credentials.

Local equivalent (from the repository root; prerequisites: Node 24 and npm):

```sh
npm ci
npm --prefix worker ci
npm run test:integration
```

The job covers real frontend persistence through `src/character/api.ts`, local drafts/copies, the `useHeroSave` hook, and Worker API behavior against the in-process Worker, temporary libSQL database, and in-memory R2 binding: manual hook save acknowledgement, last-write-wins updates, stale-account rejection, invite/verified-claim/revoke, opt-in repeat local copy, delete, 1 MiB cap, and portrait refs/authorized art routes. The default Worker contract harness (`test:worker`/`check:api`, above) is unchanged: it still uses workerd via `wrangler dev`, a local Turso HTTP server for libSQL compatibility, and real local R2 simulation. The integration job does not perform live Google OAuth sign-in, contact the deployed Worker, Cloudflare, Turso, R2, or Netlify, or deploy anything.

## Deploy and Netlify proxy

Provision and upload secrets first with `worker/scripts/bootstrap.sh` (no deploy by default), then deploy explicitly: either run `(cd worker && wrangler deploy --var BETTER_AUTH_URL:$SITE --var APP_ORIGIN:$SITE)` or rerun bootstrap with `--deploy`. Secrets are uploaded/verified before the first deploy. Manual deploy fallback details (schema apply/verify, secrets via stdin, direct Worker curl checks, recovery) and the repo-owner Netlify `/api/*` rule, site-origin verification and Google sign-in smoke test are in [docs/setup-runbook.md](../docs/setup-runbook.md) sections B1 and B2. The proxy rule remains commented in `netlify.toml` and pending repo-owner activation and verification; it has not been probed in production from this branch. Unique post-deploy operations are below.

## Operations

- **Backup/restore one sheet:** the R2 object at `sheets/<ownerId>/<sheetId>.json` in bucket `legends-rise-sheets` is the raw `HeroDraft` JSON; use `wrangler r2 object get` / `put` against that key. Portrait art objects are separate at `art/<ownerId>/<sheetId>/<version>`; copy or restore them with the draft refs that name them.
- **Rotate secrets:** update `worker/.dev.vars` (mode `0600`) and rerun `bootstrap.sh --force-secrets` to re-upload all five via stdin, or `wrangler secret put <NAME>` for a single value via stdin. `TURSO_AUTH_TOKEN` comes from `turso db tokens create legends-rise`; rotate a Google client secret via "Add secret" then disable the old one. Rotating `BETTER_AUTH_SECRET` invalidates existing sessions.

## Handoff to the repo owner (fast follow)

Recreate the same infrastructure under the owner's accounts by running [Bootstrap first](#bootstrap-first-recommended) and using the [pasteable owner-agent handoff](#pasteable-owner-agent-handoff). The manual console checklist is in `docs/setup-runbook.md` Phase A; manual deploy/Netlify checks are in runbook B1/B2. Netlify proxy activation is still pending.

## Security notes

- Opaque sheet/share status policy: on sheet/share routes, 404 `{"error":"not_found"}` is identical for unknown/private/foreign/malformed ids and 401 `{"error":"unauthorized"}` is only for missing sessions or missing/mismatched `X-Account-Id` on mutations; no sheet/share route returns 403. BetterAuth owns `/api/auth/*` responses.
- Invites are normalized lowercase emails stored as pending rows in `sheet_access`; only a signed-in account with a verified email claims them (`claimed_by` becomes the account ID), and revoking by email removes pending or claimed access. Share reads always return `canEdit: false` (even for the owner), clear backstory and campaign notes, empty planning notes (`notes`) to `{}`, and remove adjustment notes (`adjustments.notes`).
- Secrets are never committed; `.dev.vars`, `.dev/`, `.wrangler/` are gitignored. The bootstrap script reads `.dev.vars` without evaluating it, requires mode `0600` and gitignored status, disables shell tracing (`set +x`) around secret handling, suppresses raw CLI output for token creation/`secret put`, uploads secret values only via stdin, and never prints or passes them in argv. Env updates are appended under existing `0600` permissions (no plaintext temp file). It syncs only `TURSO_DATABASE_URL`/`TURSO_AUTH_TOKEN` into the env file and never changes localhost dev vars.
- Test seam must stay disabled in production (`ENABLE_TEST_AUTH="0"` in `wrangler.jsonc`; bootstrap preflight rejects any other value).
