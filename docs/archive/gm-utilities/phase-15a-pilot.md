# Phase 15A-1 and 15A-2 review

> **Historical record.** Phase 18 retired the digest file. See the [current developer guides](../../README.md) for today’s workflow.

The [audit](phase-15a-audit.md) and [inventory](phase-15a-inventory.md) use the designer-approved corrections as the starting point. The pilot moved 12 public beasts, three public oozes and one parent-owned minion. The other 225 public monsters in 12 families and all 16 hazards remain in their existing modules. The published totals remain 240 monsters and 16 hazards.

## Architecture and source review

- [Types](../../../src/content/bestiary/types.ts) describe readonly entries, creatures, hazard data, traits and grouped abilities. The [strike formatter](../../../src/content/bestiary/strike.ts) is importable in both browser and build scripts. [Shared traits](../../../src/content/bestiary/traits.tsx) contain the exact Major Monster, Boss Monster and Major Hazard passages. The hazard passage is ready for a later batch. No hazard catalog or gameplay state is imported into [the pilot monster catalog](../../../src/content/bestiary/monsters/index.ts).
- [Giant Wolf](../../../src/content/bestiary/monsters/beasts.tsx#L610) demonstrates the basic entry. Its public anchor is `giant-wolf`, its permanent ID is `monster.giant-wolf` and its melee strike is `strike.melee`. The source holds 10 HP, Guard 12, Spirit 10 and PB 2. Pack Tactics remains a passive trait.
- [Necro Ooze](../../../src/content/bestiary/monsters/oozes.tsx#L176) demonstrates a boss with a reaction and three round powers. The [additional creature](../../../src/content/bestiary/monsters/oozes.tsx#L311) resolves as `monster.necro-ooze.necro-slime` through [findDefinition](../../../src/content/bestiary/lookup.ts). Its public owner is `monster.necro-ooze`. Searching globally for Necro Slime opens the parent's accordion. Local name filtering still excludes secondary creatures.
- [The adapter](../../../src/components/Bestiary/monsterEntry.tsx) supplies the existing page shape and string filters. The [page](../../../src/pages/Monsters/index.tsx) inserts migrated families in the original order. [Bestiary](../../../src/components/Bestiary/index.tsx) uses explicit anchors for migrated records and the previous name fallback for others. StatBlock accepts readonly arrays. The legacy beasts and oozes files were removed. No change to visual styles, encounter rules or the hazard renderer was required.
- The pilot has 16 strikes, 17 traits, 17 actions, two reactions and six boss actions. Bear Charge, Tail Lash, Tyrannosaurus Rampage and Swinging Tail explicitly identify attacks made through other actions. No damage-based inference was added. No new mechanical discrepancies were identified.

## Parity evidence

Baseline captured from revision `178401f` before switching imports. The capture used the original TSX arrays loaded through Vite, their authored React props and children, and the independently generated search index. It did not use the new renderer. The [permanent check](../../../scripts/check-bestiary.mjs) compares the adapter output before rendering against the per-entry digests (`git show 0d9e8d7:scripts/bestiary-baseline.json`), including original string values, rich node kinds, link destinations, tooltips, modifiers and array order. It separately checks stable definition and member IDs, explicit attack flags, ownership, classification, numeric fields, boss rounds and search records.

The [search adapter](../../../scripts/search/bestiary.ts) follows the existing ordered page list during transition. All 1,975 generated search entries were byte-identical before and after, including their order and destinations. In-memory addition and rename checks confirmed that a new family member was discoverable and a changed display name retained the old public anchor. The extractor registered both family files and the shared trait file with the plugin's input tracker.

The [browser regression](../../../scripts/check-bestiary-browser.mjs) ran against both production builds at 320, 360, 375, 390, 768 and 1280 px. The 90 expanded entry comparisons matched for visible text, links, icon metadata and block names. Tests covered name filtering, all four monster filters, dual creature types, reset, sorting, pagination, simultaneous expansion, keyboard and touch, inert panels, a tooltip, conflicting filters, deep links, reload and history navigation. Ghostly Warrior, Warhorse, Living Shadow and Primal Beast retained their defenses.

| Expanded entry | Before | After |
| --- | --- | --- |
| Giant Wolf · 375 px | [Before](phase-15a-pilot/before-giant-wolf-375.png) | [After](phase-15a-pilot/after-giant-wolf-375.png) |
| Giant Wolf · 1280 px | [Before](phase-15a-pilot/before-giant-wolf-1280.png) | [After](phase-15a-pilot/after-giant-wolf-1280.png) |
| Necro Ooze with Necro Slime · 375 px | [Before](phase-15a-pilot/before-necro-ooze-375.png) | [After](phase-15a-pilot/after-necro-ooze-375.png) |
| Necro Ooze with Necro Slime · 1280 px | [Before](phase-15a-pilot/before-necro-ooze-1280.png) | [After](phase-15a-pilot/after-necro-ooze-1280.png) |

All four screenshot pairs were byte-identical. Screenshots show the expanded accordion at its actual width. The desktop component retains the 600 px width limit.

Strict lint, TypeScript, production build, content and search checks passed. Companion sheet tests passed at all six widths. Martial, caster, summoner and stress print fixtures passed. Builds retained the known Sass import warnings. No new dependency was added.

### Loading and remaining work

| Production measurement | Before | After |
| --- | ---: | ---: |
| Monsters route chunk in bytes | 466,333 | 467,525 |
| Monsters route chunk in gzip bytes | 64,007 | 64,842 |
| JavaScript resources on direct Monsters load | 16 | 16 |
| JavaScript resources on direct Hazards load | 15 | 15 |

The routes remained separate and universal search data stayed lazy. No large-chunk warning appeared. The monster chunk has about 32 kB of headroom under Vite's current 500 kB warning threshold. Recheck after each family batch. The pilot alone cannot establish the final size.

**Authoring assessment.** [Adding an entry](../../content-authoring.md#shared-bestiary) takes one typed record and a reviewed baseline update. The main extra work is assigning permanent local IDs and explicitly marking attacks made through prose. The search reader expects static fields, ordered arrays and direct shared trait references. Novel authoring shapes need reader support. Each remaining family will need a one-time switch from its legacy import.

**Revised estimate** — 8–12 focused engineering days after review. Allow 1 day for hazards, 2–3 for the next five families, 2–3 for humanoids, demons and undead, 2–3 for the four most complex families and 1–2 for removing transitional code, final parity checks and documentation. This assumes the current conversion and review process, with extra time possible if bundle splitting becomes necessary. No further batch has started.
