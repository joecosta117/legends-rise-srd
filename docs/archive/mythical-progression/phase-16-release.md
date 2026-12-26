# Phase 16I · Integrated mythic progression audit

> **Historical record.** See the [current developer guides](../../README.md) for today’s workflow.

**Recommendation — ready for final designer approval.** No release blockers or unresolved mechanical discrepancies were found in the audited workflows. Phase 17 and release operations remain pending.

## Findings and corrections

| Severity | Outcome |
| --- | --- |
| Blocker, high or medium | None identified. |
| Low, corrected | Magic → Battle Spells → Acquired showed an empty source footer for a Warrior with Meteor Fall from Mythical Magic. The editor now shows the source and granting level alongside any other acquisition sources. A browser assertion reproduced the failure before the fix and passed afterward. |
| Maintenance | Editor availability counts and progression gates now use shared helpers. Resource and effective PB calculations share one adjustment formula. |

The approved sheet and printable presentations, published rules, save format and expenditure behavior are unchanged by this audit.

## Ordinary and mythic progression

All **150 ordinary comparisons** matched the pre-boundary baseline across 15 classes, each with its first subclass, at levels 1–10. These comparisons cover progression, statistics, resources, companions, alignment, features, learned powers, state and choices. Additional tests compared ordinary results above 10 through the largest safe integer. Each level after 10 adds one character-owned opportunity. No automatic ordinary increases were found.

| Talent | Verified behavior |
| --- | --- |
| Flight and Speed | Both orders give Land 2 and Fly 2 from Land 1. Boots of Speed give 3 and 3. |
| Fortitude and Luck | +12 HP, +1 recovery and +2 starting Hero Points. Full counters follow maximums and spent values survive recalculation. |
| Mana | Requires at least 1 underlying maximum mana. Zero current mana qualifies. Its own +1 cannot qualify it. Class, equipment and adjustment changes reconcile eligibility. |
| Proficiency | +1 PB once, unchanged tier. Checks cover Guard, Spirit, PB-based HP, attack and damage components, companions, alignment, adjustments, relics and absolute overrides. |
| Relic User | Each purchase adds one after ordinary or PB-based alignment. Equipment survives reduction and the existing over-limit warning remains available. |
| Sight | Night Vision plus the published magical darkness and invisibility clauses. No broader True Sight grant. |
| Hero | Each level owns one shared tier 3 opportunity. Existing talent prerequisites, repeat limits and authorized exchanges apply. Dependent grants follow the funded purchase. |
| Resistance | Two distinct nonphysical types per purchase. Overlapping purchases and equipment contribute independent sources to one resolved resistance per type. |
| Magic | All 198 published battle spells resolved on a noncaster without adding a tradition or ordinary purchase. The grant supplies one free cast per scene at the resolved hero tier. |

Only Hero, Relic User and Resistance repeat. Tests covered invalid slot ownership, malformed choices, duplicate selections, replacement, removal and independently supported grants.

## Character lifecycle and persistence

Direct mythic creation and guided advancement were exercised separately. Three complete heroes advanced from level 10 through each level to 15, passed editor Review with no outstanding choices, opened on the digital sheet and printed. Each had ancestry, subclass, archetypes, learned choices, equipment and spent counters. All three took Proficiency, Fortitude, Relic User and Magic.

| Hero | Additional coverage |
| --- | --- |
| Mira Stone, Slayer Warrior | Meteor Fall and Swift Interrupt through Mythical Hero. Changing to Arcanist released the Warrior purchase, retained the mythical slots and spell, preserved equipment and manual adjustments, and reconciled mana and recoveries. |
| Lyra Emberglass, Wizard Arcanist | Mythical Mana and a second source for Erase. Removing mythic levels preserved the ordinary spell. |
| Sera Ashfall, Elementals Summoner | Meteor Fall, Speed, two major companion counters, temporary HP and spent Double Conjuring. |

Adding and removing Boots of Speed restored each complete draft. Returning to 10 restored original ability IDs, equipment and gameplay state. Separate editor tests exercised autosave, manual save, reload, export, import, duplication, cancellation and confirmed reduction. Version 1 records without mythical selections, legacy sheets, validation, unavailable references and recovery paths passed. The editor stores purchased slots only.

At level 9,007,199,254,740,991 the browser imported a purchase at the highest level and rendered one selection plus eleven catalog cards at every tested width. The local run took 0.80 ms for 100 sparse JSON round trips with equality checks. This measures sparse data only.

## Browser, print and integration results

Production Chrome checks passed at **320, 360, 375, 390, 768 and 1280 px**. Coverage included keyboard and touch interactions, overflow checks, progression, learning context, recovery, companions, sheet and GM dice, and ability ordering.

Free-only spell headers identified source, frequency and no-mana casting. Ordinary casting retained the base cost. A single Lightning Bolt card with ordinary, Elemental Magic and Mythical Magic sources remained usable after custom ordering. Each trait and its spell control shared one expenditure ID. The two grants remained independent across reload and Reset Powers. Attack rolls and Roll20 messages passed with **simulated Beyond20 events**. A live extension and live Roll20 delivery were outside this verification.

Seven fixtures produced **28 PDFs and 148 pages** across Letter and A4 in one and two columns. Automated checks covered content, grant use boxes, layout changes and unchanged local saves. PDF text extraction found no empty pages and confirmed expected mythic content in all 12 complete mythic PDFs. The printable reference retains the published base cost alongside the granting trait's free-use rule. Physical printing and a visual inspection of every page were outside this audit.

## Regression and build results

- `npm run check:content` passed TypeScript, character, inventory and search checks. Coverage included 20 ancestries, 380 ordered mixed pairs, five themes, 70 theme talents, 68 archetypes, 12 styles, 60 techniques, 22 traditions, five rituals, Magesmith upgrades, 66 equipment pairings and 65 relics.
- Production browser scripts passed for mythic editor, learning context, sheet dice, GM dice, ability order, companion sheet, sheet recovery and printable sheets.
- `npm run lint -- --max-warnings 0` and the production build passed. No large-chunk warnings, new TypeScript suppressions or non-import Sass deprecations were found. Legacy Sass imports and Node's experimental type-stripping notice remain. Tracked, staged and untracked whitespace checks passed.

## Performance

Compared with a production build of Git revision `cf87761` using the same dependencies. Values are bytes. Gzip estimates sum individually compressed files. Route measurements use JavaScript requested in fresh local Chrome contexts and exclude images and CSS.

| Measure | Baseline | Phase 16 | Change |
| --- | ---: | ---: | ---: |
| Entry JS, gzip | 100,789 | 100,818 | +29 |
| Ordinary editor JS, gzip | 139,978 | 143,719 | +3,741 |
| Sample sheet JS, gzip | 207,718 | 211,689 | +3,971 |
| All emitted JS, raw | 3,445,977 | 3,472,538 | +26,561 |
| All emitted JS, gzip | 898,084 | 907,907 | +9,823 |
| All emitted CSS, gzip | 50,952 | 51,165 | +213 |
| Largest JS chunk, raw | 465,567 | 465,567 | 0 |

Total compressed JS grew 1.09%. Neither ordinary route requested MythicalEditor or MythicalSpell. No material bundle regression was identified. These measurements do not establish real-world latency.

## Maintainability, documentation and dual classing

The [authoring guide](../../content-authoring.md#mythical-talents) covers the catalog, validation, benefit integration and tests. The [Hero Editor guide](../../hero-editor.md#mythic-levels) covers advancement, ownership, expenditure and version 1 compatibility. Permanent checks were extended in `check-mythic-editor.mjs`, `check-print-sheets.mjs` and `check-sheet-dice.mjs`.

The catalog owns published content. The draft owns sparse choices. Existing resolvers compute benefits and regenerate spell permissions. The level-only path protects unchanged and legacy sheets. Rebuilding class purchases is justified when a spent Hero slot is lost. No further cleanup or speculative framework was warranted.

Phase 17 can reuse the normal progression boundary and character-owned slots. Mythical Hero delegates eligibility to existing talent systems. Mythical Magic works without a class spell list. Permanent effects operate on the hero. The current class resolver still handles one primary class. When adding dual classing, combine eligible offers while enforcing a single spend across both classes and themes. Preserve the granting class on dependents, reconcile both sets of grants before removing unsupported choices, and determine underlying mana and PB across the character before applying mythical benefits once. No dual-class behavior was implemented or tested here.
