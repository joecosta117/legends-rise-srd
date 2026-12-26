# Phase 15A-3 and 15A-4 review

> **Historical record.** See the [current developer guides](../../README.md) for today’s workflow.

The [revised roadmap](phase-15a-audit.md#revised-phase-15-roadmap) keeps the published pages as the home of future GM utilities. These batches only change their content sources and regression coverage.

## Scope

| Source | Public entries | Additional statblock and owner |
| --- | ---: | --- |
| [Hazards](../../../src/content/bestiary/hazards.tsx) | 16 | [Ghostly Warrior](../../../src/content/bestiary/hazards.tsx#L229) belongs to Restless Tomb |
| [Angels](../../../src/content/bestiary/monsters/angels.tsx) | 11 | |
| [Constructs](../../../src/content/bestiary/monsters/constructs.tsx) | 13 | [Detached Limb](../../../src/content/bestiary/monsters/constructs.tsx#L402) belongs to Flesh Golem |
| [Faeries](../../../src/content/bestiary/monsters/faeries.tsx) | 10 | |
| [Giants](../../../src/content/bestiary/monsters/giants.tsx) | 15 | |
| [Plants](../../../src/content/bestiary/monsters/plants.tsx) | 10 | [Rot Spawn Minion](../../../src/content/bestiary/monsters/plants.tsx#L749) belongs to Rot Woodlord |
| **Total** | **75** | **3** |

Including the pilot, 74 of 240 public monsters, all 16 hazards and four of six embedded creatures use shared definitions. Seven legacy families remain, with 166 public monsters and two embedded creatures.

## Content review

- [Restless Tomb](../../../src/content/bestiary/hazards.tsx#L206) is a tier 2 Standard hazard with a d4 countdown, +4 PB and a 4 necrotic damage consequence. Raise Guardians summons up to four warriors within one zone, caps active warriors at five and removes them when the hazard is overcome. The roleless minion keeps its own ID `hazard.restless-tomb.ghostly-warrior` and linked phasing rule. Search opens the parent at `/hazards#restless-tomb`.
- [Bloodsoaked Ground](../../../src/content/bestiary/hazards.tsx#L173) is a tier 1 Major hazard with a d8 countdown, +2 PB and a 2 necrotic damage consequence. Grasp of the Dead separately targets Spirit, deals 1 necrotic damage and links to seized on success. All three Major hazards reuse the shared trait. The other 13 have d4 countdowns. The existing Hazard component calculates PB from tier. No hazard TN was added.
- The migrated monster families include 11 entries with multiple creature types and six public minions without roles. Unicorn and Pegasus qualify for both Angel and Beast. Detached Limb remains a Minor Bruiser with its own turn. Rot Spawn Minion remains distinct from the public Rot Spawn.
- Iron Hound retains its lack of a basic strike. Storm Altar retains the second Guard comparison using the same roll. Explicit attack metadata covers prose attacks. Automatic effects remain automatic. No new mechanical discrepancies were identified.

## Authoring and compatibility

The old page lists were removed for these six sources. The [hazard adapter](../../../src/components/Bestiary/hazardEntry.tsx) uses the existing Hazard renderer and the same monster renderer for embedded statblocks. The [search extractor](../../../scripts/search/bestiary.ts) reads the same definitions. Adding an entry to a registered family requires its definition and reviewed regression baseline updates. An in-memory rename of Restless Tomb changed its search label while keeping its destination.

The main review work was checking prose attacks and spacing at JSX boundaries. Formatting around inline modifiers and tooltip punctuation initially changed search text. Restoring the original spacing brought the complete index back to byte parity. Keep reviewing these boundaries when formatting rich text.

## Verification

The comparison used the approved pilot with the Eye Ray and Pixie Dust styling already applied. Legacy semantic records and the full index were captured before replacing the page sources.

- The [semantic check](../../../scripts/check-bestiary.mjs) passed for content, ordering, identity, anchors and parent ownership. All 1,975 search records matched in order, including destinations.
- The [browser check](../../../scripts/check-bestiary-browser.mjs) matched the text, stats, links, icons and block names of 90 public entries at 320, 360, 375, 390, 768 and 1280 px. All 540 comparisons passed. Checks covered countdowns and consequences, filters, sorting, pagination, direct links and history, keyboard and touch interaction, tooltips, collapsed panels, rich lists, mounts, spell summons and calculated companions.
- Of 18 screenshot pairs at 375 and 1280 px, 14 matched pixel for pixel on repeat capture. Four differed in 7–27 pixels each (Angel High Guard, Bloodsoaked Ground and Pixie at 1280, Giant Wolf at 375). Some differences varied between captures. Dimensions matched and no layout or content change was visible.
- Strict lint, TypeScript, content and search checks, companion sheets, printable martial, caster, summoner and stress fixtures, production build and whitespace checks passed. Existing Sass import deprecations remain. Vite reported no large chunks.

| Reference | Approved baseline | Migrated |
| --- | --- | --- |
| Restless Tomb and Ghostly Warrior, 1280 px | [Before](phase-15a-batches-3-4/before-restless-tomb-1280.png) | [After](phase-15a-batches-3-4/after-restless-tomb-1280.png) |
| Bloodsoaked Ground, 375 px | [Before](phase-15a-batches-3-4/before-bloodsoaked-ground-375.png) | [After](phase-15a-batches-3-4/after-bloodsoaked-ground-375.png) |
| Flesh Golem and Detached Limb, 1280 px | [Before](phase-15a-batches-3-4/before-flesh-golem-1280.png) | [After](phase-15a-batches-3-4/after-flesh-golem-1280.png) |
| Pixie Dust, 375 px | [Before](phase-15a-batches-3-4/before-pixie-375.png) | [After](phase-15a-batches-3-4/after-pixie-375.png) |

## Production loading

Sizes in bytes. Direct route totals include shared JavaScript, with each file compressed separately using gzip level 6. These are local build measurements, not network timings.

| JavaScript | Raw before | Raw after | Gzip before | Gzip after | Gzip change |
| --- | ---: | ---: | ---: | ---: | ---: |
| Monsters page chunk | 467,509 | 466,026 | 64,856 | 66,075 | +1,219 |
| Hazards page chunk | 16,410 | 16,756 | 4,505 | 4,839 | +334 |
| Monsters direct load, 16 files | 796,795 | 796,906 | 175,135 | 176,970 | +1,835 |
| Hazards direct load, 15 files | 342,891 | 344,831 | 113,398 | 114,349 | +951 |

Vite shared the monster renderer between the routes (5,554 bytes raw, 2,481 gzip, included in totals). Request counts were unchanged. Neither direct load fetched the other catalog or the lazy search index. No manual chunk splitting was introduced.
