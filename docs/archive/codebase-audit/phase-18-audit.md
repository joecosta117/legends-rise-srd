# Phase 18A independent engineering audit

> **Historical record.** Phase 18 was subsequently deployed successfully. See the [current developer guides](../../README.md) for today’s workflow.

**Phase 18 is closed.** See [final dispositions and release preparation](#phase-18f-final-dispositions-and-release-preparation). The original read-only assessment used `a309da0` on 24 December 2026. Earlier priorities, approval requests and test limitations describe the work at each milestone.

## Phase 18C-1 follow-up · A01

**Approved by the designer.** The assessment below records the original Phase 18A behavior and priorities. This follow-up covers A01 only.

A failed editor write kept the draft in React state, but the original discard check ran only when replacing a hero inside the editor. The brand link and browser Back could unmount it. In `src/pages/HeroEditor/index.tsx`, save now records failure synchronously in a ref. The editor uses the sheet’s React Router blocker pattern, shared ConfirmationDialog and a beforeunload handler that reads the same ref. Cancelling keeps the current section and draft. Internal query replacements keep the editor mounted and bypass the route prompt. An intentional local discard clears protection once.

`src/components/HeroSave/index.tsx` shows **Retry Save** on failure. `useHeroSave.ts` explains that the edits exist only in this tab. Retry uses the last successful baseline. Export JSON still downloads the current in-memory draft without clearing protection. Version 1 serialization, ordinary autosave and stale-write checks are unchanged.

**Evidence.** The extended `scripts/check-sheet-recovery.mjs` passed editor and sheet checks in local Chrome at 320, 360, 375, 390, 768 and 1280px. Cases include ordinary and dual-class heroes, successful autosave and URL replacement, failed manual save and brand navigation in one task, failed autosave, Back, cancellation, confirmed discard, inaccessible storage, full exported JSON equality, failed and successful retries and another tab’s newer record. The test cancelled a real reload prompt at 1280px and checked the cancelable beforeunload event at every width. Tab closure uses that same browser event. The browser controls whether a native prompt appears.

**Validation limits.** TypeScript, strict lint, content checks, the temporary production build, learning context and mythical editor checks passed. The unchanged dual-editor suite passed 17 of 18 cases on each of three runs. The hidden section dropdown timed out for Warrior once and Swordmage twice, consistent with the A10 symptom. Each case passed on another run. Swordmage also passed alone against both the original audit build and the A01 build. The full suite remains intermittently failing. No A02–A14 remediation was attempted.

## Phase 18C-2 follow-up · A02, A03 and A10

**A02.** The main Hero Editor link retains the current editor URL. Switching from a saved hero to another hero or starting a new one creates a history entry. First save replaces the blank entry. The editor distinguishes its own URL updates from a change of hero in browser history, rereads the saved record for the latter and protects failed edits across both route and hero changes. The shared save hook supplies a stable clear callback. Ordinary edits keep their section and local controls mounted.

An immediate Back after confirming an import exposed a second timing issue. A Chrome trace showed the browser returning to the old URL before React Router committed the imported ID. The draft had already changed. A controlled immediate Back reproduced that mismatch before the correction. The editor now requests a synchronous router update only when writing a different hero ID. The same probe reopened the previous hero at 360 and 1280px.

**A03.** A file read captures the editor revision. A later edit, failed save, section change, selection or unmount invalidates the result. Stale reads cannot create a saved copy. A current import checks the live unsaved flag and rechecks its revision at confirmation. The user can choose the file again after a cancellation. The version 1 format is unchanged.

**A10.** Before the test change, both Swordmage and Warrior reached the section lookup with an empty query and the blank hero summary after file selection. The old helper could mistake a temporarily absent desktop step for mobile layout. The new helper waits for the imported ID, matching Open Sheet link and displayed name, then targets a visible step or dropdown. Both legacy cases run at 375 and 1280px. No existing case, assertion or timeout was relaxed.

**Final validation.** On the isolated production build, `scripts/check-editor-navigation.mjs` passed three consecutive runs at all six responsive widths, including immediate Back at 360 and 1280px. It checks menu navigation, refresh, first save, selection, missing IDs, failed-save cancellation and discard, delayed reads, confirmed imports and record counts. The full `scripts/check-dual-editor.mjs` passed three consecutive isolated runs of 20 cases each. One earlier run during concurrent Chrome testing timed out in four other interactions (Bard, Arcanist, Summoner and Rogue). The hidden section dropdown failure did not recur. The precise cause of those other timeouts is unconfirmed.

Editor and sheet recovery, learning and advancement, mythical editor and companion browser checks passed across all six widths. Version 1 persistence and content checks, TypeScript, strict lint, build and whitespace checks passed. Only the known Sass import warnings appeared in the build. No tracked production artifacts changed. The designer approved Phase 18C-2.

## Phase 18C-3 follow-up · A04 and A05

**Approved by the designer.** The original audit below describes the pre-remediation behavior.

**A04.** Version 1 allowed any portrait string and the digital sheet passed it directly to an image. No uploader or narrower format contract was present. The shared `src/character/portrait.ts` now checks base64 syntax, decoded byte count and matching PNG, JPEG, GIF or WebP signatures. The digital sheet alone renders portraits and falls back to its existing icon on a blocked source or decoding error. The editor identifies blocked sources without loading them. Print has no portrait image. Stored and exported strings survive, including hidden oversized historical portraits. The 2 MiB limit applies to image file bytes after base64 decoding. It does not bound pixel dimensions.

**A05 measurements.** Before setting limits, I measured UTF-8 version 1 exports with the same two-space formatting as Export JSON. All eight synthetic fixtures subsequently passed a local Chrome import and export comparison allowing only the fresh ID and save timestamp to differ.

| Fixture | JSON bytes |
|---|---:|
| Level 1 Vesper Vale | 4,044 |
| Level 10 Warrior | 11,535 |
| Level 10 Arcanist | 12,169 |
| Level 10 dual Arcanist/Druid | 12,848 |
| Level 15 Summoner with two companions and spent Double Conjuring | 13,330 |
| Level 15 mythical Warrior | 12,442 |
| Level 10 Warrior with extensive custom content | 33,166 |
| Level 10 Warrior with a 145,672-byte JPEG | 205,810 |

Both proposed limits leave ample room for these examples. The editor checks **10 MiB** before File.text and rejects supported embedded images over **2 MiB** before saving. Browser storage has its own quota. A confirmed import previously could replace the active draft when saving the copy failed. The editor now checks the current revision and writes the fresh record before switching. Failed reads, validation and writes preserve the active draft, URL and failed-save protection.

**Compatibility.** Version 1 retains the early planning draft path. Gameplay counters now require nonnegative safe integers, including class resources, companion health, legacy quantities and aligned indices. Fractional nonnegative finite gold, signed adjustments, GM overrides and mythical progression remain supported. No resource maximum is imposed. Manage Heroes separates otherwise readable records with invalid numbers, gives the first field and its allowed range and exports the original JSON verbatim. Correct a copy and reimport under a new ID. The original remains flagged. Unreadable records remain isolated and untouched. Play and print avoid substituting the sample hero for a record needing repair.

**Evidence.** The new `scripts/check-character-import.mjs` intercepted zero external requests across editor, sheet and print in Chrome at 320, 360, 375, 390, 768 and 1280px. It checks reload, backup fidelity, failed imports during unsaved edits, retry, recovery and duplication. Extended 1280px cases cover all four raster formats, blocked URLs, malformed images, historical oversized data, both limits exactly and one byte over, and the File.text call count. Extended `scripts/check-drafts.mjs` covers numeric boundaries and compatibility.

Content and persistence checks, editor navigation, editor and sheet recovery, learning and advancement, all 20 dual-editor cases, mythical editor, companion sheet and print checks passed. TypeScript, strict ESLint and the isolated production build passed with only known Sass import deprecations. No tracked build output changed.

## Phase 18C-4 follow-up · A06 and A08

**Approved by the designer.** Phase 17D remains the independent source of reviewed talent expectations. The original audit below describes the earlier behavior.

**A06.** All 234 rows matched the structured eligibility review. Twenty feature gates lacked a visible feature label. Seventeen stood alone and three also required a subclass (Opening Condemnation, Divine Fury and Vigilant Sentinel). All 96 existing subclass lines carry separate information. Zero explicit lines merely repeated a required feature name. Diverse Pathfinder has two alternative branches. Origin Magic and Origin Theme require a Furyspawn origin. Those three now state the existing conditions explicitly. Broader examples, independent benefits and restrictions at use remain in their bodies. No mechanical disagreement was found.

The book and editor resolve each required ID on the owning class, including the original member of a dual package. This also preserves official spelling in missing-feature explanations. The static reader looks up the same owner-local record. A small shared formatter joins the feature label and any authored restriction. This preserves ownership checks, independent grants and exceptions without importing a global catalog. All 116 gated talent summaries now start with the applicable requirement. The searchable mechanics changed on 23 entries. A comparison of serialized indexes found no other field changes, with all 1,975 result IDs, destinations and their sequence preserved.

**A08.** The tested existing JSX helpers already supplied the relevant words to their active consumers. The gap was regression coverage. The new authored fixture and `scripts/check-projections.mjs` exercise rendering, static text, links, emphasis, lists, modifiers, attack metadata and excerpts, ordinary and limited grants, generated Quick Aid text and chosen elemental benefits. Clipboard actions belong to the bestiary and generator. Their HTML escaping remains separate from outgoing Roll20 punctuation handling. No general JSX interpreter or sanitizer changes were needed.

**Isolated exercises.** A temporary copy was restored and compared with the workspace after the probes.

- A. Changing only Constant Helper’s `requiresFeature` to Commanding Attack updated rendered publication, editor labels, missing and owned offers and both search fields. The old review failed as intended. Updating the inventory and removing the default dual exclusion passed all 234 cases since the package already supplies Commanding Attack.
- B. Emphasized text inside Arcane Upgrades’ OrdinaryGrant reached the rendered book, class search, both clipboard formats and the full ability message. The clipboard check called the formatter directly. A separate dual-package marker appeared after fresh process loading. Reader mutations now assert their source matches.
- C. Renaming Quick Aid to Timely Aid while keeping its ID updated the dependent header, missing-feature reason and search summary. Updating the reviewed name passed the 234 cases. Constant Helper retained its destination. The feature’s own fragment became `details/timely-aid`. A real rename would need a route alias for the old fragment, plus review of prose and literal test examples. No live feature was renamed.

**Validation.** Content checks compare all 234 collapsed headers rendered by React with the review, check search fields and verify dual offers in both class orders. Chrome opened five representative talent deep links, collapsed by keyboard and reopened by touch at 320, 360, 375, 390, 768 and 1280px without page overflow. All 20 dual-editor cases, editor learning, advancement, Character Sheet dice and simulated Beyond20 messages, bestiary and generator clipboard and print checks passed. Ordinary progression and all 2,100 dual package and level combinations passed. TypeScript, strict lint and production build passed with known Sass import warnings and Vite’s temporary output directory notice. No live Roll20 or other browser engines were tested.

## Phase 18C-5 follow-up · A09, A12 and A13

**A09 addressed. Approved A12 cleanup complete. A13 sequential checks passed and an overlapping lost update was reproduced.** See Phase 18C-6 for the final concurrency decision. The original assessment below records the earlier checkout.

### Setup and repository decisions

The [README](../../../README.md) now covers setup, isolated output, preview, architecture and the standalone suite map. Sass 1.84.0 is an exact development dependency. The lockfile retained every package version, resolved URL and integrity value. Only the root declaration and peer/optional flags changed. ScrollToTop imports useLocation from the declared react-router-dom package. No application dependency, deployment setting or build partition changed.

On macOS with Node 23.7.0 and npm 10.9.2, an isolated source copy without node_modules or dist passed `npm ci --prefer-offline --no-audit --no-fund` (158 packages), `npm ls --depth=0`, production build, strict lint and `npm run check:content`, including TypeScript and search. npm could reuse its cache. This verifies a clean dependency tree on this machine. Chrome 159.0.8154.113 with external Playwright 1.66.1 passed editor navigation, character import, editor/sheet recovery, two-tab conflicts, learning/advancement and all 20 dual-editor cases against that build. Responsive suites covered 320, 360, 375, 390, 768 and 1280px. Only known Sass import deprecations appeared. Tracked build output was unchanged.

Removed the two tracked Finder files from the root and src. Root ignores now cover .DS_Store at any depth, TypeScript build caches and npm debug logs. The ignored Finder file in the nested directory and local node_modules caches are disposable. The empty experiments/roll20 directory has no tracked content.

| Retained artifact | Evidence and recommendation |
|---|---|
| dist/ | 145 tracked files (HTML, 83 JS, 52 CSS and nine images). The index entered history in 0af1b5b on 17 December 2026 and changed in a775909 the following day. Vite builds and previews this directory by default. A clean build recreated output without it. netlify.toml specifies the SPA fallback only. Confirm the hosted build and publish settings and any manual publishing workflow before considering untracking. |
| src/pages.zip | Added in e1f2781 on 10 December 2026 alongside a Bard naming edit. The archive contains 68 TSX and 51 SCSS files plus directories and Mac metadata. Of 119 source files, 99 paths still exist and only 36 match byte for byte. No current source or hosting reference was found. Likely a snapshot. Verify archival value or retain an external backup before removal. |
| legends-rise-srd/.gitignore | Added in e172acd on 14 February 2025. Only tracked file in that subtree, with template-style rules scoped to it. No current build or deployment use found. Likely safe to retire if the owner confirms the directory is unused. |
| public/vite.svg and src/assets/react.svg | Both date to the initial Vite setup (7dad1e0). No current code references found. Vite copies the public asset to dist and its public URL may have external consumers. Retain pending review. The imported src/index.css remains active. |

### Cross-tab behavior

The permanent `scripts/check-concurrent-tabs.mjs` opens two pages in one browser context on the same origin. B holds a library snapshot while A saves. B's stale delete, edit and retry leave A's newer record intact. After reloading the newer copy through Manage Heroes, A deletes it and B cannot resurrect it by editing or retrying. Both conflicts preserve the draft through exact JSON export and cancelled navigation. Import and duplication create distinct keys while the conflicting draft remains exportable.

**Remaining risk.** A separate temporary probe bundled the actual draft functions and synchronized two pages just before calling saveDraft with the same baseline and different names. No pause or substitution was inserted between comparison and write. In the confirmation run, the measured call intervals overlapped in 37 of 40 ordinary Warrior trials and 40 of 40 custom-content trials. Both calls returned success in all 77 overlapping cases. Both original pages and a fresh third page subsequently agreed on just one edit. Either tab could win. Timing resolution limits classification of the other three trials. This deliberately synchronized test establishes possibility, not a normal-use failure rate.

Use one editing tab per hero. The subsequent feasibility study evaluated a per-hero Web Lock around the storage reread, comparison and save or delete in every participating tab. This requires asynchronous acknowledgement, ordered edits, navigation protection while writes are pending and an explicit fallback for unsupported browsers. A storage-event warning alone cannot make the check atomic. No locking or persistence behavior changed here.

### Persistence measurements

Local headless Chrome at 1280×900, no throttling. Fresh contexts used repeating level 10 Warrior, dual Arcanist/Druid, mythical level 15 Summoner with companions and custom-content Warrior fixtures. The one-hero case used the Warrior. Serialized values ranged from 8,469 bytes for one to 1,381,315 bytes for 100. The target was the first Warrior. No quota stress was attempted.

Median / p95 milliseconds after warmup. The temporary Vite bundle exposed checkStored for timing only. Forty observations per operation, averaging short calls in batches of 10–50 to reduce clock noise. The single-hero path is readDrafts plus find. The keyed probe is getItem plus parseDraft, excluding library warnings and recovery handling. Comparison uses a matching saved baseline. Saving changes the name immediately. Duplication uses a loaded list and writes a new record. Temporary copies were removed between samples.

| Heroes | Library | One via library | Keyed probe | Compare | Stringify | Save | Duplicate | Manage Heroes |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | .025 / .035 | .030 / .040 | .025 / .035 | .035 / .045 | .004 / .006 | .073 / .080 | .080 / .090 | 2.1 / 2.8 |
| 10 | .40 / .60 | .40 / .50 | .030 / .035 | .040 / .045 | .004 / .006 | .080 / .093 | .080 / .090 | 3.8 / 4.3 |
| 50 | 1.7 / 2.1 | 1.7 / 1.9 | .025 / .035 | .035 / .045 | .004 / .006 | .080 / .093 | .080 / .080 | 8.4 / 9.2 |
| 100 | 3.3 / 4.1 | 3.2 / 3.9 | .025 / .035 | .035 / .045 | .004 / .006 | .073 / .080 | .080 / .090 | 15.4 / 17.0 |

Manage Heroes used 25 separate production UI observations, from a programmatic click through populated dialog layout, including the library scan and React work. This excludes automation transport, paint and human input latency. Other columns exclude React. No change recommended at these sizes. A keyed lookup could save about 3 ms at 100 heroes on this machine but would not accelerate listing every hero. Recheck on slower devices or portrait-heavy libraries before optimizing.

## Phase 18C-5A · Concurrent persistence feasibility

**Assessment only.** The designer accepted A09, the approved A12 cleanup and the performance recommendation. A13 remains open for data integrity. Do not ship a per-operation Web Lock as a complete fix. The lock serialized access in the probe, yet two callers could still accept the same starting version. No change to performance, storage format or runtime behavior is proposed for this assessment.

### Findings and evidence

Each save replaces a complete hero. Two changes to different fields can erase one another. If a delete and save both succeed, either the update disappears or a deleted record returns. The earlier 77/77 result was a synchronized storage stress test. Neither that experiment nor the following observations estimate the frequency in normal play.

**Application workflows.** I reused the unmodified Phase 18C-5 production build after comparing its source copy with the working source. Headless Chrome 159.0.8154.113 used two same-origin pages and an independent reader in one isolated context. Each trial began with a fresh synthetic level 10 Warrior. The table counts pairs reporting two successes with only one final outcome. After feedback, I compared all three pages’ stored records. For simultaneous starts I dispatched input events or button clicks through the real UI handlers at a common target time. The second series launched Playwright actions in parallel with no common clock target. Neither series modified the app or storage methods.

| Actual controls on the same hero | Synchronized inputs | Parallel Playwright actions |
|---|---:|---:|
| Editor name / editor name | 8/8 | 8/8 |
| Sheet HP / sheet recoveries | 8/8 | 2/8 |
| Editor name / sheet recoveries | 8/8 | 0/8 |
| Editor name / confirmed Manage Heroes deletion | 8/8 | 0/8 |
| Three rapid name edits / sheet recoveries | 8/8 | 0/8 |

The synchronized mixed case retained the resource edit and lost the name. The confirmed delete reported success but the edited record remained. Rapid typing retained the latest name and lost the resource edit. The parallel series used fill, click and sequential keystrokes. The remaining 30 pairs showed a conflict on one side. These are automated contention cases, with eight trials per combination.

**Isolated storage probe.** A temporary harness reused the previously bundled draft functions outside the app. Two pages loaded the same baseline before requesting the same exclusive lock named `legends-rise:hero:<id>`. Each callback ran the real saveDraft or deleteDraft, including validation, reread, comparison and mutation. No delay split the check from the write. A third page checked the result. As a control, one page held a lock while the other requested it with `ifAvailable` and received no lock. A separate same-tab sequence applied 30 edits in order using the last successful version inside the callback. A thrown callback released the lock for another page.

| Queued exclusive requests | One success and one stale rejection | Both reported success |
|---|---:|---:|
| Save / save | 28/40 | 12/40 |
| Save / delete | 28/40 | 12/40 |
| Delete / delete | 34/40 | 6/40 |

An instrumented repeat changed the timing and produced 0, 2 and 1 double successes respectively in 40 trials per case. In one save/delete trace the first callback read Mira Stone, saved Page 0 and read back Page 0. The next exclusive callback still read Mira Stone and deleted it. All three pages subsequently saw absence. This demonstrates stale visibility across the handoff. It does not identify the browser’s internal cause. [Web Locks](https://www.w3.org/TR/web-locks/) coordinates cooperating callers sharing a storage bucket. [HTML Web Storage](https://html.spec.whatwg.org/multipage/webstorage.html) leaves cross-process agent cluster interactions unspecified. There is no portable freshness guarantee for a separate localStorage read at lock acquisition.

With nonwaiting requests, one caller was busy in all 120 simultaneous-start pairs. With starts staggered by 0–0.7 ms, one of 80 save/delete pairs still returned two successes. Its save ended about 0.3 ms before the delete callback began, and all three pages later saw absence. The other 239 staggered pairs across the three cases were busy or stale. A separate diagnostic held the lock for 5 ms after mutation and observed one stale rejection in each of 120 pairs. An arbitrary wait cannot establish correctness. No timer belongs in a proposed fix.

### Call graph and acknowledgement boundaries

`src/character/drafts.ts` owns the hero keys. checkStored compares a parsed stored record with the caller’s previous successful version using JSON serialization. A missing expected hero or an occupied new key fails. saveDraft then stamps modifiedAt and writes. deleteDraft separately removes the checked key. modifiedAt alone is not a version token. readDrafts returns a snapshot. No other application code mutates hero keys.

| Path | Present contract and consequence of asynchronous storage |
|---|---|
| Hero Editor in `src/pages/HeroEditor/index.tsx` | Fields, class and archetype changes, selection and loss confirmations, level reduction, manual Save and Retry converge on save → useHeroSave.persist → saveDraft. Child handlers mostly return void. Keep the current draft and controls responsive immediately. Move baseline advancement, saved feedback and first-save URL replacement to confirmed success. Keep Open Sheet unavailable until the displayed revision is saved. |
| Sheet in `src/pages/CharacterSheet/index.tsx` | PlaySheet.setState → save handles Dashboard HP, temporary HP, recoveries, mana, Hero Points, extras, Companions health and spending, encounter toggle/reset and notes. Combat order, StatAdjustments, custom features and shared Inventory (including miscellaneous gear) also reach save. Keep local changes and relevant prepare invalidation immediate. These controls need no synchronous disk result. Preserve functional updates against the latest draft. |
| Sheet identity and advancement | `IdentityActions.tsx` tests the immediate return from save for unsaved Edit Hero and confirmed Level Up. A Promise would always pass the condition. Await the exact revision before navigating, retain advancement state and prevent double submission. The already-saved Edit link can remain direct. |
| Import | Editor importFile → open → review commit calls saveDraft directly on a fresh UUID before replacing the current hero. Keep the revision check through acquisition and acknowledgement. Cancel a stale queued import before it writes. Serialize the final commit against context changes so it cannot create a stray copy or displace a newer edit. |
| Library actions | `HeroEditor/ManageHeroes.tsx` calls duplicateDraft → saveDraft for a new key and deleteDraft for the captured snapshot. Duplicate uses the displayed saved copy. Keep Load, Close, current-hero reset, success messages and list changes consistent with pending work. Revalidate deletion after acquisition. Reject an outdated snapshot even if the same tab just saved. Avoid nested requests for the duplicate key. |
| Recovery, export and print | `useHeroSave.ts` returns a saved object or undefined and manages feedback timers. Both pages own the draft and baseline. Editor and sheet Export JSON use memory and must never wait for or acknowledge a save. Library export uses its snapshot. `PrintableSheets/Populated.tsx` reads saved data independently. Gate the print link while pending or failed and retain sample-hero behavior. Direct print URLs can only show a saved snapshot. |

### What an asynchronous implementation would require

The shared hook can own pending state, ordering and feedback without rewriting the section editors. Changing its return type alone breaks both pages. A bounded design would touch approximately **7–10 runtime files** across drafts, useHeroSave, HeroSave, both page owners, IdentityActions, ManageHeroes and any shared pending/recovery controls, plus tests. Existing synchronous draft tests could continue exercising the inner operations if the application can only enter through guarded mutation paths.

1. Keep the per-hero identity independent of route and tab. All saves, creates, retries and deletes must use the same coordination boundary. Never steal a lock. Keep file reads, previews, confirmations and rendering outside it. After acquisition reread and compare against the caller’s acknowledged version. Adopting the newest stored record as the expected baseline would defeat conflict detection.
2. On edit, synchronously mark the active session pending, capture the immutable revision and update the visible draft. Process edits in submission order without debouncing. Each successful write advances the session baseline for its successor. Only the latest matching session and revision can replace visible state, show Saved, clear protection or navigate. A late response for an old hero must have no effect. Across tabs, the first valid commit wins. An outdated contender must receive a conflict and keep its draft.
3. Stop dependent writes after failure. Keep the newest draft and last acknowledged baseline. Retry that draft against the same baseline. Distinguish stale, busy, unavailable and quota errors. Export remains available. Explicitly reload or import a separate copy to resolve a conflict.
4. Protect the editor and sheet from the first pending tick using their router blockers and a synchronously readable pending/failed flag. The sheet currently mounts its unload handler only on failure. Cover Back, links, hero switches, New, Manage and history changes. Defer a blocked departure until successful acknowledgement, then resume once. On failure offer the existing cancellation, export and discard flow. Exempt the editor’s own URL replacement. Cancel ungranted requests on intentional discard. Once a mutation has started, settle it before switching and never promise rollback. Guard reload/close while pending. [beforeunload](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event) cannot await completion or guarantee a prompt on mobile.

### Compatibility and failure policy

[Web Locks](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API) requires a secure context. Top-level HTTPS hosting and [loopback development](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts) qualify. Plain HTTP on a LAN device generally does not. [Compatibility data](https://caniuse.com/mdn-api_lockmanager_request) reports Chrome 69+, Firefox 96+, Safari and iOS Safari 15.4+, and current Chrome and Firefox on Android. Only local Chrome on 127.0.0.1 in an isolated Playwright context was exercised. No hosted, physical mobile, Safari, Firefox or separate private-mode policy tests were performed.

Check secure context, API availability and actual acquisition. Catch request rejection, cancellation and [storage failures](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API/Using_the_Web_Storage_API) independently. Private and embedded contexts can have isolated or restricted storage. For any mode promising exclusive ownership, fail closed on an unavailable coordinator. Keep reading and export available, preserve any draft and explain why saving and deletion are unavailable. Continuing the present single-tab best effort on unsupported browsers would need explicit acceptance of weaker protection. Never silently retry a failed locked operation outside the lock. Old open builds can bypass coordination.

### Recommendation and review gates

| Option | Protection and cost |
|---|---|
| Current comparison plus one-tab guidance | Preserves sequential conflict handling. No prevention of overlapping writes. Already documented. |
| Cross-tab change warning | [Storage events](https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event) or BroadcastChannel can flag stale sessions and offer export/reload. They arrive asynchronously and cannot veto a completed write. Roughly 1–2 engineering days with tests, low to medium risk. |
| Short Web Lock around each operation | Enforces exclusion among participants. Confirmed stale visibility makes this insufficient. [Lock requests](https://developer.mozilla.org/en-US/docs/Web/API/LockManager/request) release on completion or throw. Abort can cancel a waiting request. Neither queue order nor immediate refusal guarantees fresh storage. Roughly 4–7 days including asynchronous UI integration and regression coverage, high risk for an incomplete fix. |
| Exclusive editing session for one hero | Smallest credible containment if only one editable view is acceptable. Acquire before enabling edits, retain while editing, refuse a second writer or deletion elsewhere and require a fresh reopen on handoff. Keep synchronous saves inside ownership and perform owner-initiated deletes under that same ownership. Coordinate other library operations by target ID. This prevents simultaneous cooperating owners during tenure. It still needs evidence for stale handoff, crash, background suspension, route transfer and old builds. Roughly 1–2 days for an isolated feasibility spike, then 4–7 days for a reviewed implementation and tests across about 6–9 runtime files. Medium to high UX and lifecycle risk. |
| Reliable concurrent writable tabs | Require one authority that atomically checks the expected version and commits the write or delete. Neither a localStorage flag/lease nor a timer, reread or warning provides that contract. This would require a separately approved persistence boundary change. Allow roughly 1–2 weeks or more for design, integration, compatibility and testing, subject to the chosen authority. |

**Decision.** Address the data-integrity risk now. Keep the current sequential guards and single-tab guidance. Seek approval for an isolated single-writer session assessment first if restricting simultaneous editing is acceptable. Do not claim full protection until ownership handoff passes. If both views must stay writable, a reliable correction exceeds the narrow lock proposal. Revisit the authoritative commit boundary separately. No new storage engine, backend or lock framework was introduced.

A future remote service would still need conditional save and delete on its own authoritative version. Explicit pending, confirmed and failed states, latest-draft protection and awaiting navigation would transfer. Browser lock ownership, lifecycle handling and local visibility workarounds would largely be temporary. Avoid building a cloud interface for this issue.

**Required regressions before approval.** Retain check-concurrent-tabs and A01–A03 coverage. Repeat same-time and staggered editor/editor, sheet/sheet, mixed, save/delete in both orders, delete/delete and rapid edits. Verify independent readers, feedback, exact export, no resurrection, conflict retry and independent heroes. Exercise new and sample creation, UUID collisions, duplication, delayed import, manual save during autosave, out-of-order completion, quota and denied storage, lock failure, cancellation, tab crash, suspended owner and fresh handoff. Check same-tick Back, reload, tab closure, first-save URL, advancement, Edit Hero and print against pending, success and failure. Include supported mobile and desktop engines. A passing timing sample alone is insufficient without a freshness guarantee.

## Phase 18C-5A follow-up · Exclusive editing ownership

**The designer accepted the assessment and approved deferral to the backend phase.** A long-lived Web Lock kept competing tabs out while held. A newly granted owner could still accept a stale record and overwrite the preceding owner's successful save. A13 remains open. Keep the existing sequential comparison, immediate saves, recovery and one-editing-tab guidance.

### Isolated Chrome evidence

The temporary harness used headless Chrome 159.0.8154.113 on loopback, independent same-origin pages in one isolated context, a synthetic level 10 Warrior and the previously bundled version 1 draft functions. The source copy matched the workspace. A single exclusive lock named after the hero storage key remained held by an unresolved callback promise until release. A contender could read the record while waiting. The prototype gated mutation on acquisition. No storage flags, polling, forced takeover or time-based freshness rules were used. These are deliberately scheduled lifecycle tests, not estimates of ordinary usage or a mounted React implementation.

- Thirty paired acquisition attempts each admitted one owner. A later nonwaiting request was also refused while held. During 30 owner edits, 30 competing acquisition attempts and 30 delete attempts were refused. Same-document history changes retained ownership across simulated editor and sheet URLs. Two different keys could be edited independently. Import-style creation and duplication used distinct fresh keys.
- Validation failure retained ownership for retry. A thrown lock callback released ownership. After an already settled save, reload, closing the test tab and isolated renderer termination each released the lock to a waiting page that saw the saved record. These checks did not simulate browser-wide failure or power loss. Chrome's simulated frozen owner kept the lock. A background or suspended tab could therefore block another view indefinitely.
- For rapid handoff, a viewer already had the old record in its storage view. The owner saved a new name or deleted the hero and released ownership in the same task. The waiting page reread after acquisition and attempted a separate HP edit or deletion. With a direct record read, **24/80** immediate edits lost the saved name, **19/80** deletes removed a newer version and **3/80** edits resurrected a deleted record. A third page checked the outcomes. In another 160 alternating handoffs, 48 initial reads were behind the last saved revision.
- When the next edit ran in a later browser automation call, all 19 stale initial reads in 80 trials led to safe stale-write rejections. This illustrates the value of retaining the previous-version check.

**Confirmation with the application's readDrafts reader.** Each trial checked the final record in both participants and a third page. The implementation distinction matters because a waiting reader can acquire the moment the owner releases, whereas an explicit new request usually incurs additional processing.

| Handoff | Observed outcome |
|---|---|
| Queued acquisition, immediate HP change | 20 of 100 lost the saved name. Both the acquired baseline and the synchronous comparison saw the old value. |
| Queued acquisition, separate later edit | 27 of 100 initial reads were stale. All 27 edits were rejected. |
| Fresh request after release acknowledgement, notification after release, save and release in separate tasks, or explicit acquisition followed by a later edit | 100 trials per variant, no stale reads observed. |
| Nonwaiting request near release, immediate edit | Of 500 attempts, 148 were busy, 351 preserved both edits and **one lost the prior save**. |
| Nonwaiting request near release, edit in a subsequent message task | 134 busy, 366 preserved both edits. |
| Nonwaiting deletion using a previously captured snapshot | 125 busy, 375 rejected as stale. |

The last three rows combine 200 starts offset by 0–0.9 ms and a further 300 concentrated at 0–0.3 ms per row. Timing was used to stress the handoff only. The first 200 immediate attempts had no failures. The narrower repeat caught one. Neither a fresh task, manual retry, notification nor a fixed wait establishes a portable freshness barrier. There was no demonstrated loss in the separate follow-up edit variant. Its safety under all schedules remains unverified.

[Web Locks](https://www.w3.org/TR/web-locks/) coordinates participants sharing a storage bucket and defines release on document cleanup and agent termination. [HTML Web Storage](https://html.spec.whatwg.org/multipage/webstorage.html) leaves multiprocess interactions between agent clusters unspecified. Exclusive admission therefore cannot certify the freshness of localStorage. The compatibility limits in the preceding assessment still apply. Only local Chrome was verified. Modern Safari, Firefox and mobile browsers have documented support in secure contexts, but their propagation, private browsing, suspension and restoration behavior was not tested. [Chrome's lifecycle guidance](https://developer.chrome.com/docs/web-platform/page-lifecycle-api) recommends releasing locks on freeze. A resumed page would have to gate editing again, reacquire and reconcile without dropping an unsaved draft.

### Application implications if reconsidered

- A document-level owner above the pathname-keyed PageBoundary in src/App.tsx could keep the same ID across editor and sheet routes. Acquire before enabling controls, reread the saved baseline, reject obsolete acquisition callbacks and protect against StrictMode remounts. Treat a hero switch or exit as a release only after resolving unsaved edits. A failed save retains the draft, ownership, export, retry and same-tick navigation protection. Reload creates a new contender. Never assume ownership survives restoration or take over a suspended owner.
- Ordinary edits could keep the synchronous saveDraft contract during verified ownership. Creation, sample first save, switching, import, duplication and deletion require asynchronous admission. Reserve the target key for each new copy, preserve delayed-import invalidation and acknowledge creation before switching. An owner can delete under its existing lock. Manage Heroes must guard any other target and retain the captured deletion baseline. Gate every mutation centrally as well as in controls. A disabled Save button alone leaves autosave paths open. Version 1, source ownership, character resolution, printing and local JSON export could remain unchanged.
- If implemented, use a compact **Read Only** label with the existing ToolTip infoLabel button and circular Info icon. Source inspection confirms hover, keyboard focus, Escape, click and touch handlers. Reserve “You currently have this character open in another tab. Close the other character view to enable editing here.” for confirmed competing ownership with automatic re-enablement. An explicit retry design must also explain how to retry. A busy lock alone can mean an operation or pending request. Use distinct checking, busy, unsupported and storage-error messages. With an exclusivity promise, deny mutations if ownership cannot be established. Preserve viewing, navigation, inspection, print and export. Disable edits, expenditure, ordering, advancement, save, retry and deletion for the protected record. Do not disable unrelated heroes. Avoid freezing the entire page or claiming another tab is open based on an error.
- Estimated **8–12 runtime files, 5–8 engineering days plus cross-browser validation**, medium to high regression risk, for session containment alone. Likely areas include the app shell and owner hook, drafts and HeroSave, editor and Manage Heroes, PlaySheet and IdentityActions, and shared interactive control groups. Costs include guarding keyboard and automatic mutations, async admission, history, error recovery and frozen tabs. This estimate excludes a proven freshness solution. The ownership lifecycle would largely be temporary once the backend becomes authoritative.

### Decision and interim safeguard

Prefer the documented limitation over a temporary ownership system. A future authoritative service should condition save and delete on the expected version in the same transaction, reject stale or missing records and preserve the conflicting draft for export. A browser lock may later help UX but cannot replace that contract.

A warning was considered and declined for this phase. The following was the proposed approach. Listen for [storage events](https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event) affecting the active hero, including deletion or a storage clear. Compare with the last acknowledged copy. Show a compact **Saved copy changed** or **Saved copy deleted** notice with export and reopening guidance. Avoid overwriting the draft, advancing its baseline, auto-reloading, or claiming current ownership. Reset on deliberate reload or hero change. Allow roughly 1–2 days including two-tab tests. Events can arrive after a write, so **warnings do not prevent lost updates**. If backend work is imminent, keep the existing guidance alone.

Assessment only. Temporary prototypes were discarded. No application, dependency, save-format or production-output changes.

## Phase 18C-6 · A07 and A11

**A07 and A11 addressed, pending designer review. A13 is an accepted, unresolved limitation. A14 remains deferred.** Earlier sections retain the historical findings and experiments.

### A07 · Character dependencies

The original static runtime graph had one cycle across 422 source modules. `classes.ts` resolved both sides of a mythical talent change through `resolve.ts`, which called `defenses.ts`, which imported read-only class information from `classes.ts`. No initialization failure was observed.

The path now ends at `defenses.ts → classDetails.ts` with no return to the mutation module. The same scan of 423 modules found zero cycles. The scan followed relative static imports and re-exports in TypeScript and TSX, excluding declarations and explicit type-only edges. Lazy imports were outside this check.

The existing class projection, feature and defense helpers moved intact, including their existing talent ownership lookups. `classes.ts` re-exports the public names. The order of reconciliation is unchanged and documented at `applyClass`. The lifecycle suite now also checks that defense and equipment previews leave the original draft intact and that a learned Summoner ability keeps its instance ID through class replacement, conversion to ordinary and conversion back.

Character checks passed before extraction and again after it. Coverage includes all 2,100 dual resolutions in both orders, 234 class talents, ordinary and mythical advancement, reductions, independently supported purchases, dependent losses, defense packages, manual adjustments, relics, equipment, companion state, expenditure, ordering and version 1 round trips.

### A11 · Sass and production parity

Replaced 67 legacy imports in 61 files using the installed Sass 1.84.0. The shared entry forwards definitions only. Responsive and layout helpers declare their own dependencies, controls import colors explicitly and the global stylesheet loads controls once at the original cascade position. Three unused imports were removed. See the [README conventions](../../../README.md#component-styles).

All 64 production CSS files matched byte for byte, preserving selectors, declarations, order, media queries, duplication and print output. Separately compiling all 87 non-shared SCSS entry files showed only blank-line differences around controls in expanded global CSS. The baseline printed 266 Sass import warnings plus repetition summaries. The final build printed no Sass or large-chunk warnings. Both builds reported the external output directory. Node also issued its experimental type-stripping notice during search validation.

| Isolated output | Before | After |
|---|---:|---:|
| CSS bytes / gzip | 177,227 / 51,359 | 177,227 / 51,359 |
| JS bytes / gzip | 3,507,305 / 917,594 | 3,510,417 / 920,754 |
| JS files | 319 | 322 |
| Entry JS bytes / gzip | 310,443 / 100,621 | 310,550 / 100,698 |
| Vite build phase | 2.84 s | 2.82 s |

Gzip uses level 9 per file. Totals cover the complete build. Character routes now load three additional chunks for classes, defenses and companion state. At 1280px the observed ordinary editor JS increased from 58 to 61 files (+2,566 gzip bytes), the ordinary sheet from 64 to 67 (+2,559) and home remained at four (+77). Route lazy loading remains in place. Single build timings are descriptive only.

Chrome comparisons covered 320, 360, 375, 390, 768 and 1280px on home, Commander talents, Fireball, Optional Rules, monsters, hazards, calculator, generator, ordinary and dual editor and sheet, companions, global search and print preview. All 90 layout measurements matched, with no horizontal page overflow. The first pass matched 89 screenshots exactly. The 360px search header differed by 41 pixels and matched on recapture after animations settled. Additional captures with editor navigation loaded and the print preview scrolled into view also matched at every width.

All 24 pairs of Letter and A4 PDFs matched page counts, page dimensions, extracted text and rendered thumbnails across 95 pages per build. No empty pages or out-of-page text were detected. Checks included four blank/reference pages and both column layouts for ordinary, dual, mythical Summoner and stress saves. Stress pagination stayed at nine pages in one column and seven in two. The single-column Summoner remained six pages on A4 and seven on Letter. No typography adjustments were needed.

### Validation

TypeScript, strict ESLint, complete content and search checks, the isolated production build and tracked and untracked whitespace checks passed. All 15 standalone Chrome suites listed in the [browser regression reference](../../../README.md#browser-regression-reference) passed, including editor and sheet recovery, navigation, import, sequential conflicts, learning, dual and mythical editing, companions, ordering, printing, sheet and GM dice, Bestiary clipboard, encounter calculator and monster generator. Beyond20 checks simulate extension events and verify outgoing messages. They do not exercise a live extension or tabletop. Tracked production files were unchanged.

### A13 · Designer decision

Keep immediate local saving, sequential stale-write checks, failed-save recovery, one editing tab per hero and the permanent two-tab regression. The overlapping lost updates and stale handoffs recorded above remain possible. Defer authoritative protection until the backend can compare the expected version and save or delete atomically. No lock, notification, browser storage workaround or persistence migration is planned for this phase.

## Executive assessment

**Continue development after closing the editor’s failed-save escape path.** The site has a usable architecture for a solo maintainer. Shared definitions, stable saved identities, immutable changes and a common sheet projection carry substantial weight. The costliest work to understand is deciding which purchases survive a change of grant or class. Moving the rest of the application to a new framework would leave that problem intact.

I found no critical defect. The highest priority is protecting edits that exist only in memory. Two other editor transitions can put the screen out of sync with the user’s intent. The clearest authoring burden is keeping human-readable prerequisites, enforcement and independently reviewed expectations consistent. Separate reliability work from any rules decisions.

| ID | Severity | Evidence and subsystem | Timing | Effort | Regression risk |
|---|---|---|---|---|---|
| A01 | High | Reproduced loss of unsaved editor changes on navigation | First | 1–2 days | Medium |
| A02 | Medium | Reproduced editor URL and selection divergence | Phase 18 | 0.5–1 day | Medium |
| A03 | Medium | Reproduced late import replacing current editor context | Phase 18 | 0.5 day | Low |
| A04 | Medium | Imported portrait reaches an automatic image source | Phase 18 | 0.5–1 day | Medium |
| A05 | Medium | Unbounded file read and inconsistent numeric checks | Phase 18 | 1–2 days | Medium |
| A06 | Medium | Published prerequisite differs from editor and review inventory | Phase 18 after ruling | 0.5–1 day | Medium |
| A07 | Medium | Verified class, resolution and defense dependency cycle | Next reconciliation change | 1–2 days | Medium |
| A08 | Medium | Search and chat depend on authored JSX structure | Phase 18 | 1 day | Low |
| A09 | Medium | Build setup and browser verification hard to reproduce | Phase 18 | 0.5–1 day | Low |
| A10 | Low | Intermittent dual-editor navigation check | With A03 | 0.25–0.5 day | Low |
| A11 | Low | Sass import debt and implicit mixin dependencies | Dedicated maintenance | 1–3 days | Medium |
| A12 | Low | Tracked output and legacy files complicate reviews | Owner decision | 0.5 day | Low to high by artifact |
| A13 | Low | Repeated whole-record work and non-atomic stale checks | Measure before changing | 0.5 day for tests | Low for tests |
| A14 | Optional | Shared controls and print import sheet internals | When touched | 0.5–1 day | Low |

Estimates are single-developer engineering time including focused tests. Timing and risk in this table apply to each finding below. No estimate includes a cloud implementation.

## Architecture and evidence

I inspected the entry points, package and build settings, source layout, authoring and editor guides, phase records and regression entry points. I followed definitions through their public, search and character consumers and used temporary source transforms, Vite SSR probes and isolated Chrome contexts. The original checkout was clean. I copied source, scripts, docs, public assets and configuration into a temporary directory using existing installed modules. All production builds and browser checks targeted that copy. Test heroes were synthetic. Measurements below distinguish browser observations, isolated logic checks and source inspection.

| Boundary | Actual flow and responsibilities |
|---|---|
| Shell | `src/main.tsx` registers early Beyond20 detection and mounts StrictMode. `src/App.tsx` keeps Navigation outside the pathname-keyed PageBoundary and lazy Outlet. ScrollToTop exempts editor query changes. Netlify serves deep links through index.html. |
| Rules | Thin pages such as Arcanist pass rich definitions into PublishedClassPage. Older pages such as RollingRules and OptionalRules retain narrative JSX, internal links and specialized collections. AbilityCard, ClassTabs, PowerAccordion, ToolTip, Dropdown and ScrollableTable centralize repeated interaction. |
| Libraries | `src/content` owns reusable definitions. `src/character/abilities.tsx` and `equipment.ts` map IDs to lazy owners. Search separately reads source syntax through the Vite plugin. Public URL fragments, search result IDs, official content IDs and learned instance IDs serve different purposes. |
| Editing | `pages/HeroEditor/index.tsx` owns draft, last saved copy, pending loss review, section, URL and revision. Section editors delegate changes to character functions. `progress.ts` builds remaining choices. Review uses resolved values. |
| Play and paper | `character/resolve.ts` projects the saved base into playable stats, references and companions. CharacterSheet prepares this once per relevant edit. PrintableSheets/Populated reads a saved hero and shares resolution, power grouping and companion displays. Blank paper has its own layout. |
| GM | Monsters and Hazards consume ordered bestiary data. EncounterDesign and BuildingMonsters combine instructions with calculators using `content/encounterRules.ts` and `monsterCreation.ts`. MonsterGenerator composes copyable results. GM and player rollers share dice and opt-in publishing. |
| Verification | TypeScript and Vite build the app. `scripts/check-character-content.mjs` loads real TSX through Vite SSR. `scripts/search/check.mjs` independently exercises extraction, ranking and mutations. Browser suites use preview and Chrome separately. |

**Preserve** route laziness, the PNG exclusion, the history fallback, local state, independent gameplay counters, explicit learning sources, preview-before-commit and semantic components. Rich JSX is practical for a book with links, tooltips and embedded statblocks. Making every paragraph machine-executable would increase authoring cost.

## Findings in priority order

### High

**A01 · Editor recovery defect.** In `src/pages/HeroEditor/index.tsx`, `save` keeps the failed draft and `open` consults `dirty` for local replacement. There is no equivalent to `PlaySheet`’s router blocker and `SaveRecovery` unload listener in `src/pages/CharacterSheet/index.tsx`. In Chrome I saved “before”, forced subsequent Storage.setItem calls to throw in that context, entered “after”, counted one warning and clicked the brand link. Home opened with zero dialogs. The new value was only in the unmounted component. The previous saved record survives. This is a real loss path during quota failures or stale writes even though export is available.

Reuse the sheet’s immediate failed-write flag and leave confirmation for editor Back, links and reload. Exempt internal URL replacement, avoid two prompts on explicit discard, and clear only on successful retry or intentional discard. Extend `scripts/check-sheet-recovery.mjs` or a focused editor counterpart with failure, cancellation, export, retry, Back and same-tick navigation. This is the one release gate I would put ahead of additional editing features.

### Medium

**A02 · Selection and routing defect.** `HeroEditor` initializes library, saved and draft from params once. `locate` replaces the query on save. `src/components/Navigation/index.tsx` links unconditionally to /hero-editor and PageBoundary keys on pathname. In Chrome, naming a new draft produced a URL with its ID. Heroes → Hero Editor removed the query while the name remained visible. Reload opened an empty name. Manage Heroes still has the saved record. A copied URL at that point cannot reopen the displayed hero. Preserve the current query on same-editor navigation and define Back/Forward behavior for actual ID changes. Verify focus and scroll on first autosave, selection, reload and failed writes. Remounting on every query update would disrupt typing.

**A03 · Delayed import race.** `HeroEditor.importFile` awaits File.text and calls the original render’s `open`. Compare the revision checks in `select` and `changeArchetypes`. Import disables Manage and Import, leaving New Hero and fields active. With a delayed File.text in Chrome I typed “Changed” during the read, released it and saw “Paladin Rogue” replace the active draft with no warning. The intervening successful edit remains saved. A failed intervening write could be discarded because the captured dirty flag predates it. That loss variant is inferred. Invalidate the read on revision change and offer a fresh import or confirm using current state. Test successful, failed and cancelled intervening changes. This keeps late work from changing context unexpectedly.

**A04 · Import privacy risk.** `src/character/validateSheet.ts validSheet` accepts any string portrait. `drafts.ts sheetConfig` spreads it through and `CharacterSheet/index.tsx HeroHeader` renders an img with that src. I passed a reserved example.invalid URL through parseDraft and resolveHero for both test heroes and got the original value back. No request was made in that SSR probe. A shared JSON file can therefore arrange a remote image request when viewed, disclosing a visit to its host. This is not evidence of script execution. Decide whether remote portraits are supported. Default to a placeholder for untrusted external sources until explicitly allowed, preserve the original on export, bound embedded images and test with request interception. This maintains local privacy without destroying legacy data.

**A05 · Input robustness gap.** `HeroEditor.importFile` reads the entire selection before `drafts.ts parseDraft` parses it. There is no byte budget. `validateSheet.ts validState` uses Number.isFinite for ordinary HP while companion health uses validCompanionHP. Both synthetic heroes accepted −1.5 HP through parseDraft. `CharacterSheet/Counter.tsx update` truncates and floors at zero on interaction. Consequently imported and UI-created state differ. Large memory stalls are plausible, unmeasured. Agree on a generous size policy based on real exports, reject oversized files before reading with a specific explanation, and test integer/range checks for constrained counters. Keep signed overrides and homebrew legal. Warn or offer repair for older readable records before tightening shared storage validation. Do not silently clamp backups.

**A06 · Prerequisite visibility drift.** `src/content/classes/commander.tsx` gives Constant Helper requiresFeature quick-aid but no prerequisite string. `character/talents.ts talentOffer` checks ownership. `components/ClassHeader/PublishedClassPage.tsx` passes t.prerequisite. Chrome at /classes/commander#talents/constant-helper showed only the name and a sentence about using the reaction for quick aid. `docs/archive/dual-classing/phase-17d.md` explicitly records Requires Quick Aid. `scripts/check-dual-talents.mjs checkDualTalents` compares the referenced feature name to that table, so the passing test does not guarantee visible text. Confirm whether dual-only restrictions should appear on ordinary class pages. If yes, derive a fallback from the actual feature name when no explicit wording exists and test the collapsed header and search excerpt. Preserve exceptions and current eligibility. This is a presentation decision for the designer.

**A07 · Character dependency and change risk.** A TypeScript AST traversal of 422 source TS/TSX files following relative static imports and re-exports, excluding explicit type-only declarations, found a runtime cycle. `character/classes.ts changeMythicalTalents` resolves before and after, `resolve.ts resolve` calls defenses, and `defenses.ts resolve` calls classDetails and other functions from classes. The imports are used at call time and tests pass. There is no observed initialization failure. The practical problem is that a defense change can affect the same transition inspecting its own result. `applyClass` also reconciles talents, sources, aliases, training, magic, counters and companions in order. Moving a step without understanding later consumers risks lost purchases. At the next change, isolate the read-only class details required by defenses from mutation orchestration, check the graph again, and document the ordering next to applyClass. Pin retained IDs, spent state and losses on a swap and level reduction first. Avoid extracting every step or hiding order in a generic pipeline.

**A08 · Content projection maintenance.** `scripts/search/classes.ts publishedEntries`, `scripts/search/syntax.ts`, `src/pages/CharacterSheet/abilityMessage.ts rulesText/attackExcerpt` and `src/utils/clipboardContent.ts` interpret overlapping subsets of JSX. A new component that generates text internally can render correctly but expose no literal children to a walker. The explicit handling of OrdinaryGrant and ElementBenefit illustrates the extra work. Also, `scripts/search/ruleEntries.ts` imports dualPackages directly. A generateIndex reader override changed four other examples but could not change that package until a fresh process read the edited module. Document both paths and add a small fixture comparing visible text, indexed terms and plain chat for each new rich helper. Keep the distinct sanitizers. This addresses silent drift without replacing build-time extraction.

**A09 · Setup and repeatable verification.** README.md opens with the generic React/Vite template and suggests example React 18 settings, while package.json uses 19. Sass 1.84.0 is present only as an optional peer in package-lock.json. The app directly compiles SCSS. `src/components/ScrollToTop/index.tsx` imports react-router directly although only react-router-dom is declared. Browser suites need separately available Playwright and Chrome. A checkout that omits optional peers or disallows transitive imports can behave differently. No clean install was attempted. Document the tested Node environment, explicit Sass dependency at the reviewed version, existing router-dom import path, isolated build output, browser prerequisites and suite selection. A short command index reduces missed coverage. Validate from a clean environment in a later approved tooling change.

### Low and optional

**A10 · Regression reliability.** An instrumented temporary copy of `scripts/check-dual-editor.mjs` saving a synthetic fixture timed out at Warrior level 5 waiting for the hidden section dropdown. The unchanged suite passed on rerun. Its `section` takes a one-time isVisible snapshot then chooses a different control. The legacy branch calls section immediately after setInputFiles. The cause is unproven. Wait for the imported identity and a visible navigation control before choosing, then repeat this case at both breakpoints. Keep the assertion and avoid longer sleeps.

**A11 · Sass maintenance.** 67 @import occurrences across 61 SCSS files. `src/styles/index.scss` supplies implicit variables to partials such as `mixins/_responsiveness.scss` using $mq-breakpoints and `_controls.scss` using $heading-gold. Simply substituting @use at the page level leaves implicit dependencies unresolved. Migrate leaves first with explicit imports, forward the intended shared names and convert consumers in small groups. Check generated CSS order, duplicate rules and all six widths. This removes warning noise ahead of an eventual toolchain change.

**A12 · Checkout hygiene.** Git tracks 145 dist paths, .DS_Store, src/.DS_Store, src/pages.zip and legends-rise-srd/.gitignore. Root .gitignore only lists node_modules/. A normal Vite build writes into tracked output. Remove OS metadata and add ignore patterns after approval. Establish archive provenance and deployment dependencies before retiring the archive, nested ignore file or dist tracking. Prefer isolated output for reviews. This prevents generated churn from obscuring content diffs. Changing deployment inputs without verification would carry high risk.

**A13 · Local persistence scaling risk.** `src/character/drafts.ts readDrafts` enumerates all records even for single-hero loads. `checkStored` reparses and stringifies the previous record and serializes the expected copy, then saveDraft separately serializes and writes the new record. This protects against sequential stale saves but leaves a possible simultaneous check/write race. I did not reproduce overlapping writes or measure an input stall. Add a two-context stale-save test and benchmark a representative large library before optimizing. A keyed read for single-hero routes is the first candidate if needed. Do not debounce away immediate save guarantees.

**A14 · Optional ownership cleanup.** `src/components/DiceRoller/{index.tsx,sharing.ts}` and `components/Bestiary/GMRoller.tsx` import CharacterSheet dice or Counter. `pages/PrintableSheets/Populated.tsx` imports sheet powers and companion presentation. The editor imports sheet LevelUp and advancement, which in turn uses editor reviewStats. Shared behavior is valuable. If changing these APIs, move only genuinely shared code to its nearest neutral owner to reduce cross-page knowledge. The identical Math.floor(hp / 2) in `character/model.ts` and `components/Monster/rules.ts` is harmless unless the designer wants one permanent rule across both domains.

## Practical authoring exercises

I ran `scripts/search/extract.ts generateIndex` against temporary input substitutions. A fresh Node process loaded the modified dual module from the copy. All five markers appeared at the destinations below. No changed fixture was committed or rendered as a production release. **Only index propagation was directly measured for the mutations.** Consumer paths and required edits below come from tracing code and checks. The unmodified baseline passed validation. Run npm run check:content for each real change and build plus the focused interaction check indicated.

| Exercise and measured result | Required author edits and registration | Downstream behavior, checks and solo-maintainer assessment |
|---|---|---|
| Fire Burst damage changed in `src/content/spells/fire.tsx` → /battle-spells#fire-fire-burst | Edit fireSpells card.damage only. No registration for this existing spell. Preserve id and anchor. | BattleSpells/traditions and abilities resolve the same card for browsing, learned powers, paper and sharing where that field is emitted. Check expanded outcome and chat. A changed attack embedded in prose may also require attack metadata. Straightforward. |
| Constant Helper requirement moved to Tactical Assistance with a visible probe in `content/classes/commander.tsx` → /classes/commander#talents/constant-helper | Update requiresFeature, prerequisite and dependent sentence together. Update the reviewed row in docs/archive/dual-classing/phase-17d.md and any changed availability expectations in scripts/check-dual-talents.mjs. No new class loader. | talentOffer follows metadata. Public and search text follow prose. Verify with and without ownership and check retained older purchases. The probe deliberately left old body wording, illustrating how easy disagreement is. Highest recurring author burden. |
| Added a synthetic copy of Siphoning Spirits with fresh primary ID, name and anchor in `content/bestiary/hazards.tsx` → /hazards#auditspirits | One array entry plus the reviewed hazards record in scripts/bestiary-baseline.json. No family registration. A new monster family additionally needs the ordered import/spread in content/bestiary/monsters/index.ts. | Hazards, lookup, GM rendering and copy use the entry. Check ID ownership, countdown, action, deep link, copy and roller. PRINT_BESTIARY_BASELINE=1 node scripts/check-character-content.mjs prints candidate digests. Review only the affected records. Reasonable protection against mechanical drift. |
| Energy Armor resistance changed from attuned to Physical with a prose marker in `content/equipment/relicArmor.tsx` → /relics#armor/energy-armor | Edit benefit and body together, including attunement instructions for a real change. No registration in equipmentSources. | Public text and search reflect the body. Active benefits flow through inventory and resolveHero into both sheets. Check alignment, removal, old attunements and scripts/check-equipment-editor.mjs. Search success alone says nothing about the applied resistance. Reasonable with paired checks. |
| Arcanist High Magic grant wording changed in `content/dualClass.ts dualPackages` → /optional-rules#dual-class/arcanist-dual-class-features | Wording needs one edit. A grant replacement also needs its official id and corresponding scripts/check-dual-class.mjs expectations. Update dependent talent/lifecycle fixtures only when outcomes change. | OptionalRules and search use packageLines. loadClassInput and starting project ordinary features by ID. Text-only edits leave hero mechanics alone. Check both class orders, level 3 choice, sheet and print. Shared dualMagic schedules affect multiple packages. Explicit registration is justified. |

Paths abbreviated as content/ above are under src/. The synthetic changes are diagnostic examples and carry no proposed rules changes.

### Remaining content families and identity

- Ancestry owners and nested choices feed ancestryDetails, inherited sources, resources and summaries. Theme access and theme purchases are separate from class talents. Styles expose techniques via styleLoader and trainingPlan. Spell traditions use explicit lazy owners and virtual spell tiers. Ritual casting and learning remain distinct. Adding a new owner costs more than editing an existing row because page order, loader discovery and static extraction must agree. Keep inventory checks rather than adding a second master registry.
- Heroic and legendary paths use archetype loaders, selections, pathGrants and pathStatistics. Their independent features and choice slots explain the need for source identity beyond a content ID. Mythical options live in src/content/mythicalTalents.tsx with selection validation and grant logic in character/mythicalTalents.ts. Ordinary progression caps at ten while extra purchases remain sparse.
- Public anchors are sometimes explicit and sometimes title-derived through src/utils/contentId.ts. A stable official ID does not preserve a renamed talent URL. Check old links, hashes, search and saved labels separately. Add targeted aliases for actual published renames. Retain the existing Furyspawn route, version 1 planning drafts, opaque legacy base stats, legacy frequency handling and older learned instances until there is evidence for retirement. Commented routes in App.tsx are historical clues, not evidence that a whole feature can be removed.

## Character architecture, React and TypeScript

A HeroDraft holds editable choices, sources, stable instance IDs, optional sheet data, custom additions, manual adjustments and GameplayState. CharacterConfig is a projection for play. The saved sheet is partly materialized. Changing an official card can update a learned ability at lookup time, while changing a class base or eligibility may require reconciliation. Never promise retroactive recalculation for all historic records.

1. The editor reads a library snapshot and locates the requested hero. A new draft can remain incomplete. Character changes run through changeAncestry, changeClass, changePaths or specialized purchase functions. Independent and managed sources distinguish the same feature acquired in different ways.
2. `classes.ts applyClass` compares old and requested grants, retains or remaps instances, collects affected and lost choices, rebuilds base fields and reconciles dependent learning. `themeTalents.ts selectionSlots`, `talents.ts talentOffer`, trainingPlan and magicPlan encode which source pays for a choice. Dual loadClassInput combines the ordered packages while retaining separate defense and equipment choices. These checks are justified by swaps, independent grants, repeatable purchases and GM exceptions.
3. `CharacterSheet/advancement.ts preview` uses changePaths and resolved before/after values. Confirmation passes remaining choices into the editor. Mythical changes inspect whether a disappearing opportunity is actually spent. Preserve preview and commit using the same resulting draft.
4. `resolve.ts` checks references, ancestry and defenses concurrently, projects adjustments against automatic scores, applies relics, ancestry and path benefits and resolves companion profiles. `companionState.ts reconcileCompanions` updates edited health around build changes. `Companions.tsx Health` edits gameplay state. Stat adjustments project without writing totals back into base values.
5. PlaySheet holds a prepared promise across counter and text edits. Its explicit invalidation list includes level, adjustments, custom features, sheet and equipment. Any new sheet-side source mutation needs a test proving the projection updates. Editor progress separately requests summaries and plans. WeakMap caches depend on immutable object identity. No measured reason to add global state, generalized selectors or more caches.

The most useful simplification is a short explanation of reconciliation order, followed by A07 when that path changes. Repeated checks in import validation, eligibility and transition review have different inputs and failure behavior. Combining them blindly could reject an old but preservable save. The partial power assembly in CharacterSheet.prepare is another path to revisit if incomplete drafts gain new grants. No broad prop-drilling or rerender defect was demonstrated.

Strict compiler settings, type-only imports, literal content IDs and plain custom CardData are useful. `parseDraft` starts from unknown. `validateSheet.ts` checks references between entries, unique IDs and slot use. FeatureId template literals ensure shape, not existence. A checked owner lookup and the existing independent inventories are more useful than deeper type recursion. Keep guards near imports, use a small discriminated failure result for persistence if callers need differentiated recovery, and prefer named domain types when cross-module Parameters or Awaited chains obscure a public signature. The root mount assertion in main.tsx and mounted dialog refs have clear DOM preconditions. I found no need for new suppressions.

## Persistence and backend readiness

**Works today.** Version 1 records use legends-rise:hero:<id>. readDrafts checks key agreement and isolates corrupt records without deleting them. parseDraft supplies missing gameplay state only for the restricted early planning shape. Import validates and assigns a fresh UUID. duplicateDraft clones, gives a distinct name and writes a new key. download.ts exports the current in-memory JSON. Manual and automatic saves share useHeroSave.persist. Only success advances the baseline. Delete also compares the expected stored copy. The library is a snapshot, so open heroes are not live-synchronized. ManageHeroes rereads on opening. Dice sharing listens for storage changes and print columns are a separate preference.

**Correct now.** Address A01–A05. Distinguish stale versions from inaccessible storage and invalid drafts in feedback when touching persist. Preserve export even when storage is unavailable. Keep retries based on the last successful version. Use two contexts to test stale write and stale delete, including the case where the other tab deleted the hero.

**Wait for actual account requirements.** Save callers presently expect an immediate HeroDraft or failure, some navigate on truthy return and printing opens a separate route that rereads storage. A remote implementation will need asynchronous acknowledgement, pending versus dirty state, per-hero ordering, version-conditional updates and deletes, conflict presentation and a defined print snapshot. Decide offline and local-to-account migration policy first. Treat the JSON schema version separately from a server revision. Preserve resolution and local JSON interchange. No provider, account layer, speculative repository interface or network queue is justified now.

## Security and recovery

Source review found no dangerouslySetInnerHTML or direct innerHTML use in application TS/TSX. Custom card fields are constrained to primitive data and React text rendering. clipboardContent escapes text and attribute punctuation, limits emitted tags and converts root-relative authored links to absolute ones while excluding protocol-relative links. This is a trusted-content formatter. The print link opens with noopener. Keep external destinations independent of user text.

Beyond20_Loaded is a presence signal, not proof of extension identity. beyond20Detection ignores event settings. DiceRoller/sharing requires detection and opt-in, replaces controls and macro punctuation in field values and sends a CustomEvent. CharacterSheet/beyond20.chatName restricts names and labels. The outgoing URL excludes the hero query. Other page scripts can observe browser events, so keep secrets and raw drafts out of them. No demonstrated Roll20 injection or live extension verification. Preserve text and template regression cases.

Safe integer level checks, capped normal progression and sparse mythical slots avoid allocating one item per imported level. Missing references are retained for export. references.ts retries individual abilities after batch failure and caches failures for that object. defenses.ts also catches unavailable class loads and falls back. A transient load error can look like absent content until reload. PageBoundary offers reload and resets on path changes. Global search resets a rejected initialization promise. Test retry before expanding recovery UI. No destructive input tests, external vulnerability lookup, npm audit submission or remote data transfer were performed. Installed versions alone do not establish vulnerability status.

## Search, accessibility and presentation

The search plugin partitions extracted data into four virtual modules and emits spell tiers and tradition descriptions for gameplay. `src/search/load.ts` imports the index and engine together on demand. `engine.ts createSearch` normalizes fields once, ranks literal and contextual matches deterministically and uses Fuse for names. The desktop and mobile dialog share GlobalSearch. The static reader approach keeps rulebook components out of the initial search runtime. Its costs are syntax conventions, explicit rule registrations and name-derived fragments. `scripts/search/README.md` is useful here. Verify unusual JSX helpers using A08, including links that must activate a tab and open a nested choice before scrolling. A scan of literal root-relative to/href paths against active App routes found no unmatched paths. This did not validate every hash or computed link.

Chrome checks covered 320, 360, 375, 390, 768 and 1280px. No initial page-level horizontal overflow appeared on the 14 route/configuration samples below. At 320px a touch search for Fireball returned results, changing to Arcanist updated them, and Escape returned focus to the search trigger. The Commander deep link expanded the intended talent. The dual suite exercised Space on Dual Classing, named radios, touch dice controls, sheet resource changes, class swaps, scroll and print navigation. Recovery passed at all six widths. No general responsive redesign is warranted.

By inspection, PowerAccordion uses a button, associated panel and inert collapsed content. ConfirmationDialog uses showModal, labelled warnings, Cancel focus or top-of-dialog focus for long content and a keyboard loop. Dropdown provides button labels and explicit state. Counter names companion controls by context. GlobalSearch uses a combobox and options. Shared buttons have a 44px minimum height. The neutral subtitle #bbb on #363636 is about 6.3:1 by sRGB luminance. These checks do not certify every compact icon target, focus ring, color pair or screen reader announcement. A06 affects information available while collapsed. Print checks cover text, order, companion tracks and layout behavior. Physical output, page breaks on real printers and visual legibility across devices remain unverified.

The Sass system already separates shared controls, variables, scoped header accents and print rules. `src/index.scss` excludes specialized headings using a global selector list. Check new embedded components against that list before adding local overrides. `src/index.css` retains commented starter rules. Matching colors across specialized components alone is weak evidence for merging styles. No runtime coverage measurement established that entire selectors or legacy accordion consumers are unused. Keep the dark reference-book treatment and migrate Sass separately under A11.

## Production measurements

Vite production preview in local headless Chrome, fresh isolated context per row, 1280×900, no CPU or network throttling. One observation each, sampled 850 ms after DOMContentLoaded with Playwright interception allowing only local preview requests. The initial network-idle runner stalled and was stopped. A bounded rerun produced these values. JS is summed decoded resource body size. Transfer is browser-reported transferSize for all resource entries including assets and headers, excluding the navigation document. Decimal kB. FCP is first contentful paint and last is the latest observed resource responseEnd in ms after navigation. Neither measures full readiness. The editor blank case had a synthetic saved hero in storage. Ordinary play and print used Vesper Vale. Dual used a level 1 Paladin/Rogue generated through the editor.

| Route | JS requests | JS kB | Transfer kB | FCP ms | Last ms | DOM elements |
|---|---:|---:|---:|---:|---:|---:|
| Home | 4 | 317 | 578 | 76 | 82 | 216 |
| Arcanist | 29 | 346 | 151 | 60 | 91 | 354 |
| Battle spells | 41 | 471 | 183 | 68 | 107 | 339 |
| Monsters | 28 | 815 | 218 | 80 | 123 | 652 |
| Hazards | 27 | 364 | 152 | 72 | 92 | 466 |
| Optional rules | 13 | 337 | 131 | 72 | 77 | 476 |
| Editor blank | 19 | 442 | 167 | 64 | 74 | 282 |
| Sheet ordinary | 62 | 647 | 266 | 64 | 115 | 814 |
| Print ordinary | 52 | 619 | 243 | 72 | 110 | 430 |
| Encounters | 14 | 349 | 135 | 76 | 84 | 472 |
| Building threats | 12 | 353 | 133 | 60 | 68 | 554 |
| Editor dual | 49 | 617 | 238 | 72 | 359 | 325 |
| Sheet dual | 56 | 639 | 261 | 72 | 348 | 508 |
| Print dual | 47 | 612 | 236 | 60 | 102 | 350 |

- The entry chunk was 310.37 kB, estimated gzip 100.86 kB. The largest chunk was the monster-related index at 465.59 kB, gzip 68.37 kB. Home has the largest observed total transfer despite few JS requests. Inspect home asset timing first if bandwidth becomes a problem. Monsters has the highest decoded JS. No chunk crossed the warning threshold.
- The four search data chunks were 238.84–372.49 kB each, about 223 kB gzip combined. The search check measured 1,237,070 JSON bytes, 223,812 gzip bytes, initialization 30.4 ms and median/p95 queries 5.08/9.70 ms in Node. Browser tap through first visible result took 148 ms and changing the query took 13 ms including automation. Keep loading on demand.
- SSR resolveHero using fresh cloned inputs after warmup, 100 samples per hero, excluding cloning, produced median/p95 0.146/0.669 ms for Vesper and 0.086/0.222 ms for the pair. First calls in the same server were 39.7 and 14.9 ms respectively with differing module warmup. Both resolved without missing IDs. This isolates logic, not React rendering. Dual editor and sheet resource tails merit a repeated waterfall on a throttled device before changing imports. A request count alone cannot demonstrate duplicate downloads.
- No long-session heap trend, leak, sustained rerender bottleneck or production CDN performance was measured. WeakMap ownership and memoized import promises are reasonable. No evidence here supports a worker, more caches or eager loading the entire library.

## Regression infrastructure, tooling and documentation

| Command in temporary copy | Result | Wall time |
|---|---|---:|
| npm run build | Passed including tsc -b, Vite portion 2.85 s | 16.36 s |
| npm run check:content | Passed, 1,317 unique IDs reported, 388 class entries and 68 archetypes covered | 49.76 s |
| npm run lint | Passed with no warnings or errors | 4.29 s |
| node scripts/check-dual-editor.mjs | Unchanged suite passed 18 cases after the separate instrumented run described in A10 | 62.94 s |
| node scripts/check-sheet-recovery.mjs | Passed | 5.79 s |
| node scripts/check-print-sheets.mjs | Passed including stress and mythical fixtures | 23.23 s |

Node v23.7.0, Vite 6.1.0, existing Playwright via PLAYWRIGHT_MODULE and local Chrome. Build emitted legacy Sass import deprecations and repetition summaries, no other Sass deprecation or large-chunk warning observed. Node flagged experimental type stripping. No install or upgrade. These are individual timings under local load, not a controlled CI budget. Other standalone browser suites, live Roll20, hosted Netlify behavior, Safari and Firefox were not run.

**What the checks establish.** The independent package matrix in check-dual-class.mjs, preservation checks in check-dual-lifecycle.mjs, draft round trips and mutation tests in search/check.mjs catch distinct errors. Preserve them. A print fixture built using the production resolver demonstrates consistent presentation but cannot independently prove that resolver’s rules. Keep explicit expected values alongside parity tests. Bestiary digests are effective drift alarms and intentionally fail on reviewed edits. They cannot establish the original content is correct. Review changed rows instead of regenerating wholesale.

**Maintenance cost.** check-dual-talents.mjs reads pipe-delimited rows from docs/archive/dual-classing/phase-17d.md. Formatting or changing a reviewed name can break validation independently of gameplay. Keep that table explicitly marked as test input and make parsing errors identify the row. Search checks use exact source replacements for probes such as Create Sanctuary. A wording change can invalidate the setup. Assert the intended replacement matched before interpreting a downstream failure. Keep pure ownership combinations in SSR. Reserve browser repetition for keyboard, navigation, persistence, layout, sharing and printed output. Twelve scripts reference Chromium outside the default npm checks. Separate entry points are appropriate, but a short suite map should distinguish runnable scripts from helpers such as check-dual-sheets.mjs. No evidence supports deleting suites simply because they run separately.

**Tooling.** TS app configuration has strict and unused checks. Node config starts at vite.config.ts, while ESLint targets TS/TSX and ignores dist. The many standalone mjs checks rely on execution for verification. Runtime dependencies have identifiable uses in React rendering, routing, Lucide controls and Fuse ranking. Prettier has no package script, which does not prove it is unused. No verified dependency removal or upgrade is recommended. Resolve A09 before broadening lint scope or changing tooling versions.

**Documentation.** docs/content-authoring.md is the right starting point for registries, stable IDs, semantic baselines and paired metadata. It describes the visible requirement pairing that A06 found missing in practice. docs/hero-editor.md accurately distinguishes sheet leave protection from general export advice and explains base state and version 1. It mixes user instructions, implementation history and regression notes. docs/archive/dual-classing/phase-17.md and docs/archive/dual-classing/phase-17d.md remain important for exceptional learning decisions. Preserve the phase records as history. Replace the README template with one short orientation linking these guides, scripts/search/README.md and the command table. Add one flow diagram or paragraph to the existing editor guide covering draft → proposed transition → review → persistence → projection and link to the relevant functions above. Mark current guidance and executable inventories clearly. No new parallel guide is needed.

## Reviewable remediation plan

| Priority | Batch and acceptance check | Effort | Risk |
|---|---|---:|---|
| Must fix before further editor work | A01 alone. Failed changes survive cancelled Back, link and reload attempts. Export and retry work. Successful autosave does not prompt. | 1–2 days | Medium |
| Phase 18 | A02, A03, A10. Make selection and import transitions deterministic. Repeat Warrior legacy import and same-route refresh with keyboard and touch. | 1.25–2 days | Medium |
| Phase 18 | A04, A05. Approve portrait and import bounds first. Test no unsolicited external request, oversized input rejection and readable older saves. | 1.5–3 days | Medium |
| Phase 18 | A06, A08. Decide prerequisite wording and verify one shared rich example across book, search and message output. | 1.5–2 days | Medium |
| Phase 18 | A09. Document a repeatable setup and browser matrix, then verify direct dependency declarations in a separate tooling review. | 0.5–1 day | Low |
| Opportunistic | A12 metadata cleanup and A13 two-context test. Leave dist and unknown archives in place pending owner confirmation. | 0.5–1 day | Low |
| Defer to affected feature | A07 when reconciliation changes, A14 when shared controls change. Recheck cycles and retained purchases. | 1.5–3 days | Medium |
| Dedicated maintenance | A11 before a Sass upgrade that requires it. Compare generated styles and responsive pages. | 1–3 days | Medium |

**Designer decisions** concern visibility of dual-only requirements, external portrait support, limits for imported content and treatment of historic numeric values, plus provenance of tracked artifacts. No balance adjustments are implied.

**Leave unchanged** the Action + Maneuver rules, ten-level ordinary progression, manual overrides, dual package distinctions, explicit source ownership, local JSON portability, published route and anchor compatibility, legacy save recovery, lazy routes, shared cards, current visual identity and separate print layout. Avoid a rules engine, state library migration, exhaustive ID conversion or backend scaffolding.

**Readiness.** Content-only work can continue. Prioritize A01 before shipping more editor workflows and the input safeguards before distributing third-party character files broadly. The current resolution boundary is adequate for future character sources. Revisit asynchronous persistence only once account behavior, conflict policy and offline expectations are known. Phase 18B can proceed as individually approved changes.

## Phase 18D-1 remediation

24 December 2026 · The designer approved Phase 18D. This follow-up covers only the four independent findings. See the [verification report](phase-18-verification.md#phase-18d-1-remediation) for the exact comparisons, scripts and acceptance checks.

| Finding | Before | Remediation and evidence |
|---|---|---|
| V1 · A05 counter consistency | A fractional cap or an unsafe calculated total could enter a whole-number counter and block both saving and importing. | The shared counter and automatic resource updates use the existing save predicate. Surplus points can be spent individually, and editing companion temporary HP preserves recorded HP. Storage, reload, export and reimport passed with a 12.5 maximum, class resources, fractional gold and a maximum-safe signed adjustment. |
| V2 · A02 selected hero | The menu lost the ID for a trailing slash or different path case. | The menu and scroll effect use the router’s own match. The selected hero and Ancestry section survive the menu action on all three paths. Reload reopens the same hero. |
| V3 · Search measurements | The initialization timer included queries and assertions. | Separate local measurements showed 14.7–18.2 ms for the five browser resources, 23.88 ms for Node construction, 16.42 ms for the first query and 4.95/8.30 ms for warm median/p95. The engine and data files are byte-identical to Phase 18D. |
| V4 · Mythical regression | Enter could reach the newly focused heading instead of Apply Level. | Event capture found two missing submissions in 360 attempts. Waiting for the Identity heading to receive focus gave 360 submissions and three consecutive isolated suite passes. The timeout and loss expectations are unchanged. |

TypeScript, strict lint, the isolated production build, full content and search checks, 2,100 dual resolutions and 234 audited talents passed. All 15 browser suites passed on the first full run, including a fourth successful mythical run. The affected interfaces passed at the six established widths from 320 to 1280px. Static runtime analysis found zero cycles across 423 modules. The 64 CSS files matched Phase 18D byte for byte. Total JavaScript grew by 454 bytes or 201 bytes compressed. Tracked and untracked whitespace checks passed and tracked production artifacts stayed unchanged.

The solution stays within the existing controls, resource resolution, router and checks. No new infrastructure, package, published rule, save version or search optimization was introduced. A13 retains the accepted simultaneous-write limitation. Use one editing tab per hero. A14 remains deferred. This is a designer review checkpoint.

## Phase 18E-1 saved character compatibility and recovery

### F1 · High · Current catalog checks hid previously valid heroes

**Confirmed independently.** I saved five version 1 heroes in a separate copy of the pre-fix application. After changing the loaded owners, the library omitted the Warrior/Rogue with Slippery and the hero with Mythical Flight. The same JSON failed `parseDraft` in both cases. The original strings remained in storage. The other three files were still readable. The old recovery UI only offered original downloads for numerical failures.

The reader used live package membership, subclass lists and third-level eligibility to decide whether a dual record could be decoded. Mythical selection validation required a catalog hit, and the summary assumed it could always render the resulting talent. The library treated a rejected record like an unreadable file, so valid local choices could become inaccessible without any change to their saved bytes.

### What changed

- [Draft reading and storage](../../../src/character/drafts.ts) check the shape of a dual pair, distinct members, ownership of defense and equipment choices, Summoner ownership, valid feature namespace and level. The unfinished pair still needs its empty slot. [Class projection](../../../src/character/dualClass.tsx) checks today's packages, options and prerequisites before granting features. A retired selection never becomes its replacement by inference.
- [Mythical selections](../../../src/character/mythicalTalents.ts) accept an unavailable, correctly formed mythical ID in a save. New purchases still need a published entry. Slot bounds, uniqueness, known repeatability and payload checks remain. [Summaries](../../../src/character/mythicalSummary.ts) show the missing ID. The resolver omits unavailable picks from the temporary projection. Hero slots, proficiency and [relic capacity](../../../src/character/inventory.ts) also check availability.
- [Resolution](../../../src/character/resolve.ts) adds inaccessible classes, subclasses, archetype selections and incompatible managed purchases to the existing missing-reference list. It reads the talent, theme, training and magic loss checks without applying their proposed changes. [Editor warnings](../../../src/pages/HeroEditor/index.tsx), Review, the sheet and populated print now use the same resolution result. The existing play and print restrictions prevent an unresolved purchase from silently authorizing play. Saved totals can still appear in Review.
- [Manage Heroes](../../../src/pages/HeroEditor/ManageHeroes.tsx) separates unreadable entries by storage ID from numerical repairs and readable heroes. It uses the original stored string and the existing local JSON download. A parse failure, unsupported version, empty string or mismatched storage ID leaves the original untouched. The UI renders a text label, never the stored document as HTML. A deleted key or denied storage read supplies no recoverable text.

The review also covered the other version 1 boundaries. Ancestry identifiers and choices are checked against their owners during reference resolution. Styles, techniques, traditions, spells, equipment, relics, companion state and source-associated instances retain their existing structural checks. Local links, purchase slots, uniqueness, numeric state, custom payloads, safe levels and source ownership still matter even if an official ID has retired. Existing equipment and ability lookups handle missing definitions. No changes were needed to the import size, portrait, fresh identity, delayed-read or persistence-before-switch safeguards.

### Isolated rules-change experiments

The permanent [compatibility checks](../../../scripts/check-saved-compatibility.mjs) use real class purchases and temporarily change the test server's loaded definitions after saving. A `finally` block restores them. I also built a separate copy with the five source changes below and used the original pre-fix exports in fresh local Chrome contexts at 375 and 1280px. The temporary source files were restored and compared with the originals. Repository content stayed unchanged.

| Saved selection | Change in the separate browser build | Observed result |
|---|---|---|
| Level 3 Warrior/Rogue with Slippery | Replaced Rogue's third-level option with Cheap Shot | Slippery remained in the file and warning. Neither feature was substituted into play. |
| Mythical Flight | Renamed the catalog ID | The old ID remained visible and unresolved. The separate resolver test also verified no fly speed. |
| Unmatched Precision | Renamed the official ability ID | The original learned instance, source and ID remained in the export. The missing ID appeared in the warning. |
| Tough | Added a Juggernaut requirement to the test definition | The existing purchase was reported as ineligible and remained recorded. |
| Greater Interrupt | Moved its supporting Interrupt Attack grant from level 1 to 8 | The level 2 purchase lost support and was flagged without deletion. |

For **each** row Chrome verified the library entry, editor warning, downloaded JSON equal to the original record, import under a fresh ID, equivalent imported fields apart from identity and save time, sheet warning, absent Combat and dashboard, and unchanged original storage text. The checks compare the entire state including learned IDs, source associations, expenditure, recorded HP and a signed adjustment. Broader catalog coverage above comes from code inspection and the existing regression inventory. The experiment does not simulate every possible change to every content family.

The [dual](../../../scripts/check-dual-class.mjs) and [mythical](../../../scripts/check-mythic-progression.mjs) fixtures now distinguish a well-formed outdated reference from malformed input. The former rejection of a correctly shaped but unsupported Furyspawn option and an unknown mythical ID would have enforced F1. The replacement checks require a warning and keep current purchasing rules strict. Unrelated mechanical expectations remain intact. [Draft tests](../../../scripts/check-drafts.mjs) verify exact raw recovery and [browser imports](../../../scripts/check-character-import.mjs) exercise the download, a historical mythical copy, numerical recovery and failed saves.

### F1 validation

- TypeScript, strict zero-warning ESLint, formatting of changed code, isolated production builds and `npm run check:content` passed. Coverage included search extraction and queries, 1,317 unique IDs, 150 ordinary class levels, sparse mythical progression, all eleven mythical talents, 2,100 dual-class resolutions, all 234 audited talent checks, advancement, reconciliation, companion resolution and gameplay state.
- Nine standalone Chrome suites passed against the first isolated build. These covered editor navigation and delayed imports, editor and sheet recovery, sequential shared-tab conflicts, mythical and dual editors, companions, character imports, learning context and print sheets. The dual editor passed all 20 cases. The responsive checks used 320, 360, 375, 390, 768 and 1280px with the existing fixture subsets.
- The first build emitted two mixed static and dynamic import warnings for abilities and ancestry. Loading the resolver on demand from the editor warning restored separate chunks. The final build passed without those warnings, Sass warnings or a large-chunk warning. Navigation, recovery and character import passed again on this build, including exact downloads of malformed text with whitespace and HTML-like content. The changed-content browser checks passed again with the final loading behavior. Separate Review checks showed all five IDs and the unavailable mythical entry at both widths without a write. No intermittent test failures occurred.
- Compared with the approved Phase 18D-1 production build, total JavaScript grew by 3,707 bytes or 1,542 gzip bytes at level nine per file. Entry size remained 310,554 uncompressed bytes. All 64 CSS files matched. Static runtime imports and re-exports after TypeScript transpilation yielded 423 modules, 1,138 local edges, no missing local edges and zero cycles. Staged, unstaged and individual whitespace checks on 11 untracked files passed. Tracked `dist/` stayed unchanged.

### Limits and F2 handoff

No new rules ruling was needed to preserve records. A well-formed unknown ID does not prove a choice was ever legal. An unavailable package may leave no current editor control for a direct replacement. Keep a backup and review a separate copy. F1 does not recalculate historical base statistics, recreate retired grants, validate every opaque legacy source or decide how to compensate an invalidated purchase. F2 needs designer guidance on when to refresh stored totals and how to present and confirm replacements and dependent losses. No F2 policy was implemented. A13 and A14 are unchanged.

### Manual designer acceptance

- [ ] Open a historical Warrior/Rogue copy. Confirm Slippery remains named in the warning and JSON, with no automatic substitution.
- [ ] Open a retired mythical or newly ineligible talent. Check Review, limited sheet access and a fresh imported copy with the same learned IDs and spent uses.
- [ ] In a disposable browser profile, export both a malformed record and a numerical repair. Compare each download with the original text and verify the numerical guidance.
- [ ] Check a current hero still plays normally. Simulate failed storage, cancel navigation and export the unsaved draft.

## Phase 18E-2A current-rules reconciliation

24 December 2026 · F2 · Feasibility assessment of the approved Phase 18E-1 working tree. Only this audit was updated.

**F2 confirmed.** A saved level 2 Warrior wearing Bracers of Defense had 14 HP, Guard 12 and Spirit 10. In an isolated test I raised Warrior HP to 18, moved its defense bonus from Guard to Spirit and changed the bracers from +1 to +3 Guard. Reload produced **14 HP, Guard 13 and Spirit 11**. A same-level class preview then produced **18 HP, Guard 13 and Spirit 11**. A full HP counter followed only at that last step.

**Recommendation for designer review.** Reuse the existing transitions to calculate a candidate for one selected hero. Compare ownership, choices, effective benefits and gameplay consequences before deciding whether it is safe. Project verified, non-destructive differences without writing on view. Require confirmation for losses, replacements and ambiguous ownership. A bounded implementation is feasible without a resolver rewrite. Blindly replaying every save would lose data. Universal reconstruction of historical intent from version 1 alone is infeasible.

### What a version 1 record means

| Authority | Examples and treatment |
|---|---|
| Player configuration | Preserve hero ID, name, portrait, level, ancestry and mixed choices, class, subclass, dual members, defense and equipment owners, third-level choice, picks, incomplete `dualSetup`, archetype roots and branches, mythical slots, experiences and notes. Pending spells, techniques, experiences and equipment can live outside a sheet. |
| Purchases and independent grants | Preserve learned instance ID separately from official content ID, parent source, original spending slot, selection details, training, spell, talent and upgrade associations. Two copies of one official ability can have different owners and spent state. GM exceptions and independent official grants survive loss of another source. |
| Materialized official benefits | `sheet.tier`, base proficiency, base Guard and Spirit, training, movement and class speed, vision, resource maximums and extra pools, alignment capacity, class and path sources, feature labels and generated ability instances. Some fields also contain older authored data. Ancestry stores choices, sources and grant IDs, while many benefits are projected. |
| Current projections | Published ability bodies, spell cards, current class details and eligibility, ancestry modifiers, armor contributions, active relics, conditional path benefits, mythical modifiers, defense totals and companion profiles. Several consume saved bases. A live calculation can therefore still contain stale inputs. |
| Player-controlled state | Current HP, temporary HP, recoveries, mana, hero points, extras, companion health and use flags, expended IDs, ability order, gold, gear, equipped and aligned instances, notes and legacy quantities. Never reconstruct these from class defaults. |
| Manual and legacy data | Retain signed adjustments and notes, explicit overrides including zero, custom powers, sources, equipment, relics and attacks. Early plans can lack a sheet or state. Older sheets can lack structured choices or include bonuses already folded into totals. A class-like source, familiar number or generated-looking ID alone is insufficient proof of origin. |

See [draft shape, conversion and persistence](../../../src/character/drafts.ts), [class calculations](../../../src/character/classDetails.ts), [class grants and reconciliation](../../../src/character/classes.ts), [resource composition](../../../src/character/ancestry.ts) and [resolution](../../../src/character/resolve.ts).

### Lifecycle traced in source

| Entry or transition | What changes today |
|---|---|
| Library, import and reopen | Read and validate the stored shape, counters and local associations. Early planning records can receive empty state in memory. Manage Heroes lists saved snapshots. Import assigns a fresh ID and persists before switching. Neither path generally recalculates the sheet. Export serializes the draft. |
| Editor entry | [Editor](../../../src/pages/HeroEditor/index.tsx) keeps the last successful snapshot separate from edits. Current owners feed progress, choices and F1 warnings. [Class](../../../src/pages/HeroEditor/ClassEditor.tsx) can show current class start and training alongside a maximum based on the old sheet. [Review](../../../src/pages/HeroEditor/Review.tsx) uses resolved totals and current outstanding choices. Merely entering does not run a rebuild. |
| Digital and printable sheets | Both use `resolveHero`. Saved bases are combined with current gear, ancestry, class contributions, paths, mythical effects, overrides and companion definitions. [Defenses](../../../src/character/defenses.ts) rebuilds known class contributions but uses saved armor training and base proficiency. Opaque classes can use saved scores. [Digital play](../../../src/pages/CharacterSheet/index.tsx) restricts missing references. [Populated print](../../../src/pages/PrintableSheets/Populated.tsx) requires a resolved hero without missing references. |
| Class and ordinary level | `changeClass` loads owners, then `applyClass` reconciles paths, talent and theme ownership, picks, upgrades, grants and sources. It writes base statistics, progression, training, pools and alignment capacity into a proposed sheet, carries gear and learned instances forward, then reconciles counters, training, magic, expenditure and companions. Certain dual ownership-only edits take a shorter path. |
| Ancestry | `changeAncestry` normalizes choices, rebuilds origin sources and grant IDs, handles older embedded abilities, detached dependents and spent uses, and compares resource totals. Editor changes involving a class can also invoke class reconciliation. A class replay alone does not repair stale ancestry grant IDs. |
| Archetypes | `changePaths` delegates to class reconciliation for a known class. Otherwise it projects path grants and reconciles training and magic on the partial draft. Path HP and mana can be stored in class totals while other path effects are live. |
| Mythical progression | A level-only change with unchanged paths and unchanged capped ordinary level can bypass the class rebuild. Removed slots use loss handling. `changeMythicalTalents` checks spells and eligibility, adjusts totals and uses, and rebuilds dependent purchases when a spent Mythical Hero opportunity disappears. |
| Equipment and adjustments | [Inventory](../../../src/components/Inventory/index.tsx) updates owned instances, equipment links and relevant dependencies. Relic and armor effects resolve dynamically. Gear changes can reconcile mythical mana and companion health without generally refilling hero counters. Applying stat adjustments explicitly compares previous and new effective resources. |

### Isolated evidence

I used a temporary copy, Vite's server-side TypeScript loader, synthetic version 1 records and in-memory browser storage. I saved before changing the loaded definitions, parsed fresh records, resolved them and called `changePaths(draft, selections(draft.sources), draft.level)` as a same-level probe. Successful candidates were serialized, parsed and replayed. I checked the input and storage against their originals. Test definitions were restored in memory and the copied source and scripts matched the workspace. No player data was accessed. These were logic experiments. Interface and persistence recommendations come from source inspection, without a live browser or backend trial.

| Temporary change | Observed on fresh resolution | Existing transition, choices and state |
|---|---|---|
| Warrior HP 14 → 18 and recoveries 8 → 10 | Both bases stayed old. | Replay updated both full counters. HP 7 stayed 7, surplus 19 stayed 19, temporary HP 5 stayed 5. No choice loss. Reducing maximum to 10 left 13 current. Ordinary advancement also detected 14 → 18. |
| Arcanist starting mana 2 → 5 | Still 2. | Replay gave 5/5 and retained all four learned spell IDs and source links. |
| Warrior defense bonus changed | Guard/Spirit 11/10 → 10/11 immediately. | Replay refreshed stored scores without further effective change. No lost purchase or counter change. |
| Bracers of Defense +1 → +3 Guard | Guard 12 → 14 immediately. | No record difference on replay. No new alignment or player choice. |
| Narrow Warrior weapon and armor training | Resolved sheet kept both old lists. Equipped heavy armor still contributed Guard. | Replay changed both lists and reduced equipped Guard 13 → 11 with empty loss and affected lists. Review equipment impact even if the item stays equipped. |
| Move Indomitable from level 3 to 2 | Missing from the level 2 saved grants. | Replay added the grant without replacing a purchase. No new use was marked spent. |
| Move Interrupt Attack from level 1 to 5 | Without a dependent talent there was no warning. With Greater Interrupt, F1 flagged the purchase. | Replay retained the old Interrupt Attack instance despite the level change. It removed Greater Interrupt and its expenditure in the candidate, retained the base use, and cleared the warning. A clean warning list cannot prove grant validity. |
| Dwarf HP per proficiency 1 → 2 | Effective HP 16 → 18, recorded HP stayed 16. | Class and ancestry replays both left 16. Neither could infer prior fullness. Separately removing Dwarven Resilience triggered F1. Only ancestry replay listed its loss and refreshed grant IDs. |
| Archer path HP 12 → 16 | Warrior with Archer stayed at 26. | Same-path replay gave 30/30 without losses. |
| Major Summons HP per tier 10 → 12 or 8 | Level 9 maximum 30 → 36 or 24, recorded HP stayed 30. | Replay left 30/36 on increase but clamped to 24 on decrease without reporting a loss. Temporary HP 4 survived. |
| Tough now requires Juggernaut | F1 flagged the unsupported purchase. | Replay proposed losing Tough and reduced full HP 16 → 14 and recoveries 9 → 8. Requires confirmation. |
| Arcanist starting spells per tradition 1 → 0 or 2 | Reduction flagged Fireball and Arcane Barrage. Increase opened two opportunities immediately. | Reduction preview removed both named purchases, retaining two other instances and sources. Increase preserved all four. No replacement was selected. |
| Rogue dual option Slippery → Cheap Shot | F1 preserved and flagged Slippery. | Both same-level replay and explicitly requesting the new option failed with invalid dual configuration. Loading the old owner still requires current eligibility. A reviewed replacement needs a narrow way to inspect the obsolete side. |
| Retire Mythical Fortitude | F1 flagged the ID and excluded its bonus. Projected maxima fell from 26/9 to 14/8 while counters stayed 26/9. | Replay preserved the unresolved choice and surplus with no listed loss. Changing Fortitude wording alone did not change its coded bonus. A separate Warrior HP increase updated base 14 → 18 on replay but level 11 → 12 alone kept 14. |
| Arcane Dart damage text 2 → 9 | Newly loaded ability showed 9. | No gameplay migration needed. The same grant reordering occurred on an unchanged caster. |
| Seeker speed benefit +1 → +3 | Existing land speed was 2. | Replay wrote class speed bonus 3 but left land speed 2. A newly built equivalent had speed 4. Both sides of the delta used current content. |
| Remove Fury counter definition | Previously stored pool remained. | Replay still kept the pool and its three points, without a loss. Confirm ownership before retiring an extra pool. |

**Controls and limits.** All 150 ordinary builds (first subclass, 15 classes × ten levels) and 2,100 ordered dual builds (15 × 14 × ten levels) with current definitions and otherwise unspent choices round-tripped twice without changes, failures, warnings or losses. Warm same-level calls had median/p95 times of approximately 0.053/0.095 ms ordinary and 0.077/0.140 ms dual. These are local logic samples excluding setup, rendering and network. They do not justify recalculating a whole library.

The configured caster reordered sources and abilities on first replay even without a rules change. The second replay was stable. A mixed custom fixture retained its independent official copy, custom power and weapon, extra pool, spent IDs, order, gear alignment, fractional gold, temporary HP, Guard override 17 and signed adjustments. Full adjusted HP rose from 17 to 21. Conversely, a deliberately unexplained base HP of 57 became 14 without a loss warning, both with an inferred class and with an explicit class choice. Repeated stability therefore proves neither ownership nor correctness.

### Minimum viable update operation

**One selected hero, one candidate, no write on open.** Keep the exact persisted record as the comparison and backup baseline. Use the same proposed operation at the boundaries that open a hero for editing, play or print. Keep it outside `resolveHero` and outside the transitions it calls. Some transitions themselves resolve heroes. Calling the operation from inside the resolver risks recursion and repeated work.

1. **Read and classify.** Keep F1 structural validation, numerical repair and original export intact. Check availability first. A failed content import needs a retry, not a loss preview. Skip incomplete plans and opaque bases where there is no authoritative choice. Preserve custom content, GM exceptions and independently funded instances. Never promote an inferred `currentClass` to proven ownership.
2. **Propose a same-level result.** For an explicit supported configuration, use the existing ancestry transition when origin grants changed, then the class/path transition with the same saved roots, choices and level. Supply actual active gear and adjustment context. Aggregate losses across steps, compare resources once against the original and avoid following a maximum twice. Existing helpers can calculate a candidate without writing or mutating the input. Do not call a transition automatically if it would require inventing a missing owner.
3. **Check both sides.** Compare original ownership and instance/slot associations against the current expected generated grants and the candidate. Distinguish the original source from another source that happens to supply the same content. Include eligibility, newly vacant mandatory opportunities, gear usability, alignment, companions, spent uses, explicit order and changed movement. Revalidate the proposed version 1 record and resolve it again. A thrown transition, ambiguous delta, unexplained loss, unchanged retired grant or remaining unresolved dependency prevents automatic acceptance. Keep F1 recovery available.
4. **Use only verified safe differences.** For a known official base, apply validated scalar changes and additions that preserve choices, independent grants, usable gear, counters and ownership. Preserve original ordering whenever possible. Ignore purely representational rearrangements for detection, but do not discard meaningful order or multiplicity. For mixed safe and destructive changes, keep a single pending proposal rather than piecemeal writes that obscure the original.
5. **Persist on intent.** Use the safe working copy consistently. Save it on the next successful player edit or explicit save, or commit a reviewed candidate after confirmation. Compare against the original persisted record, never against the proposed copy. Recompute if the input changes during review. Retain failed-save protection, stale-write checks and export of in-memory edits. A valid import still gets one new identity and must persist before the editor switches. Never overwrite the imported file or replace it with a destructive candidate during import.

Two gaps require targeted transition work. First, derive the expected grant set separately from what the old-grant retention logic keeps. Reuse the existing grant builder and provide ownership evidence in a preview. Second, allow a reviewed replacement to describe an unavailable former dual option without authorizing it as a current purchase. Preserve its original ID for loss review. Reuse the same principle for ambiguous speed, vision and counter contributions. If a contribution cannot be isolated, leave it for review. No historical catalog is required.

### Detection alternatives

| Option | Benefit | Limitation and recommendation |
|---|---|---|
| Compare current official fields to saved bases | Cheap for training, tier and fixed pools. | Compare like with like before ancestry, relics and adjustments. Misses grants, funding and identical totals with different sources. Use as supporting evidence. |
| Same-level transition plus semantic comparison | Reuses grant and purchase logic and exposes named losses. | Preferred for supported managed builds, with the independent checks above. Both sides use today's content. Neither a raw JSON diff nor an empty loss list is decisive. |
| Stable IDs and existing metadata | Good for matching instances and identifying missing definitions. | A stable ID can change meaning. `modifiedAt` describes a save, not its rules. Use identity for matching only. |
| One published mechanics revision | Can skip redundant work or flag an old import. | Optional later if measured cost warrants it. Requires release discipline, says nothing about which choice broke, and cannot recover an old maximum. A missing marker must still work. Keep schema `version: 1` independent of game revisions and of storage concurrency versions. |
| Recompute all benefits on every view, or immediately resave on load | Would reduce some stale totals. | Wholesale derivation would need reliable provenance for every mixed field. Eager writes could erase originals, provoke stale conflicts and turn mere views into edits. Neither is justified. |

No per-load rulebook hash, historical rules database, per-adjustment migration or editorial revision prompt is needed. Cache only per selected immutable draft during the loaded application session if profiling shows a need. Read-only scans of Manage Heroes should not load and reconcile every class.

### Player experience and consistency

| Surface | Recommended behavior |
|---|---|
| Manage Heroes and import | List original records and F1 recovery entries. Evaluate only the hero being opened. Keep library backups and duplication faithful to the saved record. Evaluate an imported copy under the same policy before play. |
| Hero Editor and Review | Show safe effective results in all sections. Reuse [Review](../../../src/pages/HeroEditor/Review.tsx), [progress and guided navigation](../../../src/pages/HeroEditor/progress.ts), current prerequisite labels, and the existing dependent-loss confirmation. Keep pending edits separate from the saved baseline. |
| Digital sheet and print | Consume the same accepted effective hero. Safe updates can be played and printed without a storage write. While eligibility, grants or state remain unsafe, retain F1 restrictions on Combat, dashboard and populated print. Preserve Gear, Notes, recorded experiences and export. A purely optional unspent opportunity can use the normal reminder. |
| Level Up | Start from the same prepared hero. Resolve pending destructive changes before stacking another transition. Reuse [advancement previews](../../../src/pages/CharacterSheet/advancement.ts) and [Level Up presentation](../../../src/pages/CharacterSheet/LevelUp.tsx) for deltas, without changing level or relying on a level increase to repair stale saves. |
| Export | Clearly distinguish the current working copy from the pre-update backup. Export JSON should reflect active edits and accepted safe changes. Export Backup should preserve the untouched prior record before confirmation. Keep Export Original JSON for unreadable or numerically flagged records. |

Show a compact **Character Rules Update** dialog only when a decision is needed. Explain the relevant published change, show reliable old and proposed numbers, list affected selections and dependent losses by name, and distinguish lost uses or ownership from retained items. If the old effective value is unknowable, show the recorded counter and the new maximum without inventing an old total.

**Export Backup** downloads locally and leaves review open. **Review Changes** navigates to the relevant section and existing preview, without committing. Require explicit selection of replacements and final confirmation of losses. **Later**, Cancel or Escape leaves the original intact. Keep a visible review action for that session and offer it again on reopening. Never re-prompt on every render. Do not persist a dismissal as acceptance. Allow ordinary play only where current eligibility and state are verified safe. Recheck a pending proposal before saving any permitted notes or gear edit.

### Resource policy and evidence gaps

[Hero counter reconciliation](../../../src/character/ancestry.ts) compares current values with previous effective limits. [Companion reconciliation](../../../src/character/companionState.ts) uses a different policy. Reuse the existing conventions only where the previous value is trustworthy.

| State | Observed implementation and proposed handling |
|---|---|
| HP, recoveries and mana | Equal-to-old follows the new valid maximum. Spent and surplus values stay unchanged, even above a lowered limit. Unsafe calculated totals do not enter counters. Previously absent mana initializes when available. Losing the pool can leave stored mana hidden. Confirm whether hidden mana should return when the pool returns. |
| Hero points and zero | Hero points compare with starting points, defaulting to one on an existing resource set. Starting points are not a spending cap. Direct helper tests confirmed full, depleted and surplus behavior. A zero current value with a zero old maximum followed a new positive value for all four counters. Decide whether zero means full in this case, especially for HP. |
| Temporary HP, extra pools and adjustments | Carry temporary HP, extra values, custom maxima, signed adjustments, notes and overrides unchanged. The helper does not refill arbitrary extra pools. Review a removed pool and its balance. Do not reassign its value by matching labels. |
| Companions | Positive full HP can follow a known new maximum. Other values clamp downward, including surplus. The UI may already display a capped value while raw storage is higher. Temporary HP survives a retained slot. Loss of a companion, second summon or safe-rest flag needs explicit review. Decide whether to retain the current companion cap or extend surplus preservation. |
| Expenditure and ordering | Preserve expended IDs and explicit category order for retained instances. Current rebuilds may drop or remap removed uses. [Power ordering](../../../src/pages/CharacterSheet/powers.tsx) ranks listed IDs and leaves unranked additions in natural order. Review removed, replaced or recategorized instances. Never refresh uses just because wording changed. |
| Equipment | Preserve items, equipped IDs, active relics, reserved alignment entries, gold and custom effects. Compare capacity, actual training and dependent benefits. Flag excess alignment or newly ineffective gear instead of silently picking a relic to deactivate or an item to remove. |

**Missing historical information.** Two records can both show 16 HP against a newly computed maximum of 18. One may have been full at 16 and the other damaged at 18. Replaying current definitions cannot distinguish them. The same ambiguity applies to dynamic ancestry, relic, mythical and companion bonuses. A revision number alone cannot solve it.

I recommend retaining the recorded absolute amount when the old limit is unknown, subject to designer approval. Avoid automatic healing, depletion or clamping. If exact full-resource following is required across future dynamic changes, consider recording only the last accepted effective limits for relevant pools and companion identities at a deliberate save. This would be optional evidence, never a source of current rules. Older backups would still need the fallback. No field was added.

### Future persistence contract

The client can compute the proposal from the current published content and a versioned character document. Keep stable hero, learned instance, source and slot identities through an update. A deliberate import remains a new hero. Separate accepted user choices and state from reproducible projections wherever ownership is clear. Preserve opaque legacy sections in the document until explicitly reviewed.

A future storage service can authorize access and atomically compare an expected record version before committing one accepted document or deletion. It need not run game rules. On conflict keep the local draft and backup, fetch the latest accepted record and recompute the proposal before another confirmation. A record version, a save schema and a content release answer different questions. Local A13 remains unchanged.

### Effort, risk and approval decisions

Estimated focused engineering days for one developer familiar with the codebase, including tests and documentation. These are planning estimates, with no backend work or historical reconstruction.

| Work | Days | Main risk |
|---|---:|---|
| Targeted fixtures, semantic comparison and same-level candidate | 3–5 | False changes from order and mixed ownership |
| Guard retired grants, obsolete dual choices, resource and dependent-state differences | 4–7 | Silent loss or unauthorized retained benefits |
| Shared preparation for editor, play, print, export and advancement, plus review dialog and cancellation | 3–5 | Split state, stale writes or unintended confirmation |
| Cross-surface regression, responsive checks and documentation | 3–5 | Legacy cases and rare combinations |
| **Total** | **13–22** | **High data-integrity risk despite moderate architectural scope** |

A restricted first increment covering only unambiguous managed scalar differences and reporting everything else would take roughly 4–7 days including focused tests. It would leave replacement and full cross-surface behavior unfinished. Reliable automatic reconstruction of every older, manually edited hero would require more provenance than currently exists. A rewrite alone cannot recover that information.

**Designer decisions before implementation**

1. Approve automatic updates only where official origin can be established. Decide whether a pre-existing unexplained numeric difference on an otherwise managed hero needs explicit confirmation. I recommend confirmation.
2. Choose the unknown-maximum fallback and whether to retain accepted limits in future saves. Confirm zero-to-positive behavior, disappearing mana and starting hero points.
3. Decide companion surplus and replacement semantics, including whether a different companion in the same slot inherits HP and expenditure.
4. Confirm which equipment or training changes, newly required purchases and reduced grants must restrict play. I recommend review for lost effective equipment, missing required choices or uncertain eligibility, with optional new choices left available.
5. Approve deferral, backup and export behavior, including whether players should be offered an explicit save of safe updates before their next edit.

**Proposed permanent coverage.** Save fixtures before isolated catalog changes and assert independent expected fields after reopening. Cover every experiment above, plus old plans, inferred and explicit classes, unavailable owners, both dual orders, mixed ancestry, archetype reservations, mythical dependencies, independent duplicates, GM grants and unrecognized custom bases. Verify original bytes, slot and instance continuity, alignment, temporary HP, surplus, spent uses and ability order. Require an unchanged second proposal and no writes on library, view, print or cancel. Include same-ID grant loss with no dependent purchase and an unchanged caster with reordered arrays. Compare editor, sheet, print, Level Up and both exports. Exercise import, delayed navigation, failed saves, stale tabs, retry, cancellation, reopening, keyboard and touch at all six widths. Retain F1 raw recovery, the 150 ordinary levels, 2,100 ordered dual resolutions, 234 talent expectations and mythical progression checks.

This assessment ends at F2 feasibility. No application, rule, schema, dependency, permanent test, dialog, reconciliation service or deployment changed.

## Phase 18E-2A restricted proposal

24 December 2026 · F2 · **Assessment only, awaiting designer approval.** The designer accepted the [feasibility findings](#phase-18e-2a-current-rules-reconciliation). The decisions and narrower recommendation here supersede the earlier implementation options and open policy questions. Evidence comes from the [isolated experiments](#isolated-evidence) above and a further source inspection. The proposed behavior has not been implemented or tested.

### Recommended scope

**Keep live benefits live. Offer one explicit editor action to adopt selected current class values.** Estimate **5–8 engineering days** with focused regression coverage. No automatic writes, new save fields or general character rebuild. The trade-off is that even a straightforward Warrior HP increase needs a decision once per affected saved hero. Until accepted, the saved base still applies. This closes a useful part of F2 and deliberately leaves some heroes on mixed rules.

The deciding evidence is the 57 HP fixture. An explicit class choice and a matching generated class source tell us *which rule to calculate*. Neither tells us *who set 57*. The current editor and a GM-authored backup can produce indistinguishable version 1 records. A same-level replay silently returned 14 with no reported loss. Restricting automation to modern-looking records would still erase the GM's value. Use the player's selection of a specific replacement as authority for that write. Never infer consent from opening, importing, editing notes, advancing or matching a familiar old number.

### Supported cases and boundaries

For the new action require a saved, structurally valid ordinary level 1–10 sheet with explicit single class, matching class source, resolved owner and any selected subclass, consistent tier and base proficiency, and no pending dual setup, unresolved reference or repair. Initially exclude archetype roots, dual and mythical configurations from replacement. Keep valid ordinary talents, ancestry, gear, custom content and independent grants in the calculation. Decline a particular replacement if its inputs or effects cannot be isolated. These limits apply only to the new action. Existing projection, recovery and ordinary editor functions remain available.

| Published change | How to identify and apply it | State, persistence and review |
|---|---|---|
| Class base HP or recoveries, including a numeric change to an already active class benefit | Compare saved base fields separately with `defense.classDetails.maxHP` and `.recoveries`. These include applicable class and talent terms. Preview final totals through `resourceTotals` with the same gear, ancestry and adjustments. | Confirm each differing base independently. Persist only accepted bases and eligible counter changes. A saved 14 may become 18 while an unrelated 57 or a signed adjustment stays untouched. |
| Mana schedule at the saved level | Compare defined base mana with defined `classDetails.mana`, including zero. Use the projected total separately. Require unchanged entitlement and eligibility. | Same explicit adoption and counter rules. No automatic creation, retirement, revival or transfer of a balance. Handle disappearing pools as described below. |
| Class defense bonus, armor effects and relic modifiers | Keep `defenses`, worn armor, active relics and `defenseScores` authoritative where already resolved. Leave saved opaque defenses, base proficiency, GM overrides including zero and adjustments alone. | In memory, no prompt or write for a changed bonus. Armor still uses recorded training until an accepted update. Never refresh stored Guard or Spirit just to match the display. |
| Class land speed | Only offer a single Land entry with an explicit stored `classSpeedBonus` and recorded speed equal to one plus that bonus. Compare with `classDetails.speed`. Show both numbers and update Land and the bonus together on approval. | Reproject other live movement once. Preserve notes. Missing bonus, multiple saved modes or unexplained offsets require manual review. The Seeker case must show 2 → 4. Replaying the current speed on both sides produced 2. |
| Weapon or armor training expansion | Compare each stored list as a set with the corresponding class details. Offer only a strict addition with all existing entries retained. Ignore order-only differences. Check actual item training and projected defenses or attacks. | Confirm additions, append only missing entries and preserve equipment, alignment and order. Show affected items. No automatic union of competing lists. Any removal, substitution or uncertain custom category goes to manual review. Narrowing can drop Guard 13 → 11 with an empty loss preview. |
| Class and ancestry automatic benefits | Keep current projections for existing features, ancestry modifiers, movement grants, defenses and independent counters that the resolver already derives. Include numeric class terms only through the supported fields above. Check recorded ancestry grant references with existing F1 logic. | No persistence for live terms. Keep stored vision, origin choices, grant IDs, learned instances and source links. Adding or retiring a stored feature, power or ancestry grant requires ordinary editor review. |
| Relics, companions, official abilities and spells | Resolve the same equipped and aligned instances, companion slots and official content IDs using current definitions. Keep existing ability rendering, companion calculations and caps. | No write or dialog for numerical profile, wording or effect changes alone. Preserve raw current and temporary HP, expenditure, ordering and alignment. No replay of a companion change just to update a maximum. Slot, identity, capacity or ownership changes are outside the action. |

**Resource handling.** Compare effective limits per pool. A plain Warrior with only a stored HP base and a recorded flat adjustment can establish the prior limit. For example, 14 + 3 → 18 + 3 takes 17 current to 21, keeps 7 at 7 and preserves a surplus of 24. Reuse [`adjustCounters`](../../../src/character/ancestry.ts) only for accepted pools with trustworthy previous limits and valid results. Copy back just those counters. Its absent-mana initialization and starting Hero Point comparison must never change unrelated state. Keep its existing equality rule for known zero limits. Reject unsafe proposed numbers.

When a previous limit could include mutable ancestry, gear, proficiency or other live contributions, preserve current absolutely, even if it equals today's reconstruction. Absence of a bonus in today's definition cannot prove its historical absence. A Dwarf can stay at 16/18. A summon can stay at 30/36. On a lower companion maximum keep the existing display cap and leave the stored amount intact on view. Existing explicit companion transitions retain their own rules. No snapshots, inferred healing or new surplus rules. Preserve Hero Points, temporary HP, extra balances, companion flags, encounter and scene uses, ability order, gold, custom adjustments and notes.

**Tracker availability is separate from balance.** [Dashboard](../../../src/pages/CharacterSheet/Dashboard.tsx) and [paper](../../../src/pages/PrintableSheets/Paper.tsx) consume resolved resource definitions. State alone must never create a tracker. Check current class counters, independent providers and applicable mana contributions including gear and adjustments before deciding a pool is absent. Zero mana capacity differs from no pool. For a confirmed obsolete official definition omit it from the effective resources before rendering, retaining the saved definition and balance for recovery. Never spend, transfer or erase the balance. Check independent providers even when the obsolete base previously masked them.

A stored extra has only an ID, label and optional maximum. A `grant:` prefix or an absent class mana schedule alone cannot establish ownership. For a conflicting apparent class pool with no verified provider, offer review and withhold the disputed tracker pending identification. Preserve unrelated custom pools. If the pool affects eligibility or the UI cannot safely isolate it, use the existing restricted sheet and populated-print behavior until resolved. Do not label an unknown pool definitively retired. The Fury experiment rules out relying on class replay to remove it. Fully opaque legacy pools cannot be classified generically. Require a specific ownership check and fixture before shipping a publication that retires such a pool. Automatic recovery of arbitrary retired pools is deferred.

### Player experience and implementation boundary

1. **Compare one opened hero.** Read current details already loaded by [resolution](../../../src/character/resolve.ts). Compare the small field list above in memory. No library scan, revision marker, catalog history or broad transition. Keep Manage Heroes, duplication and JSON export faithful to the saved or explicitly edited draft. An imported copy retains normal fresh identity and gets the same check. Keep F1 raw export and numerical repair ahead of this check.
2. **Show only actionable differences.** Use a compact notice on the digital sheet and in editor Review. Open **Character Rules Update** for an actual decision, directly for an incompatible selection or via the notice for optional base differences. Say “Saved and current values differ” when cause is unknown. Show saved base, current proposal, resulting total, counter consequence and any affected equipment. Offer **Export Backup**, **Review Changes** and **Later**. No dialog for current text, a new unspent opportunity, equal sets or a purely live bonus.
3. **Make consent specific.** In the editor leave replacements unchecked. Allow keeping a GM value while accepting a different field. Preview a shallow copy with only selected nested fields changed. Resolve the copy, check F1 and numerical validity again, and reject any new eligibility issue or unsupported effect. Keep the copy outside the autosaving draft. **Apply Selected Changes** saves once against the original successful baseline after checking the hero and revision still match. On failure retain normal retry, export and stale-tab protection. Recompute after any intervening edit. No silent retry against a newer record.
4. **Defer safely.** Later, Escape, cancellation, navigation and backup do not change storage or queue an update for the next autosave. Leave a review link. Compare again on reopen. Without new metadata a deliberately retained difference can keep a passive notice. Allow play and print with the recorded values for a numerical discrepancy alone. Show authoritative current class rules separately from the saved effective values. Keep the existing F1 restrictions for incompatible selections, including access to Gear, Notes, recorded experiences and export. Route unresolved choices to the relevant editor section and existing dependent-loss confirmation where available. Never preselect replacements.
5. **Protect subsequent transitions.** Level Up and editor class, ancestry or path changes can themselves replace a retained base. Include affected saved fields in their existing confirmation when a detected mismatch would be overwritten, even when the loss list is empty. Show the actual transition result. Cancellation leaves the pre-transition hero intact. If safe separation is impossible, stop that transition for manual review. Do not silently fold a deferred update into advancement. An unrelated state or notes save must preserve the retained bases.

**Deferred work.** No bulk adoption, automatic rewriting of historical bases, general legality audit, generated grant editing, prerequisite repair, learned-slot reassignment, dual package substitution, mythical or archetype rebuild, alignment changes, custom movement normalization or companion replacement. Use existing prerequisite and opportunity checks, loss previews and focused navigation where they work. A lost training category, unavailable grant, ambiguous resource provider or changed mandatory pick needs player or GM review. A verified independent or custom provider keeps its benefit. If existing controls cannot express a correction, preserve the record and backup and require a targeted future fix. In particular, the obsolete Slippery dual owner can fail before a preview exists, and a deferred Interrupt Attack can survive without an F1 warning. The restricted check cannot promise to detect either as a generic change of ownership.

### Runtime footprint if approved

| Files under `src/` | Proposed responsibility |
|---|---|
| `character/resolve.ts` and one small adjacent comparison helper | Expose differences from loaded details and resolve tracker availability once for digital and paper consumers. Keep candidate creation outside the resolver. Do not call `changePaths`, `changeClass` or `changeAncestry` on open. |
| `pages/HeroEditor/index.tsx`, `Review.tsx`, `ClassEditor.tsx` and existing `components/ConfirmationDialog` as a consumer dependency | Keep lazy resolution, label saved versus proposed numbers, reuse navigation, render the compact review and commit via existing save handling. Extend the editor's transition confirmation for affected bases. |
| `pages/CharacterSheet/index.tsx`, `IdentityActions.tsx`, `advancement.ts` and `LevelUp.tsx` | Show the notice and editor link, carry relevant retained-value warnings into the actual advancement preview and confirmation. |
| `pages/PrintableSheets/Populated.tsx` | Respect the same restriction if a disputed resource cannot be isolated. Reuse the existing gate where possible. No new print calculator or dialog. |

Reuse `classDetails.ts`, `defenses.ts`, `ancestry.ts`, equipment training helpers, F1 validation, existing transition results, `reviewStats.ts`, `download.ts` and `useHeroSave.ts`. Keep the existing class and ancestry writers for deliberate editor transitions. No rules engine in storage, new persistence layer, save-schema change, release counter or permanent resource history. The only extra work on normal open should be bounded by the selected hero's fields, providers and gear. A second resolution is for an explicit preview. No performance measurement of the proposal exists.

### Cost, risks and release tests

| Work including focused tests | Engineering days |
|---|---:|
| Field comparisons, eligibility, resource availability and counter fixtures | 1.5–2.5 |
| Editor review, backup, selected changes and guarded save | 1.5–2 |
| Sheet, print and transition warnings | 1–1.5 |
| Cross-surface recovery, responsive regression and documentation | 1–2 |
| **Total for one developer familiar with the application** | **5–8** |

**Moderate data-integrity risk overall.** The main risks are unintended autosave, following an uncertain maximum, hiding an independent resource and overwriting a retained base on a later transition. The reduction from 13–22 days is meaningful because no source graph is rebuilt, no purchase is reassigned and no second automatically updated draft must follow every editor or sheet save. This costs slightly more than the earlier scalar-only estimate because it includes movement, additive training, tracker checks and transition warnings. It does not deliver automatic current bases for all modern heroes.

**Stop condition for implementation.** If resource ownership or transition protection requires reconstructing previous grants or changing every editor writer, do not expand this increment. Fall back to **2–3 days** for a read-only comparison in Review, backup and focused guidance, leaving all replacement to explicit editor work. Block individual resource retirements from relying on that fallback until a targeted provider check exists. A future opt-in contract for editor-managed fields could allow automatic balance changes for newly authored heroes. It would require explicit ownership semantics on import and manual edits and would still leave today's saves ambiguous. Defer it.

**Permanent regression coverage proposed for approval**

- Extend `scripts/check-projections.mjs`, `check-defenses.mjs` and `check-stat-adjustments.mjs` with isolated before/after Warrior, Arcanist, Seeker, Dwarf, armor and bracers fixtures. Check independent expected values, zero, full, depleted, surplus, absent mana, signed adjustments, unknown former limits, unsafe results, repeat comparison and no double application.
- Extend `check-saved-compatibility.mjs`, `check-drafts.mjs` and `check-companion-sheet.mjs` with explicit 57 HP, old plans, inferred owners, imported backups, custom movement, independent duplicates, revoked Fury with three points, same-ID providers, custom extras, gear-only mana and companion 30 → 36/24. Assert tracker visibility separately from stored state. Verify learned IDs, source links, ordering, expenditure, temporary HP and gear remain intact.
- Exercise `check-hero-review.mjs`, `check-editor-navigation.mjs`, `check-print-sheets.mjs`, `check-sheet-recovery.mjs` and `check-concurrent-tabs.mjs` for no writes on view, print, backup or cancellation, partial acceptance, reopening, unrelated autosave, Level Up and class-change confirmation, failed writes and conflicts. Compare raw storage and both exports. Check focus, Escape, keyboard and touch at 320, 360, 375, 390, 768 and 1280px.
- Retain F1 unresolved, numerical and unreadable recovery, dual and mythical suites and ordinary content checks. Include a newly open spell slot that leaves play available, an invalid purchase that still blocks it, and unchanged content with reordered arrays that produces no update prompt.

**Designer review requested.** Approve the explicit field-by-field approach and its limited eligibility, or choose the read-only fallback. No runtime code, game content, save data, dependencies or regression expectations changed in this assessment.

## Phase 18E-2B restricted current-rules reconciliation

24 December 2026 · F2 · **Restricted implementation complete for designer review.** The designer approved the 5–8 day proposal. The earlier feasibility section describes the behavior before this change. This increment gives players a way to accept individual differences. Keeping a saved value can still produce a mix of saved and current rules.

### Implementation and player contract

- [Rules comparison](../../../src/character/rulesUpdate.ts) uses current class details for the recorded choice and level. [Resolution](../../../src/character/resolve.ts) supplies the comparison alongside existing projections and keeps historical balances separate from tracker definitions. No writer runs on load. No class or ancestry replay, release marker, storage change, content fork, extra dependency or backend work.
- Eligible sheets have one matching class source and an explicit ordinary class choice, consistent tier and proficiency, available references, no disputed pools, archetype, dual setup or mythical progression. The comparison covers class HP and recoveries including active class and talent terms, an existing mana schedule, one Land mode with a consistent stored class speed bonus, and additions to weapon and armor training. Reordered sets produce no notice. The action preserves the recorded order and appends only new training.
- [Editor](../../../src/pages/HeroEditor/index.tsx) and [digital sheet](../../../src/pages/CharacterSheet/index.tsx) offer **Review Rules Updates**. Following the sheet link opens the editor dialog. A reload or ordinary open leaves a passive indicator. [Class Editor](../../../src/pages/HeroEditor/ClassEditor.tsx) identifies the published training lists. [Character Rules Update](../../../src/pages/HeroEditor/RulesUpdate.tsx) and its [scoped styles](../../../src/pages/HeroEditor/rulesUpdate.scss) use the shared [confirmation dialog](../../../src/components/ConfirmationDialog/index.tsx) with wrapped actions, disabled confirmation and keyboard focus across checkboxes and backup. No fields start selected.
- Each selection builds a temporary copy of the sheet, statistics, resources and state. The preview validates version 1 serialization, resolves the copy, rejects unresolved results and displays effective totals, counter changes, movement and changed attack or equipped armor training. [Shared statistic differences](../../../src/pages/HeroEditor/reviewStats.ts) also serve [advancement](../../../src/pages/CharacterSheet/advancement.ts). Only the latest preview can enable **Apply Selected Changes**. The transaction keeps identity, source and instance links, grant ownership, equipment, alignment, learned order, expenditure, custom content, notes and adjustments.
- **Export Backup** downloads the saved character before application. Cancel, Escape and unselected differences leave the record untouched. Applying uses existing editor save and recovery with the last successful baseline. On failure the proposed draft stays available to retry or export. The stored hero survives. Existing stale comparisons apply. A13 remains open for transactional storage. Opening an imported copy follows the existing new-ID policy.
- Existing loss reviews still run. Editor selections that would overwrite flagged values require confirmation of those replacements, including talent or magic edits that rebuild class bases. [Level Up](../../../src/pages/CharacterSheet/LevelUp.tsx) and level reduction list replacements in the actual transition preview. Declining preserves the saved hero. Intentional differences can recur because no dismissal metadata is stored.
- The existing print path consumes the same resolved resources and F1 restrictions. Manage Heroes and export use the actual record. The player instructions and test commands are in [Hero Editor](../../hero-editor.md#review-rules-updates).

### Resources and manual boundaries

For a selected maximum with a known old limit the implementation uses `adjustCounters` and copies back only the corresponding counter. An absent current value stays absent. A full counter follows the new maximum including flat adjustments. Depleted and surplus amounts stay absolute. An active relic makes earlier limits uncertain. Ancestry makes earlier HP and recovery limits uncertain, and adjusted proficiency can obscure HP. These cases keep current amounts. No historical snapshot, refill of unrelated pools, companion reset, temporary HP adjustment or new spending rule.

On a matched class, omit a missing class mana entitlement from the projection before applying gear and adjustments. Zero maximum remains distinct from absent mana. Compare stored class-like extras against current class and independent providers. Withhold unverified generated pools and identify them for review. Keep raw definitions and balances recoverable. A custom ID in the reserved class grant namespace can also trigger review. Unrelated custom pools and opaque legacy sheets remain intact. An unavailable underlying pool for Mythical Mana requires review. The app cannot reconstruct every prior provider or classify arbitrary legacy extras.

**Manual review remains necessary** for training removal or substitution, nonstandard speeds, a newly created or retired pool, retired automatic grants, invalidated purchases, altered ancestry choices, archetypes, dual packages and mythical progression. Follow **Review in Editor** and inspect the relevant section and dependent losses. An older inferred class can lack any reliable comparison. Some retired options cannot be reopened through their old owner. A moved feature can survive without a warning if nothing depends on it. Preserve the backup and seek designer help for an unrepresentable change. No replacement or comprehensive legality check is inferred. New unspent opportunities alone do not restrict play. Existing F1 reference, numerical repair and original JSON recovery paths remain available.

### Evidence

The [logic regression](../../../scripts/check-rules-update.mjs) runs under [draft checks](../../../scripts/check-drafts.mjs). It uses serialized fixtures and temporary changes to the Vite test module graph with restoration in a finally block. The [browser regression](../../../scripts/check-rules-browser.mjs) generates a historical Warrior in a separate loader before opening the current production app. No published source or real player data was changed.

| Isolated case | Observed result |
|---|---|
| Warrior base 14 → 18, recoveries 8 → 10 | With +3 HP, full 17 became 21. All other saved data matched the expected record including independent and custom powers, inventory, alignment, override, temporary HP, gold, notes, expenditure, order and experiences. Selecting recoveries alone preserved an authored 57 HP. Inferred class had no replacement offer. |
| Warrior base 14 → 10 | Full 14 became 10. Current 7, 13 and 24 remained unchanged. An unsafe adjusted maximum was rejected. Dwarf HP stayed 16 on a base increase. An active relic also preserved recorded current HP. |
| Arcanist and Seeker | Full mana 2 → 5 with stable ability records. Land 2 → 4 and stored bonus 1 → 3. Confirmed differences disappeared on repeat comparison. |
| Training and active benefits | Added weapon and armor entries persisted. Reordering was ignored. Removing armor training disabled that replacement. The current Warrior defense shift and +3 Bracers of Defense produced Guard 13 and Spirit 11 without adopting the class bases. |
| Companion and pool changes | A Summoner HP edit preserved companion state. Major Summons maximum became 36 with recorded HP 30 and temporary HP 4. Retired Fury disappeared from active extras with three points preserved. Unsupported base mana stayed hidden. Staff-only mana resolved to 1, an adjustment alone to 2 and an existing zero remained zero. |
| Complex builds and F1 | Dual and mythical differences were read-only. Existing historical compatibility probes preserved unavailable choices and reported lost eligibility. [Ordinary progression](../../../scripts/check-mythic-progression.mjs) and [ordered dual resolution](../../../scripts/check-dual-class.mjs) now also assert no spurious differences or tracker warnings on unchanged builds. |
| Browser Warrior 12 → 14 and 6 → 8 | The sheet and Level Up disclosed the pending changes. Backup matched the original. Escape, cancellation and reload made no update. Selecting HP alone left the recovery base at 6. Applying recoveries kept the remaining 3 of 6 at 3 of 8. Review, Manage Heroes, export, reimport, sheet, subsequent advancement and populated print checks passed. Subclass cancellation preserved deferred values. A failed write retained the original and exportable proposal, retry succeeded and a separate stale-write case preserved the newer record. |

### Validation and cost

- `npm run check:content` passed, including TypeScript, character persistence, five historical compatibility cases, 150 ordinary builds, 2,100 ordered dual resolutions, 234 talent expectations, configured dual advancement and lifecycle, all eleven mythical talents, companion and equipment checks, learning and search validation. Node reported its existing experimental type-stripping warning.
- Strict ESLint passed with zero warnings. The isolated production build passed without a large-chunk or mixed-import warning. Vite identified the external output directory. A TypeScript runtime import graph check counted 425 modules and 1,152 static edges with no cycles or missing local imports. The graph excludes lazy import edges.
- Local Chrome passed editor navigation, editor and sheet failed-save recovery, concurrent tabs, learning context, mythical editor, dual editor, ability order, companion sheet, sheet dice and printable sheets on the initial isolated implementation build. The first import run timed out waiting for Hero Name after the 1280px large-portrait case. The unchanged import suite passed all six widths on the final isolated build. The cause of the initial timeout was not established.
- The final rules browser checks passed at 320, 360, 375, 390, 768 and 1280px, including touch, keyboard, focus cycling, reload, backup, no hero writes on review or dismissal, selective application, subsequent Level Up and cross-interface checks. Targeted failures covered quota at 320px and a stale baseline at 360px. The subclass overwrite warning was exercised at 1280px. Screenshots at both extremes were inspected. The general suites listed above were not all repeated after the final changes to comparison, navigation and shared stat presentation.
- The comparison uses the already loaded owner, small resource and training lists and saved sources for one hero. It runs no class transition and scans no library on view. Explicit checkbox changes incur serialization and a second resolution, with equipment checks for selected training. The resolver JavaScript chunk grew from 6,096 to 8,657 bytes against the isolated Phase 18E-1 build. The lazy dialog adds about 4.65 kB JavaScript (2.23 kB gzip) and 0.34 kB CSS. No end-to-end performance benchmark or cloud concurrency claim.
- Tracked, staged and untracked whitespace checks passed. The authoritative content, dependencies and tracked production artifacts were preserved. No F3–F9, backend, starter build or adventure work. No commit, push, merge or deployment.

### Manual acceptance checklist

1. In a disposable exported single-class Warrior copy, set `sheet.resources.maxHP` and `state.hp` to 12, `sheet.resources.recoveries` to 6 and `state.recoveries` to 3. Import as a separate hero. Keep the original backup.
2. Open the sheet, follow **Review Rules Updates**, export the backup and cancel. Reopen and confirm the saved numbers remain.
3. Select only HP. Check the proposed maximum and current HP, then apply. Check 14/14 HP and 3/6 recoveries on an otherwise unmodified Warrior without ancestry or gear bonuses.
4. Preview Level Up and cancel the replacement warning. Apply recoveries separately. Check 3/8, no remaining notice, and consistent Review, print and exported JSON. Reimport the export.
5. Repeat with a deliberate GM base or a saved training category absent from the published class in a separate copy. Confirm that unchecked values survive, ambiguous changes go to review and a failed save leaves an exportable draft.

**Stopped for designer review.**

## Phase 18E-3A regression maintainability and content authoring

**F3 · Targeted remediation complete, awaiting designer review.** Starting point `0138424`. Changes are confined to regression checks and documentation. The [everyday reference](../../content-quick-reference.md) is the starting point for content work. The two original guides totaled 129,369 bytes. Both remain available for details. The [authoring guide](../../content-authoring.md) now describes current validation and the [Hero Editor guide](../../hero-editor.md) identifies historical review notes.

### What the checks protect

The starting tree contained 46 `scripts/check-*.mjs` files (17,803 lines) plus the standalone search check. The inventory below groups them by purpose, omitting the common filename prefix and extension. Some serve more than one purpose.

| Checks | Purpose and decision |
| --- | --- |
| character-content, inventory, projections | Keep structural validation, explicit registration, lookup, reference integrity, owner prefixes, unique IDs, public destinations, ordering where meaningful, and cross-consumer checks. Remove the class and archetype inventories, grant lists and migration size floors. Compare current targets to resolved grants, including ancestry spells. Check card damage and effect. |
| bestiary, bestiary-browser, statblock-copy | Keep local and global identity, child ownership, shared traits, threat rules, lookup, search, filters, links and actual clipboard comparisons. Remove the 108,896-byte bestiary baseline and digest generation. Check family files against registration, entry order against search, member names against indexed mechanics and published fields against each definition. Browser navigation reads the current anchors. |
| search/check.mjs | Keep category, URL, ranking, excerpt, alias, rename and negative extractor cases. Compare dual text with each package. Replace historical collection quotas with coverage and relationship checks. The Gust and Double Charge mutation probes locate fields by ID and structure so changing their values no longer breaks setup. |
| class-editor, ancestry-editor, archetype-editor, archetype-learning, talent-editor, theme-editor, training-editor, magic-editor, magesmith-editor | Keep eligibility, spending, grants, progression, overlap, reconciliation and removal. Iterate registered collections without freezing their sizes. Compare archetype HP and removal with the actual test class at the relevant level. Warrior and Seeker previously happened to have equal base HP. |
| dual-class, dual-talents, dual-lifecycle | Remove the duplicate package list, exclusions and the parser for the table in `docs/archive/dual-classing/phase-17d.md`. Validate package membership, referenced owners and levels. Build expected starting grants from published declarations and compare the resulting saved sources, grants and resolved hero in both orders. Independently exercise gates with owned and missing inputs, tier restrictions, repeat purchases, both orders, collapsed labels, search and actual rejected purchases. Check retained purchase identity and allocation on advancement. |
| mythic-progression, mythical-talents | Retire 15 SHA-256 digests of serialized level sequences. Check tier and proficiency rules, class and subclass HP and recovery floors, mana breakpoints and initial counters. Compare a fresh build with advancement from the preceding level, including state, choices, sources and companions. Keep ordinary caps, mythical picks, dependent losses and high-level cases. |
| equipment-editor, defenses, permanent-benefits, stat-adjustments, companion-content, companion-resolver, hero-review | Replace four name-specific relic scores with independent arithmetic over the legacy fixture and each declared benefit. Test stacking, duplicates, inactivity, overrides and recovery of calculated scores. Keep explicit mechanical examples for companion math, class exceptions and manual adjustments. |
| drafts, saved-compatibility, rules-update, rules-browser, character-import, sheet-recovery, concurrent-tabs | Preserve historical saves, missing content, original backup, failed writes, stale versions, deferral, selective adoption and counter behavior. Express Warrior update scenarios as deltas around the live values. Keep fixed authored saves and deliberately injected rule values as controlled inputs. |
| ability-order, companion-sheet, dual-editor, dual-sheets, editor-navigation, learning-context, mythic-editor, print-sheets, sheet-dice, gm-dice | Keep focused browser checks of navigation, ordering, choice ownership, saved state and presentation. Named examples exercise user-visible actions. Only the browser subset listed below was run. |
| encounter-calculator, monster-generator | Keep independent GM tool calculations and interaction fixtures. These are outside the affected publication and character paths. |

The approved mechanical schedule, source and allocation semantics, historical save inputs, representative URLs and search ranking examples still supply independent expectations. The current definition supplies the variable rule value. For example, a Guard bonus must add exactly once to the independently established score. A resolver that doubles it fails. Comparing fresh and advanced builds alone could miss a shared calculation error, so explicit formula and fixture checks remain. No script reads phase documentation. The historical reports remain unchanged apart from this audit.

### Authoring experiments

I ran each edit separately on copies of the original tree with the original and revised `node scripts/check-character-content.mjs`. The revised copies omitted the entire docs directory. I also ran all eight together through `npm run check:content` and separately inspected the resulting search entries. Paths in the table start at `src/content/`. **Every revised case passed with one owner file, no additional registration and no per-edit regression changes.** The changes to the checks in this phase were made once. No temporary rules were kept.

| Edit and owner | Original result | Revised result and remaining author work |
| --- | --- | --- |
| Fireball, `spells/fire.tsx` | Passed | Changed card damage from 3 to 4 fire damage per spell tier. Resolved card and search picked it up. Review scaling and other outcomes manually. |
| Undying, `classes/warrior.tsx` | Failed against line 354 of the Phase 17D table | Juggernaut to Slayer passed with both `requiresSubclass` and visible prerequisite updated. The collapsed label and search showed Slayer. Review existing purchases when eligibility changes. |
| Giant Shark, `bestiary/monsters/beasts.tsx` | Failed the giant-shark digest | Changed Aquatic text to breathing air and water. The published trait and search reflected the edit. A shared trait still requires checking its other users. |
| Test Ape, same family file | Failed the stored anchor list | Copied Giant Ape as a temporary test entry with a unique ID, name and anchor. Publication and search included `/monsters#test-ape`. A new family still needs its index entry. A real addition needs its own prose. |
| Bracers of Defense, `equipment/relicOther.tsx` | Failed the fixed Guard score in equipment-editor | Changed `benefit.guard` and body from +1 to +2. The sheet applied the difference and search showed +2. Read the printed value against the metadata. |
| Warrior package, `dualClass.ts` | Failed the Arcanist/Warrior level 1 list | Added Precision Attack by feature ID and grant text. Both class orders and the Optional Rules search entry included it. Review any dependent learning rules. |
| Warrior, `classes/warrior.tsx` | Failed the newer restricted-update fixture first. Bypassing that earlier suite in an isolated diagnostic run also reproduced the original level digest failure. | Changed `stats.hp` from 14 to 16. Direct builds, advancement, dual resolution and indexed core stats agreed. Existing save review remains governed by restricted F2. |
| Double Charge, `styles/skirmish.tsx` | Character check passed. The original standalone search check failed to find the word sequence it replaced. | Changed movement from twice to three times. The resolved effect and search reflected the change. Keep the embedded Move and Charge links. |

The publication evidence for the edits comes from module, projection, markup and index checks. Browser checks used the unchanged game. These exercises test the authoring workflow and do not approve any of the example rules.

### Fault injection and diagnostics

Eight separate temporary defects each produced a nonzero exit from the character check. The table records the first failing check, including earlier protections that stopped execution before later suites ran.

| Injected defect | Observed failure |
| --- | --- |
| Give Giant Shark the Giant Ape ID | bestiary reported duplicate `monster.giant-ape`. |
| Omit beasts from the registry | bestiary named `monster.giant-ape`, `beasts.tsx` and the missing registration in `src/content/bestiary/monsters/index.ts`. |
| Point a Warrior prerequisite at `class.warrior.missing` | Search extraction identified `warrior.tsx:270:24` and the unknown feature ID. |
| Remove Undying's structured subclass while keeping its text | dual-talents identified the file and `class.warrior.undying`, requested alignment and showed the Juggernaut text versus an absent requirement. |
| Bypass subclass eligibility | saved-compatibility caught `class.warrior.tough` after its fixture introduced a restriction. |
| Apply relic Guard twice | rules-update caught Guard 16 instead of 13 with Spirit unchanged at 11 in the controlled +3 case. |
| Drop learned talents when advancing | dual-talents identified the missing `class.rogue.expanded-training` instance and allocation at level 4. |
| Publish monster HP plus one | bestiary identified `monster.deep-one` published HP 25 versus 24. |

Checks now give owner and field context for the changed paths. Search fixture failures direct the author to inspect the selector. The command still stops at the first failed stage. Some older fixtures report only a test location, ID or value difference. There is no snapshot regeneration step. If a focused example changes intentionally, verify the new rule or destination and revise that example while keeping the behavior under test.

### Verification and limits

- `npm run check:content` passed in the working tree and with all eight edits together. TypeScript, 150 ordinary class levels, all 2,100 ordered dual cases, all 234 talent offers, nine configured dual advancement scenarios, mythical progression and all eleven mythical talents passed. The run included purchases, losses, attribution, gameplay state, companions, five historical compatibility experiments, restricted rules updates, content projections and search. The unchanged index contained 240 monsters and 16 hazards. Node reported its experimental type-stripping warning.
- Strict ESLint passed with zero warnings. The isolated production build passed. Vite reported the external output directory and no large chunks. Local Chrome with existing Playwright passed bestiary and statblock copy, learning context, rules review, sheet and editor recovery, and character import at 320, 360, 375, 390, 768 and 1280 px. No new browser setup was needed.
- A temporary TypeScript import graph check found no cycles or unresolved local runtime edges across 425 source modules and 1,152 edges. This covers static runtime imports and re-exports, excluding lazy imports, packages and virtual modules. Tracked, staged and untracked whitespace checks passed. Source comparisons confirmed restoration of the isolated experiments and no change to the working game, dependencies or tracked build.
- No application code or runtime cost was added. Validation does additional advancement work and loads current bestiary owners for browser checks. No speed improvement is claimed.
- **Remaining limits.** Current consumers can agree on an accidental deletion, rename or incorrect rule. Review removed IDs and anchors, prose versus metadata, and older saves manually. Explicit registration remains necessary for new owners. Named search probes, ranking queries, special class schedules, prerequisite wording conventions and some browser fixtures can still require edits when their examples change. The full suite remains large. These are retained limitations of this focused F3 change. No generalized test framework or historical catalog was added.

Routine changes in the eight examples now require only the authoritative record and its legitimate metadata. That makes them practical from the short guide alone. New automation, unusual ownership rules and broad rewrites still need engineering judgment. A13 remains accepted and A14 deferred. Phase 18E-3B has not started.

### Designer acceptance for F3

1. Follow the [quick reference](../../content-quick-reference.md) to find a spell, talent, monster and relic without consulting a phase report.
2. In a disposable copy, revise one benefit and its wording. Run `npm run check:content` and confirm there is no historical update step.
3. Check the book and search, then the relevant learned card, aligned score or copied statblock. Verify an existing saved selection survives an unrelated change.
4. Try a missing prerequisite ID and check that the reported owner and reference make the fix clear. Discard the temporary edits.

## Phase 18E-3B developer tooling and targeted housekeeping

**Scope.** The starting worktree included the approved, unstaged Phase 18E-3A changes above `0138424`. This pass covers F4, F6, F7, F8 and F9 only. F5 remains deferred. A13 remains accepted and A14 deferred.

### Findings and decisions

**F4 · Local tooling and PR checks implemented.** The GitHub origin had no workflow. Sixteen standalone suites launched the Chrome channel through a package missing from the manifest. The existing external installation used Playwright 1.66.1. The exact development pin added only Playwright and playwright-core to the lockfile. [Setup and commands](../../../README.md#build-and-check) cover Chrome installation, individual runs and costs. `npm run validate` chains strict lint and the existing content command, which already runs TypeScript. `npm run browser:smoke` includes shared-tab conflicts, rules updates and the bestiary. `npm run browser:full` runs all 16 once, including the three smoke suites. A small sequential runner shares one isolated build, reports failed suites and cleans up only the directory it creates. A supplied current build can be reused. Browser installation remains separate from npm installation.

The [pull-request workflow](../../../.github/workflows/validate.yml) checks out with read-only repository permissions, uses Node 22, installs from the lockfile, runs validation and invokes Vite directly to avoid a second type check. No deployment, browser provisioning, custom secrets or PDF jobs. The workflow still needs its first hosted run.

**F6 · Realm benefits moved to their owner.** [Elemental Body](../../../src/content/archetypes/emergent-primordial.tsx) now pairs each realm ID with its resistance, movement or vision benefit. [The resolver](../../../src/character/archetypes.ts) lists the IDs in authored order and takes the selected benefit. The existing movement logic, including increased existing speeds, remains in place. The typed records use existing benefit fields. Prose, anchors, saved pick keys and values are unchanged. Water retains Fire resistance. Permanent checks cover selection, round trips and resulting statistics. A separate comparison against the pre-change modules matched all 24 combinations of levels 8 and 10, five realms or no pick, with and without existing flight and swimming.

**F7 · Initial tracking review.** See the [subsequent deployment verification and decision](#phase-18e-3b-final-housekeeping-and-validation). No untracked application source was present at entry. All currently required source files are tracked. The three new paths to include in the eventual audit commit are `docs/content-quick-reference.md` from 3A, `scripts/check-browser.mjs` and `.github/workflows/validate.yml`. None are ignored. Review tracked edits and deletions from both phases, including both package files and the 3A baseline retirement. Check `git status --short --untracked-files=all` before staging. No staging or commit was performed.

- Git tracks 145 files in `dist/`. Its latest change is `a775909` on December 18, before the December 24 source commit. Vite can build from source into an empty directory. `netlify.toml` contains only the SPA fallback. Neither fact establishes how the live site was deployed.
- In Netlify open the project, then **Project configuration → Developer settings → Continuous deployment → Build settings**. Record the linked repository and production branch, base and package directories, build command and publish directory. See [Netlify’s configuration guide](https://docs.netlify.com/build/configure-builds/overview/). Under **Deploys**, open the latest published production deploy. Match its source commit or manual origin and check the log for the executed build command and published path. Confirm any local upload process separately. Keep tracked output until that evidence supports a decision.
- No active source, build, search, test or setup dependency was found for `src/pages.zip` or `legends-rise-srd/.gitignore`. The archive contains 119 TSX and SCSS files and may retain unique backups. Keep it until archival value is confirmed. The nested ignore file is the only tracked path in its subtree. Recommend retiring it after confirming there is no local use. Both remain intact.

**F8 · Specific save feedback implemented.** The previous comparison collapsed missing and changed records into one error, then the save hook and sheet discarded the cause. The storage boundary now distinguishes an invalid draft, a missing record, an unreadable stored copy, a changed baseline and an occupied new ID. Only browser quota and security exceptions receive the corresponding limit or access guidance. An ordinary error containing quota-like text still gets general advice. The editor and sheet use the same alert reason. Import, duplicate and delete failures retain their action context. [Recovery instructions](../../hero-editor.md#keeping-a-draft) explain when to export unsaved edits or the original separately. Storage keys, saved JSON, successful baselines, stale-write rejection, retry, navigation blocking and the non-atomic comparison and write are unchanged.

**F9 · Verified cleanup implemented.** A TypeScript walk from `src/main.tsx` following static and literal dynamic imports, route inspection, search and test consumers, stylesheet references and production checks identified two detached page trees. Removed DualClass and RitualSpells, their private files and commented routes. Current Optional Rules and Magic Rules destinations remain active. Removed the disconnected hash utilities, parenthesis helper, unused breakpoint function and unreferenced React SVG. The breakpoint constants still have a legacy Accordion consumer. Removed 16 unused page tab blocks and two commented copies. No live routes, shared accordion implementations or print rules changed.

The public Vite SVG is still copied and externally addressable. Confirm external use before retiring it. The dormant Banner and ThemeToggle components are outside the targeted page and utility cleanup. Preserve banner artwork, including the mobile WebP used by import regressions. The bestiary lookup has a test consumer despite being absent from the application entry graph.

### Initial verification and acceptance

- Clean temporary installs used the updated lockfile. Local `npm run validate` passed on Node 23.7.0 and the Node 22.13.1 PR rehearsal passed through the production build on macOS. Strict lint had zero warnings. An initial lint failure from a duplicate variable in a new test was corrected before rerunning validation. TypeScript, search and publication, 2,100 dual resolutions, 234 talent checks, 150 ordinary levels, mythical progression, companions, purchases, reconciliation, historical saves and restricted updates passed. Node emitted its experimental type-stripping notice. Vite noted the external output directory. No large chunks or Sass warnings were reported.
- Local Playwright 1.66.1 and Chrome 159 with `PLAYWRIGHT_MODULE` unset ran `npm run browser:full -- "$BUILD_DIR"` in 7 minutes 41 seconds on the clean install. All 16 suites passed on the first run, including editor and sheet recovery, navigation, import and original backups, dual editor, Letter and A4 PDF checks and GM tools. No assertion or timeout was relaxed. During this run the changed-record and new-ID collision messages were further distinguished. The full run used the earlier build. Final validation covers both messages and sheet recovery passed again on the final build.
- The initial default `npm run browser:smoke` run exposed a runner error. Building inside the runner set the production environment for two suites using development JSX fixtures, causing `jsxDEV` failures in rules-browser and bestiary-browser. The supplied-build run skipped that build step. The runner now passes the pre-build environment to every child. Default smoke passed all three suites on the final code in 61 seconds including its temporary build. Strict lint passed again. The full set was not repeated after this correction. No intermittent failures were observed. Cost varies with machine load. Keep full runs separate from routine edits.
- The old and final builds matched on 18 affected pages at 320, 360, 375, 390, 768 and 1280 px. All 108 comparisons of page width, content bounds and sampled element geometry agreed. No old tab selectors matched. All 36 viewport screenshots at 375 and 1280 px matched byte for byte. All four generated search bundles were byte-identical. Static runtime analysis found 419 modules, 1,144 edges, no missing local targets and no cycles. This excludes lazy imports, packages and virtual modules. A separate reachability walk included literal dynamic imports.
- Tracked, staged and untracked whitespace checks passed. No tracked build output or deployment configuration changed. The runner and CI add no application runtime dependencies. No work began on 18E-4 or 18F.

**Designer acceptance**

1. Follow the [README](../../../README.md) from a clean checkout and run validation and smoke. Check the first GitHub PR run when available.
2. In two tabs edit a disposable hero. Save in one tab, then edit in the other. Confirm the changed-copy warning, backup export, cancelled navigation and protection of the newer record.
3. Check Elemental Body on a legendary hero, including Water's swim speed and Fire resistance. Open a dual-class package and a ritual from search.
4. Verify the production deploy as above before deciding on tracked output, public assets and the historical archive.

## Phase 18E-3B final housekeeping and validation

**F7 · Source build verified.** The designer checked the Netlify dashboard and the latest successful production log. Active builds use GitHub `main`, the repository root, Node 22.24.0 and npm 10.9.9. Netlify installed dependencies, ran `npm run build` (`tsc -b && vite build`), generated `dist/` and published that directory successfully. The build command and `netlify.toml` SPA fallback are unchanged. Commit source and public assets only. Netlify generates the production output during deployment.

**Checks before untracking.** A fresh temporary directory received the current working copies of tracked files, excluding deleted paths and all of `dist/`. No untracked files or existing dependencies were required for production. On macOS with Node 22.13.1 and npm 10.9.2, a clean `npm ci` followed by `npm run build` generated 396 files totaling 4,170,672 bytes. Traversing local references from `index.html` reached all 396 files without a missing target. All four search bundles loaded and their 1,975 records matched a fresh source extraction. The five homepage images, two game icons and public d20 favicon matched the old output and their tracked inputs byte for byte. The fresh build matched the prior 3B build except for the deliberately retired Vite SVG.

**Index and local files.** The only staged changes are the 145 removals under `dist/` (83 JavaScript files, 52 stylesheets, one HTML entry and nine images). The root ignore rule covers existing and future output. An index-only removal preserved all 145 local files, confirmed by checksum. The preserved local build predates current source. Rebuild before relying on it for previews. The generated files accounted for 3,482,339 bytes, approximately 25.3% of the uncompressed file bytes in the starting HEAD tree. Future source changes can avoid generated bundle churn. This does not shrink past Git history or reduce the deployed application size.

**Other housekeeping.** Removed the unused `public/vite.svg` template and the obsolete `legends-rise-srd/.gitignore`. Source, the HTML favicon, generated HTML, scripts, styles and build configuration had no dependency on the template. No external request logs were examined. The nested ignore file applied only to a directory with no other tracked files or active consumers. Preserved `src/pages.zip` and the historical documents.

**Final checks.** Strict ESLint, TypeScript, content, character and search checks passed via `npm run validate` in 65 seconds. Coverage included all 2,100 dual-class cases, 234 talent offers, 150 ordinary class levels, mythical progression, companion resolution, historical saves and restricted updates. Node reported its experimental type-stripping notice. The clean build had no Sass import deprecations. Static runtime analysis found no cycles or missing local targets across 419 modules and 1,144 edges. The analysis excludes lazy imports, packages and virtual modules. Default `npm run browser:smoke` passed in 68 seconds.

The complete default `npm run browser:full` run passed all 16 suites in 7 minutes 50 seconds with Chrome and the locked local Playwright, with `PLAYWRIGHT_MODULE` unset. Both browser commands generated their own fresh production builds after the runner environment correction. This supersedes the earlier full-run limitation. All 20 dual-editor cases passed, along with save conflicts, navigation and recovery, rules reviews, import, learning, mythical advancement, bestiary and copy, ordering, companions, dice, print, encounter and monster checks. The final validation commands had no intermittent failures or reruns. No Sass deprecations appeared.

**Tracking and handoff.** Tracked, staged and untracked whitespace checks passed. The index contains only the `dist/` deletions. Include the remaining unstaged changes from both 3A and 3B, including the root ignore rule, README, guides, audit, package files, source and regression edits and intentional removals. Include the three visible new paths `.github/workflows/validate.yml`, `scripts/check-browser.mjs` and `docs/content-quick-reference.md`. No application source is untracked. The tree is ready for targeted independent Claude verification. Review the staged, unstaged and new paths together. After the eventual push, verify the hosted PR workflow and the first Netlify production deployment from a commit without tracked output. Confirm the deployed entry, a direct route and search in the live application. No changes to application functionality, published rules or deployment settings were made in this final pass. Phase 18E-4 remains unstarted.

## Phase 18E-4A — V1 retired dual-class feature recovery

**Finding and reproduction.** A saved level 6 Warrior/Rogue had Slippery, Vanish (which requires Slippery), Tough, and partially spent HP. In separate in-memory trials the Rogue package switched to Cheap Shot, first retaining Slippery in Rogue and then deleting its definition. Before the fix all eight transitions in each trial failed with `Invalid dual class configuration`. The proposed configuration could load, but `changeClass` then loaded the previous configuration under the same current eligibility check. F1 correctly withheld the invalid playable owner. The editor depended on that owner to display the available replacements.

**Localized correction.** In `src/character/dualClass.tsx` the previous-owner lookup is restricted to the draft's saved choice. It retains structural and membership checks and reconstructs the stored selection when the definition still exists. New selections and playable owners continue through current eligibility checks. In `src/character/classes.ts` the transition retains the old ID for the existing loss preview. When no definition can rebuild the old grant, removal checks the selected ID, generated instance and originating class root. An independent copy stays independent. If its own definition has disappeared, it remains subject to F1 recovery. Copied obsolete selections can be cleared in a proposal, and the mythical level shortcut checks package eligibility. No historical catalog or save-format change was needed.

**Editor.** In `src/pages/HeroEditor/DualChoices.tsx`, Class and Subclass can show choices from the current members even when the saved owner cannot resolve. No replacement is selected automatically. The existing confirmation lists Slippery and Vanish, including lost expenditure when applicable. Cancel leaves the original record unchanged. Confirm applies the reviewed transition. The player may still need to fill a vacated talent slot or another class-specific choice.

| Proposed transition from level 6 | Third-level choice after confirmation |
| --- | --- |
| Choose Cheap Shot or Indomitable | The chosen current feature is granted |
| Clear via the transition API, replace either class with Bard, or advance to 7 | The old grant is removed and a new choice remains open |
| Disable dual classing or reduce to 2 | No dual third-level choice is due |

**Permanent coverage.** `scripts/check-saved-compatibility.mjs` exercises both Slippery scenarios with all eight transitions, including both class replacements. It checks saved access and strict resolution, non-mutating previews, dependent losses, current purchase and selection rejection, identity of retained Tough, custom features, adjustments, partial HP, temporary HP, expenditure cleanup, outstanding opportunities and save/import round trips. Tough leaves with Warrior. Additional checks cover independent grants, advancement from 10 to 11 and a dangling package reference on ordinary level reduction. The test restores the in-memory definitions in a finally block.

`scripts/check-dual-editor.mjs` uses the inverse historical package change (Cheap Shot with dependent Low Blow) and an absent feature ID so the production build can remain unchanged. At 375px and 1280px respectively, it checks current choices, loss review, byte-for-byte cancellation, confirmation, persisted selection, export and reimport. For direct confirmation, isolated temporary production copies also exercised the actual Slippery to Cheap Shot change with and without the old definition. Both choices passed at both widths in both copies. At 1280px both copies also passed replacement of either member, disabling dual classing, advancing to 7 and reducing to 2, with cancellation, confirmation and reimport. Clearing alone was tested at the transition boundary. No separate editor control was added.

**Validation and handoff.** The first targeted browser fixture setup failed before the editor ran because Vite preview set production mode before the JSX fixture loaded (`jsxDEV is not a function`). Loading the fixture before starting preview resolved it. Both targeted cases passed on rerun. The three requested commands passed on their first runs. `npm run validate` covered strict lint, TypeScript, content, character, F1, restricted F2 and search checks. Node emitted its experimental type-stripping notice. `npm run browser:smoke` passed all three suites in 65 seconds. `npm run browser:full` passed all 16 suites in 8 minutes, including 22 dual-editor cases. No intermittent failures appeared. Static runtime import analysis found no cycles or missing local targets. Both Git whitespace checks passed and the staged diff matched the starting index. The temporary altered outputs were deleted. Published content, existing housekeeping and the 145 staged output removals are unchanged.

The designer approved V1 after revalidation. Recovery assumes the two member classes still exist. Other unavailable references remain under F1. A13 remains accepted. A14 and F5 remain deferred.

## Phase 18F final dispositions and release preparation

26 December 2026 · **Audit closed. No known Critical or High findings remain outstanding.** Codex completed the original audit and approved remediation. Claude completed the independent review and targeted verification and recommended returning to feature development. The designer approved the subsequent V1 recovery correction after revalidation and approved the [everyday content authoring guide](../../content-quick-reference.md). The hands-on human authoring exercise was not independently verified.

### Final disposition of findings

| Finding | Disposition |
| --- | --- |
| A01–A03 | Corrected failed-save navigation protection, selected hero and URL consistency, and late import handling. |
| A04–A05 | Restricted automatic portrait loading and added import size and numeric checks with backup recovery. |
| A06 | Made existing talent prerequisites visible in the book, editor and search. |
| A07 | Removed the runtime class resolution cycle. |
| A08 | Added permanent coverage for authored content in rendering, search and chat. |
| A09–A10 | Documented reproducible tooling and corrected the intermittent editor navigation check. |
| A11 | Completed the Sass module conversion and checked production parity. |
| A12 | Cleaned up tracked output and obsolete files. The historical archive remains as recorded below. |
| A13 | **Accepted limitation.** Stale-record checks cannot make simultaneous localStorage writes atomic. Transactional backend persistence remains future work. |
| A14 | **Deferred.** Further changes to shared ownership of controls and print dependencies can wait for relevant feature work. |
| Phase 18D V1–V4 | Corrected counter consistency, selected-hero route matching, search measurement and mythical test synchronization. See [independent verification](phase-18-verification.md). |
| F1 | Restored access to structurally valid historical saves, with unresolved-reference restrictions and backup recovery. |
| F2 | **Restricted scope accepted.** Eligible ordinary heroes can review and selectively apply supported HP, recoveries, mana, Land movement and training additions. No general replay of grants or automatic migration on load. |
| F3 | Simplified routine content checks. **Accepted maintenance cost.** Focused behavior fixtures may need intentional updates when published mechanics change. |
| F4 | Added local validation, browser tooling and a pull request workflow. Hosted execution remains to be verified. |
| F5 | **Deferred.** Leave the large reconciliation functions in place until a concrete development requirement warrants restructuring. |
| F6 | Moved Elemental Body benefits to their authored realm records with existing values preserved. |
| F7 | Verified clean source builds and prepared removal of generated output from tracking. The first deployment after removal remains to be verified. |
| F8 | Added specific save conflict feedback and preserved recovery options. A13 still applies. |
| F9 | Removed verified unused pages, utilities, styles and template assets. Retained the historical `src/pages.zip` archive by decision. |
| Phase 18E-4A V1 | Corrected and revalidated historical dual-class recovery after package replacement and complete feature removal. Dependent losses require review. Current eligibility stays strict. |

### Final implementation and release checks

The 26 December revalidation passed `npm run validate`, all three smoke suites and all 16 full browser suites, including 22 dual-editor cases. No failures or retries occurred in this revalidation. The earlier fixture setup correction is documented in Phase 18E-4A.

The release review used `a309da0` as the baseline and included committed work through `0138424`, staged removals, unstaged changes and new paths. The six changes under `src/content/` cover prerequisite presentation and Elemental Body data ownership. The five realm mappings match the previous implementation, including Water's Fire resistance. No unintended changes to published mechanics or content were identified. The detached page removals preserve the active Optional Rules and Magic Rules destinations.

At review time all 145 staged deletions were under `dist/`. The root ignore rule covers generated output. The release must also include the approved unstaged changes and three new paths, `.github/workflows/validate.yml`, `scripts/check-browser.mjs` and `docs/content-quick-reference.md`. All application source is tracked. The permanent `scripts/projection-fixture.tsx` supports `scripts/check-projections.mjs`. No temporary fixtures, screenshots, logs or local test output were identified for inclusion.

The release review found no secrets or personal character data in the candidate files. The historical archive, `netlify.toml` and `vite.config.ts` match the baseline byte for byte. Staged, unstaged, baseline and new-file whitespace checks passed.

### Release acceptance

The proposed tag is `codebase-audit-complete`. Release approval, the first hosted GitHub validation run and the first Netlify deployment without tracked output remain pending.

- [ ] On the pull request, confirm the **Validate** workflow passes on the intended revision, including the clean install, validation and production build.
- [ ] After merge, match the Netlify production revision to GitHub `main`. Confirm dependency installation at the repository root, `npm run build`, fresh output in `dist/` and successful publication.
- [ ] Load the homepage in a fresh browser session. Check styles, images, icons and the console for missing assets. Open and refresh `/hero-editor` directly to verify the fallback.
- [ ] Search for a rule and a spell. Follow the results to the correct section and check that search resources load.
- [ ] With a disposable hero, save, reload, open the digital sheet, check print preview and round-trip a JSON backup. Confirm an existing hero remains accessible without overwriting personal data.
