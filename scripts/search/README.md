# Universal search authoring

Edit migrated spells and features under `src/content`. Other published
content still lives under `src/pages`. Vite runs `generateIndex()` in
`extract.ts` through `plugin.ts`. It reads TypeScript syntax without rendering
pages. Four virtual data modules and the engine load on first search.
`src/search/load.ts` caches the promise. During development a watched source
edit invalidates those modules and reloads the page. Reopen search to test.
Restart Vite after changing the plugin or registering a new source.

## What gets picked up

Follow a neighboring entry in the same collection. Keep names, identifiers,
array entries and supported JSX props statically readable.

- `extract.ts` reads magic traditions, battle spells and monsters.
- `ancestries.ts` reads ancestry summaries, traits, features and nested choices.
- `classes.ts` reads class pages, subclasses, features, talents and dedicated
  collections such as bardic performances and magesmith upgrades.
- `options.ts` handles archetypes and their features, theme
  talents, fighting styles, techniques and rituals.
- `equipment.ts` covers equipment, properties, magic items and hazards.
  Weapon examples are aliases for their rows. Monster and hazard abilities
  stay with their owning entries.
- `ruleEntries.ts` reads registered player and GM pages, including conditions,
  general actions and keyword definitions. Mark independent rules explicitly.

The adapters recognize specific structures. A new file, component wrapper,
spread, computed label or mapped JSX expression may require adapter support.
Check `syntax.ts` before relying on a new pattern. Keep prose in the page.

## Shared class features

Follow [Swordmage](../../src/content/classes/swordmage.tsx). Export each
record as a named constant with `as const satisfies CardFeature` or
`as const satisfies TextFeature`. Keep a permanent dotted ID. Register a
dynamic import under its prefix in `src/character/abilities.tsx`.

Import records by name in the owning page. Use direct references such as
`<AbilityCard featureHeading {...enspellWeapon.card} />`. Keep layout props
on the page and mechanical fields in the definition. For a feature with a
separate usable benefit, follow Arcane Weapon. Its `grant.body` follows the
parent text and `grant.actType` groups it on the sheet. Both belong to the
same published feature and search result.

## Ancestries and themes

Add one named literal owner per module under `src/content/ancestries/` or
`src/content/themes/`. Include it in the directory's ordered `index.ts`
array using a direct relative import. Use `as const satisfies Ancestry` or
`as const satisfies Theme`. Keep the ID and public anchor permanent.
Register the owner's individual module in `src/character/abilities.tsx`.

- Follow [Cambion](../../src/content/ancestries/cambion.tsx) for a card
  and block text. Preserve the `slot` and use `ancestry.<owner>.<entry>`.
  For individually named options follow Beastkin. Keep the choice bodies
  inline and register their IDs with the parent. The ancestry adapter
  collects primary, secondary and additional features in search order.
  Choice labels are included in the parent, trait and individual excerpts.
  Size remains display text. Verify all three result levels when editing.
- Follow [Arcane](../../src/content/themes/arcane.tsx) for a theme.
  Use a literal name, anchor, overview summary and tab description.
  Give each talent a permanent `theme.<owner>.<entry>` ID, name, numeric
  tier and JSX body. `options.ts` indexes talents in array order.
  `ruleEntries.ts` builds the overview and theme introductions. Neutral
  talent headers have no search action label. Use direct JSX references
  to named exports from `./shared` for identical repeated text.
- `bindFeatures` resolves imported owner records and shared JSX. Keep
  existing labels stable because nested anchors still derive from them.
  Verify the full index and add mechanical substitution tests in `check.mjs`.
  Run `node scripts/check-character-content.mjs` for resolver coverage.

## Fighting styles and combat abilities

Follow [Skirmish](../../src/content/styles/skirmish.tsx). Keep a named style
record with a literal ID, name, description and ordered technique records.
Use permanent `style.<slug>` and `technique.<slug>.<entry>` IDs. Import the
style directly into the FightingStyles page and include it in the literal
`styles` array. Register the technique array under `technique.<slug>` in
the character resolver. Public fragments still derive from both names.

Basic abilities use `combat.<entry>` and a separate literal anchor. Keep
named imports from the defining modules in CombatActs and place each in
`actionsContent` or `maneuversContent`. The resolver loads the exports of
`combat/basic.tsx`, which also re-exports Strike. Edit Strike only in
`combat/strike.tsx`. Configured sheet attacks supply their own outcomes.
For death actions, keep the existing CombatRules list IDs and bind the
name and body directly to the text features in `combat/death.tsx`.

`bindFeatures` resolves named imports inside literal page arrays.
`options.ts` includes technique names in mechanics. `ruleEntries.ts` keeps
basic ability names separate. Preserve both behaviors and field order.

## Shared battle spells

Edit the spell's `card` once. The rulebook and sheet pass these fields to
`AbilityCard`. Search reads the same source through `generateIndex` without
loading React. Each tradition introduction remains in `BattleSpells/index.tsx`.

- For a new spell, copy a nearby record into the tradition array in display order
  within its tier. Keep the literal array and its `as const satisfies` suffix.
- Assign a permanent, unique `spell.<tradition>.<slug>` ID and a unique `<tradition>-<slug>`
  anchor. Keep both when renaming a spell. Characters use `contentId` for
  the official ID and retain their own instance and source IDs.
- Write the plain name without an action suffix, literal `actionType`, numeric
  tier and matching frequency (for example `Spell 0 (Air)`). Keep fields in
  reading order because it determines the order of search excerpts.
- Use literal strings for descriptors and comma-separated keywords. Write
  rich rules directly as JSX, including links, tooltip presets and modifiers.
  Use `supplement` for accompanying JSX such as the Air Elemental stat block.
  Avoid spreads, computed text and imported fragments. The extractor reads
  syntax and cannot follow arbitrary references.
- Run the checks below. Inspect the generated record and test its direct link.
  In a running Vite session, open search before editing. After the automatic
  reload, reopen search and check the edited phrase.

For a new tradition, follow [Water](../../src/content/spells/water.tsx). Use
the existing tradition ID as the filename under `src/content/spells/`.
Export `waterSpells` for `water`, import it on the Battle Spells page and
set `tiers: spellTiers(waterSpells)`. The search adapter uses that call to
read the matching file and validate IDs, anchors and frequencies. Keep
`spell.water.<slug>` and `water-<slug>` independent of display names.
Use one dynamic import under `spell.water` in `src/character/abilities.tsx`.
All spell IDs in the exported array are inferred automatically. No per-tradition
search branch is needed. Check the complete index against the previous
version before updating any expected counts.

## Shared rituals

Edit the ordered `rituals` array in [rituals.tsx](../../src/content/spells/rituals.tsx).
Keep the literal `ritual.<slug>` ID, `ritual-<slug>` anchor and `Ritual` action
type. The Magic Rules page maps this array directly. Its tier and learning
paragraphs supply shared search context. Preserve those paragraphs and the
`rituals.map` binding when editing the page, or adapt `options.ts` with it.

Keep casting time in `card.cast` and the skill roll outcomes in `success`,
`partial` and `failure`. Use rich JSX for conditional effects. If a published
ritual specifies a requirement or material cost, preserve it verbatim in
`card.requirement`. Do not infer costs from draft rituals. No mana frequency
or tradition should be added. The character resolver loads this collection
through the `ritual` source. Test the Magic Rules anchor, cast-time searches
and mechanical text before updating inventory assertions.

## Rules and links

On a registered page, give a meaningful section a literal ID, as in
`RollingRules/index.tsx` (excerpt with styling omitted).

```tsx
<h3 id="rules/target-number">Target Number</h3>
```

Keep the explanation immediately after the heading. Follow existing literal
ID patterns for definitions, panels, tables and rows. For example, Adventuring
uses `<li id="rules/lighting/darkness">`. Register new routes in `App.tsx`
and the page map in `ruleEntries.ts`, including the GM classification if needed.

Use lowercase letters, digits and hyphens within each fragment segment.
Reuse the renderer's ID helpers. `collectionId` covers simple collection names.
`contentId(parent, title)` appends a slash and slug for nested content.
For example, `/classes/magesmith#reference/gravity-upgrade/gravity-field`
selects the reference tab and opens the upgrade before scrolling to the ability.
Match each ancestor's target handling and try the URL from a fresh tab.
**Renaming an ID or a title used to generate one can break shared links.**

Distinct entries may share a name. Give each a unique ID and destination
and include visible context such as parent, tradition or class. Both Artillery
results use their own page as parent. Use aliases for alternate names of
one entry.

## Extending coverage

1. Reuse an existing category when possible. For a new category add its
   default route in `src/search/model.ts` and its group, labels and icon in
   `src/components/GlobalSearch/index.tsx`. Keep group members contiguous.
2. Read new inputs through the supplied source reader so Vite watches them.
   Follow an adapter's `add` calls for metadata and explicit path/fragment
   overrides. Wire the adapter into `generateIndex` and check the chunk
   assignment in `plugin.ts`. Reuse the ranking fields in `src/search/engine.ts`.
3. Add examples and failure cases to `check.mjs`. Update coverage assertions
   only after verifying the expected inventory change.

## Checking changes

Run from the repository root with Node 22.6+.

```sh
node --experimental-strip-types scripts/search/check.mjs
npm run lint -- --max-warnings 0
npm run build
npm run preview
```

The check prints counts, JSON size, initialization and median/p95 query times.
Use the build output for compressed engine and virtual module sizes.
Inspect generated records directly when an entry is missing.

```sh
node --experimental-strip-types --input-type=module -e '
import {generateIndex} from "./scripts/search/extract.ts"
console.log(generateIndex().filter(e => e.name === "Artillery"))'
```

If absent, check registration, literal props and adapter boundaries. For a
present entry, clear category filters and try its exact name. Only the top
40 results display. Open its href, refresh and inspect the DOM for one exact
fragment ID outside inert content. Check tab selection, parent expansion,
local filters, same-page navigation and browser history. The Node suite
cannot verify rendered targets or scrolling.
