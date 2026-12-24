# Legends Rise SRD

Legends Rise is a high-fantasy tabletop roleplaying game. This React and TypeScript site publishes the 1.5 rules with searchable references, a local Hero Editor, advancement, digital and printable sheets, dice sharing, a bestiary and GM encounter and monster tools.

## Run locally

Tested on macOS with Node 23.7.0 and npm 10.9.2. Use a Node release that supports `--experimental-strip-types` for the standalone search checks (introduced in Node 22.6). The tested versions describe the verification environment. The project has no additional Node version pin.

From a fresh checkout, install development dependencies as well as runtime packages. Sass is required for SCSS.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Use synthetic heroes for tests. Characters live in browser storage for the current origin. Export JSON before switching origins or clearing site data.

## Build and check

**The repository tracks `dist/`.** Use a fresh output directory for reviews. These shell commands keep tracked output untouched.

```sh
BUILD_DIR="$(mktemp -d)/build"
npm run build -- --outDir "$BUILD_DIR"
npm run preview -- --outDir "$BUILD_DIR"
```

Stop preview with Ctrl+C before running suites in that shell. Plain `npm run build` runs TypeScript and Vite and writes to `dist/`. Plain `npm run preview` serves that directory. Expect no Sass deprecation warnings.

| Command | Coverage |
|---|---|
| `npx --no-install tsc -b` | Application and tooling TypeScript projects |
| `npm run lint -- --max-warnings 0` | Strict ESLint |
| `npm run check:content` | TypeScript, character and content checks, then search validation |
| `node scripts/check-character-content.mjs` | Content and mechanics portion alone, including inventory, persistence, progression, talents, companions and projections |
| `node --experimental-strip-types scripts/search/check.mjs` | Search portion alone, including extraction, destinations, ranking and mutations |
| `git diff --check` and `git diff --cached --check` | Tracked whitespace. Inspect new files separately with `git status --short` |

### Browser regression reference

Install Google Chrome locally. The suites launch the `chrome` channel with Playwright and start their own local Vite preview. Browser suites run separately from the npm checks. If `playwright` resolves from the project, no environment variable is needed. Otherwise point `PLAYWRIGHT_MODULE` at its absolute ESM entry. The following example installs the tested Playwright version outside the project.

```sh
PW_DIR="$(mktemp -d)"
npm install --prefix "$PW_DIR" playwright@1.66.1
export PLAYWRIGHT_MODULE="$PW_DIR/node_modules/playwright/index.mjs"
```

After building, pass the same absolute output directory as the first argument. Run suites individually to limit Chrome contention.

```sh
node scripts/check-editor-navigation.mjs "$BUILD_DIR"
node scripts/check-concurrent-tabs.mjs "$BUILD_DIR"
node scripts/check-sheet-dice.mjs "$BUILD_DIR"
```

Use `node scripts/check-<suite>.mjs "$BUILD_DIR"` for each entry below.

| Area | Standalone suites |
|---|---|
| Editor, import and persistence | `editor-navigation`, `character-import`, `sheet-recovery` (editor and sheet), `concurrent-tabs` |
| Learning, advancement and dual classes | `learning-context`, `mythic-editor`, `dual-editor` |
| Character Sheet and companions | `ability-order`, `companion-sheet` |
| Dice and simulated Beyond20 events | `sheet-dice`, `gm-dice` |
| Printing | `print-sheets` |
| GM tools and clipboard | `bestiary-browser`, `encounter-calculator`, `monster-generator` |

Other `scripts/check-*.mjs` files are imported helpers. For example, `check-drafts.mjs` runs through character content validation, `check-dual-sheets.mjs` through `dual-editor`, and `check-statblock-copy.mjs` through `bestiary-browser`.

## Where to work

| Directory | Responsibility |
|---|---|
| `src/content` | Authored rules, shared definitions, official IDs and progression data |
| `src/character` | Drafts, ownership, eligibility, transitions, persistence and resolved values |
| `src/pages` | Lazy route views for the book, editor, sheet, print and GM tools |
| `src/components` | Shared cards, accordions, navigation, search, dice and controls |
| `scripts` | Build-time search extraction, validation and browser checks |
| `docs` | Authoring guidance, editor behavior and phase decisions |

### Character changes

The editor turns a draft configuration into a proposed change, reviews dependent losses with the player, then saves the accepted draft. The sheet and print views resolve saved data into playable values. A failed write leaves edits in the current tab. Export them before reloading.

Keep class reconciliation in `src/character/classes.ts`. Establish grants and retained purchases before computing dependent losses. Resolution and defenses should read class information directly from `classDetails.ts`. Importing through the mutation module here would recreate a cycle because mythical changes resolve both drafts.

Edit each hero in one tab at a time. Sequential stale saves are rejected, but overlapping writes can both pass the local check and lose changes. This accepted limitation requires an atomic version check and write or delete in future backend persistence.

### Component styles

Use Sass modules at the top of each stylesheet. From a component folder, use `@use "../../styles";` for shared mixins and variables such as `@include styles.mq(s)` and `styles.$heading-gold`. For colors alone use `@use "../../styles/variables/colors";` and `colors.$heading-gold`. Adjust the relative path for the folder and keep the default module namespace.

Declare dependencies in the file that uses them. Keep `src/styles/index.scss` limited to forwarding variables, functions and mixins so components emit no shared rules by default. Load global controls once in `src/index.scss` at their existing place in the cascade.

See [content authoring](docs/content-authoring.md), [Hero Editor and recovery](docs/hero-editor.md#keeping-a-draft), [search maintenance](scripts/search/README.md) and [Phase 18 findings and repository decisions](docs/phase-18-audit.md).
