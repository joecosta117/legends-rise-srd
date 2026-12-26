# Phase 18D — Independent remediation verification

> **Historical record.** Line numbers refer to the revisions reviewed at the time. See the [current developer guides](../../README.md) for today’s workflow.

24 December 2026 · Legends Rise 1.5 · `audit/codebase-health` · [Jump to Phase 18D-1 remediation](#phase-18d-1-remediation)

## Original Phase 18D assessment

**Continue development with targeted follow-up.** The original high-priority failed-save escape path is closed in the tested editor flows. I found no critical or high-severity regression. Prioritize the counter mismatch below before relying on recovery for imported heroes with unusual resource limits. The same-editor fix also has a narrower path-matching gap. Neither case overwrote the original saved hero.

All 15 browser suites passed at least once. The first run was 14 of 15, with a mythical level-reduction timeout at 360px. The previously intermittent dual-editor suite passed all 20 cases in each of three runs. The builds, strict lint, full content validation and search assertions passed. The accepted concurrency limitation and deferred ownership cleanup remain as designed.

## New findings

### V1 · Medium · The sheet can create a counter that cannot be saved or reimported

**Verified regression at the boundary between editing and validation.** With a version 1 Vesper Vale export, set only `sheet.resources.maxHP` to `12.5`, leaving `state.hp` at `12`. Import the file, open the sheet and press **Increase HP**. Chrome showed 12.5 and a storage warning. Retry left 12 in storage. Export contained 12.5 and Import rejected that export with a `state.hp` error. Returning HP to 12 restored saving. The same operation on `a309da0` persisted 12.5.

`src/character/validateSheet.ts:200–211` permits finite resource maxima. `src/pages/CharacterSheet/Dashboard.tsx:53–59` passes the maximum to `src/pages/CharacterSheet/Counter.tsx:26–32,74–79`, which truncates input **before** applying the maximum. The result can therefore violate `counterIssue` at `src/character/validateSheet.ts:85–100`. A second, extreme case was verified in the actual resolver. With full Vesper HP, a max-HP adjustment of `9007199254740991` passes the individual safe-integer rule but produces an unsafe HP total. Both save and reparse reject it. See `src/pages/CharacterSheet/StatAdjustments.tsx:29–38,56–67`, `src/character/resolve.ts:223–236` and `src/character/ancestry.ts:306–322`.

**Impact and recommendation.** The triggers are unusual. Once triggered, other edits share the invalid draft and the backup requires correction. Retry guidance points to storage even with working storage. Guard the resulting counter before changing state, retain the previous valid value and identify the offending maximum or adjustment. Cover both cases with save and export/reimport checks. Keep historical JSON intact and preserve the approved integer rule and legitimate signed adjustments. No rounding or gameplay policy change is implied.

### V2 · Low · Same-editor navigation only recognizes the canonical spelling

**Verified residual A02 defect.** Save a hero, open `/hero-editor/?hero=<id>` or `/Hero-Editor?hero=<id>`, switch to Ancestry and use Heroes → Hero Editor. Both direct URLs loaded the right hero, but the menu link went to `/hero-editor` without the query. At 375 and 1280px the editor returned to blank Identity, and refresh stayed blank. The saved hero remained in the library. The canonical `/hero-editor?hero=<id>` preserved the section, and refresh reopened the hero.

`src/components/Navigation/index.tsx:65–70,265–274` uses route matching for the menu category but strict pathname equality for preserving the editor URL. `src/components/PageBoundary/index.tsx:34–40` keys its subtree by pathname. This is a residual A02 case also present at baseline. Use the router's exact-match semantics to recognize the active editor and preserve the current location. Add a trailing-slash direct-entry case to `scripts/check-editor-navigation.mjs`.

### V3 · Low · The search initialization measurement includes queries

**Verified tooling regression.** `scripts/search/check.mjs:238–257` starts a timer before `createSearch`, then runs four talent queries and other assertions before reporting initialization. The full check printed 50.00 ms. Three separate measurements with the same index took 24.3–25.9 ms for construction alone and 42.4–55.9 ms through the same four queries. That difference prevents a like-for-like comparison with the earlier metric. Record elapsed construction time immediately after `createSearch` and retain every assertion. This affects reporting only.

### V4 · Low · Intermittent mythical editor check, cause unconfirmed

At 360px, `scripts/check-mythic-editor.mjs:393–406` timed out after nine seconds waiting for **Arcane Message** in the reduction confirmation after cancelling removal, returning to Identity and requesting level 11. The diagnostic showed Lyra still at level 24, on Identity, with no captured page error. The other five widths completed. Two unchanged current-build reruns and one comparison run against the original production build from `a309da0` passed all six widths. All three used the same current fixture generator.

The script itself is unchanged from the baseline. This was a different interaction from A10. If it recurs, capture focus, the entered level, form submission and whether a preview was produced at `scripts/check-mythic-editor.mjs:104–117` and `src/pages/HeroEditor/index.tsx:329–342,748–757`. Retain the dependent-loss assertion. The timeout alone does not establish a lost purchase or a resolver regression.

## What was verified

I compared the working tree with `a309da029fc263f7b189260c7f517a0c2551cf1a`, which was also HEAD. The changes were uncommitted. I included all 105 tracked differences and nine pre-existing untracked files, including the audit, the new modules and the new tests. I read the original assessment and follow-ups in [the Phase 18 audit](phase-18-audit.md), the [editor guide](../../hero-editor.md#keeping-a-draft), [authoring guidance](../../content-authoring.md), [Phase 17D inventory](../dual-classing/phase-17d.md#inventory), [search guide](../../../scripts/search/README.md) and [setup and regression instructions](../../../README.md).

The results below come from this review unless identified as historical. Browser evidence uses isolated local Chrome contexts and synthetic heroes. Source references are relative to the repository root and use the reviewed working tree's line numbers.

| Finding | Assessment | Independent evidence |
|---|---|---|
| A01 Failed saves | Verified | `src/pages/HeroEditor/index.tsx:114–128,272–282,419–428` sets a synchronous failure flag before navigation can run. Router and unload checks read it. Chrome covered same-task Save then brand click, Back, cancellation, real reload dismissal at 1280px, unload events at all six widths, failed and successful retries, exact draft export, conflict and explicit discard. Ordinary first save, URL replacement and successful retries allowed departure. Sheet recovery also passed. |
| A02 Hero identity | Verified on canonical path. See V2 | `src/pages/HeroEditor/index.tsx:103–110,193–234,265–281` differentiates local selection from history changes and rereads storage on changed IDs. Chrome covered first-save focus, same-editor menu, section preservation, refresh, switching, missing IDs, Back, Forward and immediate Back after import at 360 and 1280px. |
| A03 Delayed import | Verified | `src/pages/HeroEditor/index.tsx:182–184,236–268,290–324,445–451` checks the revision after reading and again on confirmation. A fresh ID is saved before switching. Held reads followed by edits, a failed write, section changes, New, Manage or history changes did not create copies. Cancelling and reselecting worked. Failed writes preserved name, URL, record count and unload protection. |
| A04 Portrait privacy | Verified | `src/character/portrait.ts:1–34` checks the data URL, encoded alphabet, padding, decoded byte budget and raster signature. Only `src/pages/CharacterSheet/index.tsx:74–90` assigns the approved source to an image and handles decode failure. Chrome decoded PNG, JPEG, GIF and WebP. Remote, relative, blob, SVG, mismatched, broken and oversized historical inputs fell back to the icon. No external requests were intercepted. Original strings survived export. Print has no portrait image. |
| A05 Import and counters | Import and recovery verified. Counter production needs follow-up | The editor checks `File.size` before `File.text()`. Chrome accepted 10 MiB of JSON and 2 MiB of decoded PNG data, rejected one byte over each and made no additional read for oversized JSON. `src/character/validateSheet.ts:62–117` and `src/character/drafts.ts:467–533,550–557` separate readable shape from playable values. Invalid counters failed parsing and saving. Manage Heroes exported the unchanged original, including whitespace, and a corrected import used a new key. See V1. |
| A06 Talent prerequisites | Verified | All 234 inventory IDs, rendered collapsed headers, offers and exact-name search results agreed. Only three authored display strings were added. No new mechanical gates were added. See the inventory comparison below. |
| A07 Character cycle | Verified | Independent traversal reproduced the original cycle and found none in current runtime imports. All 22 top-level function bodies matched across the move. Lifecycle, reductions, retained grants, learned IDs, defenses and companions passed. |
| A08 Rich content | Verified for sampled helpers and consumers | `scripts/check-character-content.mjs:42` runs `check-projections.mjs`. The shared fixture and real grants passed static extraction, React rendering, HTML and text clipboard formatting, full messages and attack excerpts. Browser tests independently exercised the book, copy buttons and simulated sharing. |
| A09 Setup and dependencies | Verified | Fresh offline install and isolated build succeeded. All 15 browser entry points matched the README. No version, URL or integrity drift. See the separate search timing issue below. |
| A10 Dual-editor readiness | Verified across three runs | `scripts/check-dual-editor.mjs:70–105` waits for a new hero query, matching Open Sheet target and displayed name, then activates a visible step or dropdown. The six-second timeout and prior assertions remain. Both legacy cases gained a 375px run in addition to 1280px. |
| A11 Sass migration | Verified | All 64 production CSS bodies matched the reconstructed pre-migration build. No import warnings remained. See the independent build and rendering comparisons. |
| A12 Hygiene | Approved subset verified | The only tracked deletions were `.DS_Store` and `src/.DS_Store`. They are unstaged. `.gitignore:2–4` matched root and nested Finder files, build caches and npm debug logs. All 145 tracked production files stayed unchanged. |
| A13 Cross-tab writes | Accepted, unresolved | The sequential two-page checks passed at all widths. The separate comparison and mutation remain visible in `src/character/drafts.ts:536–560`. Overlapping updates can still be lost. |
| A14 Shared ownership | Deferred as approved | Sheet imports remain in `src/components/DiceRoller/index.tsx:3–4`, `src/components/Bestiary/GMRoller.tsx:9`, `src/pages/PrintableSheets/Populated.tsx:9–14` and `src/pages/HeroEditor/index.tsx:8,68,339`. No cross-page reorganization was introduced. |

### Character records and recovery

On failure, the editor retains the edited draft and the last acknowledged baseline separately. Export uses memory and leaves protection in place. An extra first-write failure from a missing-ID URL kept the typed name and prevented unload until retry assigned the fresh URL. A held file read released after leaving the editor left the saved count unchanged at three. The stable clear callback resets feedback on an intentional switch. The shared hook still reports one generic error for all failures (`src/components/HeroSave/useHeroSave.ts:13–34`). The sheet uses its existing immediate router flag and mounts its unload handler with the recovery UI (`src/pages/CharacterSheet/index.tsx:414–439,458–513`). Native prompts remain browser-controlled. A cancelled reload was exercised in the editor. I did not test closing a physical tab or OS termination.

`scripts/check-drafts.mjs:98–149` covers negative, fractional, nonfinite and unsafe hero and companion counters, extras, legacy quantities and aligned indices. Zero, the safe integer ceiling, over-maximum values, nonnegative fractional gold, signed adjustments and GM overrides remain supported. Early planning records, custom content and sparse mythical progression through `Number.MAX_SAFE_INTEGER` passed. Structurally unreadable records remain isolated. The original JSON recovery path applies to otherwise readable records with invalid numbers (`src/pages/HeroEditor/ManageHeroes.tsx:139–161`). I also verified that requesting print for a flagged sample ID produced an unavailable message and zero paper sections. The portrait budget bounds decoded file bytes. It does not cap pixel dimensions or promise enough available browser storage.

### Independent inventory and projection checks

- The only change to `docs/archive/dual-classing/phase-17d.md` is an instruction above the table. Its 234 reviewed rows are unchanged from the baseline. `scripts/check-dual-talents.mjs:61–250` parses the rows, rejects malformed or duplicate entries, constructs expected labels independently and checks complete ID coverage. Default dual exclusions and the three special lines are explicit test expectations. The production formatter does not generate its own expected values.
- I separately read all rows and compared their requirements with the current index and exact-name results by class. There were 96 subclass requirements, 20 single-feature gates, three intersections and three additional conditional labels, giving 116 gated summaries. Opening Condemnation, Divine Fury and Vigilant Sentinel keep both gates. Diverse Pathfinder retains the alternative branches. Origin Magic and Origin Theme require a Furyspawn origin.
- `src/content/talentPrerequisite.ts:1–23` resolves an ID against the owning class, including the original member when a dual package omits the feature. The book and editor use this label. The syntax reader looks up the same owner locally and shares `prerequisiteLabel` with runtime code (`scripts/search/classes.ts:239–280`, `src/content/classStats.ts:62–66`). Purchase and retention still check actual features, subclass, available slots, independent grants and exceptions (`src/character/talents.ts:240–285,313–365`). Chrome also verified five representative deep links, keyboard collapse and touch reopening.
- Fresh extraction on each revision produced 1,975 records in the same order with identical IDs and destinations. A field-by-field comparison found only 116 changed descriptions and 23 changed mechanics strings, all class talents. For a hidden mechanics match the search engine may instead show the matching passage. The one-line UI can truncate long text.
- `scripts/projection-fixture.tsx` combines prose, an ordinary grant, emphasis, lists, a rule link, a modifier and marked attack text. `scripts/check-projections.mjs` checks words across consumers, limited dual wording, Quick Aid and elemental branches. HTML retains allowed markup and absolute local links. Plain text retains readable list markers. The full ability includes surrounding text and the attack excerpt selects only the marked passage. `src/utils/clipboardContent.ts:10–78` escapes trusted authored content separately from Roll20 name and field filtering in `src/pages/CharacterSheet/beyond20.ts:9–15` and `src/components/DiceRoller/sharing.ts:21–32,98–105`. No general serializer was added. Search probes assert that their source matched. Directly imported package data still needs a fresh module graph.

### Dependency graph and reconciliation

I transpiled each non-declaration TS/TSX source module with the installed TypeScript compiler and traversed the emitted relative static imports and re-exports, resolving directory indexes. I excluded assets, package and virtual modules and dynamic imports. All local code edges resolved. A strongly connected component scan found the sole cycle `classes → resolve → defenses → classes` in both the original 420-module tree and a reconstructed 422-module tree immediately before extraction. The current 423 modules and 1,134 edges contained zero cycles.

`src/character/defenses.ts:6–13` now reads `classDetails.ts`. The latter has a type-only dependency on the class input and no runtime return to the mutation module. `classes.ts:54–74` preserves the public exports. Comparing top-level functions in the old and split files after removing types and comments found 22 matches with no changed bodies. The extraction carries the existing read-only calculation and helpers together. It leaves mutation orchestration in one place.

`applyClass` still establishes compatible paths and grants, reconciles retained talent purchases, projects choices and eligibility, rebuilds the sheet and counters, then reconciles training, magic and companions (`src/character/classes.ts:637–697,779–795,1032–1078`). The added assertions at `scripts/check-dual-lifecycle.mjs:811–835,886–891` protect the original during previews and track a learned Summoner instance through replacement and conversions. Other executed cases check loss previews, class changes, level reductions, independently supported purchases, equipment, defenses, companion HP and expenditure.

## Regression results

I ran the following on macOS with Node 23.7.0, npm 10.9.2, TypeScript 5.7.3, Vite 6.1.0 and Sass 1.84.0.

| Check | Result |
|---|---|
| `npm run build -- --outDir <temporary-directory>` | Passed, including `tsc -b`. Vite took 3.09 seconds on this run. |
| `npm run lint -- --max-warnings 0` | Passed with zero errors and warnings. |
| `npm run check:content` | Passed, including TypeScript, `check-character-content.mjs` and `node --experimental-strip-types scripts/search/check.mjs`. |
| Isolated fresh setup | `npm ci --offline --no-audit --no-fund` installed 158 packages from cache. `npm ls --depth=0` and the production build passed. The emitted assets matched the working-tree build. |
| Repository checks | Tracked, staged and separate untracked whitespace checks passed. No new TypeScript suppressions. No changes to tracked production output, build configuration, PNG handling or the Netlify history fallback. |

Content coverage included 1,317 unique IDs, 388 class entries, 68 archetypes, 20 ancestries and 380 ordered mixed pairs, 70 theme talents, 12 styles, 60 techniques, 22 traditions, 198 battle spells, five rituals, 66 equipment pairings, 65 relics, bestiary digests and companion resolution. Progression passed 150 ordinary class levels, 105 class pairs × two orders × ten levels, all 234 talent expectations, nine configured dual advancement paths with reductions and all eleven mythical talents. Draft round trips, learning sources, dependent losses, upgrades, adjustment and defense checks passed. Search validation included extraction, destinations, ranking and source mutation probes.

### All 15 standalone browser suites

The first sandboxed Chrome launch aborted before application assertions. I reran with local Chrome 159.0.8154.113 outside the sandbox, external Playwright 1.66.1 via `PLAYWRIGHT_MODULE` and a separate Vite preview per suite. I ran suites sequentially against the isolated production output, preserving their internal concurrency, assertions and timeouts. The responsive set was 320, 360, 375, 390, 768 and 1280px. Some extended or expensive cases use a subset as specified by their scripts.

| Script under `scripts/` | Current build | Coverage observed |
|---|---|---|
| `check-editor-navigation.mjs` | Passed 3/3 | History, focus, menu, missing IDs, delayed reads, discard and confirmed imports |
| `check-character-import.mjs` | Passed | Portraits and backups, six widths with zero external requests, extended size and format checks at 1280px |
| `check-sheet-recovery.mjs` | Passed | Editor and sheet failures, Back, reload protection, retry, conflicting versions, export and discard |
| `check-concurrent-tabs.mjs` | Passed | Shared storage, sequential stale delete, stale edit, retry, no recreation after deletion, export, import and duplication |
| `check-learning-context.mjs` | Passed | Five public talent links, keyboard and touch, navigation, scroll, gear, advancement and reduction |
| `check-mythic-editor.mjs` | First run failed, then passed twice | Level reduction timeout at 360px on run one. Both repeats covered all widths, sparse levels, advancement and persistence |
| `check-dual-editor.mjs` | Passed 3/3, 60/60 cases | Includes the sheet helper, both legacy imports at 375 and 1280px, choice changes, previews and print navigation |
| `check-ability-order.mjs` | Passed | Custom ordering, persistence and restoration |
| `check-companion-sheet.mjs` | Passed | Companion controls, profiles, sharing and print links |
| `check-sheet-dice.mjs` | Passed | Deterministic dice, attacks, full ability sharing, mythical casting and outgoing events |
| `check-gm-dice.mjs` | Passed | GM roller and simulated sharing |
| `check-print-sheets.mjs` | Passed | Martial, caster, Summoner, three mythical variants and stress fixture, column persistence and saved-record preservation |
| `check-bestiary-browser.mjs` | Passed | Bestiary and hazard interaction, HTML and plain clipboard payloads and fallback behavior |
| `check-encounter-calculator.mjs` | Passed | Calculator interactions at all six widths |
| `check-monster-generator.mjs` | Passed | Generator and clipboard, including all 75 combinations at 1280px |

The Beyond20 tests simulate detection and inspect outgoing events. The designer's live Roll20 confirmation belongs to [Phase 17I](../dual-classing/phase-17.md#talent-audit-and-integration-milestones), recorded at `docs/archive/dual-classing/phase-17.md:55,87`. I did not run a live extension or send to Roll20. Browser copy checks inspect captured payloads, without verifying paste into external applications.

## Build, loading and rendering

For baseline comparisons I built Git source in a temporary directory with the same installed tools. To isolate the final Phase 18C-6 changes, I reconstructed the prior source from the current snapshot with the baseline SCSS, `classes.ts` and `defenses.ts`, excluding `classDetails.ts`. I also built a control with only the SCSS reverted in a temporary copy. These are reconstructions. No intermediate commit was available. I did not use the tracked deployment bundle as a source baseline.

| Production output | Git `a309da0` | Before A07 and A11 | Reviewed |
|---|---:|---:|---:|
| JS files | 319 | 319 | 322 |
| JS bytes | 3,497,554 | 3,507,305 | 3,510,417 |
| JS gzip bytes | 915,284 | 917,594 | 920,754 |
| Entry JS bytes | 310,393 | 310,443 | 310,550 |
| Entry JS gzip bytes | 100,608 | 100,621 | 100,698 |
| CSS files | 64 | 64 | 64 |
| CSS bytes | 177,227 | 177,227 | 177,227 |
| CSS gzip bytes | 51,359 | 51,359 | 51,359 |

Gzip uses level nine on each emitted file separately. The full JS change from Git was +12,863 bytes or +5,470 compressed, with +90 compressed bytes in the entry. The largest JS file was 465,600 bytes. No large-chunk or Sass warnings appeared on the current build. Vite reported that the external directory would not be emptied. Node reported experimental type stripping during search. Single-run timings are descriptive.

For a route sample I recorded distinct JS resources in fresh 1280×900 Chrome contexts after the target UI appeared, then summed the corresponding production files. Each cell gives the file count and gzip bytes. These are observed payloads, excluding CSS, images and network headers.

| Route or action | Git baseline | Before A07 and A11 | Reviewed |
|---|---:|---:|---:|
| Home | 4 / 103,562 | 4 / 103,572 | 4 / 103,649 |
| Optional Rules | 13 / 109,925 | 13 / 109,926 | 13 / 110,000 |
| Commander, Constant Helper | 32 / 117,333 | 32 / 117,563 | 32 / 117,645 |
| Vesper editor | 54 / 208,522 | 54 / 210,393 | 57 / 212,947 |
| Vesper sheet | 62 / 217,944 | 62 / 219,036 | 65 / 221,583 |
| Vesper print | 52 / 206,223 | 52 / 206,865 | 55 / 209,458 |
| Home after opening search | 9 / 336,773 | 9 / 337,354 | 9 / 337,431 |

The three additional requests appeared on character routes. My saved Vesper fixture and readiness points differ from the audit's ordinary-hero sample, so absolute request counts differ. The route-level `lazy` imports in `src/App.tsx` and the dynamic search imports in `src/search/load.ts` are unchanged. All four virtual search data chunks appeared only after opening search in these samples. I found no sign of unintended eager content loading.

Search JSON grew from 1,237,070 to 1,241,306 bytes. The standard check reported 224,432 gzip bytes and median/p95 queries of 5.26/9.59 ms. Its initialization output includes extra work as described above.

### Styles and print

- `src/styles/index.scss` forwards definitions. Layouts import responsiveness and colors, responsiveness imports breakpoints and controls import colors. `src/index.scss` loads controls once with `meta.load-css` after the heading rules. All 67 imports across 61 files are gone. Seven pre-existing wildcard color imports using `@use … as *` remain outside the migration.
- The pre-migration build emitted 266 import warnings plus repetition notices. Comparing all 87 non-shared SCSS entries separately, 86 expanded outputs were identical and only blank lines differed in `src/index.scss`. All 64 production CSS files matched by name and bytes against the pre-migration reconstruction. The original Git build had one filename difference, `download-Xw0DnVlm.css` versus `portrait-Xw0DnVlm.css`, with identical contents. There was no new duplication or cascade change in emitted CSS.
- I compared 42 pairs of Chrome viewports against the reconstruction before A07 and A11, covering home, Optional Rules, Constant Helper, saved Vesper editor, sheet, print preview and global search at all six widths. All document dimensions and scroll positions matched, with no horizontal page overflow. On the first pass 38 of 42 screenshot pairs matched exactly. Four touch search captures differed only in the top 50 pixels at 320, 375, 390 and 768px. A touch recapture gave inconsistent frames, including a still-loading homepage behind the dialog. I repeated the comparison after explicitly waiting for home, using keyboard activation and requiring four consecutive matching frames. All six search pairs then matched exactly. I found no persistent layout difference. The initial touch pixel variation remains unexplained.
- I generated four pairs of Vesper PDFs in Chrome for Letter and A4 with one and two columns. PDFKit found matching page counts, dimensions, extracted text and rendered thumbnails on all ten pages per build. Each format had three pages at one column and two at two columns. The earlier 24-pair comparison was broader. The permanent print suite separately covered the larger fixtures.

## Maintainability and accepted decisions

The remediation reduced setup and authoring friction. Sass 1.84.0 is a direct development dependency and ScrollToTop now uses the declared `react-router-dom`. All 222 lockfile entries including the root retained their versions, resolved locations and integrity values. Only the root development declaration and peer/optional flags changed. The README distinguishes npm checks from each Chrome entry point and the imported helpers. I verified all 15 use the Chrome channel, accept the external module and consume the supplied output path.

The main added complexity is concentrated in the editor. Its saved snapshot, synchronous failure flag, feedback, selected URL identity and revision each answer a different question. A future replacement path needs to invalidate pending work, preserve failed edits and advance the saved identity only on success. The navigation and recovery suites are the relevant safeguards. The read-only class projection remains substantial, but the change leaves ownership and loss ordering explicit. The independent Markdown inventory and syntax-based search reader cost maintenance when changing names or JSX. Keeping them independent gives a useful check against drift. No new account layer, generic content interpreter or storage coordinator appeared.

**A13 remains open by design.** The stale check compares the previous whole record, followed by a separate synchronous mutation. I verified sequential conflicts and recovery. I reviewed the prior overlapping-write and ownership experiments at `docs/archive/codebase-audit/phase-18-audit.md:94–102,118–142,194–218,275–277` without rerunning them. They demonstrate possible lost updates and stale visibility across handoff. They do not establish a frequency in normal play. No temporary locks or atomicity claim were introduced. Keep [one editing tab per hero](../../hero-editor.md#keeping-a-draft). A future authority must compare the expected version and commit a write or deletion atomically, reject stale or missing versions and leave the conflicting draft recoverable.

**A12 and A14 retain the approved scope.** The documented rationale at `docs/archive/codebase-audit/phase-18-audit.md:80–93` remains sound. Keep tracked `dist/` until publishing dependencies are confirmed. Retain `src/pages.zip` pending archival review, the nested `legends-rise-srd/.gitignore` pending ownership confirmation and both template SVGs pending usage review. The public SVG is still copied by Vite. Shared sheet helpers can stay with their current owners.

## Limits and handoff

This review covers local production Chrome and source and logic checks. It does not establish Safari, Firefox, physical mobile, private-mode, physical printer, live hosting or cross-process concurrency behavior. The clean install used cached packages. The graph concerns static runtime imports. Representative visual comparisons and rich-content fixtures do not exhaust every page, device or future JSX helper.

The original Phase 18D review added only this report. The findings and source line numbers above describe that snapshot. The designer subsequently approved the four corrections below.

## Phase 18D-1 remediation

The comparison for this follow-up is the approved, uncommitted Phase 18D tree. The earlier Git baseline includes other Phase 18 work. This pass changes five application files, six regression or measurement scripts and four documentation files. It leaves the version 1 schema, A05 validator, published content, class resolution order, lazy imports, dependencies and hosting configuration intact.

### V1 · Gameplay counters

A finite maximum is valid custom data even when it cannot itself be saved as a counter. Truncating input before applying a fractional limit could turn 13 into 12.5. Separately, a safe signed adjustment plus a base statistic could exceed the safe-integer range. Full counters used to copy that total. Both paths could make subsequent saves and reimports fail.

- [Counter](../../../src/pages/CharacterSheet/Counter.tsx) bounds the result and applies the existing `validCounter` check after the limit. It distinguishes an incomplete number from deliberately clearing the field. HP at 12 of 12.5 stays at 12 on an attempted increase. Decreasing and increasing again still work. The maximum stays visible with a short explanation. Long maximums move out of the narrow input area.
- The same control covers HP, temporary HP, recoveries, mana, hero points, extra class or custom pools and companion HP and temporary HP. It also serves the roller’s transient fortune controls. At 9,007,199,254,740,991 the plus control stops. An explicit entry above that ceiling is bounded. Fractional gold stays in its separate decimal field.
- An extra Chrome check found that Arrow Down on 10 of 7 recoveries went directly to 7 even after the minus button spent one. The input now uses the recorded surplus as its upper bound until spent. Both paths give 9. [Companions](../../../src/pages/CharacterSheet/Companions.tsx) preserves recorded HP when only temporary HP changes, even if the displayed value is capped. Its existing maximum check and Full HP behavior remain in place.
- [Automatic counter updates](../../../src/character/ancestry.ts) follow a new HP, recovery, hero point or mana value only if it is representable. A full Vesper with a maximum HP adjustment of 9,007,199,254,740,991 keeps the adjustment and 12 recorded HP. The sheet flags the unusable maximum. No historical data is rewritten. See the [editor guide](../../hero-editor.md) for the player-facing behavior.

[Stat adjustment checks](../../../scripts/check-stat-adjustments.mjs) exercise exact safe totals, overflow, negative, fractional and nonfinite projections, including absent mana. [Character import checks](../../../scripts/check-character-import.mjs) exercise direct entry, clearing, incomplete input, touch, Enter, Space, arrows, surplus recoveries, a custom pool, fractional gold and the extreme GM adjustment. They compare local storage, reload, downloaded JSON and a new imported copy at every width. [Companion checks](../../../scripts/check-companion-sheet.mjs) cover the integer ceiling, separate health pools, surplus retention, restoration, reload and export, with import at 375 and 1280px. Existing invalid-file and original-backup assertions remain intact.

### V2 · Editor identity

[Navigation](../../../src/components/Navigation/index.tsx) compared the literal pathname even though React Router accepted alternate spellings. The menu could discard the selected query and remount a blank editor. The menu and [scroll effect](../../../src/components/ScrollToTop/index.tsx) now use the router’s end match for the editor. The menu retains the current location, including its spelling, query and hash. Query replacement during editing leaves scroll alone.

[Navigation checks](../../../scripts/check-editor-navigation.mjs) open `/hero-editor`, `/hero-editor/` and `/Hero-Editor` with the saved ID, navigate to Ancestry, follow Heroes → Hero Editor and verify both the retained section and the hero after reload. The first autosave, Back and Forward, discard protection, immediate Back during import and delayed file-read cases remain in the suite. No new router, identity store or redirect was needed.

### V3 · Search timing

The old 50.00 ms reading included four searches and assertions. [The check](../../../scripts/search/check.mjs) stops the construction timer immediately after `createSearch`, times the first unfiltered `dazed` query before asserting its destination and samples 50 passes over 83 queries after the correctness checks. The [measurement instructions](../../../scripts/search/README.md#measuring-search) include a separate browser resource probe.

| Measurement | Observed on the final build or source |
|---|---|
| Local Chrome asset window | 14.7–18.2 ms across six fresh contexts, earliest start to last response. No search assets before opening, then the engine and four data modules. |
| Search payload | All five files identical to Phase 18D, 1,225,052 decoded bytes, 233,782 gzip bytes. The separate 1,975-record JSON representation was 1,241,306 bytes, 224,432 gzip. |
| Node in-memory construction | 23.88 ms |
| First Node query | 16.42 ms |
| 4,150 warm Node calls | Median 4.95 ms, nearest-rank p95 8.30 ms |

These timings describe local samples. The browser window excludes work after the responses. The Node samples exclude asset loading and extraction. Adding them would not predict time to visible results. There was no evidence of a practical regression warranting search changes.

### V4 · Mythical level reduction

The first Phase 18D timeout at 360px lacked a focus trace. Repeating the same transition with event capture reproduced the failure twice in 360 attempts, at 768 and 1280px. In both cases Apply Level received focus, the editor’s scheduled navigation focus moved to Identity, Enter reached the heading and there was no form submission. The reduction preview was never requested. Waiting for heading focus produced 360 submissions in 360 attempts across the same widths.

[The mythical browser check](../../../scripts/check-mythic-editor.mjs) now waits for the focused Identity heading before filling the level and pressing Enter. All three consecutive isolated suite runs passed all six widths. The original nine-second timeout, Arcane Message loss assertion and confirmed level 11 result remain. This is a reproduced synchronization failure. The precise cause of the earlier uninstrumented event cannot be proven retrospectively. No production timing or progression logic changed.

### Build and regression evidence

The final isolated `npm run build -- --outDir <temporary-directory>` passed TypeScript and Vite. Vite took 2.82 seconds and reported only that it would leave the external directory intact. There were no Sass or large-chunk warnings. `npm run lint -- --max-warnings 0` and `npm run check:content` passed. Node 23.7.0 reported its experimental type-stripping notice. The complete checks covered 1,317 unique IDs, 150 ordinary class levels, all 2,100 ordered dual resolutions, 234 independently audited talents, nine dual progression paths, mythical advancement and reductions, all eleven mythical talents, character round trips, recovery, companion resolution and search assertions.

Static runtime import and re-export analysis after TypeScript transpilation found 423 source modules, 1,135 local edges, zero unresolved local edges and zero cycles. The one additional edge imports the existing numerical validator. This check excludes lazy dynamic imports. Gzip figures below use level nine per emitted file.

| Production output | Phase 18D | Phase 18D-1 | Change |
|---|---:|---:|---:|
| JavaScript bytes, 322 files | 3,510,417 | 3,510,871 | +454 |
| JavaScript gzip bytes | 920,754 | 920,955 | +201 |
| Entry bytes | 310,550 | 310,554 | +4 |
| Entry gzip bytes | 100,698 | 100,711 | +13 |
| CSS bytes, 64 files | 177,227 | 177,227 | 0 |
| CSS gzip bytes | 51,359 | 51,359 | 0 |

Every CSS filename and byte matched the approved build. The largest JS file stayed at 465,600 bytes. Unstaged, staged and individual no-index whitespace checks on all ten untracked files passed. Tracked `dist/` matched `a309da0`. No new TypeScript suppressions or lint exclusions were added.

### Final browser inventory

All 15 standalone suites passed on the first complete Phase 18D-1 run. Each ran separately against the same final production directory in Chrome 159 with Playwright 1.66.1. The affected counter, editor, companion, mythical and search interfaces were checked at 320, 360, 375, 390, 768 and 1280px. Individual extended cases keep their existing viewport subsets. The [browser reference](../../../README.md#browser-regression-reference) gives the commands.

| Suites | Final result |
|---|---|
| `character-import`, `editor-navigation`, `sheet-recovery`, `concurrent-tabs` | 4/4 passed. Both counter round trips, all three path spellings, failed saves, recovery and delayed reads passed at every width. |
| `learning-context`, `mythic-editor`, `dual-editor` | 3/3 passed. Learning filters and expanded cards survived edits. The mythical run passed again after the three isolated passes. All 20 dual-editor cases passed without retries. |
| `ability-order`, `companion-sheet`, `sheet-dice`, `gm-dice` | 4/4 passed, including companion HP, temporary HP and simulated sharing. |
| `print-sheets`, `bestiary-browser`, `encounter-calculator`, `monster-generator` | 4/4 passed, including seven print fixtures and all 75 generator combinations at 1280px. |

The missed submissions during diagnosis are recorded under V4. There were no intermittent failures in the corrected suites. During test development a duplicate local name in the new adjustment assertions prevented the targeted check from starting. Renaming that variable resolved it. The targeted check and both complete content runs then passed.

### Designer acceptance

- [ ] On a copy of Vesper with 12 HP and a 12.5 maximum, spend and restore one point. Check the explanation, refresh, export and reimport. Confirm the file keeps 12 HP and the 12.5 maximum.
- [ ] Apply a signed GM adjustment, spend a point above a reduced maximum and change companion temporary HP. Confirm the other counters and fractional gold stay intact.
- [ ] Open a saved hero through both alternate URLs. Select Ancestry and use Heroes → Hero Editor. Check the section, reload the selected hero and try Back and Forward.
- [ ] Reduce a mythical caster with dependent spells to level 11. Review the listed losses, cancel, then repeat and confirm on a copy.
- [ ] Open Search from a fresh home page and try `dazed` followed by a class talent. Verify the result and destination.

### Scope and limits

The changes reuse the validator, shared control, resource update function and route matcher. The synchronization change is local to the test, and the performance work is local to measurement and documentation. Most added code is regression coverage. This scope is proportional to the observed failures. The independent mechanics, inventory, loss and recovery expectations remain intact.

Chrome used local production previews with simulated touch and keyboard input. Physical devices, other browser engines and live integrations remain outside these checks. A13 still permits overlapping writes across tabs, so use one editing tab per hero. The sequential conflict checks give no atomicity guarantee. A14 stays deferred. Phase 18D-1 stops here for designer review.
