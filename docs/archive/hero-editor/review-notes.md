# Hero Editor review notes

> **Historical record.** These checkpoints and plans were originally part of the [Hero Editor guide](../../hero-editor.md). See the [current developer guides](../../README.md) for today’s workflow.

## Phase 5 review — Learning and browsing

Within each learning section, learning and removal keep the current tabs,
filters, search text and expanded cards. A card that no longer matches the
current list disappears. Its open state returns if it appears again in the
same section. Leaving the section starts a fresh browsing session. These
preferences are local to the editor and are omitted from hero saves.

| Acceptance case | Expected result |
| --- | --- |
| Level 6 Shadow Rogue with Chronomancer | Only the level 6 class talent offers Magic. Learning and removing Haste keeps Time expanded under Acquired, retains the spell filters and keeps the card in view under All. |
| Same Rogue in Class Talents and Theme Talents | Learning and removing Low Blow and Mighty Deed preserves search, tier and expanded cards. Spending the level 6 class talent hides Learn Magic. |
| Level 6 Arcanist with Archer | The summary offers martial learning. Learning and removing Assisting Shot or Bastion leaves the other list and its filters intact. |
| Level 9 Arcanist with Archer and Saint | Both actions appear. Opening either leaves the saved hero unchanged. Spending the level 9 talent on Nature leaves only the level 6 martial choice. Spending it on Bastion hides both actions. |

Run [the learning browser checks](../../../scripts/check-learning-context.mjs)
with `node scripts/check-learning-context.mjs` after building. These also cover
sheet advancement, level reduction, cancellation, guided steps, dropdowns,
Review and equipment scroll position, and scene resets. The Chrome,
Playwright and build directory settings match the recovery checks below.

## Review checkpoint

After a production build, run `node scripts/check-sheet-recovery.mjs` with
Chrome and Playwright available. Set `PLAYWRIGHT_MODULE` to the absolute path
of Playwright’s `index.mjs` if it is installed separately. The optional first
argument selects a build directory other than `dist`. This browser check
uses isolated contexts and simulated storage failures.

Run `node scripts/check-rules-browser.mjs` with the same Chrome settings
to check rules review, partial acceptance, recovery, export, reimport and
print at six widths. Pass the build directory first and optionally an
existing screenshot directory second. The [rules checks](../../../scripts/check-rules-update.mjs)
run within `npm run check:content` using temporary in-memory definitions.

Run `node scripts/check-concurrent-tabs.mjs` for sequential stale writes,
deletion, retry, navigation cancellation and backup recovery with two tabs
sharing storage. See the [browser setup](../../../README.md#browser-regression-reference).

Run `node scripts/check-character-import.mjs` with the same settings for
portrait request interception, import boundaries, failed writes, original
backup recovery and counter round trips through storage and JSON. Run
`node scripts/check-companion-sheet.mjs` for companion HP and temporary HP.

Run `node scripts/check-sheet-dice.mjs` with the same settings to compare
the universal roller, expanded attacks and header d20 buttons. The check
uses fixed dice draws in isolated browser contexts and covers Vesper Vale,
custom attacks, adjusted proficiency, opposing counters and rerolls.

Run `npm run check:content` to include the permanent
[ancestry regressions](../../../scripts/check-ancestry-editor.mjs). These
exercise every ordered pair of distinct parents and test selection,
serialization, source isolation and overrides. The approved mixed Wight
clarification changes only the mechanics text in the Wight and Undead
search records. The pre-revision 1,975-record digest including the newline was
`fa6fe3f814bb968065054e94608a8b86bac56d2aa8a579f134db6824a096865d`.

[Class regressions](../../../scripts/check-class-editor.mjs) cover all 15 classes
and 48 subclasses at levels 1, 3, 5, 8 and 10. They check grants, source
links, representative restrictions, counters, overrides, legacy data and
JSON round trips. The approved Elementals revision changes only the text of
Elementals, Elemental Alignment and Elemental Link. The subsequent wording
refinement affects only Elementals and Elemental Alignment. All 1,975 IDs and
destinations are unchanged. The updated SHA-256 of the generated JSON
including the newline is
`f8711bf4eaeb812acfcbef4ce7d66f7afaf29693f9db25148f8dcda612cc4f19`.

Phase 10C-1 keeps that index byte-for-byte identical. The
[draft checks](../../../scripts/check-drafts.mjs) cover experience allowances,
simulated feature grants, training, GM exceptions, incomplete drafts,
storage, JSON validation and preservation during class and level changes.

Phase 10C-2 preserves the same search digest. [Equipment regressions](../../../scripts/check-equipment-editor.mjs)
cover weapon pairings, Strike profiles, armor stacking, training, alignment,
relic grants, legacy items, class changes, custom overrides and JSON round trips.

Phase 10C-3 preserves the same search digest. [Defense regressions](../../../scripts/check-defenses.mjs)
cover class and subclass bonuses, mixed ancestry, armor training, relics,
duplicate effects, advancement, overrides, Vesper and imported scores.

Phase 10D-1 retains the same search digest. [Talent regressions](../../../scripts/check-talent-editor.mjs)
cover tier limits, shared and reserved picks, repeatable instances, dependent
grants, exceptions, expenditure and JSON round trips.

Phase 10D-2 adds [theme regressions](../../../scripts/check-theme-editor.mjs)
for every published theme talent, duplicate sources, restricted opportunities,
cross-section allocation, repeated choices, automatic grants, sheet resolution
and JSON round trips. Run them with `npm run check:content`.

Phase 10E-1 retains the same search digest. [Training regressions](../../../scripts/check-training-editor.mjs)
exercise each style and technique, repeatable grants, dependencies, downtime,
incomplete drafts, legacy IDs and JSON round trips.

[Magic regressions](../../../scripts/check-magic-editor.mjs) cover the published
catalog, source changes, progression, ritual study, simulated Flame Magic
and Time Magic, legacy Vesper and JSON round trips. Phase 10E-2 preserves
the search digest.

[Archetype regressions](../../../scripts/check-archetype-editor.mjs) cover all 68
owners, level gates, feature progression, HP, multiclass exceptions, talent
and training choices, retained state and JSON round trips. Magic checks now
select Pyromancer and Chronomancer through the editor resolver. Phase 10F
retains the same search digest. Phases 10G-1 through 10G-4 retain this digest.

[Stat regressions](../../../scripts/check-stat-adjustments.mjs) cover Vesper, signed
changes, full and spent resources, advancement, overrides, Earth Elemental
Link, proficiency stacking, critical damage and relic alignment limits.

[Magesmith regressions](../../../scripts/check-magesmith-editor.mjs) exercise every
upgrade and subclass, tier restrictions, repeated grants, sheet powers,
source changes, retained state and JSON round trips.

[Integration regressions](../../../scripts/check-hero-review.mjs) run through
`npm run check:content`. They cover section counts, tier transitions,
overlapping sources, retained exceptions, custom content and Vesper.
[Section progress](../../../src/pages/HeroEditor/progress.ts) feeds both navigation
layouts and Review. [Hero resolution](../../../src/character/resolve.ts) supplies
the same progression, defenses and resources to Review and the sheet.

## Adding choices in later phases

- [HeroDraft](../../../src/character/drafts.ts) holds incomplete player input.
  Keep legacy notes intact. Add typed selections as their controls arrive.
  [FeatureSource](../../../src/character/model.ts) groups choices by stable local
  ID. Use optional `contentId` for the published owner and `sourceId` for the
  local granting source. A Bard can have two Theme entries pointing to one
  Class entry. A further theme can point to another source. Treat styles and
  traditions the same way. Keep repeated instances distinct. Resolve owner IDs through shared
  content when selections become interactive.
- Read published definitions lazily. Derive fixed themes, training, resources,
  and features from class and progression. Keep starting equipment as
  guidance and player-owned items separate from generated defaults. Some core
  rules remain JSX and will need structured fields or player confirmation.
- Collect learning opportunities from ancestry, class, subclass, talents,
  archetypes and GM-approved custom sources. Use level, benefits and these
  opportunities to guide section availability. Preserve access for recorded
  choices and exceptions. Never infer magic or style access solely from the
  starting class.
- Apply explicit overrides last. An absent Guard or Spirit override inherits
  the calculated value.
  Materialize a complete CharacterConfig for play once sufficient data exists.
  Keep learned instance IDs, owned item IDs and source links intact. Replace
  edited arrays and objects for the sheet caches. Preserve GameplayState
  separately when rebuilding, including current HP, mana and expended uses.

### Phase 10G-1 — Custom relics and custom abilities

The [custom relic and ability instructions](../../hero-editor.md#custom-relics-and-custom-abilities) remain in the active guide.

### Phase 10H — Local hero management and save feedback

This work was brought forward during Phase 10D-1. See [managing saved heroes](../../hero-editor.md#managing-saved-heroes) for the workflow.

### Phase 11 — Optional accounts and cross-device synchronization (future)

Offer optional user accounts with backend character storage and cross-device
synchronization. Keep local guest characters available without an account
and retain portable JSON backups through import and export. All backend
implementation is outside the scope of Phase 10.

### Future sheet enhancements

- Spell summons may depend on the effective casting tier. Account for
  upcasting, High Magic and Warlock features before deriving statistics.
  The printed spell tier alone may give the wrong result.
- Class summons and companions whose statistics depend on proficiency
  bonus may support deterministic scaling from the hero’s effective PB.
- Let players reorder combat abilities and persist their preferred order
  per hero across sessions.
