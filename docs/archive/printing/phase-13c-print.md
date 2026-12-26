# Phase 13C · Final print audit

> **Historical record.** See the [current developer guides](../../README.md) for today’s workflow.

## Result

For the reviewed layouts, use Chrome's Print / Save as PDF at 100% scale in portrait with default margins and browser headers and footers off. The document requests 12 mm margins. The default two-column set for the four representative heroes fell from 17 pages to 14 on either paper size. There is no page cap. The core and reference typography are unchanged.

Chrome PDF page counts include the core. Each cell compares the monochrome modifier revision with the final output.

| Hero | Letter · two columns | A4 · two columns | Letter · one column | A4 · one column |
| --- | ---: | ---: | ---: | ---: |
| Vesper Vale · level 1 Swordmage | 3 → 2 | 3 → 2 | 4 → 3 | 3 → 3 |
| Mira Stone · level 10 Warrior | 4 → 3 | 4 → 3 | 5 → 4 | 5 → 4 |
| Lyra Emberglass · level 10 Arcanist | 5 → 4 | 5 → 4 | 6 → 6 | 6 → 5 |
| Sera Ashfall · level 10 Summoner | 5 → 5 | 5 → 5 | 7 → 6 | 7 → 6 |
| Level 9 Summoner fixture | 3 → 3 | 3 → 3 | 4 → 3 | 4 → 3 |
| Long custom content | 7 → 7 | 7 → 7 | 11 → 9 | 9 → 9 |

The fifth Summoner page still contains gameplay rules. The A4 version ends with elemental benefits, Dwarven Constitution and the consumable. The single-column Swordmage and Letter Arcanist also have shorter final pages with complete rules. Keeping ordinary cards together and retaining the type size took precedence over filling those pages.

## Content decisions

- The populated core uses the existing training and magic plans for named choices. It shows gold, used and available relic capacity, and starting hero points when supplied. Current resource fields remain writable. A populated hero with no configured attacks gets one spare row. The independent blank core keeps all three.
- Standard weapon Strikes are covered once in the core table with the official action and frequency. Authored overrides and unresolved damage profiles retain their reference cards. The digital combat collection is unchanged.
- The print view filters acquisition instructions using resolved base class and archetype features. It keeps mixed grants, multiclass rules, branch choices, talents and actual abilities. Review the filter in `Populated.tsx` when adding gameplay rules to a feature that previously only provided starting training, magic or a talent.
- Short item properties, armor training, custom descriptions and alignment status travel with the item. Rich effects, consumables, inactive relic rules, longer descriptions and overflow inventories get reference space. Aligned powers use the existing combat rendering. Short notes stay with their items, including Vesper's arcane weapon designation. No separate flavor paragraphs are loaded for styles or traditions.
- The Summoner's Fire Elemental spell retains its own variable spell-tier profile and Slam. The minor summon profile, two major summon trackers, conditional rules and expenditure boxes remain separate. Only matching generic companion supplements are suppressed.

## Evidence and limitations

The commands in [Phase 13B](phase-13b-print.md#reproducing-the-review) reproduce the Chrome suites with a fresh output directory. The checked-in scripts use an external Playwright installation. No browser or PDF package was added to the application.

- Generated 32 Chrome PDFs. PDFKit checks covered paper size, nonempty pages, suppression of controls, character identification and page counters on populated sheets. The blank core, ability and companion templates each printed as one page. Their six grayscale renders at 144 dpi matched the approved Chrome versions pixel for pixel. The separate Basic Combat Reference fits one page on both stocks.
- The browser suites compare learned entries with printed IDs, permit only the expected fixture omissions and check the core choices, custom Strike, relic and consumable rules, spell statblock, independent companion fields and unchanged hero storage. Both column settings were exercised. The stress PDFs retained 42 packs, 480 repeated phrases and the final custom ability, equipment and journal text.
- Digital companion, dice and recovery checks passed at 320, 360, 375, 390, 768 and 1280 px. Strict lint, TypeScript, production build, content and search regressions, formatting of print files and whitespace checks passed. Only existing Sass import deprecations were observed. The build used temporary output outside the tracked distribution directory.
- Also generated ten local PDFs through macOS 15.6.1 WKWebView and NSPrintOperation with matching margins. After the WebKit field sizing adjustment, all three blank templates fit one page in both formats. WebKit printed the two-column preference as one column and omitted CSS page-margin footers. The Basic Combat Reference used two pages and Vesper used three on both stocks. The WebKit sample is a compatibility check, not a test of Safari's own print dialog.
- Firefox, physical printers, and printer-specific nonprintable areas remain unverified. Other save combinations can paginate differently. No deployment or release action was performed.
