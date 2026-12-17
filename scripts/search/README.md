# Universal search authoring

Edit the published source under `src/pages`. Vite runs `generateIndex()` in
`extract.ts` through `plugin.ts`. It reads TypeScript syntax without rendering
pages. Four virtual data modules and the engine load on first search.
`src/search/load.ts` caches the promise. During development a watched source
edit invalidates those modules and reloads the page. Reopen search to test.
Restart Vite after changing the plugin or registering a new source.

## What gets picked up

Follow a neighboring entry in the same collection. Keep names, identifiers,
array entries and supported JSX props statically readable.

- `extract.ts` reads ancestry records, magic traditions, battle spells and monsters.
- `classes.ts` reads class pages, subclasses, features, talents and dedicated
  collections such as bardic performances and magesmith upgrades.
- `options.ts` handles ancestry traits, archetypes and their features, theme
  talents, fighting styles, techniques and rituals.
- `equipment.ts` covers equipment, properties, magic items and hazards.
  Weapon examples are aliases for their rows. Monster and hazard abilities
  stay with their owning entries.
- `ruleEntries.ts` reads registered player and GM pages, including conditions,
  general actions and keyword definitions. Mark independent rules explicitly.

The adapters recognize specific structures. A new file, component wrapper,
spread, computed label or mapped JSX expression may require adapter support.
Check `syntax.ts` before relying on a new pattern. Keep prose in the page.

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
