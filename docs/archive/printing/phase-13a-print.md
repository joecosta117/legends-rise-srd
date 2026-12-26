# Phase 13A · Printable character sheets

> **Historical record.** See the [current developer guides](../../README.md) for today’s workflow.

## Review path

Open **Heroes → Printable Character Sheets** or follow the blank sheet link in the Hero Creation Guide. The core, ability reference and companion are independently printable. The blank route does not read hero storage.

On a resolved digital sheet, **Print Character Sheet** opens a new tab for the saved hero ID. **Print / Save as PDF** invokes the browser dialog. The preview is a snapshot. Reload it after changing the hero in another tab. Vesper Vale also works without creating a save.

Use **One Column** or **Two Columns** to compare the combat reference. One column remains the initial selection for review. Changing this selection leaves the core untouched and does not persist preferences. On narrow screens the preview stacks both columns for readability.

Choose portrait Letter or A4, default margins and 100% scale. Disable browser headers and footers. The browser dialog determines final pagination. The screen layout wraps for small devices.

## Architecture

- The lazy route in `src/pages/PrintableSheets/index.tsx` owns the paper settings and page selector. Its page rule unmounts on navigation. The scoped stylesheet removes the site navigation and controls during printing.
- `Paper.tsx` shares the core, headings, fields and trackers. Omitting the resolved hero produces writable lines. Blank supplements have their own fixed layouts. Populated content can grow.
- Only populated previews load `Populated.tsx`. It reads a local draft and calls `resolveHero`, with the same sample fallback as the digital sheet. Missing heroes or unresolved references produce an on-screen error. No save, gameplay setter or roller is mounted.
- `src/pages/CharacterSheet/powers.tsx` contains the common projection extracted from Combat. Both views use the same configured attacks, class choices, spell deduplication, relic effects, custom features, companion actions, ordering and action categories. The reference renders the existing React content and AbilityCard bodies directly. The paper attack table reads the structured damage values used to generate the digital outcomes, plus the configured training bonus, targets and properties. Authored outcome overrides retain their full text. The digital counter and paper sheet share the Shaken threshold helper.
- `CompanionStatistics.tsx` renders the same resolved profiles, traits and strikes for both views. Only the digital sheet supplies roll and sharing controls. Print hides the embedded monster block on a power only when the matching learned instance has a calculated profile. Minor summons have one reusable block with HP per creature. Double Conjuring adds a second independent health row and one safe-rest checkbox.
- Keep browser pagination. Start the reference on a fresh page, keep headings with following content and request an unbroken article for each ability. No page-count logic, PDF dependency or backend is needed.

## Chrome PDF review

The companion sheet browser check accepts a production build directory and an optional existing output directory. With the latter it writes Letter and A4 PDFs for each row below. The level 9 fixture includes test adjustments, custom content and talent exceptions. It exercises rendering and does not represent a recommended build.

| Fixture | Letter pages | A4 pages |
| --- | ---: | ---: |
| Blank core | 1 | 1 |
| Blank ability reference | 1 | 1 |
| Blank companion | 1 | 1 |
| Vesper Vale, level 1 Swordmage, one column | 3 | 3 |
| Vesper Vale, two columns | 2 | 2 |
| Sera Ashfall, level 9 Summoner, one column | 4 | 3 |
| Sera Ashfall, two columns | 3 | 3 |

Counts include the core. Both layouts use 12 mm margins, 10 pt body text and 12–13 pt Georgia headings. The masthead follows the homepage type treatment. The core uses 8 pt field labels, 19 pt combat values and 7 mm writing lines. The blank sheet has three writable attack rows with separate space for properties and effects.

**Recommendation for review** — Use two columns for everyday play. Shorter lines and a 7 mm gutter make neighboring cards easy to scan. All of Vesper’s combat reference fits on one side of a sheet. The tradeoff is more wrapping in long features, companion trackers and lists. One column gives the Summoner more room for handwriting and costs no extra page on A4. On Letter the final Elemental Alignment feature occupies a separate page in that layout.

Both versions keep ordinary cards together in the examples. Footers use CSS page margin boxes with the hero name and current and total page counters. The generated Chrome PDFs include these on every populated page. Browsers without page margin box support may omit them. Paper size, font substitution and printer margins can change page breaks.

The white background and fine rules work with background graphics enabled. Estimated equivalent black area ranged from 1.8% to 7.6% per page across the revised PDFs, based on average darkness rendered in grayscale at 144 dpi. Two columns concentrate the text on fewer sheets. Physical ink usage depends on the printer.

## Remaining review

- Confirm the column preference and check actual handwriting space, especially the companion health fields. The browser checks used Chrome’s PDF print engine. Physical printing, the interactive dialog, Safari and Firefox still need review.
- Leave full source-based features, passive benefits outside Combat, detailed equipment and long inventory handling for a later phase. Large custom rules, nested tables and tooltip-only details need further coverage. An article taller than the printable area can split.
