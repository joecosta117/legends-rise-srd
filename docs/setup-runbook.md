# Setup runbook: Legends Rise cloud backend (user-owned infrastructure)

Companion to `docs/backend-design-proposal.md` (decisions 1-6 locked). **All new infrastructure is provisioned by the user, in the user's own accounts**: Cloudflare (Worker + R2), Turso (DB), Google Cloud (OAuth client). **Netlify already exists and belongs to the repo owner**; it is the one owner-coordinated item (the `/api/*` proxy). The owner's own copy of this infrastructure is a fast-follow: a short `worker/README.md` handoff note in the code PR, not a blocker now.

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
- Active time: ~30-45 min once the Netlify URL is in hand. A2, A3, A4 are independent; A5 needs A1's URL.
- Secret handling: never paste secrets into chat. Type them at the `wrangler secret put` prompt or keep them in local gitignored files. See "What to hand back and how".

## Phase A - do now (no code needed)

### A1. Ask the repo owner for the Netlify production URL - 1 min (+ wait)

Message: "What is the exact production URL of the Legends Rise Netlify site (`https://<name>.netlify.app`), and is it connected to GitHub `main` with build `npm run build`, publish dir `dist`?"
Why: that origin is BetterAuth's `baseURL` and the origin in the Google redirect URI. Do **not** try to guess the site name - it is not derived from the repo name and the repo contains no site name (verified: probe of `legends-rise-srd.netlify.app` etc. returns 404).
End up with: the exact URL string. Verify: nothing to run.

### A2. Local machine prep (Node 24 + wrangler) - 5 min

Current state: Node v20.16.0 active via nvm (default alias `20`), Node **24.17.0 already installed** via nvm; **Turso CLI v1.0.17 already installed** (Homebrew); wrangler not installed.

```sh
nvm use 24 && nvm alias default 24   # wrangler 4.177 requires Node >= 22.19
node -v                              # expect v24.17.0
npm install -g wrangler              # installs into the Node 24 nvm prefix; no sudo
wrangler --version                   # expect 4.177.x
brew upgrade turso                   # optional: v1.0.18+ adds `turso db branch`
```

End up with: Node >= 22.19 active, wrangler 4.x, turso CLI. Verify: `node -v`, `wrangler --version`, `turso version`.
macOS notes: `nvm use` affects only the current shell; the default alias fixes new login shells. nvm is loaded from `~/.zprofile` - if an IDE/non-login shell still shows v20, add the nvm snippet to `~/.zshrc` too. `npm` globals installed under Node 20 are not visible under Node 24 (use `npx` or reinstall per version). `npm run build` and `npm run check:content` (incl. `node --experimental-strip-types`) were checked as working on Node 24. Do not install `node@22` via Homebrew - nvm shadows it.

### A3. Cloudflare (account, R2 bucket, workers.dev subdomain) - 10-15 min

1. Sign up / log in at https://dash.cloudflare.com (Free plan; no card needed for Workers itself; Free limits that matter: 100k req/day, 10 ms CPU, 128 MB, 50 subrequests).
2. **Enable R2**: Dashboard -> Storage & databases -> R2 -> Overview -> complete the R2 subscription checkout. R2 requires a payment method even on the free tier (metered: 10 GB-month storage, 1M Class A + 10M Class B ops/month, egress free; overage is billed but negligible for this app; budget alerts do not cap spend). Stay on Standard storage class (Infrequent Access has no free tier).
3. CLI login: `wrangler login` (browser OAuth), then `wrangler whoami` - prints email, account name and **Account ID**.
4. Create the bucket (works with no Worker code yet): `wrangler r2 bucket create legends-rise-sheets`. If wrangler asks to write a binding into a config, decline (no `worker/` yet).
5. **Claim your `workers.dev` subdomain now**: Dashboard -> Workers & Pages -> Change (next to "Your subdomain") -> choose a name. Your Worker URL will be `https://legends-rise-api.<that-name>.workers.dev`. Do not deploy a placeholder Worker; we deploy the real one after the code exists.

End up with: R2 bucket `legends-rise-sheets`, registered workers.dev subdomain, working `wrangler whoami`. Verify: `wrangler r2 bucket list` shows `legends-rise-sheets`; `wrangler whoami` shows your account.

### A4. Turso (DB + URL + DB token) - 5-8 min

1. `turso auth signup` (new) or `turso auth login` - opens the browser for GitHub OAuth. Free plan, personal org; no card, no billing setup. CLI login expires after ~1 week; just re-run `turso auth login`.
2. `turso db create legends-rise` - do **not** pass `--tursodb` (that is the new Rust engine; the default libSQL database is what the Worker uses).
3. `turso db show legends-rise --url` -> prints `libsql://legends-rise-<org>.turso.io`. Non-secret; record it.
4. `turso db tokens create legends-rise` -> prints one JWT (`eyJ...`): the **DB token** (full access to that DB, never expires by default). It is NOT `turso auth token` (that is the platform login token, cannot run SQL - never put it in `TURSO_AUTH_TOKEN`).

End up with: DB `legends-rise`, its URL, one DB auth token. Schema is applied later (`turso db shell legends-rise < worker/schema.sql`), no action now.
Free tier: 100 DBs, 5 GB, 500M rows read + 10M rows written /mo, 1-day PITR; exceeding a quota blocks queries (no surprise bill). Verify: `turso db list`; `turso db show legends-rise --url`.

### A5. Google Cloud OAuth client - 10-15 min (needs A1's URL)

1. https://console.cloud.google.com/projectcreate -> Project name `Legends Rise Auth`, Location "No organization" -> Create -> select the project. No billing needed.
2. Menu -> **Google Auth Platform** (former "OAuth consent screen"; `APIs & Services -> OAuth consent screen` lands here) -> Get started: App name `Legends Rise`; User support email and Contact = your email; **Audience: External** (not "Personal" - Personal is limited to the single creator account); agree -> Create.
3. Data Access: confirm `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile` are listed (all non-sensitive); save.
4. Audience: Publishing status starts as **Testing**. Add yourself under Test users (cap 100). Basic sign-in scopes work for unlisted users even in Testing (Sign in with Google exception), but see step 6.
5. **Clients -> Create client**: Application type **Web application**; Name `Legends Rise Web`; Authorized JavaScript origins: leave empty (server-side code flow, no Google JS SDK). **Authorized redirect URIs** (exact, add both):
   - `https://<site>.netlify.app/api/auth/callback/google`
   - `http://localhost:5173/api/auth/callback/google`
   Create -> copy the **Client ID** (`1234567890-xxxx.apps.googleusercontent.com`) and **Client secret** (`GOCSPX-...`) immediately - Google shows the full secret only at creation; later it shows only the last 4 chars. Rotation = Clients -> your client -> "Add secret" (new secret works alongside old; then disable/delete old). Redirect-URI edits can take minutes to hours to take effect.
6. **Publish**: Audience -> Publish app -> confirm. No verification is needed for `openid email profile` and no "unverified app" warning is shown for these scopes. You can stay in Testing while testing alone; publish before friends sign in. The 7-day test-user re-auth rule does not apply here (no offline access requested).

End up with: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, both redirect URIs registered. Verify: the client page lists two redirect URIs.

## Phase B - after handback / when the code lands

What we build and run (no Cloudflare credentials needed from you for local build/test):
- `worker/wrangler.jsonc` (name `legends-rise-api`, `compatibility_date`, `compatibility_flags: ["nodejs_compat"]`, R2 binding `BUCKET` -> `legends-rise-sheets`, vars `BETTER_AUTH_URL`/`APP_ORIGIN`); `.gitignore` adds `.dev.vars` and `.wrangler/`; `worker/schema.sql`; `worker/README.md` (repo-owner handoff note); the frontend + worker code.
- Local dev runs with `wrangler dev` (port 8787, R2 simulated locally) and a local Turso server or dev DB (see "Local dev").

What the user does at deploy time (~5 min):
1. `cd worker` then `wrangler deploy` (prints `https://legends-rise-api.<sub>.workers.dev`).
2. Set the five secrets by typing them at the prompts (never in chat):
   `wrangler secret put BETTER_AUTH_SECRET` (generate with `openssl rand -base64 32`), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`. (`wrangler secret list` shows names only; secrets survive code deploys.) Bulk alternative: `wrangler secret bulk worker/.env.production` from a gitignored dotenv/JSON file.
3. Apply the schema: `turso db shell legends-rise < worker/schema.sql`; verify `turso db shell legends-rise "SELECT name FROM sqlite_master WHERE type='table' ORDER BY 1"` shows `user, session, account, verification, rateLimit` + the two app tables.
4. Verify the worker directly: `curl -i https://legends-rise-api.<sub>.workers.dev/api/health` -> 200 JSON.

What the repo owner does for Netlify (owner-coordinated only):
- Add the proxy rule to `netlify.toml`, **before** the existing `/* -> /index.html` SPA rule (`netlify.toml` overrides dashboard redirect settings; do not add it in the dashboard):
```toml
[[redirects]]
  from = "/api/*"
  to = "https://legends-rise-api.<sub>.workers.dev/api/:splat"
  status = 200
  force = true
```
- Merge to `main` so it deploys; verify `curl -i https://<site>/api/health` returns the worker JSON (not the SPA HTML) and `curl -s https://<site>/` still returns the app. The browser then sees everything as first-party on the site origin (Netlify forwards cookies both ways; the worker sets no `Domain` attribute; proxy hard limit 26 s timeout; request bodies are buffered - art is already capped at 512 KB).
- Owner's own infrastructure is a fast-follow: `worker/README.md` lists the same steps/values so the owner can recreate Cloudflare/R2/Turso/Google under their account and swap URLs/secrets.

## What to hand back and how

| Value | Secret? | How to hand it over | Needed for |
|---|---|---|---|
| Netlify site URL | no | chat/note | Google redirect URIs, `BETTER_AUTH_URL`/`APP_ORIGIN` |
| Worker URL | no | after deploy (from `wrangler deploy` output) | Netlify redirect target |
| `TURSO_DATABASE_URL` | no | chat or local `.dev.vars` | worker vars + local dev |
| `TURSO_AUTH_TOKEN` (prod) | **yes** | only `wrangler secret put TURSO_AUTH_TOKEN` (you type it) | deployed worker |
| `GOOGLE_CLIENT_ID` | no | chat | config |
| `GOOGLE_CLIENT_SECRET` | **yes** | you type it into `wrangler secret put GOOGLE_CLIENT_SECRET` and into a local gitignored `worker/.dev.vars` | prod + local Google sign-in |
| `BETTER_AUTH_SECRET` | **yes** | you generate `openssl rand -base64 32` and type it into `wrangler secret put`; local dev can use any throwaway value in `.dev.vars` | session signing |

- Minimal values we need on this machine to build and test locally (all in the gitignored `worker/.dev.vars`, plus one plain-text URL): `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, the Netlify site URL, and `TURSO_DATABASE_URL` (or use `turso dev`, which needs no token). We never need your Cloudflare login, Turso login, or Google password.
- Never leaves your account: Cloudflare login/API tokens, the Turso platform token (`turso auth token`), Google account password/2FA. Never paste secrets in chat, issues, or commits. Before creating `worker/.dev.vars`, check `git check-ignore worker/.dev.vars` (we add the ignore rule in the code PR; until then, keep it untracked).
- Optional clean split: create a second OAuth client `Legends Rise Dev` with only `http://localhost:5173/api/auth/callback/google` and share that secret; keep the prod client's secret for `wrangler secret put`.

## Local dev (after handoff)

- `worker/.dev.vars` (gitignored):
  `BETTER_AUTH_URL=http://localhost:5173`, `APP_ORIGIN=http://localhost:5173`, `GOOGLE_CLIENT_ID=...`, `GOOGLE_CLIENT_SECRET=...`, `BETTER_AUTH_SECRET=<any dev string>`, `TURSO_DATABASE_URL=http://127.0.0.1:8080`.
- Turso locally: `turso dev --db-file .dev/legends-rise.db --port 8080` (no login/token), apply schema with `turso db shell http://127.0.0.1:8080 < worker/schema.sql`. If prod-shaped data is needed: `turso db branch legends-rise legends-rise-dev` (needs CLI >= 1.0.18) or `turso db create legends-rise-dev --from-db legends-rise`, then `turso db tokens create legends-rise-dev` -> dev token in `.dev.vars` (never reuse the prod token locally).
- Run `wrangler dev` (http://localhost:8787) and `npm run dev` (http://localhost:5173); Vite proxies `/api` to 8787.

## Troubleshooting quick table

| Symptom | Fix |
|---|---|
| `redirect_uri_mismatch` | Register the exact URI from the error (scheme, port, no trailing slash); wait minutes-hours |
| `access_denied` / "only developer-approved testers" | App still in Testing: add test user or Publish app |
| `invalid_client` | Secret mismatch/disabled: add new secret, update `.dev.vars`/worker secret |
| wrangler refuses to start | Node too old: `nvm use 24` |
| `wrangler r2 bucket create` fails / asks to subscribe | R2 subscription (A3.2) not enabled |
| Google login works on workers.dev but not via the site | `BETTER_AUTH_URL`/redirect URI must be the Netlify origin; `/api/*` rule must sit before `/*` |
| Cookie not stored | Use the https site URL; worker must not set a cookie `Domain` attribute |
| `wrangler secret put` before any deploy | Not recommended: wrangler creates a draft stub Worker; set secrets after first deploy |
| Turso query blocked | Free-tier quota hit (resets) - check `turso db show legends-rise` |
