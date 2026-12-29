# Hero persistence

Heroes live in `localStorage` for the current browser profile and origin. There are no accounts, remote saves or live synchronization between tabs. **Edit each hero in one tab at a time.** For player instructions, see [saving, export and recovery](../hero-editor.md#keeping-a-draft).

## Read and write a hero

[drafts.ts](../../src/character/drafts.ts) owns the version 1 `HeroDraft` format and browser operations. Each key, `legends-rise:hero:<id>`, contains a whole draft, including choices and gameplay state. [Character resolution](character-system.md#resolution-and-sheets) supplies current rules and effective values when the draft is used.

1. `readDrafts` enumerates the keys, checks each stored ID against its key and separates usable heroes from records requiring repair. A malformed record can be isolated from the rest of the library.
2. The [editor](../../src/pages/HeroEditor/index.tsx) and [sheet](../../src/pages/CharacterSheet/index.tsx) track the open draft and the last loaded or successfully saved copy separately. A new draft gets a browser copy on its first successful edit or manual save.
3. [useHeroSave](../../src/components/HeroSave/useHeroSave.ts) calls `saveDraft` synchronously. It validates the draft and counters, checks the stored copy, adds `modifiedAt` and writes JSON. Only a successful write advances the saved copy. [Manage Heroes](../../src/pages/HeroEditor/ManageHeroes.tsx) also calls the storage helpers for duplication and confirmed deletion.

[Starter guidance](character-system.md#level-1-starter-builds) stays in the editor’s browser history entry. Refresh restores that entry, including whether guidance has ended. Hero saves and exports contain the resulting choices without the session or its record of supplied items.

Version 1 accepts optional item `flavorText` and `strikeOverrides` and the hero’s `adjustments.strikeDamage`. Older records need no migration. Reading normalizes empty Strike overrides in memory without writing to storage. [Strike resolution](character-system.md#generated-equipment-strikes) supplies the defaults. Starter equipment changes apply only when a build is applied.

The [Beyond20 preferences](../../src/components/DiceRoller/sharing.ts), including **Use Plain Text** and **Include Character Name**, stay in separate browser storage keys. Duplicating or exporting a hero leaves those settings behind.

### Conflicts and failed writes

`checkStored` rereads and parses the stored record, then compares its JSON serialization with that of the entire expected draft before an update or delete. A changed, missing or unreadable copy fails that check. Creation requires an unused key. The library uses the optional `modifiedAt` timestamp to display the last save time and sort heroes.

**Accepted limitation.** The comparison and the write or deletion are separate operations. Two tabs can both pass the check and report successful saves, leaving only one edit. The [concurrent tab checks](../../scripts/check-concurrent-tabs.mjs) cover sequential conflicts and recovery. See the [archived cross-tab experiments](../archive/codebase-audit/phase-18-audit.md#cross-tab-behavior) for the overlapping write case.

If a write fails, the open tab retains the edits, displays the failure and guards navigation. Retry checks the same saved baseline. Export the open draft before leaving or reloading. The manager’s export and populated print read saved data. For a conflict, preserve the edited export, then reopen the latest record or import the backup separately.

## JSON and historical records

- **Portability.** [Export](../../src/character/download.ts) serializes the draft. [Import](../../src/pages/HeroEditor/index.tsx) checks the 10 MiB file limit before reading, runs `parseDraft` and checks [embedded portraits](../../src/character/portrait.ts) against the 2 MiB decoded limit. It saves a new hero ID while preserving internal IDs and state. Failed or superseded imports leave the open draft intact.
- **Compatibility.** The reader checks structure, local relationships and numeric bounds separately from current rules eligibility. It supplies empty state for early planning records and accepts older saves without optional fields such as `mythicalTalents`. Preserve older readers or provide an explicit migration when changing the schema. See [version 1 and recovery](../hero-editor.md#version-1-and-recovery).
- **Recoverable references.** A structurally valid save can contain retired content or a purchase that no longer qualifies. [Resolution](../../src/character/resolve.ts) reports missing references without rewriting the save. Unresolved entries restrict combat and populated printing. Gear, Notes, recorded experiences and export remain available. A former dual-class feature can inform the loss preview without qualifying as a current selection.
- **Damaged records.** Manage Heroes offers the original stored text for numerical repair or unreadable records when available. Correct a copy and import it. Clearing site data loses local heroes, and the app cannot export data it cannot read.

### Embedded portraits

Version 1 stores one optional base64 image data URL. Before class selection,
`HeroDraft.portrait` holds it alongside other pre-class choices. Creating
the sheet moves it to `sheet.portrait` (`CharacterConfig.portrait` in play).
Duplication and JSON export include the same string. Loading and importing
never re-encode it. [Display validation](../../src/character/portrait.ts)
checks the declared type, base64 size and raster signature for PNG, JPEG,
WebP and GIF. Unsupported strings remain exportable but hidden. A supported
image over 2 MiB after base64 decoding stays hidden in historical saves and
blocks import.

[New uploads](../../src/character/portraitUpload.ts) accept static JPEG,
PNG and WebP up to 12 MiB. Header checks cap dimensions at 8,192 per side
and 25 million pixels before browser decoding. [Adjust Portrait](../../src/pages/HeroEditor/AdjustPortrait.tsx)
previews a square from the oriented bitmap. Confirmation samples that same
region from the source at up to 512 × 512 pixels, preserving transparency
without upscaling. Only the encoded square enters the draft. The source,
position and zoom stay in memory during adjustment. Existing non-square
portraits keep their original proportions.

Encoding prefers WebP with PNG or JPEG fallback. It targets 100 KiB or less
and caps the result at 150 KiB to limit each copy to about 200 KiB of base64
text plus the URL prefix. Browser quotas vary and all heroes share the
origin’s space.

## Restricted rules updates

Opening a hero or inspecting the comparison leaves the save unchanged. Published text and calculated benefits can change independently of stored class bases. [rulesUpdate.ts](../../src/character/rulesUpdate.ts) compares those bases to current class details and can withhold unverified class resources from the projection while preserving their recorded balances.

Only ordinary single-class heroes through level 10 can apply selected changes. The recorded class must match the sole class source, and stored tier and base proficiency must agree with class progression. An archetype, mythical purchase, pending dual setup, missing reference or withheld resource blocks application.

The [editor preview](../../src/pages/HeroEditor/RulesUpdate.tsx) validates and resolves the proposal before confirmation. Players can select base HP and recoveries, an existing mana maximum, a single Land speed consistent with the recorded class bonus, and additions to weapon or armor training. Other differences require [manual review](../hero-editor.md#review-rules-updates).

A full counter follows the new maximum only when the old effective limit is known. Spent, surplus or uncertain amounts stay put. Sources, purchases, adjustments and overrides remain intact.

## Future backend requirements

The current callers expect an immediate save result. A backend integration must preserve the following behavior across asynchronous operations.

- A backend can store the versioned hero JSON with its embedded portrait. Independently validate character data, image contents and size limits on the server before accepting a record.
- Authorize access to each hero, including reads, writes and deletes. Keep the save schema version, published rules release and stored record revision separate.
- Compare the expected record revision and commit the save **or delete** in one atomic operation. Reject stale or missing revisions and prevent creation over an existing record.
- Keep writes ordered per hero. Track pending and unsaved edits until acknowledgement. A late response must leave newer edits intact. Preserve navigation protection, retry, export and the distinction between the open draft and the saved print snapshot.
- On conflict, keep the unsaved draft and backup available. Retrieve the latest accepted record and recompute any proposed changes before asking for confirmation. Preserve local guest heroes, portable JSON and internal ownership links.

For regression coverage, `npm run validate` includes [historical save compatibility](../../scripts/check-saved-compatibility.mjs) and [rules updates](../../scripts/check-rules-update.mjs). The [browser suite map](../../README.md#browser-regression-reference) covers import, recovery, concurrent tabs, rules review and print.
