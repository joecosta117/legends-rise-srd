# Phase 15A-5 and 15A-6 review

> **Historical record.** See the [current developer guides](../../README.md) for today’s workflow.

All 14 families now use [shared monster definitions](../../../src/content/bestiary/monsters/index.ts). The [hazard catalog](../../../src/content/bestiary/hazards.tsx) remains separate. The [inventory](phase-15a-inventory.md) links each public entry to its source.

| Batch | Family | Public | Owned creature |
| --- | --- | ---: | --- |
| 15A-5 | [Humanoids](../../../src/content/bestiary/monsters/humanoids.tsx) | 40 | |
| 15A-5 | [Demons](../../../src/content/bestiary/monsters/demons.tsx) | 20 | |
| 15A-5 | [Undead](../../../src/content/bestiary/monsters/undead.tsx) | 23 | |
| 15A-6 | [Aberrations](../../../src/content/bestiary/monsters/aberrations.tsx) | 11 | |
| 15A-6 | [Dragons](../../../src/content/bestiary/monsters/dragons.tsx) | 29 | |
| 15A-6 | [Elementals](../../../src/content/bestiary/monsters/elementals.tsx) | 23 | |
| 15A-6 | [Monstrosities](../../../src/content/bestiary/monsters/monstrosities.tsx) | 20 | Medusa owns [Animated Statue](../../../src/content/bestiary/monsters/monstrosities.tsx#L263). Alpha Werewolf owns [Lesser Werewolf](../../../src/content/bestiary/monsters/monstrosities.tsx#L1190). |

Each batch adds 83 public monsters. The completed catalog has 240 public monsters, 16 public hazards and six embedded creatures. Both new children resolve by their permanent IDs, `monster.medusa.animated-statue` and `monster.alpha-werewolf.lesser-werewolf`. Search opens their parents. References to other published creatures remain in the authored text.

## Source review

- [Eye Ray](../../../src/content/bestiary/monsters/aberrations.tsx#L729) retains its eight ordered options, attack instruction and per-ray defenses. [Antimagic Gaze](../../../src/content/bestiary/monsters/aberrations.tsx#L812) and [Unravel Magic](../../../src/content/bestiary/monsters/monstrosities.tsx#L1424) keep their conditional attack rolls and alternative TN mechanics. These two flags were added during visual review. No text or outcomes changed.
- [Psychic Death Throes](../../../src/content/bestiary/monsters/aberrations.tsx#L938) deals 3 psychic damage to all enemies engaged to the triggering ally. [Kraken’s Constrict](../../../src/content/bestiary/monsters/monstrosities.tsx#L1677) deals 6 physical damage and retains the air-loss clause. Both use Effect alone.
- [Nascent Elder God](../../../src/content/bestiary/monsters/aberrations.tsx#L1029) keeps its birth-only strike and form-specific actions. [Elemental Minion](../../../src/content/bestiary/monsters/elementals.tsx#L390), Greater Elemental Minion and Elemental Sprite retain conditional damage text. No range was supplied for strikes that lacked one. Flame Drake, Frost Drake, Poison Drake and Ancient Swamp Dragon still have no basic strike.
- Alternate sizes such as “Small or Medium” remain one size field. Infernal and Void dragons retain both type tags. The [Adult](../../../src/content/bestiary/monsters/dragons.tsx#L1015) and [Ancient Storm Dragon](../../../src/content/bestiary/monsters/dragons.tsx#L1144) have distinct names, IDs and destinations. All 51 bosses preserve round order 1, 3, 5. The 99 recharge keyword fields retain their original wording.

No new mechanical discrepancies were identified. No templates or additional authoring catalogs were needed.

## Verification

The comparison used the approved 15A-4 production build and independently captured legacy component inputs. The only prop normalization was an omitted role versus an empty string for Soulwretch, Horned Demon and Winged Demon. Both forms render as roleless minions. The three definitions omit role. The full 1,975-record search index matched byte for byte, including order and links.

All 256 destinations matched at 320, 360, 375, 390, 768 and 1280 px. The 1,536 comparisons covered text, stats, links, icons and embedded names. The browser suite also exercised filters, sorting, pagination, direct links, history, keyboard and touch, rich lists, mounts, summons and calculated companions. Of 36 screenshot pairs, 25 matched pixel for pixel. The other 11 had 2–29 differing pixels each with no change in dimensions or visible layout.

| Example | Approved build | Final build |
| --- | --- | --- |
| Eye Ray at 375 px | [Before](phase-15a-batches-5-6/before-void-seer-375.png) | [After](phase-15a-batches-5-6/final-void-seer-375.png) |
| Alpha Werewolf at 1280 px | [Before](phase-15a-batches-5-6/before-alpha-werewolf-1280.png) | [After](phase-15a-batches-5-6/final-alpha-werewolf-1280.png) |

Strict lint, TypeScript, content, search, production build and whitespace checks passed. Companion sheet checks at six widths and four printable sheet fixtures passed before the final two monster metadata flags. The final browser run repeated the shared statblock checks. Existing Sass import warnings remain.

## Production JavaScript

Each loaded file was compressed separately at gzip level 6. Direct loads include shared dependencies. Both routes kept their previous request counts and loaded neither the opposite catalog nor the search index. Vite reported no large chunks. No manual splitting was added.

| Scope | Raw bytes before → after | Gzip bytes before → after |
| --- | ---: | ---: |
| Monsters page chunk | 466,026 → 465,693 | 66,075 → 68,370 |
| Monsters direct load, 16 files | 796,906 → 796,573 | 176,970 → 179,261 |
| Hazards page chunk | 16,756 → 16,756 | 4,839 → 4,841 |
| Hazards direct load, 15 files | 344,831 → 344,831 | 114,349 → 114,347 |

## Deferred to 15A-7

The [page](../../../src/pages/Monsters/index.tsx) still lists individual family spreads alongside the [catalog](../../../src/content/bestiary/monsters/index.ts). The [search reader](../../../scripts/search/bestiary.ts) still understands legacy page imports. The [semantic check](../../../scripts/check-bestiary.mjs) projects a single embedded block back to its original sibling shape for baseline comparison. These are candidates for consolidation while preserving source order, stable destinations and permanent parity coverage. No consolidation or GM utility work was started.
