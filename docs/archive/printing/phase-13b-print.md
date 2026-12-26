# Phase 13B · Printable content review

> **Historical record.** See the [current developer guides](../../README.md) for today’s workflow.

## Using the sheets

Open **Heroes → Printable Character Sheets** for the blank core, ability reference, companion or Basic Combat Reference. Use **Print Character Sheet** on a digital hero for a snapshot of that saved hero. Reload an open preview after editing the save. The populated reference includes written editor notes, backstory and campaign notes when present. Check those before sharing a PDF.

Use portrait Letter or A4, 100% scale, default margins and browser headers and footers off. The page sets 12 mm margins. Two columns are the default. Choosing a layout saves only the column count in `legends-rise:print-columns` on this browser. The current selection also works when storage writes fail. Small screens stack the preview for reading. Use print preview to see the physical pagination.

## Content ownership

- `PrintableSheets/Populated.tsx` reads a draft once and uses `resolveHero`. The print view has no gameplay state setters. Writable trackers start empty. The core uses resolved resource limits and configured attacks, including custom outcomes. Only the built-in Vesper bow name was capitalized. Existing saves keep their own spelling.
- `CharacterSheet/powers.tsx` supplies the same ordered groups, deduplicated grants, variable spell formulas, choice labels and rendered ability content to both sheets. Paper checkboxes follow tracked limits, including encounter and scene uses. Double Conjuring has its own safe-rest box. An incidental restriction written only in prose stays in the rules text.
- `PrintableSheets/Features.tsx` adds fighting styles, traditions, remaining source selections, adjustments and notes. `Equipment.tsx` uses the equipment catalog and inventory helpers. Long lists move out of the core summary into Equipment & Relics. Active grants appear among hero powers. Inactive relic information stays with its item.
- `CompanionStatistics` and `summonReferences` share calculated profiles and conditional effects with the digital sheet. Paper suppresses embedded generic creature blocks for matched profiles. Minor summons show maximum HP per creature. Double Conjuring has two independent major summon rows. The blank companion shares the core combat strip.
- `BasicCombat.tsx` is loaded separately. It uses the combat introduction and the ten shared basic action and maneuver definitions. The default fits a single page on either stock. Keep this as a table handout. The three death actions are conditional choices at zero HP and remain in Combat Rules. Adding those would require another pagination review.

## Chrome PDF review

Counts include the core page. Printed reference text remains 10 pt. Short cards stay together and can leave space at column ends. Long custom content flows across columns and pages.

| Hero | Letter, two | A4, two | Letter, one | A4, one |
| --- | ---: | ---: | ---: | ---: |
| Vesper Vale · level 1 Swordmage | 3 | 3 | 4 | 3 |
| Mira Stone · level 10 Warrior | 4 | 4 | 5 | 5 |
| Lyra Emberglass · level 10 Arcanist | 5 | 5 | 6 | 6 |
| Sera Ashfall · level 10 Summoner | 5 | 5 | 7 | 7 |
| Long custom content and inventory | 7 | 7 | 11 | 9 |

Each blank template fits one page on both stocks. Chrome PDF text and page bounds were checked with PDFKit, including name and page counters, the last paragraphs of oversized content and all 42 numbered packs. These counts describe the fixtures. Font availability and browser pagination affect breaks. CSS page margin boxes require browser support. Other browsers, physical printer margins and release validation remain for 13C.

## Reproducing the review

Use an existing Playwright installation with Chrome. Set `PLAYWRIGHT_MODULE` to its ESM entry point if installed outside the repo. The first argument is the production build directory. An optional second argument on the two print suites enables PDF generation.

```sh
mkdir -p /tmp/phase13b
npm run build -- --outDir /tmp/phase13b/build
npm run lint -- --max-warnings 0
npm run check:content
node scripts/check-print-sheets.mjs /tmp/phase13b/build /tmp/phase13b
node scripts/check-companion-sheet.mjs /tmp/phase13b/build /tmp/phase13b
node scripts/check-sheet-dice.mjs /tmp/phase13b/build
node scripts/check-sheet-recovery.mjs /tmp/phase13b/build
```

The print suite creates three fully advanced characters with the editor APIs, checks their advancement status, compares learned IDs with printed cards and checks storage after layout changes and PDF generation. The selected Summoner enhancement replaces its generic parent. A fourth fixture exercises long names, handwriting space around custom outcomes, custom relics and extended notes. The companion suite also covers the sample hero, a separate level 9 Summoner, other companion systems, standalone pages and keyboard and touch navigation.
