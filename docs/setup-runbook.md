# Setup runbook: Legends Rise cloud backend (user-owned infrastructure)

Reference: `worker/README.md` (Worker reference, bootstrap details, local dev and pasteable owner-agent handoff). **All new infrastructure is provisioned by the user, in the user's own accounts**: Cloudflare (Worker + R2), Turso (DB), Google Cloud (OAuth client). **Netlify already exists and belongs to the repo owner**; it is the one owner-coordinated item (the `/api/*` proxy). The proxy is still pending: `netlify.toml` has the rule only as a comment (not enabled by this branch), so the owner must enable and verify it in production (B2). The owner's own copy of this infrastructure is a fast-follow: the same `worker/scripts/bootstrap.sh` and pasteable handoff in `worker/README.md` recreate it under the owner's accounts.

## Fixed names (use exactly these)

| Thing | Value |
|---|---|
| Worker | `legends-rise-api` -> `https://legends-rise-api.<your-workers-subdomain>.workers.dev` |
| R2 bucket | `legends-rise-sheets` (binding `BUCKET`, set by us in `wrangler.jsonc`) |
| Turso DB | `legends-rise` (optional dev copy: `legends-rise-dev`) |
| Google OAuth client | `Legends Rise Web` (type: Web application) |
| Worker vars (non-secret) | `BETTER_AUTH_URL` = `APP_ORIGIN` = `https://<site>.netlify.app` on explicit deploy; local dev/tests stay on `http://localhost:5173` |
| Worker secrets | `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` |
| App tables | `sheet(id, owner_id, share_id, public)` and `sheet_access(sheet_id, email, claimed_by)` plus BetterAuth tables |
| R2 objects | sheet draft at deterministic `sheets/<ownerId>/<sheetId>.json`; portrait art separately at `art/<ownerId>/<sheetId>/<version>` |

## Before you start

- You need: macOS terminal, a browser, a **payment card for Cloudflare R2** (free tier still requires enabling the R2 subscription), and the **Netlify production URL** from the repo owner (step A1).
- Active time: ~30-45 min once the Netlify URL is in hand, including the manual console steps (A1-A5). The remaining provisioning/secrets are automated by `worker/scripts/bootstrap.sh` (~5 min once CLIs are installed and logged in). Deploy is explicit: run the printed manual `wrangler deploy` command or pass `--deploy`.
- Secret handling: never paste secrets into chat, issues, commits, or command-line arguments. Keep values in local gitignored `worker/.dev.vars` (mode `0600`) or type them at a `wrangler secret put` prompt. See "What to hand back and how".

## Bootstrap script (recommended)

`worker/scripts/bootstrap.sh` is idempotent and runnable from anywhere:

```sh
# Read-only verification and plan (no live mutations, no localhost:5173 disturbance)
SITE_URL=https://<site>.netlify.app bash worker/scripts/bootstrap.sh --dry-run

# Provision R2 + Turso + schema and upload/verify secrets (no deploy by default)
SITE_URL=https://<site>.netlify.app bash worker/scripts/bootstrap.sh

# Explicit deploy when ready (choose one)
(cd worker && wrangler deploy --var BETTER_AUTH_URL:https://<site>.netlify.app --var APP_ORIGIN:https://<site>.netlify.app)
SITE_URL=https://<site>.netlify.app bash worker/scripts/bootstrap.sh --deploy
```

Options: `--dry-run`; `--env-file PATH` (default `worker/.dev.vars`, must exist, be gitignored, untracked and mode `0600`; relative paths resolve from the current directory); `--site-url URL` or `SITE_URL`; `--force-secrets` (re-upload all 5 secrets; default uploads only missing names); `--deploy` (manual explicit deploy opt-in; without it the script never deploys).

Step-by-step behavior, failure/recovery details and the full safety notes are in [worker/README.md](../worker/README.md#bootstrap-first-recommended). In short: preflight checks Node ≥22.19, CLIs/logins, env-file permissions, HTTPS site URL (not localhost/workers.dev), config (`ENABLE_TEST_AUTH="0"`, R2 bucket binding), creates R2 bucket `legends-rise-sheets` and Turso DB `legends-rise` (libSQL, no `--tursodb`), syncs only `TURSO_DATABASE_URL`/`TURSO_AUTH_TOKEN` into the `0600` env file (fails closed if a remote URL/token conflict would retarget another DB; use a separate gitignored `--env-file`), applies `worker/schema.sql` and verifies 7 tables / 6 indexes (`sheet`, `sheet_access` plus BetterAuth tables), uploads/verifies missing (or all five with `--force-secrets`) secrets via stdin **before any deploy** (assuming all five missing when the Worker does not exist yet), and only with `--deploy` runs `wrangler deploy --var BETTER_AUTH_URL:$SITE --var APP_ORIGIN:$SITE` and verifies direct health/401/404. It prints the Worker URL, rollback hints, manual deploy command when skipped, and the Netlify redirect snippet. Local `.dev.vars` values (`BETTER_AUTH_URL`/`APP_ORIGIN` on `http://localhost:5173`) are left untouched so localhost remains the effective local dev/test deploy.

Safety: the dotenv parser never evaluates/sources the file; secret values are never printed, logged, or passed in argv (`set +x`, suppressed CLI output for token creation/`secret put`, stdin only, append under `0600` with no plaintext temp file). It leaves `BETTER_AUTH_URL`, `APP_ORIGIN` and `ENABLE_TEST_AUTH` untouched and ignores them for deploy vars. Dry-run is read-only (no provisioning, env write, deploy, secret upload or `localhost:5173` disturbance); R2 errors print subscription/workers.dev guidance. Recovery: a failed deploy keeps the previous deployment active; a partial secret upload preserves uploaded names and rerun fills only missing ones; inspect failures with `wrangler deployments list`/`wrangler versions view <version-id>`/`wrangler tail` and roll back with `wrangler rollback <version-id>`.

## Phase A - manual console and local prep

### A1. Ask the repo owner for the Netlify production URL - 1 min (+ wait)

Message: "What is the exact production URL of the Legends Rise Netlify site (`https://<name>.netlify.app`), and is it connected to GitHub `main` with build `npm run build`, publish dir `dist`?"

Why: that origin is BetterAuth's `baseURL` and the origin in the Google redirect URI. Do **not** try to guess the site name - it is not derived from the repo name and the repo contains no site name (verified: probe of `legends-rise-srd.netlify.app` etc. returns 404).

End up with: the exact URL string. Verify: nothing to run.

### A2. Local machine prep (Node >= 22.19 + CLIs) - 5 min

Node ≥22.19 is required by wrangler 4.x; the repo build and content checks were verified on Node 24. nvm users:

```sh
nvm use 24 && nvm alias default 24   # wrangler 4.x requires Node >= 22.19
node -v                              # expect v24.x
npm install -g wrangler              # installs into the Node 24 nvm prefix; no sudo
wrangler --version                   # expect 4.x (4.177.x at time of writing)
# Turso CLI: brew install tursodatabase/tap/turso   (or: brew upgrade turso)
turso version                        # expect v1.x
npm --prefix worker install          # worker dependencies (wrangler + runtime deps)
```

macOS notes: `nvm use` affects only the current shell; the default alias fixes new login shells. nvm is loaded from `~/.zprofile` - if an IDE/non-login shell still shows an older Node, add the nvm snippet to `~/.zshrc` too. `npm` globals installed under an older Node are not visible under Node 24 (use `npx` or reinstall per version). Do not install `node@22` via Homebrew - nvm shadows it.

End up with: Node >= 22.19 active, wrangler 4.x, turso CLI, `worker/node_modules` installed. Verify: `node -v`, `wrangler --version`, `turso version`.

### A3. Cloudflare (account, R2 bucket, workers.dev subdomain, login) - 10-15 min

1. Sign up / log in at https://dash.cloudflare.com (Free plan; no card needed for Workers itself; Free limits that matter: 100k req/day, 10 ms CPU, 128 MB, 50 subrequests).
2. **Enable R2 (exact checkout)**: Dashboard -> **Storage & databases -> R2 -> Overview** -> complete the **R2 subscription checkout**. R2 requires a payment method even on the free tier (metered: 10 GB-month storage, 1M Class A + 10M Class B ops/month, egress free; overage is billed but negligible for this app; budget alerts do not cap spend). Stay on **Standard** storage class (Infrequent Access has no free tier).
3. CLI login: `wrangler login` (browser OAuth), then `wrangler whoami` - prints email, account name and **Account ID**. The bootstrap script verifies this via `wrangler whoami` and exits with guidance if you are not logged in.
4. **Claim your `workers.dev` subdomain now**: Dashboard -> **Workers & Pages -> Change** (next to "Your subdomain") -> choose a name. Your Worker URL will be `https://legends-rise-api.<that-name>.workers.dev`. Do not deploy a placeholder Worker; bootstrap prepares resources/secrets and deploys only with explicit `--deploy` or the manual command after the code exists.
5. Bucket creation is idempotent in bootstrap (`wrangler r2 bucket list` then create `legends-rise-sheets` if missing). Manual fallback: `wrangler r2 bucket create legends-rise-sheets --no-update-config --no-use-remote` (decline any prompt to edit config; the binding is already in `worker/wrangler.jsonc`). If creation fails/asks to subscribe, the R2 subscription (step 2) is not enabled.

End up with: R2 bucket `legends-rise-sheets`, registered workers.dev subdomain, working `wrangler whoami`. Verify: `wrangler r2 bucket list` shows `legends-rise-sheets`; `wrangler whoami` shows your account.

### A4. Turso (DB + URL + DB token) - 5-8 min

1. `turso auth signup` (new) or `turso auth login` - opens the browser for GitHub OAuth. Free plan, personal org; no card, no billing setup. CLI login expires after ~1 week; just re-run `turso auth login`. The bootstrap script verifies this via `turso auth whoami`.
2. `turso db create legends-rise` - do **not** pass `--tursodb` (that is the new Rust engine; the default libSQL database is what the Worker uses). Bootstrap does this idempotently (with `--wait`).
3. `turso db show legends-rise --url` -> prints `libsql://legends-rise-<org>.turso.io`. Non-secret; record it. Bootstrap syncs this into `TURSO_DATABASE_URL` in the env file.
4. `turso db tokens create legends-rise` -> prints one JWT (`eyJ...`): the **DB token** (full access to that DB, never expires by default). It is NOT `turso auth token` (that is the platform login token, cannot run SQL - never put it in `TURSO_AUTH_TOKEN`). Bootstrap reuses a compatible existing `TURSO_AUTH_TOKEN` (env URL matches `legends-rise`), or captures a new token into the env file with mode `0600`; a remote URL for a different DB with a token present fails closed and asks for a separate ignored `0600` env file.
5. Schema is applied by bootstrap later (`turso db shell legends-rise < worker/schema.sql`) and verified (7 tables / 6 indexes: `account, rate_limit, session, sheet, sheet_access, user, verification` and `account_user_id, session_user_id, sheet_access_claimed_by, sheet_access_email, sheet_owner, verification_identifier`). Manual fallback is the same command; app tables are only `sheet(id, owner_id, share_id, public)` and `sheet_access(sheet_id, email, claimed_by)` plus BetterAuth tables.

End up with: DB `legends-rise`, its URL, one DB auth token. Free tier: 100 DBs, 5 GB, 500M rows read + 10M rows written /mo, 1-day PITR; exceeding a quota blocks queries (no surprise bill). Verify: `turso db list`; `turso db show legends-rise --url`.

### A5. Google Cloud OAuth client - 10-15 min (needs A1's URL)

1. https://console.cloud.google.com/projectcreate -> Project name `Legends Rise Auth`, Location "No organization" -> Create -> select the project. No billing needed.
2. Menu -> **Google Auth Platform** (former "OAuth consent screen"; `APIs & Services -> OAuth consent screen` lands here) -> **Get started**: App name `Legends Rise`; User support email and Contact = your email; **Audience: External** (not "Personal" - Personal is limited to the single creator account); agree -> Create.
3. **Data Access**: confirm `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile` are listed (all non-sensitive); save.
4. **Audience**: Publishing status starts as **Testing**. Add yourself under Test users (cap 100). Basic sign-in scopes can work for unlisted users even in Testing (Sign in with Google exception), but use test users for reliable access and see step 6.
5. **Clients -> Create client**: Application type **Web application**; Name `Legends Rise Web`; Authorized JavaScript origins: leave empty (server-side code flow, no Google JS SDK). **Authorized redirect URIs** (exact, add both):
   - `https://<site>.netlify.app/api/auth/callback/google`
   - `http://localhost:5173/api/auth/callback/google`
   Create -> copy the **Client ID** (`1234567890-xxxx.apps.googleusercontent.com`) and **Client secret** (`GOCSPX-...`) immediately - Google shows the full secret only at creation; later it shows only the last 4 chars. Rotation = Clients -> your client -> "Add secret" (new secret works alongside old; then disable/delete old). Redirect-URI edits can take minutes to hours to take effect.
6. **Publish**: Audience -> **Publish app** -> confirm. No verification is needed for `openid email profile` and no "unverified app" warning is shown for these scopes. You can stay in Testing while testing alone (basic sign-in scopes may still work for unlisted users), but publish before friends sign in; the 7-day test-user re-auth rule does not apply here (no offline access requested).

End up with: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, both redirect URIs registered, app published. Verify: the client page lists two redirect URIs; Audience shows "In production".

### A6. Create the protected env file - 2 min

```sh
cp worker/.dev.vars.example worker/.dev.vars
chmod 600 worker/.dev.vars
git check-ignore worker/.dev.vars   # must print the path (ignored + untracked)
```

Edit `worker/.dev.vars` locally (editor or secret prompt; never commit/paste values):
- `BETTER_AUTH_SECRET` = `openssl rand -base64 32`
- `GOOGLE_CLIENT_ID` = Client ID from A5
- `GOOGLE_CLIENT_SECRET` = Client secret from A5
- `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`: may be left empty/local; the bootstrap script syncs them to the production `legends-rise` DB. If this file already has a different remote `TURSO_DATABASE_URL` plus a token, bootstrap fails closed and asks for a separate gitignored `0600` env file (e.g. `worker/.dev/bootstrap.env` with `--env-file`) rather than retargeting; clear both fields if the file is only for local dev. It does **not** change `BETTER_AUTH_URL`, `APP_ORIGIN`, or `ENABLE_TEST_AUTH` (so local `http://localhost:5173` values remain for local dev unless you point the file at production Turso; keep a separate ignored file/restore local URL+token for `turso dev` if needed).
- Production vars are passed on the explicit deploy command (`--var BETTER_AUTH_URL:$SITE --var APP_ORIGIN:$SITE`); `ENABLE_TEST_AUTH` stays `"0"` in `wrangler.jsonc`.

End up with: gitignored `worker/.dev.vars` mode `0600` containing the five secret values. Verify: `stat -f '%Lp' worker/.dev.vars` prints `600`.

## Phase B - bootstrap/provision, deploy and verification

Implemented pieces: `worker/wrangler.jsonc` (`legends-rise-api`, `nodejs_compat`, R2 binding `BUCKET` -> `legends-rise-sheets`, vars `BETTER_AUTH_URL`/`APP_ORIGIN`/`ENABLE_TEST_AUTH="0"`), `worker/schema.sql`, `worker/scripts/bootstrap.sh`, the isolated contract suite in `worker/test/` plus `worker/scripts/check-api.mjs`, and the frontend/worker code (layout in [worker/README.md](../worker/README.md#layout)). `.gitignore` includes `.dev.vars`, `.wrangler/` and `.dev/`.

### B1. Provision, upload secrets, then explicit manual deploy (~5 min)

```sh
# From repo root or anywhere; dry run is read-only verification/plan
SITE_URL=https://<site>.netlify.app bash worker/scripts/bootstrap.sh --dry-run

# Provision R2 + Turso + schema and upload/verify secrets (NO deploy by default)
SITE_URL=https://<site>.netlify.app bash worker/scripts/bootstrap.sh

# Explicit manual deploy when ready
(cd worker && wrangler deploy --var BETTER_AUTH_URL:https://<site>.netlify.app --var APP_ORIGIN:https://<site>.netlify.app)
# Or rerun bootstrap with explicit --deploy (secrets are already uploaded before deploy):
SITE_URL=https://<site>.netlify.app bash worker/scripts/bootstrap.sh --deploy
```

Expected results: R2 bucket `legends-rise-sheets`, Turso DB `legends-rise`, schema with 7 tables/6 indexes (`account, rate_limit, session, sheet, sheet_access, user, verification`; `account_user_id, session_user_id, sheet_access_claimed_by, sheet_access_email, sheet_owner, verification_identifier`), all 5 secrets present (names only when listed) uploaded/verified before deploy, and after explicit deploy Worker `https://legends-rise-api.<sub>.workers.dev` plus health `200 {"ok":true}`, signed-out `/api/sheets` `401`, signed-out `/api/share/AAAAAAAAAAAA` `404`. The script prints the Worker URL, version/rollback hints, and the Netlify snippet. Re-running is safe/idempotent. The script deploys only with explicit `--deploy`; without it, deploy manually using the printed command. Local dev/test env vars remain on `http://localhost:5173`/`http://127.0.0.1:8787`; they are not rewritten by bootstrap.

Manual deploy fallback (same order, if not using the script):

1. Apply/verify the schema (`worker/schema.sql`):
   ```sh
   turso db shell legends-rise < worker/schema.sql
   turso db shell legends-rise "SELECT type, name FROM sqlite_master WHERE type IN ('table','index') AND name NOT LIKE 'sqlite_%' ORDER BY type, name;"
   ```
   Expect tables `account, rate_limit, session, sheet, sheet_access, user, verification` (7) and indexes `account_user_id, session_user_id, sheet_access_claimed_by, sheet_access_email, sheet_owner, verification_identifier` (6). App SQL is only `sheet(id, owner_id, share_id, public)` and `sheet_access(sheet_id, email, claimed_by)` plus BetterAuth tables.
2. Upload secrets **before first deploy**: list secret names (`wrangler secret list` prints names only; secrets survive code deploys), then put missing secrets via stdin (or type at the prompt): `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`.
3. Deploy with the site origin for both config vars:
   ```sh
   cd worker
   wrangler deploy --var BETTER_AUTH_URL:https://<site>.netlify.app --var APP_ORIGIN:https://<site>.netlify.app
   ```
4. Verify direct Worker:
   ```sh
   curl -i https://legends-rise-api.<sub>.workers.dev/api/health   # 200 {"ok":true}
   curl -i https://legends-rise-api.<sub>.workers.dev/api/sheets   # 401 {"error":"unauthorized"}
   curl -i https://legends-rise-api.<sub>.workers.dev/api/share/AAAAAAAAAAAA   # 404 {"error":"not_found"}
   ```
5. Recovery: if deploy fails the previous version stays active (`wrangler deployments list`, `wrangler versions view <version-id>`, `wrangler rollback <version-id>`); if a secret upload fails, rerun bootstrap to fill missing names.

### B2. Repo owner Netlify redirect and Google sign-in (pending)

Status: the Netlify `/api/*` proxy rule remains commented in `netlify.toml`, pending repo-owner activation and production verification. This branch does not enable or probe the proxy.

What the repo owner does for Netlify (owner-coordinated only):

- Add (uncomment/insert) the proxy rule in `netlify.toml`, **before** the existing `/* -> /index.html` SPA rule (`netlify.toml` overrides dashboard redirect settings; do not add it in the dashboard):
```toml
[[redirects]]
  from = "/api/*"
  to = "https://legends-rise-api.<sub>.workers.dev/api/:splat"
  status = 200
  force = true
```
- Merge to `main` so it deploys; verify:
  ```sh
  curl -i https://<site>/api/health      # 200 {"ok":true} Worker JSON, not SPA HTML
  curl -s https://<site>/ | head         # app still served
  curl -i https://<site>/api/sheets      # 401 {"error":"unauthorized"} signed out
  curl -i https://<site>/api/share/AAAAAAAAAAAA   # 404 {"error":"not_found"} signed out
  ```
  The browser then sees everything as first-party on the site origin (Netlify forwards cookies both ways; the worker sets no `Domain` attribute; proxy hard limit 26 s timeout; request bodies are buffered; the draft cap is 1 MiB; portrait art cap is 150 KiB).
- **Google sign-in smoke test**: open `https://<site>/`, click **Sign in with Google**, choose the account, complete consent, and confirm the browser returns through `https://<site>/api/auth/callback/google` to the app signed in (session present). Sign out and confirm signed-out owner routes stay `401`, unknown/private share links stay opaque `404`, and invited emails claim only for verified accounts. If login fails with `redirect_uri_mismatch`, register the exact URI from the error (scheme, no trailing slash) and wait minutes-hours; if `access_denied`/testing error, add a test user or Publish the app.
- Owner's own infrastructure is a fast-follow: use the pasteable owner-agent handoff in [worker/README.md](../worker/README.md#pasteable-owner-agent-handoff), which points back to Phase A here for the manual console steps.

### B3. Worker contract suite and in-process integration suite

From the repo root (after `npm --prefix worker install`):

```sh
npm --prefix worker run test:worker   # primary Worker contract suite (isolated harness by default)
npm --prefix worker run check:api     # compatibility wrapper; same isolated suite by default
npm run test:integration              # in-process real frontend -> Worker suite; no listeners/credentials
```

`test:worker` runs `node:test`; each harness starts an isolated `turso dev` + `wrangler dev` on ephemeral ports with a throwaway temp DB/config/`.dev.vars`, applies `schema.sql` and shuts down its own children. It needs Node ≥22.19, the Turso CLI and worker dependencies, and does not disturb `worker/.dev.vars` or a running local stack. `check:api` defaults to the same isolated suite; the legacy live-target form `BASE_URL=http://127.0.0.1:8787 npm --prefix worker run check:api` talks to an already-running worker with `ENABLE_TEST_AUTH=1` (per-run random accounts/sheet ids, no reset required).

`npm run test:integration` dispatches `Request` objects directly to the real Worker stack with a temporary file SQLite DB (same `worker/schema.sql`) and in-memory R2; it covers manual hook save acknowledgement, last-write-wins updates, stale-account mutation guards, invite/verified claim/revoke, opt-in repeat local copies, delete, 1 MiB cap, and portrait refs/authorized art routes. Local dev/test origins remain `http://localhost:5173`/`http://127.0.0.1:8787`. Full local-dev and live-target details: [worker/README.md local dev](../worker/README.md#local-dev-and-contract-checks).

## What to hand back and how

| Value | Secret? | How to hand it over | Needed for |
|---|---|---|---|
| Netlify site URL | no | chat/note | Google redirect URIs, `BETTER_AUTH_URL`/`APP_ORIGIN` |
| Worker URL | no | after deploy (from bootstrap/deploy output) | Netlify redirect target |
| `TURSO_DATABASE_URL` | no | chat or local `.dev.vars` | worker vars + local dev |
| `TURSO_AUTH_TOKEN` (prod) | **yes** | only `wrangler secret put TURSO_AUTH_TOKEN` via stdin/prompt or env file (never chat/argv); bootstrap captures it into `0600` env file | deployed worker |
| `GOOGLE_CLIENT_ID` | no | chat | config |
| `GOOGLE_CLIENT_SECRET` | **yes** | you type it into `wrangler secret put GOOGLE_CLIENT_SECRET` / env file `0600` | prod + local Google sign-in |
| `BETTER_AUTH_SECRET` | **yes** | you generate `openssl rand -base64 32` and type it into `wrangler secret put` / env file `0600`; local dev can use any throwaway value | session signing |

- Minimal values needed locally for build/test (all in gitignored `worker/.dev.vars`): `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, the Netlify site URL, and `TURSO_DATABASE_URL` (or use `turso dev`, which needs no token). We never need your Cloudflare login, Turso login, or Google password.
- Never leaves your account: Cloudflare login/API tokens, the Turso platform token (`turso auth token`), Google account password/2FA. Never paste secrets in chat, issues, or commits. Check `git check-ignore worker/.dev.vars` and mode `0600`.
- Optional clean split: create a second OAuth client `Legends Rise Dev` with only `http://localhost:5173/api/auth/callback/google` and share that secret; keep the prod client's secret for production. Keep local Turso config separate from prod if you need `turso dev`.

## Local dev (after handoff)

- `worker/.dev.vars` (gitignored, mode `0600`):
  `BETTER_AUTH_URL=http://localhost:5173`, `APP_ORIGIN=http://localhost:5173`, `ENABLE_TEST_AUTH=1`, `GOOGLE_CLIENT_ID=...`, `GOOGLE_CLIENT_SECRET=...`, `BETTER_AUTH_SECRET=<any dev string>`, `TURSO_DATABASE_URL=http://127.0.0.1:8080`, `TURSO_AUTH_TOKEN=` (empty). If bootstrap overwrote Turso URL/token for prod, restore these local values or use a separate ignored env file. Local hostnames remain the effective local dev/test origin; only explicit production deploy passes the Netlify vars.
- Turso locally: `turso dev --db-file .dev/legends-rise.db --port 8080` (no login/token), apply schema with `turso db shell http://127.0.0.1:8080 < worker/schema.sql`. For prod-shaped data: `turso db branch legends-rise legends-rise-dev` (needs CLI ≥1.0.18) or `turso db create legends-rise-dev --from-db legends-rise`, then `turso db tokens create legends-rise-dev` -> dev token in `.dev.vars` (never reuse the prod token locally).
- Run `npx wrangler dev` from `worker/` (http://localhost:8787) and `npm run dev` from the repo root (http://localhost:5173); Vite proxies `/api` to 8787.
- Verification commands and isolated-vs-live contract harness details are in [worker/README.md local dev](../worker/README.md#local-dev-and-contract-checks). `npm --prefix worker run test:worker` needs no running local stack; its database state is created per run.

## Troubleshooting quick table

| Symptom | Fix |
|---|---|
| `redirect_uri_mismatch` | Register the exact URI from the error (scheme, port, no trailing slash); wait minutes-hours |
| `access_denied` / "only developer-approved testers" | App still in Testing: add test user or Publish app |
| `invalid_client` | Secret mismatch/disabled: add new secret, update `.dev.vars`/worker secret |
| `wrangler` refuses to start / bootstrap Node error | Node too old (< 22.19): `nvm use 24` |
| bootstrap env-file error | Must be `worker/.dev.vars` (or `--env-file` path), gitignored, untracked, mode `0600` (`chmod 600 ...`) and not still `.dev.vars.example` placeholders |
| bootstrap schema mismatch | Expect 7 tables (`account, rate_limit, session, sheet, sheet_access, user, verification`) and 6 indexes (`account_user_id, session_user_id, sheet_access_claimed_by, sheet_access_email, sheet_owner, verification_identifier`); apply `worker/schema.sql` |
| `wrangler r2 bucket create` fails / asks to subscribe | R2 subscription (A3.2) not enabled: complete the R2 subscription checkout, stay Standard, rerun |
| Google login works on workers.dev but not via the site | `BETTER_AUTH_URL`/redirect URI must be the Netlify origin; `/api/*` rule must sit before `/*`; proxy activation pending (B2) |
| Mutations return `401 unauthorized` while signed in | Send `X-Account-Id` matching the session account ID; a stale tab/account header is rejected intentionally |
| Invite not claimed | Invite email must match a signed-in account's verified email; check `sheet_access.claimed_by` |
| Portrait returns 404 on share | Only public/granted share viewers and the sheet's current `art:<version>` ref are served; re-upload/update the draft ref or rotate share access |
| Secrets mismatch after rerun | Default uploads only missing names; use `--force-secrets` to replace all 5 via stdin |
| Secret upload fails mid-run | Rerun bootstrap (idempotent; already-uploaded secrets preserved); Worker may be partially configured until all 5 are present |
| Stale Turso token / remote URL mismatch | `TURSO_DATABASE_URL` points at a different remote DB while `TURSO_AUTH_TOKEN` is set: use a separate gitignored `0600` env file via `--env-file` (or clear both for local dev) |
| Deploy/verification fails after update | `(cd worker && wrangler deployments list)`, `(cd worker && wrangler versions view <version-id>)`, `(cd worker && wrangler rollback <version-id>)`, check `wrangler tail` |
| Deploy skipped by bootstrap | Deploy is manual explicit only: run the printed `(cd worker && wrangler deploy --var ...)` command or rerun with `--deploy`; secrets are uploaded before deploy |
| Cookie not stored | Use the https site URL; worker must not set a cookie `Domain` attribute |
| Turso query blocked | Free-tier quota hit (resets) - check `turso db show legends-rise` |
