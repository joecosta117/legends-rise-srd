# Legends Rise shared content handoff

Read `AGENTS.md` and inspect the working tree first. The published SRD is
Legends Rise 1.5 (Action + Maneuver). Preserve its mechanics, wording, order,
links, tooltips, public routes and approved UI. Report discrepancies to the
owner. Do not commit, push or deploy without instruction.

## Status through Phase 8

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
  [search authoring](../scripts/search/README.md) for supported syntax.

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

Stop after Phase 8 for owner review. Defer the final architecture review,
content cleanup and Hero Editor until explicitly requested.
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

Read `src/content/classes/types.ts` and the [class authoring guide](../scripts/search/README.md#shared-classes).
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
- Swordmage suggests Hit and Run for Skirmish. The five published techniques
  contain no such entry. Preserve the suggestion pending owner review.
  Stalker Mode retains the following Vanguard introduction in search only.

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
  No ID was inferred for the unpublished Disrupting Curse. See the
  [reference notes](archetype-inventory.md#published-references-for-owner-review).
- Legendary Hero's hit points depend on the chosen branch. Other personal
  choices include draconic energy, elemental realm and mutation. The
  player controls the legendary sacrifice decision. The raw text preserves
  narrative decisions, conditions and alterations to referenced powers.
  See the [authoring guide](../scripts/search/README.md#shared-archetypes).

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
[shared sources](../src/content/equipment/) own 121 ordered records and 15
nested cards. See [authoring](../scripts/search/README.md#shared-equipment).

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

The [equipment resolver](../src/character/equipment.ts) imports by source.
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
