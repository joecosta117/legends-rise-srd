#!/usr/bin/env bash
# Idempotent Legends Rise API bootstrap. --dry-run verifies with read-only calls only.
set -euo pipefail
set +x
umask 077
export LC_ALL=C WRANGLER_HIDE_BANNER=true
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
WORKER_DIR="$(cd -- "$SCRIPT_DIR/.." && pwd -P)"
REPO_ROOT="$(cd -- "$WORKER_DIR/.." && pwd -P)"; ORIG_PWD="$PWD"
WORKER_NAME="legends-rise-api" R2_BUCKET="legends-rise-sheets" TURSO_DB_NAME="legends-rise"
WORKER_CONFIG="$WORKER_DIR/wrangler.jsonc" SCHEMA_FILE="$WORKER_DIR/schema.sql"
SECRET_NAMES_LIST="BETTER_AUTH_SECRET GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET TURSO_DATABASE_URL TURSO_AUTH_TOKEN"
EXPECTED_TABLES="account,rate_limit,session,sheet,sheet_access,user,verification"
EXPECTED_INDEXES="account_user_id,session_user_id,sheet_access_claimed_by,sheet_access_email,sheet_owner,verification_identifier"
DRY_RUN=0 FORCE_SECRETS=0 DEPLOY=0 ENV_FILE_ARG="" SITE_URL_ARG=""
DOTENV_BETTER_AUTH_SECRET="" DOTENV_GOOGLE_CLIENT_ID="" DOTENV_GOOGLE_CLIENT_SECRET=""
DOTENV_TURSO_DATABASE_URL="" DOTENV_TURSO_AUTH_TOKEN=""
section() { printf '\n== %s ==\n' "$*"; }
ok() { printf 'OK   %s\n' "$*"; }
plan() { printf 'PLAN %s\n' "$*"; }
die() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }
usage() {
  printf '%s\n' 'Usage: bash worker/scripts/bootstrap.sh [--dry-run] [--env-file PATH] [--site-url URL] [--force-secrets] [--deploy]' \
    '  --dry-run        Read-only verification/plan; no live mutations.' \
    '  --env-file PATH  Dotenv file (default worker/.dev.vars; must be gitignored, mode 0600).' \
    '  --site-url URL   HTTPS site origin (or SITE_URL) for BETTER_AUTH_URL and APP_ORIGIN.' \
    '  --force-secrets  Re-upload all 5 Worker secrets (default: only missing secret names).' \
    '  --deploy         After provisioning and uploading secrets, deploy and verify the Worker.' \
    '                   Without --deploy, no deploy is performed; run the printed wrangler command.'
}
parse_args() {
  while [ "$#" -gt 0 ]; do
    case "$1" in
      --dry-run) DRY_RUN=1; shift ;;
      --force-secrets) FORCE_SECRETS=1; shift ;;
      --deploy) DEPLOY=1; shift ;;
      --env-file) [ "$#" -ge 2 ] || die "--env-file requires a path"; ENV_FILE_ARG=$2; shift 2 ;;
      --env-file=*) ENV_FILE_ARG=${1#*=}; shift ;;
      --site-url) [ "$#" -ge 2 ] || die "--site-url requires a URL"; SITE_URL_ARG=$2; shift 2 ;;
      --site-url=*) SITE_URL_ARG=${1#*=}; shift ;;
      -h|--help) usage; exit 0 ;;
      *) usage >&2; die "unknown argument: $1" ;;
    esac
  done
}
trim() { local s=$1; s=${s#"${s%%[![:space:]]*}"}; s=${s%"${s##*[![:space:]]}"}; printf '%s' "$s"; }
file_mode() { if stat -f '%Lp' "$1" >/dev/null 2>&1; then stat -f '%Lp' "$1"; else stat -c '%a' "$1"; fi; }
wrangler_run() { ( cd "$WORKER_DIR" && "$WRANGLER_BIN" "$@" ); }
resolve_env() {
  if [ -z "$ENV_FILE_ARG" ]; then ENV_FILE="$REPO_ROOT/worker/.dev.vars"
  else case "$ENV_FILE_ARG" in /*) ENV_FILE=$ENV_FILE_ARG ;; *) ENV_FILE="$ORIG_PWD/$ENV_FILE_ARG" ;; esac; fi
  [ -f "$ENV_FILE" ] && [ ! -L "$ENV_FILE" ] || die "env file missing or not a regular file: $ENV_FILE"
  local dir mode
  dir=$(cd -- "$(dirname -- "$ENV_FILE")" && pwd -P) || die "cannot resolve env file directory"
  ENV_FILE="$dir/$(basename -- "$ENV_FILE")"
  git -C "$REPO_ROOT" rev-parse --is-inside-work-tree >/dev/null 2>&1 || die "$REPO_ROOT is not a git worktree"
  git -C "$REPO_ROOT" ls-files --error-unmatch -- "$ENV_FILE" >/dev/null 2>&1 && die "env file is tracked by git: $ENV_FILE"
  git -C "$REPO_ROOT" check-ignore -q -- "$ENV_FILE" || die "env file is not gitignored: $ENV_FILE"
  mode=$(file_mode "$ENV_FILE")
  if [ "$mode" != "600" ]; then
    [ "$DRY_RUN" = 1 ] && die "env file mode is $mode; run chmod 600 \"$ENV_FILE\""
    chmod 600 "$ENV_FILE" || die "cannot chmod 600 env file"
  fi
  ok "env file ignored (gitignored, mode 0600)"
}
parse_env() {
  set +x
  local file=$1 raw line key val n=0 re_dq='^"(([^"\\]|\\.)*)"([[:space:]]*(#.*)?)?$'
  local re_sq="^'([^']*)'([[:space:]]*(#.*)?)?$"
  while IFS= read -r raw || [ -n "$raw" ]; do
    n=$((n + 1)); line=$(trim "${raw%$'\r'}")
    case "$line" in ''|\#*) continue ;; esac
    case "$line" in export[[:space:]]*) line=$(trim "${line#export}") ;; esac
    case "$line" in *=*) ;; *) die "malformed env file line $n" ;; esac
    key=$(trim "${line%%=*}"); val=${line#*=}
    [[ "$key" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]] || die "malformed env key on line $n"
    val=$(trim "${val#"${val%%[![:space:]]*}"}")
    if [[ "$val" =~ $re_dq ]]; then
      val=${BASH_REMATCH[1]}; val=${val//\\\"/\"}; val=${val//\\\\/\\}
    elif [[ "$val" =~ $re_sq ]]; then val=${BASH_REMATCH[1]}
    else
      case "$val" in \"*|\'*) die "invalid quoted value on line $n" ;; esac
      if [[ "$val" =~ ^(.*[^[:space:]])?[[:space:]]+#.*$ ]]; then val=${BASH_REMATCH[1]}; fi
      val=$(trim "$val")
    fi
    case "$key" in
      BETTER_AUTH_SECRET) DOTENV_BETTER_AUTH_SECRET=$val ;;
      GOOGLE_CLIENT_ID) DOTENV_GOOGLE_CLIENT_ID=$val ;;
      GOOGLE_CLIENT_SECRET) DOTENV_GOOGLE_CLIENT_SECRET=$val ;;
      TURSO_DATABASE_URL) DOTENV_TURSO_DATABASE_URL=$val ;;
      TURSO_AUTH_TOKEN) DOTENV_TURSO_AUTH_TOKEN=$val ;;
    esac
  done < "$file"
}
load_env_values() {
  parse_env "$ENV_FILE"
  [ -n "$DOTENV_BETTER_AUTH_SECRET" ] && [ -n "$DOTENV_GOOGLE_CLIENT_ID" ] && [ -n "$DOTENV_GOOGLE_CLIENT_SECRET" ] || die "env file missing required BETTER_AUTH_SECRET/GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET values"
  if [ "$DOTENV_BETTER_AUTH_SECRET" = "change-me-dev-secret" ] || [ "$DOTENV_GOOGLE_CLIENT_ID" = "your-google-client-id.apps.googleusercontent.com" ] || [ "$DOTENV_GOOGLE_CLIENT_SECRET" = "your-google-client-secret" ]; then
    die "env file still has example placeholder secret values"
  fi
  ok "env file supplies required values"
}
resolve_site() {
  SITE=${SITE_URL_ARG:-${SITE_URL:-}}
  [ -n "$SITE" ] || die "site URL required: --site-url https://<site>.netlify.app or SITE_URL"
  while [ "${SITE%/}" != "$SITE" ]; do SITE=${SITE%/}; done
  case "$SITE" in
    http://*) die "site URL must use https://" ;;
    *'?'*|*'#'*|*' '*|*$'\t'*) die "site URL must be an origin without path/query/whitespace" ;;
  esac
  local re='^https://[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?(:[0-9]+)?$'
  [[ "$SITE" =~ $re ]] || die "site URL must look like https://<site>.netlify.app"
  case "${SITE#https://}" in
    localhost|localhost:*|127.*|'[::1]'|'[::1]:'*) die "site URL must not be localhost" ;;
    *.workers.dev|*.workers.dev:*) die "site URL must be the site origin, not workers.dev" ;;
  esac
  ok "site URL: $SITE"
}
preflight() {
  local node_version ver major rest minor out f
  NODE_BIN=$(command -v node || true); [ -n "$NODE_BIN" ] || die "node not found; install Node >= 22.19 (e.g. nvm use 24)"
  node_version=$("$NODE_BIN" -v)
  ver=${node_version#v}; major=${ver%%.*}; rest=${ver#*.}; minor=${rest%%.*}
  if [ "$major" -lt 22 ] || { [ "$major" -eq 22 ] && [ "$minor" -lt 19 ]; }; then die "Node >= 22.19 required (found $node_version); run nvm use 24"; fi
  WRANGLER_BIN=$(command -v wrangler || true)
  if [ -z "$WRANGLER_BIN" ] && [ -x "$WORKER_DIR/node_modules/.bin/wrangler" ]; then WRANGLER_BIN="$WORKER_DIR/node_modules/.bin/wrangler"; fi
  [ -n "$WRANGLER_BIN" ] || die "wrangler not found; npm install -g wrangler or npm --prefix worker install"
  TURSO_BIN=$(command -v turso || true); [ -n "$TURSO_BIN" ] || die "turso CLI not found; brew install tursodatabase/tap/turso"
  CURL_BIN=$(command -v curl || true); [ -n "$CURL_BIN" ] || die "curl not found"
  [ -d "$WORKER_DIR/node_modules" ] || die "worker dependencies missing; run npm --prefix worker install"
  for f in "$WORKER_CONFIG" "$SCHEMA_FILE" "$WORKER_DIR/package.json" "$WORKER_DIR/src/index.ts"; do [ -f "$f" ] || die "missing $f"; done
  grep -Eq "\"name\"[[:space:]]*:[[:space:]]*\"$WORKER_NAME\"" "$WORKER_CONFIG" || die "wrangler.jsonc name must be $WORKER_NAME"
  grep -Eq "\"bucket_name\"[[:space:]]*:[[:space:]]*\"$R2_BUCKET\"" "$WORKER_CONFIG" || die "wrangler.jsonc must bind $R2_BUCKET"
  grep -Eq "\"ENABLE_TEST_AUTH\"[[:space:]]*:[[:space:]]*\"0\"" "$WORKER_CONFIG" || die "wrangler.jsonc must keep ENABLE_TEST_AUTH=\"0\""
  if ! out=$(wrangler_run whoami --json 2>&1); then printf '%s\n' "$out" >&2; die "Cloudflare login required: wrangler login"; fi
  case "$out" in *'"loggedIn": true'*|*'"loggedIn":true'*) ;; *) die "Cloudflare login check failed: wrangler login" ;; esac
  "$TURSO_BIN" auth whoami >/dev/null 2>&1 || die "Turso login required: turso auth login"
  ok "Node $node_version, wrangler/turso/curl present, logins valid, config safe"
}
r2_help() {
  printf '%s\n' 'R2 setup if creation/list failed:' \
    '  1. https://dash.cloudflare.com -> Storage & databases -> R2 -> Overview -> complete the R2 subscription checkout (payment method required even on free tier; stay on Standard storage class).' \
    '  2. Claim workers.dev subdomain: Workers & Pages -> Change (next to "Your subdomain").' >&2
}
check_r2() {
  R2_OUT=$(wrangler_run r2 bucket list 2>&1) || return 2
  printf '%s\n' "$R2_OUT" | grep -Eq "(^|[^A-Za-z0-9_-])$R2_BUCKET([^A-Za-z0-9_-]|$)"
}
ensure_r2() {
  local rc=0 out
  check_r2 || rc=$?
  if [ "$rc" = 0 ]; then ok "R2 bucket $R2_BUCKET exists"; return; fi
  if [ "$rc" = 2 ]; then printf '%s\n' "$R2_OUT" >&2; r2_help; die "wrangler r2 bucket list failed"; fi
  if [ "$DRY_RUN" = 1 ]; then plan "would create R2 bucket $R2_BUCKET (R2 subscription checkout required: Dashboard -> Storage & databases -> R2 -> Overview; stay Standard)"; return; fi
  if ! out=$(wrangler_run r2 bucket create "$R2_BUCKET" --no-update-config --no-use-remote 2>&1); then
    printf '%s\n' "$out" >&2; r2_help; die "failed to create R2 bucket $R2_BUCKET"
  fi
  ok "created R2 bucket $R2_BUCKET"
}
is_remote_url() {
  case "$1" in libsql://*|wss://*|https://*) ;; *) return 1 ;; esac
  case "$1" in https://localhost*|https://127.*) return 1 ;; esac
  return 0
}
check_turso_conflict() { # $1 target URL, empty when target DB does not exist yet
  [ -n "$DOTENV_TURSO_AUTH_TOKEN" ] || return 0
  is_remote_url "$DOTENV_TURSO_DATABASE_URL" || return 0
  if [ -n "$1" ] && [ "$DOTENV_TURSO_DATABASE_URL" = "$1" ]; then return 0; fi
  printf 'ERROR: TURSO_DATABASE_URL in %s points at a different remote database and TURSO_AUTH_TOKEN is set; refusing to retarget it to %s.\nUse a separate gitignored 0600 env file for bootstrap (e.g. worker/.dev/bootstrap.env) with --env-file, or clear TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in this file if it is only for local dev.\n' "$ENV_FILE" "$TURSO_DB_NAME" >&2
  exit 1
}
check_turso() {
  TURSO_OUT=$("$TURSO_BIN" db list 2>&1) || return 2
  printf '%s\n' "$TURSO_OUT" | grep -Eq "(^|[^A-Za-z0-9_-])$TURSO_DB_NAME([^A-Za-z0-9_-]|$)"
}
fetch_turso_url() {
  local out; out=$("$TURSO_BIN" db show "$TURSO_DB_NAME" --url 2>/dev/null) || return 1
  out=$(trim "$out"); [[ "$out" =~ ^(libsql|https?)://[A-Za-z0-9._:/-]+$ ]] || return 1
  TURSO_URL=$out
}
create_turso_token() {
  local out; out=$("$TURSO_BIN" db tokens create "$TURSO_DB_NAME" 2>/dev/null) || return 1
  out=$(trim "$out"); [[ "$out" =~ ^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_=-]+$ ]] || return 1
  NEW_TOKEN=$out
}
append_env() { # append under existing verified 0600 permissions; no temp plaintext file
  set +x
  chmod 600 "$ENV_FILE"
  if [ "$1" = 1 ] || [ "$2" = 1 ]; then printf '\n' >> "$ENV_FILE"; fi
  if [ "$1" = 1 ]; then printf 'TURSO_DATABASE_URL=%s\n' "$TURSO_URL" >> "$ENV_FILE"; fi
  if [ "$2" = 1 ]; then printf 'TURSO_AUTH_TOKEN=%s\n' "$DOTENV_TURSO_AUTH_TOKEN" >> "$ENV_FILE"; fi
  chmod 600 "$ENV_FILE"
}
ensure_turso() {
  local rc=0 db_created=0 token_reuse=0 set_url=0 set_token=0
  check_turso || rc=$?
  if [ "$rc" = 2 ]; then printf '%s\n' "$TURSO_OUT" >&2; die "turso db list failed; check turso auth login"; fi
  if [ "$rc" = 1 ]; then
    check_turso_conflict ""
    if [ "$DRY_RUN" = 1 ]; then plan "would create Turso DB $TURSO_DB_NAME (libSQL), create a DB token, sync TURSO_DATABASE_URL/TURSO_AUTH_TOKEN to env file (0600), apply schema.sql"; DB_READY=0; return; fi
    "$TURSO_BIN" db create "$TURSO_DB_NAME" --wait >/dev/null 2>&1 || die "failed to create Turso DB $TURSO_DB_NAME; check turso auth login"
    ok "created Turso database $TURSO_DB_NAME"; db_created=1
  else
    ok "Turso database $TURSO_DB_NAME exists"
  fi
  fetch_turso_url || die "could not read Turso URL (turso db show $TURSO_DB_NAME --url)"
  check_turso_conflict "$TURSO_URL"; DB_READY=1
  [ "$DOTENV_TURSO_DATABASE_URL" = "$TURSO_URL" ] || set_url=1
  if [ "$db_created" = 0 ] && [ -n "$DOTENV_TURSO_AUTH_TOKEN" ] && [ "$DOTENV_TURSO_DATABASE_URL" = "$TURSO_URL" ]; then token_reuse=1; fi
  if [ "$token_reuse" = 1 ]; then ok "reusing compatible TURSO_AUTH_TOKEN from env file"
  elif [ "$DRY_RUN" = 1 ]; then
    if [ -n "$DOTENV_TURSO_AUTH_TOKEN" ]; then plan "would replace incompatible TURSO_AUTH_TOKEN with a fresh DB token (env file 0600)"
    else plan "would create Turso DB token and write TURSO_AUTH_TOKEN to env file (0600)"; fi
    set_token=1
  else
    create_turso_token || die "could not create Turso DB token (turso db tokens create $TURSO_DB_NAME)"
    DOTENV_TURSO_AUTH_TOKEN=$NEW_TOKEN; set_token=1; ok "captured Turso DB token (not printed)"
  fi
  if [ "$DRY_RUN" = 1 ]; then
    if [ "$set_url" = 1 ]; then plan "would update TURSO_DATABASE_URL in env file to $TURSO_DB_NAME"; fi
  elif [ "$set_url" = 1 ] || [ "$set_token" = 1 ]; then
    append_env "$set_url" "$set_token"
    if [ "$set_url" = 1 ]; then DOTENV_TURSO_DATABASE_URL=$TURSO_URL; fi
    ok "synced Turso URL/token in env file (0600)"
  else
    ok "env file Turso URL/token already current"
  fi
}
schema_rows() {
  local kind=$1 prefix out row
  case "$kind" in table) prefix="TABLES=" ;; index) prefix="INDEXES=" ;; esac
  out=$("$TURSO_BIN" db shell "$TURSO_DB_NAME" "SELECT '${prefix}' || coalesce(group_concat(name, ','), '') FROM (SELECT name FROM sqlite_master WHERE type='${kind}' AND name NOT LIKE 'sqlite_%' ORDER BY name);" 2>/dev/null) || return 2
  row=$(printf '%s\n' "$out" | grep -E "^${prefix}[a-z_,]*" | head -n 1 || true)
  [ -n "$row" ] || return 2
  row=${row#${prefix}}; printf '%s' "${row%%[^a-z_,]*}"
}
schema_state() {
  local tables indexes
  tables=$(schema_rows table) || return 2
  indexes=$(schema_rows index) || return 2
  CUR_TABLES=$(printf '%s\n' "$tables" | tr ',' '\n' | sed '/^$/d' | sort | paste -sd, -)
  CUR_INDEXES=$(printf '%s\n' "$indexes" | tr ',' '\n' | sed '/^$/d' | sort | paste -sd, -)
  [ "$CUR_TABLES" = "$EXPECTED_TABLES" ] && [ "$CUR_INDEXES" = "$EXPECTED_INDEXES" ]
}
ensure_schema() {
  local rc=0 msg="schema verified: 7 tables / 6 indexes (rate_limit, sheet, sheet_access)"
  [ "${DB_READY:-0}" = 1 ] || return 0
  schema_state || rc=$?
  if [ "$rc" = 0 ]; then ok "$msg"; return; fi
  [ "$rc" = 2 ] && die "could not query schema on $TURSO_DB_NAME"
  if [ "$DRY_RUN" = 1 ]; then plan "would apply worker/schema.sql and verify 7 tables / 6 indexes (rate_limit, sheet, sheet_access)"; return; fi
  "$TURSO_BIN" db shell "$TURSO_DB_NAME" < "$SCHEMA_FILE" >/dev/null 2>&1 || die "failed to apply worker/schema.sql"
  schema_state || die "schema verification failed (tables: ${CUR_TABLES:-?}; indexes: ${CUR_INDEXES:-?}; expected 7 tables / 6 indexes)"
  ok "$msg"
}
list_secrets() {
  local out; SECRET_LIST_ERR=""
  if ! out=$(wrangler_run secret list --format json --name "$WORKER_NAME" 2>&1); then
    case "$out" in *10007*|*10090*|*script_not_found*|*"not found"*|*"Not found"*) return 1 ;; *) SECRET_LIST_ERR=$out; return 2 ;; esac
  fi
  SECRET_NAMES=$(printf '%s' "$out" | "$NODE_BIN" -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{for(const x of JSON.parse(s))if(x&&x.name)console.log(x.name)}catch{process.exit(3)}})') || { SECRET_LIST_ERR="could not parse secret list JSON"; return 2; }
  return 0
}
secret_has() { printf '%s\n' "$SECRET_NAMES" | grep -Fxq "$1"; }
env_secret() {
  case "$1" in
    BETTER_AUTH_SECRET) printf '%s' "$DOTENV_BETTER_AUTH_SECRET" ;;
    GOOGLE_CLIENT_ID) printf '%s' "$DOTENV_GOOGLE_CLIENT_ID" ;;
    GOOGLE_CLIENT_SECRET) printf '%s' "$DOTENV_GOOGLE_CLIENT_SECRET" ;;
    TURSO_DATABASE_URL) printf '%s' "$DOTENV_TURSO_DATABASE_URL" ;;
    TURSO_AUTH_TOKEN) printf '%s' "$DOTENV_TURSO_AUTH_TOKEN" ;;
    *) return 1 ;;
  esac
}
ensure_secrets() {
  local rc=0 name missing="" value
  if [ "$DRY_RUN" = 1 ]; then
    list_secrets || rc=$?
    if [ "$rc" = 1 ]; then plan "Worker $WORKER_NAME not deployed yet; all 5 secrets would be uploaded via stdin before first deploy"; return; fi
    if [ "$rc" = 2 ]; then printf '%s\n' "$SECRET_LIST_ERR" >&2; die "wrangler secret list failed"; fi
    if [ "$FORCE_SECRETS" = 1 ]; then plan "would re-upload all 5 secrets via stdin (--force-secrets) before deploy"; return; fi
    for name in $SECRET_NAMES_LIST; do if ! secret_has "$name"; then missing="${missing:+$missing }$name"; fi; done
    if [ -n "$missing" ]; then plan "would upload missing secrets via stdin before deploy: $missing"; else ok "all 5 Worker secrets present; none to upload"; fi
    return
  fi
  list_secrets || rc=$?
  if [ "$rc" = 2 ]; then [ -n "${SECRET_LIST_ERR:-}" ] && printf '%s\n' "$SECRET_LIST_ERR" >&2; die "wrangler secret list failed before deploy (rc=$rc)"; fi
  if [ "$rc" = 1 ]; then SECRET_NAMES=""; ok "Worker $WORKER_NAME not deployed yet; uploading all secrets first"; fi
  set +x
  for name in $SECRET_NAMES_LIST; do
    if [ "$FORCE_SECRETS" = 1 ] || ! secret_has "$name"; then
      if [ "$name" = "TURSO_DATABASE_URL" ]; then value=$TURSO_URL; else value=$(env_secret "$name") || die "unknown secret $name"; fi
      [ -n "$value" ] || die "no value for secret $name in env file"
      if ! printf '%s' "$value" | wrangler_run secret put "$name" --name "$WORKER_NAME" >/dev/null 2>&1; then unset value; die "failed to upload secret $name; already-uploaded secrets preserved; rerun bootstrap to upload missing names"; fi
      unset value; ok "uploaded secret $name via stdin (value not printed)"
    fi
  done
  rc=0
  list_secrets || { rc=$?; [ -n "${SECRET_LIST_ERR:-}" ] && printf '%s\n' "$SECRET_LIST_ERR" >&2; die "could not verify secrets after upload (rc=$rc)"; }
  for name in $SECRET_NAMES_LIST; do secret_has "$name" || die "secret missing after upload: $name; rerun bootstrap"; done
  ok "all 5 Worker secrets present"
}
deploy_worker() {
  local out parsed
  if [ "$DEPLOY" != 1 ]; then
    if [ "$DRY_RUN" = 1 ]; then
      plan "would NOT deploy (manual explicit deploy only; pass --deploy or run: cd worker && wrangler deploy --var BETTER_AUTH_URL:$SITE --var APP_ORIGIN:$SITE)"
    else
      plan "skipped deploy (manual explicit deploy only); when ready run: (cd worker && wrangler deploy --var BETTER_AUTH_URL:$SITE --var APP_ORIGIN:$SITE) or rerun bootstrap with --deploy"
    fi
    return 1
  fi
  if [ "$DRY_RUN" = 1 ]; then plan "would deploy with --var BETTER_AUTH_URL:$SITE --var APP_ORIGIN:$SITE"; return 0; fi
  if ! out=$(wrangler_run deploy --var "BETTER_AUTH_URL:$SITE" --var "APP_ORIGIN:$SITE" 2>&1); then printf '%s\n' "$out" >&2; die "wrangler deploy failed; inspect wrangler deployments list (previous deployment stays active) and rerun"; fi
  parsed=$(printf '%s' "$out" | "$NODE_BIN" -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const c=s.replace(/\x1b\[[0-9;]*m/g,"");const u=c.match(/https:\/\/[A-Za-z0-9.-]+\.workers\.dev/);const v=c.match(/Version ID:\s*([0-9a-f-]{36})/i);console.log(u?u[0]:"");console.log(v?v[1]:"");})')
  WORKER_URL=$(printf '%s\n' "$parsed" | sed -n '1p'); VERSION_ID=$(printf '%s\n' "$parsed" | sed -n '2p')
  [ -n "$WORKER_URL" ] || die "deployed but could not parse Worker URL; copy it from wrangler output"
  ok "deployed $WORKER_URL${VERSION_ID:+ (version $VERSION_ID)}"
}
http_check() {
  local url=$1 status=$2 body=$3 label=$4 resp code="" got="" attempt=1
  while :; do
    if resp=$("$CURL_BIN" -sS --max-time 15 -w $'\n%{http_code}' "$url" 2>&1); then
      code=${resp##*$'\n'}; got=${resp%$'\n'*}
      if [ "$code" = "$status" ] && [ "$got" = "$body" ]; then ok "$label -> HTTP $status $body"; return; fi
    fi
    if [ "$attempt" -ge 3 ]; then die "$label failed at $url (expected HTTP $status $body; got HTTP ${code:-?} ${got:-request failed})"; fi
    attempt=$((attempt + 1)); sleep 2
  done
}
verify_worker() {
  http_check "$WORKER_URL/api/health" 200 '{"ok":true}' "health"
  http_check "$WORKER_URL/api/sheets" 401 '{"error":"unauthorized"}' "signed-out owner"
  http_check "$WORKER_URL/api/share/AAAAAAAAAAAA" 404 '{"error":"not_found"}' "signed-out share"
}
print_next_steps() {
  local url=${1:-https://legends-rise-api.<your-workers-subdomain>.workers.dev}
  printf '\nWorker URL: %s\n' "$url"
  if [ "$DRY_RUN" = 0 ] && [ -n "${VERSION_ID:-}" ]; then printf 'Version ID: %s\n' "$VERSION_ID"; fi
  if [ "$DEPLOY" != 1 ]; then printf 'Manual deploy (after secrets): (cd worker && wrangler deploy --var BETTER_AUTH_URL:%s --var APP_ORIGIN:%s)\n' "$SITE" "$SITE"; fi
  cat <<EOF
Netlify proxy rule remains pending owner activation (add ABOVE "/* -> /index.html" in netlify.toml):
[[redirects]]
  from = "/api/*"
  to = "${url}/api/:splat"
  status = 200
  force = true
Verify after Netlify deploy: curl -i ${SITE}/api/health -> 200 {"ok":true}; curl -s ${SITE}/ -> app; Google sign-in at ${SITE}/ (callback https://${SITE#https://}/api/auth/callback/google).
Version/rollback hints: (cd worker && wrangler deployments list); (cd worker && wrangler versions view <version-id>); (cd worker && wrangler rollback <version-id>)
EOF
}
main() {
  parse_args "$@"
  section "Preflight"
  resolve_env; resolve_site; load_env_values; preflight
  if [ "$DRY_RUN" = 1 ]; then section "Dry run (verification only; no changes)"; else section "Provision and configure"; fi
  ensure_r2; ensure_turso; ensure_schema; ensure_secrets
  if deploy_worker; then
    if [ "$DRY_RUN" = 1 ]; then
      plan "would verify GET /api/health -> 200, signed-out GET /api/sheets -> 401, signed-out GET /api/share/AAAAAAAAAAAA -> 404"
      print_next_steps
    else
      section "Post-deploy verification"; verify_worker; print_next_steps "$WORKER_URL"
    fi
  else
    print_next_steps
  fi
}
main "$@"
