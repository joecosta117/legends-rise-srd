# Setup runbook: Legends Rise cloud backend (user-owned infrastructure)

Companion to `docs/backend-design-proposal.md` (decisions 1-6 locked) and `worker/README.md` (bootstrap-first handoff). **All new infrastructure is provisioned by the user, in the user's own accounts**: Cloudflare (Worker + R2), Turso (DB), Google Cloud (OAuth client). **Netlify already exists and belongs to the repo owner**; it is the one owner-coordinated item (the `/api/*` proxy). The owner's own copy of this infrastructure is a fast-follow: the same `worker/scripts/bootstrap.sh` and pasteable handoff in `worker/README.md` recreate it under the owner's accounts.

## Fixed names (use exactly these)

| Thing | Value |
|---|---|
| Worker | `legends-rise-api` -> `https://legends-rise-api.<your-workers-subdomain>.workers.dev` |
| R2 bucket | `legends-rise-sheets` (binding `BUCKET`, set by us in `wrangler.jsonc`) |
| Turso DB | `legends-rise` (optional dev copy: `legends-rise-dev`) |
| Google OAuth client | `Legends Rise Web` (type: Web application) |
| Worker vars (non-secret) | `BETTER_AUTH_URL` = `APP_ORIGIN` = `https://<site>.netlify.app` |
| Worker secrets | `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` |

## Before you start

- You need: macOS terminal, a browser, a **payment card for Cloudflare R2** (free tier still requires enabling the R2 subscription), and the **Netlify production URL** from the repo owner (step A1).
- Active time: ~30-45 min once the Netlify URL is in hand, including the manual console steps (A1-A5). The remaining provisioning/deploy is automated by `worker/scripts/bootstrap.sh` (~5 min once CLIs are installed and logged in).
- Secret handling: never paste secrets into chat, issues, commits, or command-line arguments. Keep values in local gitignored `worker/.dev.vars` (mode `0600`) or type them at a `wrangler secret put` prompt. See "What to hand back and how".

## Bootstrap script (recommended)

`worker/scripts/bootstrap.sh` is idempotent and runnable from anywhere:

```sh
# Read-only verification and plan (no live mutations, no localhost:5173 disturbance)
SITE_URL=https://<site>.netlify.app bash worker/scripts/bootstrap.sh --dry-run

# Real provisioning + deploy
SITE_URL=https://<site>.netlify.app bash worker/scripts/bootstrap.sh
```

Options: `--dry-run`; `--env-file PATH` (default `worker/.dev.vars`, must exist, be gitignored, and have mode `0600`); `--site-url URL` or `SITE_URL`; `--force-secrets` (re-upload all 5 secrets; default uploads only missing names).

What it does:

1. **Preflight**: Node >= 22.19, `wrangler`/`turso` presence, login via `wrangler whoami` and `turso auth whoami`, env file is gitignored and `0600`, HTTPS site URL, Worker config/schema present, `ENABLE_TEST_AUTH="0"`, R2 binding `legends-rise-sheets`.
2. **R2**: lists buckets; creates `legends-rise-sheets` if missing; if creation fails because R2 is not enabled it prints the subscription guidance below.
3. **Turso**: lists databases; creates `legends-rise` if missing (default libSQL, no `--tursodb`); reads the URL with `turso db show legends-rise --url`; reuses a compatible existing `TURSO_AUTH_TOKEN` (env URL matches `legends-rise`), otherwise captures `turso db tokens create legends-rise` into the env file and keeps `0600` (no raw CLI output forwarded). If `TURSO_DATABASE_URL` points at a different **remote** DB while `TURSO_AUTH_TOKEN` is set, it fails closed with separate-env guidance instead of retargeting.
4. **Schema**: applies `worker/schema.sql` via `turso db shell` and verifies exactly 8 tables / 6 indexes, including `rate_limit`, `sheet_permissions`, `sheet_grants`, and `sheet_invites`.
5. **Deploy**: `wrangler deploy --var BETTER_AUTH_URL:$SITE --var APP_ORIGIN:$SITE` (overrides `REPLACE-ME` in `wrangler.jsonc`; no config edit needed).
6. **Secrets**: lists secret names (`wrangler secret list`) and puts only missing secrets unless `--force-secrets`; each value is fed on stdin, never in argv, printed, or logged. On a fresh account the first deploy happens before secret upload because `wrangler secret put` before any deploy creates a draft stub Worker; secrets survive later deploys.
7. **Verify**: direct Worker `GET /api/health` -> `200 {"ok":true}`; signed-out `GET /api/sheets` -> `401 {"error":"unauthorized"}`; signed-out `GET /api/share/AAAAAAAAAAAA` -> `404 {"error":"not_found"}`.
8. **Print**: Worker URL, version/rollback hints (`wrangler deployments list`, `wrangler versions view <version-id>`, `wrangler rollback <version-id>`), and the Netlify `[[redirects]]` snippet.

Safety/edits: the dotenv parser never evaluates/sources the file; secret values are never printed, logged, or passed in argv. Shell tracing is disabled (`set +x`) before secret handling; raw CLI stdout/stderr is suppressed for token creation and `secret put`. Env updates append under existing `0600` permissions (no plaintext temp file). The script syncs only `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` into the env file; it leaves `BETTER_AUTH_URL`, `APP_ORIGIN`, and `ENABLE_TEST_AUTH` untouched and ignores those for deployment vars. Dry-run only performs read-only verification and prints the plan; R2 list errors also print the subscription/workers.dev guidance. Recovery: deploy failure keeps the previous deployment active (if the Worker existed); secret upload failure preserves already-uploaded secrets and rerunning uploads only missing names; verification failure can be inspected with `wrangler deployments list`/`wrangler versions view <version-id>`/`wrangler tail` or rolled back with `wrangler rollback <version-id>`.

## Phase A - manual console and local prep

### A1. Ask the repo owner for the Netlify production URL - 1 min (+ wait)

Message: "What is the exact production URL of the Legends Rise Netlify site (`https://<name>.netlify.app`), and is it connected to GitHub `main` with build `npm run build`, publish dir `dist`?"

Why: that origin is BetterAuth's `baseURL` and the origin in the Google redirect URI. Do **not** try to guess the site name - it is not derived from the repo name and the repo contains no site name (verified: probe of `legends-rise-srd.netlify.app` etc. returns 404).

End up with: the exact URL string. Verify: nothing to run.

### A2. Local machine prep (Node >= 22.19 + CLIs) - 5 min

Current state when first written: Node v20.16.0 active via nvm (default alias `20`), Node **24.17.0 already installed** via nvm; **Turso CLI v1.0.17 already installed** (Homebrew); wrangler not installed.

```sh
nvm use 24 && nvm alias default 24   # wrangler 4.x requires Node >= 22.19
node -v                              # expect v24.x
npm install -g wrangler              # installs into the Node 24 nvm prefix; no sudo
wrangler --version                   # expect 4.x (4.177.x at time of writing)
# Turso CLI: brew install tursodatabase/tap/turso   (or: brew upgrade turso)
turso version                        # expect v1.x
npm --prefix worker install          # worker dependencies (wrangler + runtime deps)
```

macOS notes: `nvm use` affects only the current shell; the default alias fixes new login shells. nvm is loaded from `~/.zprofile` - if an IDE/non-login shell still shows v20, add the nvm snippet to `~/.zshrc` too. `npm` globals installed under Node 20 are not visible under Node 24 (use `npx` or reinstall per version). `npm run build` and `npm run check:content` (incl. `node --experimental-strip-types`) were checked as working on Node 24. Do not install `node@22` via Homebrew - nvm shadows it.

End up with: Node >= 22.19 active, wrangler 4.x, turso CLI, `worker/node_modules` installed. Verify: `node -v`, `wrangler --version`, `turso version`.

### A3. Cloudflare (account, R2 bucket, workers.dev subdomain, login) - 10-15 min

1. Sign up / log in at https://dash.cloudflare.com (Free plan; no card needed for Workers itself; Free limits that matter: 100k req/day, 10 ms CPU, 128 MB, 50 subrequests).
2. **Enable R2 (exact checkout)**: Dashboard -> **Storage & databases -> R2 -> Overview** -> complete the **R2 subscription checkout**. R2 requires a payment method even on the free tier (metered: 10 GB-month storage, 1M Class A + 10M Class B ops/month, egress free; overage is billed but negligible for this app; budget alerts do not cap spend). Stay on **Standard** storage class (Infrequent Access has no free tier).
3. CLI login: `wrangler login` (browser OAuth), then `wrangler whoami` - prints email, account name and **Account ID**. The bootstrap script verifies this via `wrangler whoami` and exits with guidance if you are not logged in.
4. **Claim your `workers.dev` subdomain now**: Dashboard -> **Workers & Pages -> Change** (next to "Your subdomain") -> choose a name. Your Worker URL will be `https://legends-rise-api.<that-name>.workers.dev`. Do not deploy a placeholder Worker; the bootstrap script deploys the real one after the code exists.
5. Bucket creation is idempotent in bootstrap (`wrangler r2 bucket list` then create `legends-rise-sheets` if missing). Manual fallback: `wrangler r2 bucket create legends-rise-sheets --no-update-config --no-use-remote` (decline any prompt to edit config; the binding is already in `worker/wrangler.jsonc`). If creation fails/asks to subscribe, the R2 subscription (step 2) is not enabled.

End up with: R2 bucket `legends-rise-sheets`, registered workers.dev subdomain, working `wrangler whoami`. Verify: `wrangler r2 bucket list` shows `legends-rise-sheets`; `wrangler whoami` shows your account.

### A4. Turso (DB + URL + DB token) - 5-8 min

1. `turso auth signup` (new) or `turso auth login` - opens the browser for GitHub OAuth. Free plan, personal org; no card, no billing setup. CLI login expires after ~1 week; just re-run `turso auth login`. The bootstrap script verifies this via `turso auth whoami`.
2. `turso db create legends-rise` - do **not** pass `--tursodb` (that is the new Rust engine; the default libSQL database is what the Worker uses). Bootstrap does this idempotently (with `--wait`).
3. `turso db show legends-rise --url` -> prints `libsql://legends-rise-<org>.turso.io`. Non-secret; record it. Bootstrap syncs this into `TURSO_DATABASE_URL` in the env file.
4. `turso db tokens create legends-rise` -> prints one JWT (`eyJ...`): the **DB token** (full access to that DB, never expires by default). It is NOT `turso auth token` (that is the platform login token, cannot run SQL - never put it in `TURSO_AUTH_TOKEN`). Bootstrap reuses a compatible existing `TURSO_AUTH_TOKEN` (env URL matches `legends-rise`), or captures a new token into the env file with mode `0600`; a remote URL for a different DB with a token present fails closed and asks for a separate ignored `0600` env file.
5. Schema is applied by bootstrap later (`turso db shell legends-rise < worker/schema.sql`) and verified (8 tables / 6 indexes). Manual fallback is the same command.

End up with: DB `legends-rise`, its URL, one DB auth token. Free tier: 100 DBs, 5 GB, 500M rows read + 10M rows written /mo, 1-day PITR; exceeding a quota blocks queries (no surprise bill). Verify: `turso db list`; `turso db show legends-rise --url`.

### A5. Google Cloud OAuth client - 10-15 min (needs A1's URL)

1. https://console.cloud.google.com/projectcreate -> Project name `Legends Rise Auth`, Location "No organization" -> Create -> select the project. No billing needed.
2. Menu -> **Google Auth Platform** (former "OAuth consent screen"; `APIs & Services -> OAuth consent screen` lands here) -> **Get started**: App name `Legends Rise`; User support email and Contact = your email; **Audience: External** (not "Personal" - Personal is limited to the single creator account); agree -> Create.
3. **Data Access**: confirm `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile` are listed (all non-sensitive); save.
4. **Audience**: Publishing status starts as **Testing**. Add yourself under Test users (cap 100). Basic sign-in scopes work for unlisted users even in Testing (Sign in with Google exception), but see step 6.
5. **Clients -> Create client**: Application type **Web application**; Name `Legends Rise Web`; Authorized JavaScript origins: leave empty (server-side code flow, no Google JS SDK). **Authorized redirect URIs** (exact, add both):
   - `https://<site>.netlify.app/api/auth/callback/google`
   - `http://localhost:5173/api/auth/callback/google`
   Create -> copy the **Client ID** (`1234567890-xxxx.apps.googleusercontent.com`) and **Client secret** (`GOCSPX-...`) immediately - Google shows the full secret only at creation; later it shows only the last 4 chars. Rotation = Clients -> your client -> "Add secret" (new secret works alongside old; then disable/delete old). Redirect-URI edits can take minutes to hours to take effect.
6. **Publish**: Audience -> **Publish app** -> confirm. No verification is needed for `openid email profile` and no "unverified app" warning is shown for these scopes. You can stay in Testing while testing alone; publish before friends sign in. The 7-day test-user re-auth rule does not apply here (no offline access requested).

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
- `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`: may be left empty/local; the bootstrap script syncs them to the production `legends-rise` DB. If this file already has a different remote `TURSO_DATABASE_URL` plus a token, bootstrap fails closed and asks for a separate gitignored `0600` env file (e.g. `worker/.dev/bootstrap.env` with `--env-file`) rather than retargeting; clear both fields if the file is only for local dev. It does **not** change `BETTER_AUTH_URL`, `APP_ORIGIN`, or `ENABLE_TEST_AUTH` (so local values remain for local dev unless you point the file at production Turso; keep a separate ignored file/restore local URL+token for `turso dev` if needed).
- Production vars are passed on the deploy command (`--var BETTER_AUTH_URL:$SITE --var APP_ORIGIN:$SITE`); `ENABLE_TEST_AUTH` stays `"0"` in `wrangler.jsonc`.

End up with: gitignored `worker/.dev.vars` mode `0600` containing the five secret values. Verify: `stat -f '%Lp' worker/.dev.vars` prints `600`.

## Phase B - bootstrap deploy and verification

What we built in the code branch: `worker/wrangler.jsonc` (`legends-rise-api`, `nodejs_compat`, R2 binding `BUCKET` -> `legends-rise-sheets`, vars `BETTER_AUTH_URL`/`APP_ORIGIN`/`ENABLE_TEST_AUTH="0"`); `worker/schema.sql`; `worker/scripts/bootstrap.sh`; `worker/scripts/check-api.mjs` + contract suite; frontend + worker code. `.gitignore` includes `.dev.vars`, `.wrangler/`, and `.dev/`.

### B1. Run bootstrap: dry run, then real (~5 min)

```sh
# From repo root or anywhere; dry run is read-only verification/plan
SITE_URL=https://<site>.netlify.app bash worker/scripts/bootstrap.sh --dry-run

# Real run (add --force-secrets only when rotating all secrets)
SITE_URL=https://<site>.netlify.app bash worker/scripts/bootstrap.sh
```

Expected results: R2 bucket `legends-rise-sheets`, Turso DB `legends-rise`, schema with 8 tables/6 indexes, deployed Worker `https://legends-rise-api.<sub>.workers.dev`, all 5 secrets present (names only when listed), health `200 {"ok":true}`, signed-out `/api/sheets` `401`, signed-out `/api/share/AAAAAAAAAAAA` `404`. The script prints the Worker URL, version/rollback hints, and the Netlify snippet. Re-running is safe/idempotent.

Manual deploy fallback (same order, if not using the script):

1. `cd worker` then `wrangler deploy --var BETTER_AUTH_URL:https://<site>.netlify.app --var APP_ORIGIN:https://<site>.netlify.app` (prints `https://legends-rise-api.<sub>.workers.dev`). Deploy first so the Worker exists; `wrangler secret put` before any deploy creates a draft stub Worker.
2. Set the 5 secrets via stdin or prompt (never in shell args/logs): `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `TURSO_DATABASE_URL` (`turso db show legends-rise --url`), `TURSO_AUTH_TOKEN` (`turso db tokens create legends-rise`). `wrangler secret list` shows names only; secrets survive code deploys. Bulk alternative: `wrangler secret bulk worker/.env.production` from a gitignored dotenv/JSON file (do not commit it).
3. Apply/verify schema: `turso db shell legends-rise < worker/schema.sql`; verify:
   ```sh
   turso db shell legends-rise "SELECT type, name FROM sqlite_master WHERE type IN ('table','index') AND name NOT LIKE 'sqlite_%' ORDER BY type, name;"
   ```
   Expect tables `account, rate_limit, session, sheet_grants, sheet_invites, sheet_permissions, user, verification` (8) and indexes `account_user_id, session_user_id, sheet_grants_user, sheet_invites_email, sheet_permissions_owner, verification_identifier` (6).
4. Verify direct Worker:
   ```sh
   curl -i https://legends-rise-api.<sub>.workers.dev/api/health          # 200 {"ok":true}
   curl -i https://legends-rise-api.<sub>.workers.dev/api/sheets          # 401 {"error":"unauthorized"}
   curl -i https://legends-rise-api.<sub>.workers.dev/api/share/AAAAAAAAAAAA   # 404 {"error":"not_found"}
   ```
5. Recovery: `wrangler deployments list` shows version IDs; `wrangler versions view <version-id>` inspects a version; `wrangler rollback <version-id>` rolls back if verification fails; rerun bootstrap to fill missing secrets after a partial upload failure.

### B2. Repo owner Netlify redirect and Google sign-in

What the repo owner does for Netlify (owner-coordinated only):

- Add the proxy rule to `netlify.toml`, **before** the existing `/* -> /index.html` SPA rule (`netlify.toml` overrides dashboard redirect settings; do not add it in the dashboard):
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
  The browser then sees everything as first-party on the site origin (Netlify forwards cookies both ways; the worker sets no `Domain` attribute; proxy hard limit 26 s timeout; request bodies are buffered; the draft cap is 1 MiB).
- **Google sign-in smoke test**: open `https://<site>/`, click **Sign in with Google**, choose the account, complete consent, and confirm the browser returns through `https://<site>/api/auth/callback/google` to the app signed in (session present). Sign out and confirm signed-out owner routes stay `401` and unknown/private share links stay opaque `404`. If login fails with `redirect_uri_mismatch`, register the exact URI from the error (scheme, no trailing slash) and wait minutes-hours; if `access_denied`/testing error, add the test user or Publish the app.
- Owner's own infrastructure is a fast-follow: `worker/README.md` has the bootstrap-first checklist and pasteable owner-agent handoff so the owner can recreate Cloudflare/R2/Turso/Google under their account and swap URLs/secrets.

### B3. Worker contract suite

From the repo root (after `npm --prefix worker install`):

```sh
npm --prefix worker run test:worker   # primary Worker contract suite
npm --prefix worker run check:api     # compatibility wrapper for the HTTP contract check
```

`test:worker` starts its own isolated `turso dev` + `wrangler dev` harness on ephemeral ports (temp DB, config, and `.dev.vars`; applies `schema.sql`; shuts down its children), so it needs Node >= 22.19, the Turso CLI, and `npm --prefix worker install`, and does not disturb `worker/.dev.vars` or a running local dev stack. The HTTP contract check (`check:api`, compatibility wrapper for `node scripts/check-api.mjs`) needs a manually running local worker with `ENABLE_TEST_AUTH=1`, local Turso (`turso dev --db-file .dev/test.db --port 8080`), and a fresh/reset DB with `worker/schema.sql` applied; see `worker/README.md` local dev section for the full sequence.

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
  `BETTER_AUTH_URL=http://localhost:5173`, `APP_ORIGIN=http://localhost:5173`, `ENABLE_TEST_AUTH=1`, `GOOGLE_CLIENT_ID=...`, `GOOGLE_CLIENT_SECRET=...`, `BETTER_AUTH_SECRET=<any dev string>`, `TURSO_DATABASE_URL=http://127.0.0.1:8080`, `TURSO_AUTH_TOKEN=` (empty). If bootstrap overwrote Turso URL/token for prod, restore these local values or use a separate ignored env file.
- Turso locally: `turso dev --db-file .dev/legends-rise.db --port 8080` (no login/token), apply schema with `turso db shell http://127.0.0.1:8080 < worker/schema.sql`. If prod-shaped data is needed: `turso db branch legends-rise legends-rise-dev` (needs CLI >= 1.0.18) or `turso db create legends-rise-dev --from-db legends-rise`, then `turso db tokens create legends-rise-dev` -> dev token in `.dev.vars` (never reuse the prod token locally).
- Run `npx wrangler dev` from `worker/` (http://localhost:8787) and `npm run dev` from repo root (http://localhost:5173); Vite proxies `/api` to 8787.
- Contract checks: `npm --prefix worker run test:worker` runs the isolated contract harness (ephemeral ports/temp files; no running local stack needed); `npm --prefix worker run check:api` is the compatibility wrapper for the manual HTTP contract check. Reset local DB (`rm -f .dev/test.db*`, restart `turso dev`, re-apply schema) between runs of the HTTP contract check.

## Troubleshooting quick table

| Symptom | Fix |
|---|---|
| `redirect_uri_mismatch` | Register the exact URI from the error (scheme, port, no trailing slash); wait minutes-hours |
| `access_denied` / "only developer-approved testers" | App still in Testing: add test user or Publish app |
| `invalid_client` | Secret mismatch/disabled: add new secret, update `.dev.vars`/worker secret |
| `wrangler` refuses to start / bootstrap Node error | Node too old (< 22.19): `nvm use 24` |
| bootstrap env-file error | Must be `worker/.dev.vars` (or `--env-file` path), gitignored, untracked, mode `0600` (`chmod 600 ...`) and not still `.dev.vars.example` placeholders |
| `wrangler r2 bucket create` fails / asks to subscribe | R2 subscription (A3.2) not enabled: complete the R2 subscription checkout, stay Standard, rerun |
| Google login works on workers.dev but not via the site | `BETTER_AUTH_URL`/redirect URI must be the Netlify origin; `/api/*` rule must sit before `/*` |
| Secrets mismatch after rerun | Default uploads only missing names; use `--force-secrets` to replace all 5 via stdin |
| Secret upload fails mid-run | Rerun bootstrap (idempotent; already-uploaded secrets preserved); Worker may be partially configured until all 5 are present |
| Stale Turso token / remote URL mismatch | `TURSO_DATABASE_URL` points at a different remote DB while `TURSO_AUTH_TOKEN` is set: use a separate gitignored `0600` env file via `--env-file` (or clear both for local dev) |
| Deploy/verification fails after update | `(cd worker && wrangler deployments list)`, `(cd worker && wrangler versions view <version-id>)`, `(cd worker && wrangler rollback <version-id>)`, check `wrangler tail` |
| Cookie not stored | Use the https site URL; worker must not set a cookie `Domain` attribute |
| `wrangler secret put` before any deploy | Not recommended: wrangler creates a draft stub Worker; bootstrap deploys first then sets secrets |
| Turso query blocked | Free-tier quota hit (resets) - check `turso db show legends-rise` |
