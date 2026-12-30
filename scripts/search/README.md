# Universal search authoring

Edit migrated spells, features, monsters and hazards under `src/content`. Other published
content still lives under `src/pages`. Vite runs `generateIndex()` in
`extract.ts` through `plugin.ts`. It reads TypeScript syntax without rendering
pages. Four virtual data modules and the engine load on first search.
`src/search/load.ts` caches the promise. During development a watched source
edit invalidates those modules and reloads the page. Reopen search to test.
Restart Vite after changing the plugin or registering a new source.

## What gets picked up

Follow a neighboring entry in the same collection. Keep names, identifiers,
array entries and supported JSX props statically readable.

- `extract.ts` reads magic traditions and battle spells.
- Adventures use page destinations without fragments. The library and each
  published adventure get one result apiece. Keep the fields in
  `src/content/adventures/index.ts` literal and spoiler-free. Scene text,
  NPCs, local variants and GM instructions stay outside the index.
- It also reads the profiles in `src/character/pregeneratedHeroes.ts`. Keep
  the ID, name, title, ancestry, class and subclass fields literal. The ID
  is the public fragment for both the card and the search result.
- `bestiary.ts` follows the ordered family spreads in
  `src/content/bestiary/monsters/index.ts`. Each spread uses the default
  import matching the family file name. The hazard reader indexes
  `src/content/bestiary/hazards.tsx` separately, including countdown, PB and
  consequence. Bestiary files use a literal array named after
  the file, shared trait identifiers and explicit fields. The public anchor
  determines the destination. Additional blocks contribute to the parent.
  See the [authoring guide](../../docs/content-authoring.md#shared-bestiary).
- `ancestries.ts` reads ancestry summaries, traits, features and nested choices.
- `classes.ts` reads class pages, subclasses, features, talents and dedicated
  collections such as bardic performances and magesmith upgrades.
- `options.ts` handles archetypes and their features, theme
  talents, fighting styles, techniques and rituals.
- `equipment.ts` covers equipment, properties and magic items.
  Weapon examples are aliases for their rows. Monster and hazard abilities
  stay with their owning entries.
- `ruleEntries.ts` reads registered player and GM pages, including conditions,
  general actions and keyword definitions. Mark independent rules explicitly.

The adapters recognize specific structures. A new file, component wrapper,
spread, computed label or mapped JSX expression may require adapter support.
Check `syntax.ts` before relying on a new pattern. Keep prose in the page.

## Shared equipment

The [equipment modules](../../src/content/equipment/) export ordered arrays.
Use the filename as the export name, a permanent `item.<source>.<slug>` ID
with the lowercased source and a literal name. Use `as const satisfies` with
the corresponding readonly array type from `types.ts`. Register a new source
in [equipment.ts](../../src/character/equipment.ts), the search adapter
and the character inventory test. No registration is needed per item.
The book derives fragments from public names, mount labels and tab labels.
Check those separately from the permanent ID. If a relic rename would break
an existing path, retain the full previous fragment in `anchor`. Both the
accordion and search use it, including for nested cards.

- Keep numeric damage, hands, prices and tiers numeric wherever applicable.
  Retain the em dash, special prices and variable service text. Keep the
  weapon examples in display order for search aliases. The blade bonus
  supplies the book, search and configured Strike. Use rich JSX for linked
  critical effects. Keep the engaged link on the page.
- Keep default prices in `prices.ts`. Use the existing price templates for
  mundane introductions and literal tier subscripts for magic price lists.
  The search reader binds those expressions before indexing rules. Check both
  the general excerpt and individual item results after editing prices.
  Keep constructed weapon pricing off Natural Melee.
- Keep the three example mounts in `mounts.tsx` with the published tier in
  the full name. Preserve the Mount wrapper, actions and props. Their costs
  come from the matching tier in `mountCosts.tsx`. Barding has special prose.
- Order consumables and each relic category by tier. Keep consumable strings
  as strings so InfoAccordion supplies the original paragraph. Keep relic
  flavor paragraphs in `description`, effects and restrictions in `body`,
  and named cards in `ability` with the owner ID plus a final slug. A shared
  effect can use a local JSX constant as in `relicWeapons.tsx`. Preserve card
  field order. Search includes the card in its parent and adds a nested
  result only for a different name. Revealing Dust has one public result.
- Use `grants` for fixed references such as Dimensional Step. Retain the
  conditions and exceptions on the item. Never infer a specific spell from
  a tradition or scroll tier. Character equipment sources use the owned
  instance ID as the source ID for explicitly selected powers. Keep a separate
  learned ID for each use pool. See [equipment records](../../docs/hero-editor.md#equipment-records-and-authoring)
  and [equipment benefits and checks](../../docs/content-authoring.md#equipment-benefits).

## Shared archetypes

Use [heroic.ts](../../src/content/archetypes/heroic.ts) and
[legendary.ts](../../src/content/archetypes/legendary.ts) in publication
order. Each imports a named owner from its own TSX module. Keep the
classification, selection level, heroic category, title and permanent
`archetype.<owner>` ID on the literal. Use `as const satisfies HeroicArchetype`
or `LegendaryArchetype`. Register one dynamic owner import in
`src/character/abilities.tsx`. Never import the collection there.

- Follow [Ambusher](../../src/content/archetypes/ambusher.tsx) for a combat
  style, named text features and a card. Keep the numeric hit point gain in
  sync with the shared paragraph. Preserve the description and shared JSX
  fragments, including whitespace. Put block JSX in `body` and keep card
  properties in reading order. Preserve `requirement` for activation.
  `ArchetypeBody` supplies the original level heading above each feature.
  The heading and card share one public destination. Search indexes the card
  name in mechanics as well as the action type and description.
- Follow [Chronomancer](../../src/content/archetypes/chronomancer.tsx) for
  magic. Use `withoutMana` only for the conditional mana totals and extra
  spells. The initial tradition and its spell are separate. Keep alternative
  class talent picks explicit. Reference existing powers by ID and preserve
  conditions and modifications in the published body. A free use of an
  existing ability does not change its official action type.
- [Summoner Multiclass](../../src/content/archetypes/summoner-multiclass.tsx)
  illustrates the two level lists. Each is a resolvable text feature.
  Keep the entire list in its original order. Both lists contribute to the
  single owner search result. Separate the description and fifth-level
  introduction with one space in search. Check serialized parity after formatting.
  Reference the second class, applicable magic list and individual granted
  features by ID.
  Preserve exceptions to class progression. Do not infer unlisted features.
- [Legendary Hero](../../src/content/archetypes/legendary-hero.tsx) places
  two mutually exclusive choices on Legendary Champion. Keep their hit
  points and benefits on the choices. Register both choices individually.
  Their public fragments use their names directly under the owner, without
  the level suffix or intermediate parent. Save selections on the character.
- The adapters in `extract.ts`, `syntax.ts` and `options.ts` read the two
  arrays, owner fields and imported shared JSX. Use direct named imports.
  The nine general rules destinations remain in the pages. Run both
  permanent suites, check the full serialization and test a live edit
  across the book, resolver and search before accepting new entry shapes.

## Shared classes

Follow [Warrior](../../src/content/classes/warrior.tsx),
[Swordmage](../../src/content/classes/swordmage.tsx) and
[Magesmith](../../src/content/classes/magesmith.tsx). Keep a named owner
literal with `as const satisfies PublishedClass`. Import it by name in the
routed page and pass it directly to `<PublishedClassPage owner={warrior} />`.
Keep the page stylesheet. All 15 classes follow this convention. Search
follows the lazy route and the owner binding. The class ID must match the
route slug. Furyspawn uses the legacy Vessel folder and CSS class.

- Keep separate permanent IDs for class, subclass and each feature or option.
  Most public fragments derive from the section, parent and display name.
  Before renaming a class talent, preserve its official ID and record its
  established fragment in the optional `anchor` field, without the hash.
  For example, [Cleansing Touch](../../src/content/classes/paladin.tsx)
  keeps `class.paladin.purifying-touch` and `anchor: "talents/purifying-touch"`.
  Both the accordion and the search adapter use that fragment. The search ID
  includes the route and fragment, so preserving the official ID alone is
  insufficient. Check the old URL and the renamed result. If another URL
  has already circulated, follow the [Paladin route](../../src/pages/Paladin/index.tsx)
  for a redirect without a second search entry.
  Use literal ordered arrays and numeric literals in `stats`. The reader and
  book share `coreLines` for the Theme and other core values. Keep the
  optional `origins` fragment and the `equipment` list item in JSX.
  The class introduction supplies the description. Progression instructions
  stay outside search. Core features use numeric level 1 or 3, subclass
  features use 1 or, for Summoner advancements, 3. Keep talent tiers in ascending order.
- Use `card` for an ability and `name` with block JSX in `body` for passive
  features. For Arcane Weapon the inline body and inline `grant.body` share
  a paragraph. Only the grant has an action cost. A card's `requirement`
  governs activation. Keep a talent's verbatim `prerequisite` and its
  `requiresSubclass` ID together. The reader resolves `requiresFeature` against
  the owner's feature or card name and adds it to the summary and mechanics.
  See [talent prerequisites](../../docs/content-authoring.md#talent-prerequisites)
  and [rich JSX and search probes](../../docs/content-authoring.md#checking-rich-jsx-in-each-consumer).
  Use `repeatable` only where explicit.
  Reuse identical JSX via a named import from `./shared` inside a fragment.
- Keep a suit's list item in `description` and its nested card in `ability`.
  Suit abilities are siblings of Mech Suit in the URL. Keep each card excerpt
  separate. Mech Suit includes both descriptions. Upgrade cards live in
  `wielderAbility` and use the upgrade as their URL parent. The upgrade's prerequisite stays visible.
  Keep external grant IDs alongside their conditional rules.
- A card following a named benefit can point back to its parent through
  `grantedBy`. Its destination is a sibling. For Bard, `heading` keeps
  Student of Lore as the visible heading and search alias for Lore Drop.
  The separate `reference.performances` collection contains six cards.
  Performance of Courage stays under details. Use `ClassReferenceLink`
  inside the rules with a real fallback href and the correct destination
  tab. The default is reference. Summon's Adaptation uses talents.
- Put an embedded Monster element in `creature` on the owning feature.
  The four class companions spread `companionBlocks.<profile>` from
  `src/content/companions.ts`. Keep their rich traits in a named array
  in the owning class module. The reader uses the shared block formatter
  and reads the array's names and descriptions in published order.
  Preserve all stat props, JSX arrays and summons flags. The block contributes
  to the published search excerpt. The Cleric deity table uses `supplement`
  because the original heading ended the indexed prose. The Druid table
  remains inside its feature body. Keep Summoner's Minion Rules in
  `information`, its stat block cards with `separateHeading`, and the five
  level 3 abilities with `levelHeading`. Search separates a subclass
  description from its first feature with a space.
- In `ClassMagic`, list the chosen traditions separately from fixed or
  excluded ones. Faith and subclass restrictions stay explicit. Keep
  mechanical values and labels in the prose synchronized with selection
  metadata. Form options, adaptations and learning counts
  describe the published choices. Save selected options on the character.
- Register one dynamic owner loader in `src/character/abilities.tsx`.
  Include nested cards when present. Test each ID, ownership, learning
  schedule and order in `scripts/check-character-content.mjs`. Check
  `scripts/search/classes.ts` and add substitution probes to `check.mjs`
  for new shapes. Compare the complete serialized index, including keyword
  order, parent excerpts, aliases and destinations. Recheck browser targets
  and a live edit after restarting Vite.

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
`combat/strike.tsx`. The equipment resolver supplies Vesper's configured blade outcomes.
For death actions, keep the existing CombatRules list IDs and bind the
name and body directly to the text features in `combat/death.tsx`.

`bindFeatures` resolves named imports inside literal page arrays.
`options.ts` includes technique names in mechanics. `ruleEntries.ts` keeps
basic ability names separate. Preserve both behaviors and field order.

## Shared battle spells

Edit the spell's `card` once. The rulebook and sheet pass these fields to
`AbilityCard`. Search reads the same source through `generateIndex` without
loading React. The book and editor share `BattleSpells/traditions.tsx`. The Vite plugin also emits `virtual:spell-tiers` from the same literal IDs and tiers.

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
Export `waterSpells` for `water`, import it in the shared tradition list and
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

Run `npm run check:content` from the repository root with Node 22.6+ for
TypeScript, inventory, character and search validation. See the
[designer guide](../../docs/content-authoring.md#check-and-troubleshoot).
For search alone and pre-release checks use the following commands.

```sh
node --experimental-strip-types scripts/search/check.mjs
npm run lint -- --max-warnings 0
out=$(mktemp -d)
npm run build -- --outDir "$out"
npm run preview -- --outDir "$out"
```

### Measuring search

Use a fresh Node process for each sample on the same machine and Node
version. The check reports record counts and serialized JSON sizes. It
times three operations separately with `performance.now()`.

- **Index initialization** measures only `createSearch(entries)`. The
  extracted records are already in memory.
- **First query** measures a single unfiltered `dazed` search on that new
  index. The result assertion runs after the timer stops.
- **Warm queries** run after the correctness checks. The script times
  individual calls through 50 passes over the fixed `cases` keys, in order.
  It reports the sample count, median and nearest-rank 95th percentile.

For **asset loading**, use the production preview in a fresh Chrome context
with no throttling. On the home page the following snippet should return
zero files. Open Search, enter `dazed`, wait for the first result and run
it again. Expect the engine and four virtual data modules. Use a fresh
context for each repeat and record the browser version.

```js
(() => {
  const files = performance.getEntriesByType("resource").filter(
    (r) => /\/assets\/(?:engine-|_virtual_search-).*\.js$/.test(r.name),
  );
  return {
    count: files.length,
    decodedBytes: files.reduce((sum, r) => sum + r.decodedBodySize, 0),
    loadWindowMs: files.length
      ? Math.max(...files.map((r) => r.responseEnd)) -
        Math.min(...files.map((r) => r.startTime))
      : null,
  };
})()
```

The window spans the first request start through the last response,
including overlap. It does not measure module evaluation, indexing, query
execution or rendering. Use the build output for compressed module sizes.
Keep browser and Node timings separate. Local preview results depend on
the machine and do not predict a player's network latency.

### Diagnosing missing results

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
