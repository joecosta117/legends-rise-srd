# Legends Rise SRD

Legends Rise is a high-fantasy tabletop roleplaying game. This React and TypeScript site publishes the 1.5 rules with searchable references, a local Hero Editor, advancement, digital and printable sheets, dice sharing, a bestiary and GM encounter and monster tools.

For everyday edits, start with the [content quick reference](docs/content-quick-reference.md). The [documentation index](docs/README.md) covers authoring, architecture, recovery and historical records.

## Run locally

Use a current Node 22.x release (22.6+ for TypeScript stripping) and npm. Local verification used Node 22.13.1 and 23.7.0 with npm 10.9.2 on macOS.

From a fresh checkout, install development dependencies as well as runtime packages. Sass is required for SCSS.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Use synthetic heroes for tests. Characters live in browser storage for the current origin. Export JSON before switching origins or clearing site data.

## Build and check

Choose the smallest check that covers the edit. Times are approximate local wall times with dependencies installed.

| Command | When to run | Local cost |
|---|---|---|
| `npm run validate` | Routine changes. Strict lint, TypeScript, content, character and search regressions. | About 1 minute |
| `npm run browser:smoke` | Quick browser review. Cross-tab saves, rules updates, bestiary navigation and copy, and mocked contact submissions. | About 1 minute |
| `npm run browser:full` | Broad interface changes or release review. All 25 suites including smoke, adventures, starter builds, pregenerated heroes, recovery, advancement and PDFs. | About 10 minutes |

Pull requests run `npm ci`, `npm run validate` and one Vite production build in a temporary directory. Browser checks are local and separate. Full already includes smoke.

### Production builds and Netlify

**Do not commit `dist/`.** Git ignores this generated directory. Run `npm run build` before `npm run preview` to serve a current local build. To keep an existing local build, use a separate review directory instead.

```sh
BUILD_DIR="$(mktemp -d)/build"
npm run build -- --outDir "$BUILD_DIR"
npm run preview -- --outDir "$BUILD_DIR"
```

Stop preview with Ctrl+C before running suites in that shell.

Netlify builds the GitHub `main` branch from the repository root. The designer verified active builds and a successful production log with Node 22.24.0 and npm 10.9.9. Netlify installs dependencies, runs `npm run build` (`tsc -b && vite build`) and publishes the generated `dist/`. The dashboard supplies the build settings. [netlify.toml](netlify.toml) supplies the single-page app fallback. Keep deployable assets in source or `public/`.

### Contact form

Keep the hidden `contact` form in [index.html](index.html) in sync with [EmailForm](src/components/EmailForm/index.tsx). Netlify detects static HTML at deploy time. React posts URL-encoded fields to `/` on the current origin, including `form-name=contact` and an empty `bot-field`. The `email` field sets Reply-To. Vite cannot verify registration, filtering or delivery. Run `node scripts/check-contact-browser.mjs dist` after building for local checks with intercepted requests.

1. Before an approved deploy, open the Netlify project’s **Forms → Enable form detection**. If previously disabled, use **Forms → Form detection**. Keep Legacy Starter and the included Forms level.
2. After deploy, check **Forms → Active forms → contact**. Confirm the expected fields and honeypot under extra spam prevention. If missing, check the published HTML, enable detection and redeploy with approval. A successful page load or HTTP 200 alone does not verify registration.
3. In **Forms → Submission notifications**, add an email notification for `contact`. Use the designer’s inbox, confirm the recipient if prompted and check that it is active. If external confirmation is unavailable, Netlify requires a team member’s address. Keep recipients out of source control.
4. With approval, send one recognizable message from `/contact` using a controlled address. Check the success notice, cleared fields, **Verified submissions**, Gmail inbox and spam, and the Reply-To address in a reply draft. If missing, check **Spam submissions** and notification settings before retrying.
5. Only after verification, check for other consumers and stale clients. With separate approval, suspend Render first, monitor, then archive the backend repository and retire the service and any dedicated credentials. Preserve the local lockfile correction.

Review **Forms → Usage** and the team billing email. [Legacy billing](https://docs.netlify.com/manage/billing/billing-for-legacy-plans/billing-faq-for-legacy-plans/) can automatically upgrade the add-on at 100 verified submissions per site per month and keep the higher level next month. Investigate usage alerts early. [Akismet and the honeypot](https://docs.netlify.com/manage/forms/spam-filters/) reduce spam but cannot guarantee a spending cap. Review spam for missed messages and periodically delete unneeded personal data.

### Individual checks

| Command | Coverage |
|---|---|
| `npx --no-install tsc -b` | Application and tooling TypeScript projects |
| `npm run lint -- --max-warnings 0` | Strict ESLint |
| `npm run check:content` | TypeScript, character and content checks, then search validation |
| `node scripts/check-character-content.mjs` | Content and mechanics portion alone, including inventory, persistence, progression, talents, companions and projections |
| `node --experimental-strip-types scripts/search/check.mjs` | Search portion alone, including extraction, destinations, ranking and mutations |
| `git diff --check` and `git diff --cached --check` | Tracked whitespace. Inspect new files separately with `git status --short` |

### Browser regression reference

Install [Google Chrome stable](https://www.google.com/chrome/) in its standard location. On supported systems without Chrome, `npx --no-install playwright install chrome` installs the system Chrome channel and may require administrator access. The suites use Chrome specifically. `npm ci` supplies Playwright 1.66.1. No global Playwright is needed. Unset `PLAYWRIGHT_MODULE` if you used the old external setup.

Both browser commands build once in a temporary directory, run suites sequentially and remove that temporary build. A failing suite is listed at the end and returns a failing exit status. To reuse a **current** build, pass its directory, for example `npm run browser:full -- "$BUILD_DIR"`. Run one browser command at a time.

After building, pass the same absolute output directory as the first argument. Run suites individually to limit Chrome contention.

```sh
node scripts/check-editor-navigation.mjs "$BUILD_DIR"
node scripts/check-concurrent-tabs.mjs "$BUILD_DIR"
node scripts/check-sheet-dice.mjs "$BUILD_DIR"
```

Use `node scripts/check-<suite>.mjs "$BUILD_DIR"` for each entry below.

| Area | Standalone suites |
|---|---|
| Contact form, footer and search navigation | `contact-browser` |
| Editor, import and persistence | `editor-navigation`, `starter-editor`, `pregenerated-heroes-browser`, `character-import`, `rules-browser`, `sheet-recovery` (editor and sheet), `concurrent-tabs` |
| Learning, advancement and dual classes | `learning-context`, `mythic-editor`, `dual-editor` |
| Abilities, Character Sheet and companions | `equipment-text`, `strike-editor`, `strike-output`, `ability-copy`, `ability-order`, `ability-upgrades-browser`, `companion-sheet` |
| Dice and simulated Beyond20 events | `sheet-dice`, `gm-dice` |
| Printing | `print-sheets` |
| GM tools and clipboard | `bestiary-browser`, `encounter-calculator`, `monster-generator` |
| Adventure library, scene links and reading layouts | `adventures-browser` |

The `ability-upgrades-browser` suite compares both clipboard formats and simulated Beyond20 requests with the owned upgrades shown on the sheet. Pass an existing review directory as the second argument to capture `card.json` and `text.json` for comparison with live Roll20.

Pass a review directory as the second argument to keep responsive screenshots. The hero suite also saves Letter and A4 PDFs for all six heroes.

```sh
node scripts/check-pregenerated-heroes-browser.mjs "$BUILD_DIR" "$BUILD_DIR/../hero-review"
node scripts/check-adventures-browser.mjs "$BUILD_DIR" "$BUILD_DIR/../adventure-review"
node scripts/check-contact-browser.mjs "$BUILD_DIR" "$BUILD_DIR/../contact-review"
node scripts/check-equipment-text.mjs "$BUILD_DIR" "$BUILD_DIR/../equipment-review"
```

Other `scripts/check-*.mjs` files are imported helpers. For example, `check-drafts.mjs` runs through character content validation, `check-dual-sheets.mjs` through `dual-editor`, and `check-statblock-copy.mjs` through `bestiary-browser`.

## Where to work

See the [architecture overview](docs/architecture/overview.md) for the source map and loading boundaries. For new content, follow [content authoring](docs/content-authoring.md) and [search maintenance](scripts/search/README.md).

### Adventures

**Adventures → Adventures** opens the spoiler-free library at `/adventures`. Choose **View Adventure** to read the GM material. A direct URL such as `/adventures/shadows-beneath-suncrest#scene-4` opens the corresponding scene. See [adding an adventure](docs/content-authoring.md#adding-an-adventure) for publication steps.

### Adventuring companions

**Running the Game → Companions** opens `/companions` with creation guidance, a stat generator and Deara’s full example. See [adventuring companions](docs/content-authoring.md#adventuring-companions) for shared definitions and encounter resources.

### Character changes

Use the [Hero Editor guide](docs/hero-editor.md) for player workflows and the [character system](docs/architecture/character-system.md) to trace choices through advancement, review and both sheets.

**Adventures → Pregenerated Heroes** opens `/pregenerated-heroes`. Share an individual profile such as `/pregenerated-heroes#garrick-ashford`. Players can save an editable copy or print directly without adding a hero to the library.

**Edit each hero in one tab at a time.** Overlapping writes can lose edits. If saving fails, [export the open draft](docs/hero-editor.md#keeping-a-draft) before reloading. See [persistence and backend requirements](docs/architecture/persistence.md) for the save format, compatibility and concurrency limits.

### Component styles

Use Sass modules at the top of each stylesheet. From a component folder, use `@use "../../styles";` for shared mixins and variables such as `@include styles.mq(s)` and `styles.$heading-gold`. For colors alone use `@use "../../styles/variables/colors";` and `colors.$heading-gold`. Adjust the relative path for the folder and keep the default module namespace.

Declare dependencies in the file that uses them. Keep `src/styles/index.scss` limited to forwarding variables, functions and mixins so components emit no shared rules by default. Load global controls once in `src/index.scss` at their existing place in the cascade.
