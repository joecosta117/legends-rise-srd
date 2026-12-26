# Legends Rise shared content handoff

> **Historical record.** See the [current developer guides](../../README.md) for today’s workflow.

Read `AGENTS.md` and inspect the working tree first. The published SRD is
Legends Rise 1.5 (Action + Maneuver). Preserve its mechanics, wording, order,
links, tooltips, public routes and approved UI. Report discrepancies to the
owner. Do not commit, push or deploy without instruction.

## Authoring update after Phase 9C

Use [the designer guide](../../content-authoring.md) and `npm run check:content`.
The earlier inventories and measurements below describe their respective
checkpoints. The current library retains 1,317 official IDs, 1,147 resolved
definitions and the same 1,975 search records and digest as the localized
corrections.

- Removed archetype `freeActions`, class `minorSummonLimits`, `fury` thresholds
  and `hugeAtLevel`. Their rules remain in the published rich text. The
  archetype suite now resolves 63 distinct external references. Conditional
  uses of Move, Strike, Study and Rally need no learned copies. Monster
  stat-block action arrays, the Fury feature ID and multiclass grants remain.
  A future resource counter can store a current value independently of
  interpreting thresholds, timing and exceptions.
- [Inventory validation](../../../scripts/check-inventory.mjs) runs inside the
  character suite. It scans the direct TS and TSX files of the eight
  supported folders, excluding types and listed shared or collection files.
  It compares search source reads and explicit character imports, checks
  collection exports and consumes matching index records once per expected
  result. Runtime lookup still exercises actual IDs. Strike loads through
  basic. Add new helper exceptions or collection coverage here. No discovery
  code ships to the browser.
- The migration minimums and ordered original ID subsets guard against loss.
  Current definitions drive completeness checks. Preserve the targeted
  progression, reference, ranking and excerpt probes. Counts alone cannot
  detect every substitution. Continue checking old URLs and rendered targets
  for renames. No broad anchor migration or Hero Editor work was undertaken.

## Status through Phase 9C

Phase 9C is approved. The [localized corrections](#localized-corrections)
resolve its remaining findings and establish the current search digest.
The shared library is ready for Hero Editor development when authorized.
Retain the existing content architecture, owner-level loading and production
bundling strategy.

### Earlier checkpoints

See [Phase 9B verification](#phase-9b-verification) for the multiclass grants,
anchor exception and reviewed search differences. Earlier phase measurements
and digests are historical. See the [Phase 9A assessment](#phase-9a-assessment)
for architecture and editor readiness.

### Migration inventory

- Phases 1–2 moved Vesper's seven official powers into shared definitions.
  Phase 6B folded the original Swordmage records into its published owner.
- Phase 3 moved all 198 battle spells (22 traditions) and five rituals.
  The complete search baseline at this checkpoint is 1,975 records in 24
  categories. The published ritual destination is `/rules/magic#ritual-…`.
  The former standalone ritual route is inactive. Its drafts are unpublished.
- Phase 4 moved all 12 fighting styles, their 60 techniques, the three
  basic actions, seven basic maneuvers and three death actions. The complete
  serialized index remains byte-identical to the Phase 3D working tree.
  All 85 public targets and 73 resolvable abilities were checked in Chrome.
- Phase 5 moved 20 ancestries, 53 ancestry traits, features and choices,
  five themes and 70 theme talent placements. All 149 affected destinations
  (including the general Themes overview) were checked in Chrome. The complete
  search index still matches the approved Phase 4 baseline byte for byte.
- Phase 6 moved all 15 classes, including their subclasses, talents, upgrades
  and performances. See the [class inventory](class-inventory.md) for the
  source modules and [final validation](#phase-6d-validation) below.
- Phase 7 moved all 48 heroic and 20 legendary archetypes. See the
  [archetype inventory](archetype-inventory.md) and
  [Phase 7 validation](#phase-7-validation).
- [Phase 8](#phase-8-equipment-and-magic-items) moved all six player equipment routes.
  Hero Editor and later migrations remain deferred.

## Where content lives

Official rules belong in typed TSX modules under `src/content/`. Keep general
explanations, collection structure, headings and interaction state in pages.
Use existing renderers and keep route-level lazy imports. Avoid a global eager
catalog or rules engine.

- `abilities.ts` derives `AbilityContent` from `AbilityCard`. Follow
  `styles/skirmish.tsx` for a card, `ancestries/cambion.tsx` for passive
  text and `classes/swordmage.tsx` for a parent feature with a usable grant.
- `spells/types.ts` and `spells/water.tsx` show battle spell metadata, rich
  outcomes and optional supplementary JSX. The Battle Spells page imports
  every tradition for immediate local filtering. `spells/rituals.tsx` uses
  cast time and skill outcomes. Rituals have no mana cost or tradition.
- Keep IDs permanent and independent of display names. Preserve explicit spell
  and ritual anchors. For other features check name-derived anchors and all
  nested parents before changing labels. Preserve search IDs separately.
- Author named literal records or ordered arrays with `as const satisfies`.
  Keep rich JSX inline, including Link, ToolTip and Modifier. Follow
  [search authoring](../../../scripts/search/README.md) for supported syntax.

## Phase 4 architecture and measurements

Each module in `src/content/styles/` owns one style and an ordered array of
five technique cards. The Fighting Styles page lists the imported styles in
publication order. The parent supplies the introduction and URL context.
Keep `style.<slug>` and `technique.<slug>.<technique>` stable independently
of names. Double Charge retains `technique.skirmish.double-charge`.

`src/content/combat/basic.tsx` exports the basic cards, including a re-export
of the standalone `strike.tsx`. The CombatActs page imports Strike directly
and keeps the two display groups and alphabetical All view. The character
sheet imports just Strike for configured attacks. It uses the official
name, action type, descriptor, frequency and defense. Weapon identity,
properties, targeting, keywords and outcomes come from the character.
The generic damage instruction stays on the universal card. Vesper has
one configured attack and no separate collection of learned basic actions.
Keep attack rolls and instance state in the sheet. Phase 8 supersedes the local equipment configuration described here.

`combat/death.tsx` holds three text features shown in Combat Rules. Search
retains the Death Action classification. These situational choices have no
new sheet group or regular action cost. The trigger stays in Combat Rules.

Retain the explicit dynamic imports. Each new style needs one registration
and its entire ID union is inferred. The production Vesper route loaded
Skirmish and Strike without other styles, basic cards or death actions.
The cost is more requests when opening the full collection. Reassess if
registration drift or route performance becomes a measured problem.

Chrome cold-route JavaScript totals in bytes, summing gzip per requested
file for the pre-Phase 4 and Phase 4 production builds, before opening search:

| Route | JS requests | Gzip before | Gzip after |
| --- | --- | ---: | ---: |
| Fighting Styles | 14 → 25 | 94,957 | 101,012 |
| Basic Combat Abilities | 12 → 14 | 90,947 | 91,920 |
| Combat Rules | 13 → 14 | 97,340 | 98,071 |
| Character Sheet | 14 → 15 | 100,632 | 102,093 |

## Phase 5 architecture and authoring

The ordered arrays in `src/content/ancestries/index.ts` and
`src/content/themes/index.ts` are the published collections. Each imports
one named record per owner. Use those arrays for future browsing and
selection. The sheet loads individual owner modules through the resolver.
Keep the parent ID, explicit anchor and display name separate. Nested
destinations still use `contentId` with the public parent anchor and title.
Changing a title requires checking the existing URL first.

- Ancestry records use `ancestry.<slug>` and preserve the description JSX,
  size text and ordered `traits`. Assign a literal `ancestry.<slug>.<entry>`
  ID and a slot of `features`, `secondary` or `primary`. There are four
  additional features, 21 secondary entries (including both conditional
  Elf entries), 20 primary entries and eight Beastkin choices. Mixed
  Ancestry remains a general rule on the page.
- Use a card for a published ability and block JSX for a text trait.
  The four published `Free` labels stay unchanged in the book and index.
  The sheet groups these under Free Actions. Preserve conditional names,
  inline requirements, heritage effects and multipart benefits together.
  Chaotic Whimsy has six roll outcomes. Only the named Beastkin options
  have a nested `choices` list and a `choose` count. Their bodies are inline
  JSX. Register the choices alongside the parent in the same source.
- Elemental Magic links its five soul options to existing spell IDs and
  Umbral Magic links to Darkness through `spellGrants`. Keep the actual
  cast permissions and links in the trait body. These references do not
  import spell modules, spend mana or change the hero's selections.
- Themes use `theme.<slug>`, with a summary for Overview and a description
  for the theme tab. Each ordered `talents` array contains seven tier 1,
  four tier 2 and three tier 3 text features. Use `theme.<slug>.<entry>`
  and a numeric tier. Rapid Downtime and Spell Learner share JSX in
  `themes/shared.tsx` while retaining each theme's ID, position, punctuation
  and destination. Rapid Construction explicitly uses an action. Its
  sheet grouping uses `actType` and its published accordion stays neutral.
  A talent tier never implies a mana cost.
- The rules text retains open-ended choices, repeatability, restrictions,
  conditional effects and benefits granted to others. No automatic rules
  evaluation, passive application, equipment migration or editor was added.
  Character-owned selections, learned instances and expenditure stay in
  the character model. Vesper's configuration is unchanged.

Cold-route JavaScript measurements in Chrome, summing gzip bytes per
requested file before search, from Phase 4 to Phase 5:

| Route | JS requests | Gzip before | Gzip after |
| --- | --- | ---: | ---: |
| Ancestries | 15 → 35 | 97,333 | 106,245 |
| Theme Talents | 12 → 18 | 95,056 | 99,624 |
| Character Sheet | 15 → 17 | 102,093 | 104,254 |

Full collections request more chunks. The Vesper sheet loaded Cambion,
the trait renderer and shared heading code without other ancestry or theme
modules. The explicit registry still preserves type inference and isolation.
The repeated registration cost is one loader per owner.

## Characters and search

`src/character/model.ts` keeps learned instance `id`, `sourceId` and either
`contentId` or serializable `custom` fields. In `src/character/abilities.tsx`,
register one explicit dynamic import per source prefix. The final dotted
segment identifies the entry. The resolver infers official IDs and adapts
records for display. Both Combat and Hero use the same promise cached by
learned-array identity. Replace the array when selections change. Keep
expenditure keyed to the learned instance. Never copy official summaries.

Vite's `scripts/search/plugin.ts` builds four lazy virtual modules.
`extract.ts` reads TypeScript syntax via the watched source reader.
`syntax.ts` binds direct feature references, owner arrays and shared theme
JSX. `ancestries.ts` builds summaries and defers the nested records to the
original position in `options.ts`. Theme talent results come from `options.ts`
and the overview and tab introductions from `ruleEntries.ts`. See `classes.ts`, `equipment.ts`
and `ruleEntries.ts` for other adapters. Migrate the relevant adapter with
each source. Preserve field distinctions, ordering, metadata, aliases and
destinations. Leave the ranking engine and UI intact.

## Migration checkpoint

Before each phase, read the [content review checklist](content-review.md).
Add or update findings there as they arise and reconcile the phase report
with the checklist before sign-off. Leave corrections for the owner’s
post-migration review. Keep mechanical and search parity during migration.

1. Capture the published source, screenshots and production route sizes
   before editing. Save the full index outside the repository. From the root
   with Node 22.6+ run the following twice with different output filenames.

   ```sh
   node --experimental-strip-types --input-type=module -e 'import {generateIndex} from "./scripts/search/extract.ts"; console.log(JSON.stringify(generateIndex()))' > /tmp/lr-before.json
   ```

2. Move one coherent batch. Remove the old published bodies in the same
   change. Compare every field, rich component, link and ordering against
   the baseline. Run `cmp /tmp/lr-before.json /tmp/lr-after.json` and
   `node --experimental-strip-types scripts/search/check.mjs`. Extend tests
   for new shapes. Run `node scripts/check-character-content.mjs` to exercise
   the complete shared library, including class ownership, choices,
   progression, grants, action grouping and resolver caching. Investigate any parity failure before continuing.
3. Run `npm run lint -- --max-warnings 0`, `npm run build`,
   `git diff --check` and `git diff --cached --check`. Inspect new files and
   build warnings. Only legacy Sass import deprecations are expected.
   Use a temporary Vite output directory to avoid changing tracked builds.
4. Compare desktop and mobile at 320, 360, 375, 390, 768 and 1280 px.
   Verify keyboard, touch, filtering, direct links, search navigation,
   expanded parents, sheet grouping and shared encounter state. Resolve
   IDs and check route requests for unrelated modules. Test a temporary
   edit in the rulebook, live search and resolver. Restore it and recheck
   the full index. Browser comparisons require a separate harness.

## Remaining roadmap

Phase 9C and its follow-up corrections are complete. See the
[Phase 10A Hero Editor foundation](../../hero-editor.md) for draft storage,
current scope and future selection work.
Preserve the existing shared Swordmage records. Defer monsters and hazards
until a GM-facing feature needs them. Reassess scope with the owner before
beginning new phases.

## Phase 6 progress

- 6A complete. [Published inventory](class-inventory.md) covers 15 classes,
  48 subclasses, 234 class talents and 154 indexed feature destinations.
- 6B Warrior complete. All 23 learnable records resolve. The full index,
  search suite, lint, build, live edit, 27 destinations and expanded DOM
  passed. Six-width screenshots showed intermittent rendering differences
  on repeat runs. Keep the Phase 5 baseline for final comparisons.
- 6B Swordmage complete. Passed full search parity and regression,
  23 resolver entries, 27 Chrome destinations, expanded DOM comparisons,
  Vesper interactions, live edit and restoration, lint, build and whitespace.
  The owner module now includes all Swordmage options. The sheet loads
  Swordmage without Warrior.
- 6B Magesmith complete. All 43 resolver entries, two external grants,
  47 destinations, expanded DOM, live edit and restoration, full search
  comparison, regressions, lint, build and whitespace passed.

### Class architecture and limits

All 15 routes remain lazy. Each imports its stylesheet and passes a
literal owner to `PublishedClassPage`. The owner supplies the introduction,
core JSX, ordered features and subclasses, subclass introduction, talents
and optional reference collection. The renderer keeps ClassTabs, contextual
buttons, ability headings and accordion variants. The reference link uses
the class tab callback in the rulebook and a direct link elsewhere.

Read `src/content/classes/types.ts` and the [class authoring guide](../../../scripts/search/README.md#shared-classes).
Use `talentLevels` for both class and theme picks. Features identify their
level, including subclass features. Summoner has five level 3
subclass abilities and an additional tier 1 class talent pick at level 1.
Core stats, equipment, conditional
benefits and usage restrictions remain rich rules text. Keep structured
selection metadata and visible prose in sync when editing.

- Training counts are picks. A style also teaches a technique under the
  general Fighting Styles rules. A tradition similarly teaches a tier 0
  battle spell under Magic Rules. The class's starting spell is additional.
  The magic record gives the allowed traditions, starting counts, later
  spell-or-tradition levels and mana totals at the three breakpoints.
- Arcane Weapon retains its free action grant. Talented Artificer references
  `theme.arcane.artificer`. Dimensional Upgrade references
  `spell.teleportation.dimensional-step`. Its conditional casting permission
  stays on the upgrade. Learning an upgrade does not give its inventor
  the wielder's abilities. Upgrade learning counts are incremental. Active
  capacity, item restrictions, suit selection and expenditure remain separate.
- A learned instance references one official power. The resolver routes
  subclass IDs to their class module and registers nested cards individually.
  Class, subclass and suit IDs identify owners or choices. Do not resolve
  those as learned abilities. No character schema, Vesper selection, derived
  statistic, runtime state or editor behavior changed.
- Phase 9B updated the Swordmage suggestion to Double Charge. Stalker Mode
  now ends with its own effect in search.

### Phase 6B validation and bundle measurements

The 1,975-entry index matched the Phase 5 serialization byte for byte.
The character regression covers 539 IDs, including 488 resolvable entries
and 89 class powers and options. The browser harness checked 101 class
destinations, expanded markup, keyboard, touch, contextual navigation,
search, history, tooltip dismissal, sheet rolls and shared encounter state.
All seven class tab views matched baseline screenshots at all six widths
with animations disabled. Repeated resizing introduced intermittent pixel
differences on the sheet. Fresh pages at each width matched the original
sheet screenshots exactly, including computed styles and geometry of the
315 checked power elements. Only legacy Sass import warnings appeared.

Cold production JavaScript requested in Chrome before search, summed gzip
bytes per file. The shared renderer and per-owner chunks increase requests.
Vesper loads the whole Swordmage owner and shared Expanded Training JSX,
with no Warrior or Magesmith owner, unrelated spell traditions or styles.

| Route | Requests | Phase 5 gzip | Phase 6B gzip |
| --- | ---: | ---: | ---: |
| Warrior | 17 → 23 | 95,127 | 97,328 |
| Swordmage | 19 → 23 | 96,778 | 98,284 |
| Magesmith | 17 → 21 | 97,098 | 99,269 |
| Character Sheet | 17 → 20 | 104,254 | 108,104 |
| Entire build JS | 148 → 154 | 662,430 | 665,205 |

## Phase 6C checkpoints

Each owner passed a full serialized search comparison and resolver tests
before the next migration. Each batch passed search, character, lint,
production build, whitespace, live edits, browser checks and sheet isolation.
All checkpoints are complete.

| Batch | Completed in order | Class destinations |
| --- | --- | ---: |
| 6C-1 | Commander, Paladin, Seeker, Rogue | 112 |
| 6C-2 | Arcanist, Cleric, Druid | 76 |
| 6C-3 | Ranger, Occultist | 54 |
| 6C-4 | Bard, Furyspawn | 63 |
| 6C-5 | Summoner | 45 |

### Class-specific authoring

- One owner module per class includes its ordered class and subclass
  features and talents. Shared Expanded Training prose is imported into
  eight placements. The six optional Bard performances and 17 Magesmith
  upgrades belong to their respective reference collections. Record the
  initial Performance of Courage separately as a granted feature.
- Read the class magic record alongside general Magic Rules. Arcanist has
  a fixed tradition and exclusions. Cleric has an initial divine choice,
  three faith traditions and an open-ended association with a divine source.
  Druid has a fixed tradition and a list. Summoner gets a theme and eligible
  traditions from its subclass alignment. Elemental summon type remains
  a separate choice.
- Ranger, Occultist and Summoner embed four creature blocks directly on
  their owning features. The book and resolver reuse those elements. Keep
  the creature's actions and attributes with the creature. Minion Rules
  retains the information panel. Ranger bestiary additions and Magesmith
  upgrade additions are counts learned at each level.
- Furyspawn retains the Vessel folder, stylesheet and route. Greater and
  Apex Fury have published thresholds and Accelerated Fury has its own
  overrides. Origin choices, form-dependent traditions and associated
  themes describe options. The character owns the choices. Current Fury,
  active transformations and active summons remain gameplay concerns.
- The resolver follows literal grant IDs. Commander references Natural
  Leader, Cleric references Quick Heal and Sanctified Energy, Occultist
  references Familiar, and Magesmith references Artificer and Dimensional
  Step. Conditions, modifications and open-ended choices stay in the prose.
  No automatic grant application, character editing or state mutation occurs.
- The legacy class page scanner was removed after full migration.
  The adapter follows lazy routes into named owners and checks route IDs.
  Keep class definitions out of page files. Class-specific power IDs use
  the class prefix, with a separate subclass prefix for nested features.
  Keep the published aliases, sibling boundaries and rich JSX order intact.

## Phase 6D validation

The Phase 6B and 6D serialized indexes have the same 1,975 entries in 24
categories, byte for byte. With the trailing newline the SHA-256 digest is
`99e1bdb91f1262a2d04a9a44ace212f0ddd2906e098623b812d63c5437d344c1`.
The character script checked 889 unique IDs and resolved 787 entries,
including 388 class entries. Six fixed grant references were checked.
Temporary edits to all 15 owners appeared in the rulebook, live search
and resolver. All edits were restored and the full serialization compared
again. Both permanent suites, zero-warning lint, TypeScript, Vite build
and whitespace checks passed. Only legacy Sass import warnings remain.

Chrome checked 451 class destinations and expanded markup for 32 tab views.
Screenshots covered 320, 360, 375, 390, 768 and 1280 px. Three resized
captures differed. Fresh comparisons of Arcanist talents and the sheet
matched pixels, computed styles and geometry at all six widths. Browser
checks included simultaneous expansions, keyboard and touch input, both
reference tabs, Summon's Adaptation, global search, history, tooltips,
rolls and cross-tab encounter expenditure. The browser harness is temporary.
The permanent regression commands remain in the migration checklist above.

Cold production JavaScript before opening search, gzip bytes summed per
requested file. The last row measures all generated JS files.

| Route | Requests | Phase 6B gzip | Phase 6D gzip |
| --- | ---: | ---: | ---: |
| Arcanist | 18 → 22 | 95,909 | 98,138 |
| Bard | 18 → 23 | 96,649 | 99,257 |
| Cleric | 18 → 22 | 96,563 | 98,869 |
| Commander | 18 → 23 | 95,512 | 97,914 |
| Druid | 19 → 23 | 96,856 | 99,119 |
| Magesmith | 21 → 22 | 99,269 | 99,952 |
| Occultist | 20 → 24 | 98,999 | 101,337 |
| Paladin | 18 → 23 | 95,809 | 98,190 |
| Seeker | 18 → 23 | 96,199 | 98,571 |
| Ranger | 20 → 25 | 98,982 | 101,612 |
| Rogue | 18 → 23 | 95,842 | 98,275 |
| Summoner | 21 → 25 | 101,020 | 103,623 |
| Swordmage | 23 → 23 | 98,284 | 98,779 |
| Warrior | 23 → 23 | 97,328 | 97,820 |
| Furyspawn | 17 → 23 | 96,627 | 99,447 |
| Character Sheet | 20 → 20 | 108,104 | 108,930 |
| Entire build JS | 154 → 166 | 665,205 | 669,940 |

Vesper still requests only the Swordmage owner, shared training JSX,
Cambion, Skirmish, Air and Strike among shared game content. Sheet requests
stay at 20 and gzip increases by 826 bytes. The build adds 12 JS files and
4,735 gzip bytes. Keep owner-level imports. Reassess only if measurements
show a material cost. The two Phase 6B known issues remain documented in
the [inventory](class-inventory.md#known-issues-carried-forward-from-phase-6b).

## Phase 7 architecture

The [inventory](archetype-inventory.md) covers 12 Combat Style, 21 Mystical,
15 Multiclass and 20 legendary owners. Use the ordered arrays in
`src/content/archetypes/heroic.ts` and `legendary.ts` for future browsing.
The two lazy pages retain the selection rules, filtering and accordions.
`ArchetypeBody` renders the owner's introduction, headings, text features,
cards and Legendary Champion choices. The published rulebook remains the
authority for eligibility. Any class can choose at levels 5 and 8, with
further features at 7 and 10. Neither collection has a talent catalog.

- Archetypes have a separate identity from classes and subclasses. The
  resolver infers feature IDs from one explicit dynamic loader per owner.
  Keep owner IDs out of learned abilities. Use the existing character
  model for chosen features and instances. The migration adds no editor,
  automated grants, passive effects or changes to Vesper.
- The metadata reuses training, spell grants and magic selection fields.
  The conditional mana schedules in `shared.tsx` apply only when the hero
  has no mana. Heroic magic gives 3 mana at 5 and 5 at 8, plus a tier 1
  spell at 5 and tier 3 at 9. Legendary magic gives 5 mana and tier 1 and
  tier 2 spells at 8. The initial tradition, spell and later substitutions
  are independent. Keep the timing and other conditions in the JSX.
- Each multiclass list resolves under its archetype at the published level.
  References identify existing powers without importing their owners.
  The hero retains their theme and cannot select second-class talents.
  Preserve Bard's fixed performance, Ranger's bestiary exceptions,
  Magesmith's upgrade limits and Summoner's subclass restriction.
  Phase 9B linked Weakening Curse for Occultist Multiclass. See the
  [reference notes](archetype-inventory.md#published-references-for-owner-review).
- Legendary Hero's hit points depend on the chosen branch. Other personal
  choices include draconic energy, elemental realm and mutation. The
  player controls the legendary sacrifice decision. The raw text preserves
  narrative decisions, conditions and alterations to referenced powers.
  See the [authoring guide](../../../scripts/search/README.md#shared-archetypes).

## Phase 7 validation

The complete 1,975-entry index matched the Phase 6D digest above, including
the final newline. The permanent character check covered 1,181 unique IDs,
1,011 resolvable entries and 66 distinct external power references from
archetypes. The 224 new entries include 25 cards, two named hero choices
and 30 multiclass level lists. Search retains 68 owners and 194 feature
destinations. Both permanent scripts, lint with zero warnings, TypeScript,
Vite and whitespace checks passed. Only legacy Sass import warnings remain.

Chrome verified 271 destinations including nine rules targets, expanded DOM,
keyboard and touch activation, multiple open panels, filtering, tooltips,
search, history, rolls and shared encounter expenditure. Fresh comparisons
at 320, 360, 375, 390, 768 and 1280 px matched pixels, geometry and checked
styles on both collections and the sheet. Use fresh pages without tap
highlights for comparisons. Repeated resizing can give intermittent
differences. Temporary edits to Assassinate, the Arcanist level 7 list,
Magic Hero and shared heroic magic appeared in the book, development search
and resolver. All edits were restored. Resolving Ambusher, Legendary Hero
and Warrior Multiclass sequentially on the development sheet loaded only
those owners and shared archetype content. The browser harness is temporary.

Cold production JavaScript before search, summing gzip bytes per requested
file in Chrome. The last row counts the entire generated JS build.

| Route | Requests | Phase 6D gzip | Phase 7 gzip |
| --- | ---: | ---: | ---: |
| Heroic Archetypes | 15 → 65 | 102,790 | 132,969 |
| Legendary Archetypes | 14 → 36 | 102,872 | 119,640 |
| Character Sheet | 20 → 20 | 108,930 | 113,338 |
| Entire build JS | 166 → 236 | 669,940 | 718,264 |

The collection routes request each of their owners. Vesper still loads
Swordmage, shared class training, Skirmish, Strike, Air and Cambion without
any archetype owner. The larger registry and shared build changes add
4,408 gzip bytes on the sheet. Retain explicit owner loaders and monitor
the collection request cost on slower connections.

## Phase 8 equipment and magic items

The six lazy pages previously contained table rows, tiered accordion JSX,
local relic arrays and mount examples. The sheet stored six personal item
labels and one Strike with handwritten properties and outcomes. The new
[shared sources](../../../src/content/equipment/) own 121 ordered records and 15
nested cards. See [authoring](../../../scripts/search/README.md#shared-equipment).

| Page | Modules | Records | Nested cards |
| --- | --- | ---: | ---: |
| Weapons | weapons, groups | 6 types and 11 groups | 0 |
| Armor | armor | 4 including Shield | 0 |
| Other Goods | goods | 5 goods and services | 0 |
| Mounts | mountCosts, mounts | 4 price rows and 3 examples | 0 |
| Consumables | consumables | 23 | 0 |
| Relics | relicArmor, relicImplements, relicWeapons, relicOther | 13, 9, 16, 27 | 7, 1, 3, 4 |

Pages keep general training, alignment, compatibility, mounting and purchase
rules. The generic mount template and trait instructions remain with those
rules. The three published examples reuse the Monster renderer and keep
their creature actions. No monster or hazard library migration took place.
Default pricing is shared in `prices.ts` with exceptions in published prose.
The shield retains its own 2 damage exception. Goods retain special costs
and tiers. Weapon examples remain aliases. The commented Launcher row was
unpublished and has no record.

The [equipment resolver](../../../src/character/equipment.ts) imports by source.
Keep character data serializable. Owned items use local IDs and optional
official IDs, including separate weapon type and group references. Preserve
individual labels and notes. Personal equipment selections use instance
IDs in `equippedIds`. Mutable `quantities` are optional and keyed by instance
in gameplay state. Gold, alignment slots and encounter expenditure keep
their existing controls. Replace configuration objects when changing
choices so the cached labels and attacks are refreshed.

Vesper's scimitar uses Standard Melee and Blades. The configured melee
blade presentation combines base damage per tier, hero glancing damage,
proficiency on critical success and the shared blade bonus. It preserves
the 1, 3 and 6 damage outcomes. Other configurations can provide their
own outcomes. The bow references Long Ranged and Bows and has no configured
Strike. Light armor uses its official label in sentence case. The scimitar
and armor are marked equipped based on the existing attack and loadout.
Rope appears only as a minor good example. Rope, lantern and journal keep
their local names. No derived defense, shopping, quantity UI or automatic
benefit application was added.

Relic cards resolve through the existing learned ability API. Use an
Equipment source tied to the owned instance for an explicit selection.
The parent retains any conditions on use. Dimensional Boots refer to
`spell.teleportation.dimensional-step` with the once-per-scene permission
in the body. Scrolls, wands and staves with open choices retain the choice
in prose. No automatic grant or activation follows from ownership.

### Phase 8 validation

The full 1,975-entry, 24-category index matched the Phase 6D digest above.
Search retains 22 equipment, 11 property and 102 magic item results. Fourteen
cards have separate destinations. Revealing Dust shares its owner's result.
Both permanent suites passed with 1,317 unique IDs and 1,147 resolved
entries. Temporary edits to Sacrifice Shield, Potion of Healing and Standard
Melee reached the book, live search and resolver. The damage edit also
reached Strike. The original sources and serialization were restored.

Chrome checked all 154 destinations including rules, expanded markup,
keyboard, touch, tooltips, search, history, Gold, alignment, rolls and
encounter expenditure across tabs. All 78 viewport comparisons matched
pixels at 320, 360, 375, 390, 768 and 1280 px after restoring text node
boundaries in the price paragraphs and thrown range. Fresh geometry and
style checks passed for Armor, Weapons and Combat. The sheet generated
different React control IDs with matching relationships. Lint, TypeScript,
production build and whitespace checks passed. Only the known Sass import
warnings remain. See [review items CR-12 through CR-18](content-review.md#phase-8-equipment-findings).

Cold Chrome JavaScript before search, gzip bytes summed per requested file.
The final row covers every generated JS file.

| Route | Requests | Phase 7 gzip | Phase 8 gzip |
| --- | ---: | ---: | ---: |
| Weapons | 10 → 13 | 89,435 | 90,355 |
| Armor | 8 → 10 | 87,894 | 88,467 |
| Other Goods | 8 → 9 | 87,663 | 88,025 |
| Mounts | 13 → 15 | 93,228 | 94,101 |
| Consumables | 13 → 15 | 92,735 | 93,476 |
| Relics | 16 → 21 | 100,245 | 103,517 |
| Character Sheet | 20 → 23 | 113,338 | 116,468 |
| Entire build JS | 236 → 248 | 718,264 | 724,879 |

Vesper loaded only weapons, groups and armor among equipment modules.
Resolving Sacrifice Shield in development added only relicArmor. The full
Relics route requests all four categories. The extra requests allow the
sheet to load a single category independently.

## Phase 9A assessment

Reviewed the approved tree at `2f16ef1`. **The library is ready for a
guided Hero Editor with player-confirmed choices.** No foundational
blocker was found. An editor cannot recover every choice from the current
sheet or calculate a complete legal build from metadata alone. It can
present the official options and instructions, save explicit selections
and reuse the existing sheet. No additional migration is needed to start
that work once approved.

### Ownership and readiness by collection

| Published content | What an editor can use | What still needs player input or editor work |
| --- | --- | --- |
| 20 ancestries, 53 entries | Ordered feature slots, eight Beastkin options with two picks, six spell references | Record size, heritage, mixed ancestry, elemental soul and conditional choices. Show the printed conditions. |
| Five themes, 70 talent placements | Ordered owners and numeric tiers | Read class themes from core JSX except where structured, including Summoner alignment. Preserve Bard’s two themes and Rogue’s extra Cunning choice. Repeat limits and restrictions can be prose. |
| 15 classes, 48 subclasses, 234 talents, six optional performances, 17 upgrades | 388 resolvable entries with feature levels, tiers, subclass gates, repeat flags, learning counts, nested cards and exceptions | Capture starting stats, defense bonuses, training and loadouts from the core instructions. Save choices such as suit, faith, origin and summon type separately from active effects. |
| 12 styles, 60 techniques, ten basic and three death options | Style membership, training counts and individual powers | Apply the general style-plus-technique instruction when guiding picks. Situational and universal actions need no learned copy. |
| 22 traditions, 198 battle spells, five rituals | Spell IDs, anchors, tier, action, tradition grouping, class lists, mana schedules and ritual cards | Tradition introductions and grouping live on Battle Spells. Present the extra tier 0 pick and known-tradition exception. Ritual tier 3, experience and instruction requirements live in Magic Rules. |
| 48 heroic and 20 legendary archetypes | 224 entries including 30 multiclass lists, 25 cards and two Legendary Champion branches | Save the branch and personal choices. Respect substitutions, conditional mana and exceptions to inherited features. |
| Six equipment routes, 121 records and 15 relic cards | Item sources, prices, tiers, separate weapon type and group, custom names and notes | Create instances, track equipped IDs, configure attacks and associate explicit wielder powers with their item. Quantities have storage only. Alignment currently tracks slot numbers. |

The level table agrees with class and theme picks at 2/4/6/9, subclass
selection at 1, class advancement at 3, heroic features at 5/7 and
legendary features at 8/10. Summoner adds a tier 1 class pick at 1 and
subclass advancement at 3. The table gives tier/PB pairs 1/+2, 2/+4 and
3/+6 starting at 1, 5 and 8. The table and general acquisition rules
remain page content. Optional mythic advancement beyond 10 is also page
prose. The reviewed inventory covers the migrated collections.

**Limits on specific selections.** Phase 9B resolved the Summoner and
Occultist Multiclass questions identified in Phase 9A. The CR-01 and CR-19
changes affect suggestions only. Vesper is a presentation fixture. The Air selection contains Gust
only, so it cannot serve as the complete starting-spell example for a
Swordmage who also learns a spell in addition to the tradition benefit.

### Character and authoring boundaries

- The book and sheet share rich definitions. Search projects syntax into
  excerpts. A scan for identical indexed mechanics longer than 60 characters
  found shared Expanded Training, Rapid Downtime and Spell Learner placements,
  plus identical training paragraphs under Avatar of War and Godslayer.
  The last two have distinct names and ownership. Sharing that JSX is
  optional if both change together. No competing mechanical catalog was found.
- `FeatureSource.id` groups local entries. Names and feature labels alone
  cannot reliably identify an owner after a rename. When editing is approved,
  retain official owner IDs and choice values alongside local source IDs.
  Keep a distinct learned or item ID for each instance, including repeats.
  Validate source, weapon and equipped links when saving. Custom text and
  card abilities bypass official lookup. Custom items and attacks can keep
  their own labels and outcomes. Only engaged blade attacks currently get
  the automatic damage profile.
- Replace changed learned arrays, hero configs and item objects to refresh
  identity-based caches. Keep HP, mana, quantities, notes and encounter use
  in gameplay state. The sample sheet holds changes in memory and initializes
  state on mount by character ID. Persistence and reconciling state after a
  same-character edit or removal are ordinary editor tasks.
- Literal owners and explicit dynamic imports keep the ID unions inferred
  and the sheet selective. Adding an owner requires coordinating the
  collection, resolver, tests and applicable syntax adapter. Nested exceptions
  such as suits and upgrades require particular care. A file omitted from
  both a collection and a registry can escape traversal. A future inventory
  comparison could catch that omission. Keep the current registration model.
- Preserve independent public fragments on rename. Name-derived paths,
  syntax-dependent excerpts and parallel numeric/prose values are the main
  maintenance risks. Compare both surfaces when editing. Passing lookup
  tests establishes reference integrity, not the meaning of every condition.

### Consolidated verification

- `node scripts/check-character-content.mjs` passed with 1,317 unique IDs.
  The 1,147 resolutions comprise 276 spell, ritual, technique and combat
  entries, 123 ancestry and theme entries, 388 class entries, 224 archetype
  entries and 136 equipment entries. The remaining 170 identify owners
  and suits. The suite checked six ancestry spell references, six class
  references, 66 distinct archetype references and the Dimensional Boots
  grant, plus action grouping, caching, equipment labels and Strike.
  Literal ID sets from `859fe14`, `45a42e9`, `cea9d94` and `48aa244`
  are subsets of the current set.
- Additional temporary probes checked 43 magic records for explicitly
  listed tradition names in their prose, all eight class mana schedules and
  spell-pick levels, 234 class repeat flags against “multiple times” and
  custom text/card resolution. No mismatch appeared in those checks.
  Permanent checks also compare subclass gates and upgrade restrictions
  to their displayed prerequisites. This was a targeted prose review.
- `node --experimental-strip-types scripts/search/check.mjs` passed.
  The complete 1,975 records across 24 categories matched the retained
  pre-Phase 8 serialization byte for byte and the Phase 6D SHA-256 above,
  including the newline. This preserves known excerpt issues too.
- Chrome visited 1,588 indexed destinations across player collections and
  surrounding rules, checking one exact ID outside inert content and
  expansion for accordion targets. This used successive hash visits,
  excluding monsters, hazards, optional rules, GM advice, building threats
  and encounters. At 320, 360, 375, 390, 768 and 1280 px, eight representative
  deep links and the sheet passed visibility and page-width checks.
  Strike showed Scimitar, one hand and 1/3/6 damage. Touch, Space, Enter,
  roll/reroll, mana, shared Fiend Form expenditure, reset, six item labels,
  gold and alignment passed. Additional checks covered filtering, simultaneous
  panels, global search, history and tooltip dismissal. No page errors.
  These browser checks were temporary, without a new pixel comparison.
- Strict lint and `npm run build -- --outDir /tmp/p9a/dist` passed including
  TypeScript. Only legacy Sass import warnings appeared in the build.
  No large chunks or new suppressions. Both Git whitespace checks passed.

### Cumulative production performance

Each pair compares a retained local build before that collection's migration
with Phase 9A. The sheet baseline predates Phase 2 and includes the Air pilot.
No verified pre-Phase 1 sheet timing or deployed mobile trace was available.
The figures are fresh measurements of existing artifacts. Baselines differ
by row, so deltas include intervening build changes and cannot be added.

Chrome 159, headless, 390 × 844 touch viewport, fresh context and disabled
cache per navigation, local HTTP/1.1 with gzip, 100 ms latency, 1.6 Mbps
down, 750 kbps up and 4× CPU slowdown. Three cold visits per build and
route, alternating build order. Readiness is the median time from navigation
to two animation frames after the route H1 or first sheet power appears.
This approximates initial display. It does not measure full interactivity.
Counts and gzip totals cover requested JavaScript files before opening
search. Each row shows baseline → current.

| Route | Retained build | JS requests | Gzip bytes | Ready ms | Change ms |
| --- | --- | ---: | ---: | ---: | ---: |
| Battle Spells | Before Air pilot | 15 → 36 | 112,388 → 134,348 | 1,283 → 1,695 | +412 |
| Fighting Styles | Before 4 | 14 → 25 | 94,957 → 103,009 | 1,300 → 1,485 | +185 |
| Ancestries | Before 5 | 15 → 35 | 97,333 → 107,837 | 1,254 → 1,598 | +344 |
| Theme Talents | Before 5 | 12 → 18 | 95,056 → 101,213 | 1,149 → 1,298 | +149 |
| Warrior | Before 6B | 17 → 23 | 95,127 → 99,113 | 1,368 → 1,472 | +104 |
| Magesmith | Before 6B | 17 → 22 | 97,098 → 101,245 | 1,301 → 1,422 | +121 |
| Summoner | Before 6C | 21 → 25 | 101,020 → 104,921 | 1,448 → 1,521 | +73 |
| Heroic Archetypes | Before 7 | 15 → 65 | 102,790 → 133,152 | 1,282 → 2,195 | +913 |
| Legendary Archetypes | Before 7 | 14 → 36 | 102,872 → 119,781 | 1,249 → 1,695 | +446 |
| Relics | Before 8 | 16 → 21 | 100,245 → 103,517 | 1,305 → 1,418 | +113 |
| Character Sheet | Before 2 | 11 → 23 | 97,542 → 116,468 | 1,202 → 1,582 | +380 |

Across all emitted JavaScript, the pre-Phase 2 build had 84 files and
619,251 gzip bytes. The current build has 248 files and 724,879 bytes.
Vesper requested only Strike, Skirmish, Air, Swordmage, shared training,
Cambion, weapons, groups and armor among the official content. No other
class, tradition, archetype, relic category or search data loaded.

Heroic increased by 71% with 50 additional JS requests. Its three current
runs took 2,165–2,197 ms versus 1,265–1,316 ms. Legendary increased by 36%
with 22 additional requests, taking 1,663–1,695 ms versus 1,229–1,262 ms.
Battle Spells transferred slightly more JS than Heroic yet displayed
500 ms earlier. The request count merits investigation, though this test
cannot isolate network scheduling from rendering and bundle changes.
HTTP/1.1 can exaggerate request costs compared with multiplexed delivery.

**Recommendation.** Prioritize a throttled trace of Heroic and Legendary
over the production protocol before considering any grouping experiment.
If request queuing remains significant, compare fewer requests against the
cost to a sheet loading one archetype. Require separate approval for changes.
Keep current interactions and loading intact.

### Phase 9A review checkpoint

Phase 9A recorded 23 open items, including five new findings. The
[content checklist](content-review.md) tracks the decisions from Phase 9B.

## Phase 9B verification

On 2026-12-20 the owner’s published edits were checked against CR-01 through
CR-23. The metadata and search changes preserve the owner’s wording.

- Summoner Multiclass sets `subclassFeatureLevel` to 1 at level 5 and 3
  at level 7. `excludeSubclassTheme` on the initial selection preserves
  original theme eligibility. Subclass magic and Summons Enhancement remain.
- Occultist Multiclass grants `class.occultist.weakening-curse` at level 7.
  The character suite now resolves 67 distinct external archetype references.
- Greater Gauntlets of Giant Strength keeps its official ID and full explicit
  `anchor` of `other-items/greater-gauntlets-of-giants-strength`. The book
  and search use this same path, including the nested `/giant-form` suffix.
- The search adapters keep Vanguard prose on Mech Suit, separate all 15
  multiclass introductions from their level lists and reserve the constructed
  price for the five applicable weapon types. The Weapons rule is unchanged.

### Search baseline for owner review

The Phase 9A serialization matched the Phase 6D digest above. Comparing
every field against it found 38 changed records and 1,937 unchanged.
All 1,975 IDs, categories, positions and destinations match. Changes cover
the owner’s text (including Keen Weapon and the revised Revealing Dust
triggers), the Gauntlets name, normalized name and Giant Form parent, and
CR-10, CR-11, CR-18 and CR-24. Twelve multiclass joins changed. The Ranger and
Occultist records also include owner edits.

After the owner confirmed CR-16, the migration checkpoint command produced
the following Phase 9B candidate SHA-256 including the final newline
`2986f9c5d8934d8777b80905b5d52ccd74275a2f3de493dc2cbab144150ea28e`.
The comparisons and checks below preceded that final wording edit.

### Checks and sign-off

Both permanent suites, strict lint, TypeScript, Vite and Git whitespace
checks passed. All 1,317 official IDs matched the approved tree and 1,147
entries resolved. Only legacy Sass import deprecations appeared in the build.
Chrome checked the initial 36 changed destinations, search navigation for the
Gauntlets, Giant Form and Stalker Mode, and the published weapon pricing.
At 320, 360, 375, 390, 768 and 1280 px the Gauntlets paths, Summoner
Multiclass and Vesper passed. Sheet checks included configured Strike
damage, roll and reroll, mana, cross-tab encounter use and reset, item
labels, gold and alignment. The initial build matched the browser-tested files.

The follow-up index comparison verified exactly three changes from the
initial Phase 9B candidate. Elementals and Angels each gained a space after
the subclass description in search (CR-24). Revealing Dust reflects the
owner’s revised object clause. All five Summoner subclass joins now have
regression coverage. The owner confirmed CR-16 complete on 2026-12-20, closing
all 24 findings. No performance or editor work was undertaken.

## Phase 9C assessment

**Retain the current loading architecture.** The shared definitions remain
suitable for a guided Hero Editor. No performance or architectural change
is required before resuming after owner approval. The audit left application
code, content, bundling and tests unchanged.

### Content baseline and verification

Commit `dc6cf63` was the Phase 9C review baseline. The complete serialized
index has 1,975 entries in 24 categories. Two runs of the migration
checkpoint command matched byte for byte. SHA-256 including the newline
is `2765c4ecf626e0cf38665cc1640f65e000289319705113765d8bd38d549befc4`.
All 1,317 official IDs match the parent commit. The retained Phase 9B file
with its final Revealing Dust row restored matched the recorded Phase 9B
digest. Twelve records changed, with no additions or removals. Only the
Paladin row changed search identity and destination.

- Long Term Project shows 3/2/1 countdown progress on success/partial
  success/failure with no complications or consequences. It is a general
  rule, with no learned power. Chrome and search confirmed the new text.
- Blessed Aegis, Bloodlust Performance and both revised Arcane Turret
  effects use “next turn ends”. Floating Shield and Infuse Armor use
  “end of your next turn”. These timings reached the rulebook, resolver
  and index. The latter two retain different phrasing.
- All 17 spell creature supplements matched their resolved definitions and
  rendered Guard and Spirit. Fourteen now show double ST, including Summon
  Undead which already used it. Search locates the spells but its JSX
  field list omits creature defenses. It indexes neither the old nor the
  new formulas. Follow the result to see the stat block.

**Findings at the time of review, resolved in the follow-up below**

1. [Cleansing Touch](../../../src/content/classes/paladin.tsx) retains
   `class.paladin.purifying-touch`, tier 2 and the same effect. The title
   generates a new search ID and `/classes/paladin#talents/cleansing-touch`.
   Chrome confirmed that `#talents/purifying-touch` has no target and leaves
   the talent closed. Preserve the historical fragment explicitly in the
   renderer and search if restoring shared links. The Divine theme talent
   Purifying Touch has a separate ID and destination.
2. [Grace of the Heavens](../../../src/content/archetypes/archangel.tsx) is a
   level 8 Encounter Maneuver in the card, book, search and resolver.
   The parent commit labeled it Action and separately permitted free
   movement. The revised effect omits movement but the record retains
   `freeActions: ["combat.move"]`. Reconcile that grant before consuming
   it in the editor. The existing test verifies the reference resolves.
3. [Animate Shadow](../../../src/content/spells/shadow.tsx),
   [Illusionary Creature](../../../src/content/spells/illusion.tsx) and the
   conditional Death Wraith in [Word of Death](../../../src/content/spells/death.tsx)
   still show Guard 10 + PB and Spirit 8 + PB. Each lists PB as double ST.
   Confirm whether these should use the explicit ST notation as well.
4. Chaotic Whimsy says “an ecounter” and Seraph’s Grace says “a encounter”.
   Both appear in search. The historical class and archetype inventories
   still list the old Paladin name and Archangel action label.

Both permanent suites, zero-warning lint, TypeScript, Vite production build
and Git whitespace checks passed. The build emitted only existing Sass
import deprecations. Temporary checks covered the revised power resolutions,
published targets, the legacy Paladin URL and global search navigation to
Cleansing Touch, Grace of the Heavens, Long Term Project and Summon Air
Elemental. Permanent suites alone did not detect the lost fragment or the
stale free movement grant.

### HTTP/2 production comparison

Retained pre-Phase 7 archetypes and pre-Air-pilot spells were served
alongside the current production build on local TLS HTTP/2 with precompressed
gzip assets. Chrome 159 used one verified HTTP/2 session for all JS per
visit. Each route had nine cold visits per build, rotating route and build
order, with fresh contexts, disabled cache, no-store, 390 × 844 mobile
viewport, 100 ms latency, 1.6 Mbps down, 750 kbps up and 4× CPU slowdown.
Readiness measures navigation through two animation frames after the filter
and a collection accordion appear. This is a local display proxy. It differs
from the Phase 9A heading probe and does not measure deployed CDN behavior.

Pairs show retained → current. Times are medians in milliseconds.
Gzip bytes sum actual encoded JavaScript bodies before global search,
excluding protocol headers. Filtering measures a local input event through
two frames for Ambusher, Archangel or Fireball, followed by clearing the
field. Each run checked narrowing and restoration of the list.

| Route | JS requests | Gzip bytes | Ready | Change | Filter | Clear |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Heroic Archetypes | 15 → 65 | 102,790 → 133,252 | 1,143 → 1,450 | +307 | 26.7 → 25.1 | 33.6 → 33.5 |
| Legendary Archetypes | 14 → 36 | 102,872 → 119,807 | 1,116 → 1,227 | +111 | 28.0 → 26.2 | 33.4 → 33.4 |
| Battle Spells | 15 → 36 | 112,388 → 134,340 | 1,191 → 1,365 | +173 | 28.9 → 27.7 | 32.4 → 33.0 |

Changes are calculated before rounding. Excluding the initial app script,
Resource Timing showed the following scheduling behavior. Dispatch spans
the first to last request start. Fetch spans first resource initiation
through last response end. The tail runs from there to readiness.

| Route | Peak concurrent JS | Dispatch ms | Fetch ms | Tail ms |
| --- | ---: | ---: | ---: | ---: |
| Heroic | 14 → 64 | 3.6 → 10.5 | 354 → 639 | 54 → 67 |
| Legendary | 13 → 35 | 3.3 → 6.3 | 348 → 444 | 33 → 37 |
| Battle Spells | 14 → 35 | 3.4 → 6.6 | 420 → 583 | 39 → 37 |

Heroic’s increase is repeatable (1,138–1,212 ms before and 1,442–1,464 ms
now). Its 64 follow-up requests overlapped. The median of each run’s
longest initiation-to-request delay stayed below 1 ms across all groups.
The extra 30,462 gzip bytes alone represent about 152 ms at the configured
throughput. The remaining difference cannot be attributed solely to request
count. Heroic displayed about 86 ms later than current Battle Spells with
similar payloads. Filtering showed no measurable regression.

The extra cold-load time is real, but there is little serial queuing and
no evidence that more preloads would help. Keep the existing chunks and
individual owner imports. Revisit only if deployed traces show material
queuing or a user-visible delay. Any future experiment should compare the
full collection and a sheet loading a single owner before approval.

## Localized corrections

All approved Phase 9C findings are resolved. No editor work, loading
changes or bundling changes were made.

- Cleansing Touch retains `class.paladin.purifying-touch`. Its explicit
  `talents/purifying-touch` anchor restores the original public destination
  and search ID `classTalent:/classes/paladin#talents/purifying-touch`.
  The Paladin route redirects `#talents/cleansing-touch` with history
  replacement. Keep the anchor stable across display-name edits. See the
  [class authoring guide](../../../scripts/search/README.md#shared-classes).
- Grace of the Heavens remains an Encounter Maneuver with the same effect.
  The obsolete free Move reference was removed. Other features still
  reference Move, so the distinct external reference count remains 67.
- Animate Shadow, Illusionary Creature and the Death Wraith now use double
  ST in the defense formulas. Their PB already equaled double ST. Only
  the two approved encounter wording corrections changed published prose.

The full index retains 1,975 records across 24 categories. Four records
differ from the Phase 9C review baseline. The Paladin record changed only
its ID and URL. The Gnome, Chaotic Whimsy and Seraph’s Grace records
changed only their mechanics text. The SHA-256 including the newline is
`7c908a0e1a3b251fcbf17ba08a0b42e3b3e7436832a891778b9814d96ca55eb4`.

Permanent character and search suites passed, including a simulated talent
rename. Chrome verified both URLs, scrolling, keyboard and touch toggles at
320, 360, 375, 390, 768 and 1280 px, plus search navigation, the corrected
entries and neighboring talents. Strict lint, TypeScript, Vite and Git
whitespace checks passed. Only legacy Sass import warnings remain.
