# Phase 15C · Monster Stat Generator review

> **Historical record.** See the [current developer guides](../../README.md) for today’s workflow.

Open Building Threats → Building Monsters at `/building-threats#monsters`. The panel follows the introduction. It starts with a tier 1 Standard Bruiser like the zombie giant example. The name only affects the copy operation. Switching to Minion disables the role and switching back restores the previous choice. Reloading clears the panel.

[Desktop boss](phase-15c/boss-1280.png) · [Mobile boss](phase-15c/boss-390.png) · [Mobile minion](phase-15c/minion-390.png) · [Minor Artillery at 320px](phase-15c/minor-320.png)

## Sample results

Damage pairs show at-will and recharge values. Defenses show the default choice of stronger Guard. The panel and copied statistics also give the Spirit-first alternative.

| Selection | HP / shaken | Guard / Spirit | PB | Major features | Melee | Range | Multi | Automatic |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Tier 1 Minion | 2 / 1 | 12 / 10 | +2 | 0 | 1 | 1 | Not recommended | Not recommended |
| Tier 1 Minor Artillery | 4 / 2 | 12 / 10 | +2 | 1 | 2 / 5 | 2 / 5 | Not recommended / 2 | Not recommended |
| Tier 1 Standard Bruiser | 12 / 6 | 12 / 10 | +2 | 1 | 4 / 7 | 2 / 5 | 1 / 3 | 1 |
| Tier 2 Boss Artillery | 132 / 66 | 14 / 12 | +4 | 3 | 10 / 16 | 10 / 16 | 6 / 10 | 4 |

Artillery has an additional ranged multi-target row. The tier 1 Minor's recharge value is 3 and the tier 2 Boss gets 8 / 12. Boss actions at the start of rounds 1, 3 and 5 appear separately from major features. The minion reminder explains that any nonlethal damage makes a minion shaken, even if its remaining HP exceeds the usual threshold.

## Rules and decisions

- The designer clarified that Minions and Minors generally avoid at-will multi-target damage and automatic damage. The page and panel allow exceptions such as an exploding minion. There is no damage floor. Automatic damage, including dangerous zones and ongoing damage, equals tier for Standard and Major monsters and twice tier for Bosses.
- The designer confirmed that role adjustments come before threat multipliers. All 67 published monsters where the order affects HP match the role adjustment followed by the threat multiplier. For example, the tier 2 Boss Artillery gets (26 − 4) × 6 HP.
- The Skirmisher HP cell uses an em dash for the approved zero adjustment. Tank's +2 stays on Guard even when Spirit is primary, which can yield equal defenses.
- The published Boss downgrade divides HP by three and reverses the PB bonus to regular damage and the tier bonus to automatic damage. Replace the Boss Monster trait with Major Monster and remove all boss actions. The two nonconsecutive turns, half damage on failed attack rolls and major feature count carry over. All 18 tier and role pairs matched the numerical rules. The generator only creates starting statistics.

## Implementation and checks

[Shared rules](../../../src/content/monsterCreation.ts) supply the tier, threat and role tables, search extraction and [generator](../../../src/pages/BuildingMonsters/MonsterGenerator.tsx). The bestiary uses type-only imports. The generator reuses the shaken calculation, Dropdown, ScrollableTable and the shared Phase 15B clipboard serializer and button. No additional dependency, route or persisted data is needed.

Run `node scripts/check-monster-generator.mjs <build-directory> [screenshot-directory]` with the same Chrome and Playwright setup as the bestiary browser checks. Independent expectations cover all 75 combinations at 1280px. Representative choices, keyboard, touch, copy and overflow checks run at 320, 360, 375, 390, 768 and 1280px. Browser tests inspect HTML and plain text through a clipboard test double, including fallback and unavailable access. OneNote paste testing for the generator remains unverified.

The content suite, bestiary browser checks, strict ESLint, TypeScript, production build and whitespace checks passed. The four published tables matched prior HTML except for the approved Skirmisher em dash. Of 1,975 search records only the mechanics text for Building Monsters Damage, Skirmisher and Adjusting Monster's Threat Level changed. Destinations were identical. Both clipboard formats matched the previous output for all 262 official statblocks.

A direct Building Threats load went from 7 JavaScript requests (342,273 bytes, 109,297 gzipped) to 11 (351,715 bytes, 113,837 gzipped). Search remained lazy. The build reported existing Sass import deprecations and the temporary external output directory notice. There were no large-chunk warnings.
