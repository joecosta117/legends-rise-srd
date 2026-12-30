# Phase 15A-7 release readiness

> **Historical record.** See the [current developer guides](../../README.md) for today’s workflow.

**Ready for designer review.** The [inventory](phase-15a-inventory.md) covers 240 public monsters across 14 families, 16 public hazards and six embedded creatures. All 262 statblocks resolve to one authoritative definition. No gameplay utilities or encounter state were added.

## Final architecture

- The [Monsters page](../../../src/pages/Monsters/index.tsx) and [static search reader](../../../scripts/search/bestiary.ts) consume the same [ordered family catalog](../../../src/content/bestiary/monsters/index.ts). The page no longer registers families, declares a second list type or supplies names for anchor generation. Search no longer parses page imports or legacy JSX statblocks.
- [Hazards](../../../src/content/bestiary/hazards.tsx) load independently. The presentation mappings adapt typed statistics, ordered content and strikes to the existing Bestiary, Monster, Hazard and StatBlock interfaces. Primary blocks suppress the repeated heading directly. Children keep their headings. This removes both page-level React clones without changing the shared interfaces used by instructional examples, mounts, spell summons or calculated companions.
- All public anchors are required. Permanent member IDs remain scoped to the definition. The six children keep separate IDs under Necro Ooze, Flesh Golem, Rot Woodlord, Restless Tomb, Medusa and Alpha Werewolf. [Lookup](../../../src/content/bestiary/lookup.ts) returns each child with its owner. Universal search opens that owner.
- No obsolete creature defenses or hazard skill TN fields were found. The conditional attack TN alternatives in Antimagic Gaze and Unravel Magic remain. All 53 Major monsters, 51 bosses and three Major hazards use the shared trait objects.

## Authoring test

In an isolated copy, a new beast and Major hazard were added to existing arrays. Changes to Giant Ape and Siphoning Spirits exercised names, HP, description, tactics and actions. The two new entries appeared in their page projections and universal search. Both renamed entries retained their existing search IDs and URLs. Tactics changed on the page only. TypeScript, semantic checks and search tests passed after updating just the four affected baseline records. No fixtures entered official content.

The [authoring guide](../../content-authoring.md#shared-bestiary) covers these edits and new family registration. The main constraints are statically readable array entries and careful review of rich JSX spacing. A deliberate change to a named regression example may require updating its targeted assertion as well.

## Permanent verification

The approved 15A-6 semantic fixtures passed before cleanup. A separate capture used the original page inputs, including the existing primary heading flag and native child arrays, before changing the projections. This replaced the single-child conversion in the regression script. All projected semantics matched that capture. Search hashes, anchors, member order and IDs matched the approved fixtures. The baseline covers 314 strikes, 244 trait occurrences and 647 abilities, including 153 ordered boss actions.

- [Content checks](../../../scripts/check-bestiary.mjs) compare the projected rich component inputs and search records, check IDs, lookup and ownership, and verify numbers, minion roles, shared traits, round order and hazard rules.
- [Search checks](../../../scripts/search/check.mjs) compare ordered bestiary destinations with the approved baseline and exercise child names, ordered ray options, aliases and ranking. All 1,975 search records were byte-identical. Chrome resolved the 256 bestiary destinations plus all 1,719 other destinations. The latter were checked for a single visible target outside inert content.
- [Browser checks](../../../scripts/check-bestiary-browser.mjs) passed at 320, 360, 375, 390, 768 and 1280 px. Text, links, icons, stats and block names matched across 1,536 comparisons. Filters, sorting, paging, deep links, history, keyboard, touch, tooltips, Eye Ray, Pixie Dust and shared statblock consumers were exercised. Of 36 screenshot pairs, 25 matched exactly. The remaining 11 differed by 2–15 pixels per image, with unchanged dimensions and no visible layout change.
- Strict ESLint, TypeScript, character content, search, production build and whitespace checks passed. Sheet tests covered dice, simulated Beyond20/Roll20 messaging, companions, recovery, ability ordering, learning context and advancement. An isolated rerun passed all four printable fixtures after the first run stalled. A live extension and remote Roll20 campaign were outside the test environment.
- Existing Sass import deprecations remain. Vite noted that the temporary output directory was outside the project root. No large chunk warnings appeared. Node 23.7 reported experimental TypeScript stripping during search checks.

## Production JavaScript

Direct loads include shared dependencies. Sizes are bytes with gzip level 6 applied per file. Request counts cover JavaScript only. Neither reference route loaded the opposite catalog or the universal search chunks on entry.

| Scope | Raw 15A-6 | Raw 15A-7 | Gzip 15A-6 | Gzip 15A-7 | JS requests before → after |
| --- | ---: | ---: | ---: | ---: | ---: |
| Monsters page chunk | 465,693 | 465,249 | 68,370 | 68,189 | 1 → 1 |
| Monsters direct load | 796,573 | 796,107 | 179,261 | 179,046 | 16 → 16 |
| Hazards page chunk | 16,756 | 16,723 | 4,841 | 4,822 | 1 → 1 |
| Hazards direct load | 344,831 | 344,776 | 114,347 | 114,294 | 15 → 15 |

## Roadmap readiness

No architectural blocker was found for the [revised roadmap](phase-15a-audit.md#revised-phase-15-roadmap).

| Phase | Available inputs and remaining utility work |
| --- | --- |
| 15B · Copy Statblock | Use the selected definition and its ordered fields. Rich JSX needs explicit clipboard handling for links, tooltips, modifiers, numbered lists and automatic effects. Test formatted and plain text, including embedded blocks. |
| 15C · Monster Stat Generator | Use the published Building Monsters recommendations for statistics, damage and major features. Individual monsters keep their exceptions. Extract the guideline values into a shared source when implementing the generator. |
| 15D · Encounter Calculator | The Building Encounters rules supply adversary values. Inputs are party size, tier and threat quantities. The calculator needs no individual creature selection. |
| 15E · Generic GM dice roller | Evaluate the existing dice helpers and Beyond20 transport with a GM speaker and explicit opt-in. Keep local rolls independent of extension availability. |

No utility or encounter management implementation is part of this release.
