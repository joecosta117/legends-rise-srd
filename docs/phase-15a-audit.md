# Phase 15A · GM encounter content audit and migration proposal

**Recommendation** — Move the two catalogs into typed, readonly content modules, one source family at a time. Keep the published Bestiary and compact statblocks. Change their input from prebuilt components to definitions shared with future tools. Migrate universal search in the same batches. No gameplay or interface changes are necessary for 15A.

[Complete inventory](phase-15a-inventory.md) · [Monster page](../src/pages/Monsters/index.tsx) · [Hazard page](../src/pages/Hazards/index.tsx) · [Building Encounters](../src/pages/EncounterDesign/index.tsx)

## Catalog baseline after approved corrections

The audit read all 14 monster arrays and HazardList in source order. A temporary TypeScript pass recorded the authored props and inline element trees without mounting React or reading HTML. Counts exclude commented examples. I compared the public rows against the repository's independent TypeScript search extractor. The inventory links each entry to its source and records every public destination, stat line, strike, trait and ability name, including the six extra blocks.

| Population | Entries | Tier 1 / 2 / 3 | Minion / Minor / Standard / Major / Boss |
| --- | ---: | --- | --- |
| Public monsters | 240 | 118 / 75 / 47 | 17 / 12 / 107 / 53 / 51 |
| Public hazards | 16 | 8 / 6 / 2 | 0 / 0 / 13 / 3 / 0 |
| Additional monsters | 6 | 4 / 2 / 0 | 5 / 1 / 0 / 0 / 0 |

The 256 public entries yield 262 statblocks. The two introductory examples, mounts, player summons, companions and spell supplements are separate consumers of shared components. Keep them out of the catalogs and preserve their existing props.

### Classification and statistics

- Each monster row has literal name, string tier, threat, role, type, description, tactics and a JSX statBlock. One tactics field is plain text and 239 are JSX. Hazard rows omit role, type and tactics. Both can add secondaryMonster. Neither library declares persistent entry IDs.
- Public roles are Bruiser 65, Disabler 56, Skirmisher 34, Tank 27, Artillery 25 and Support 16. All 17 minions have an empty outer role. Inner roles may be absent or empty.
- The 14 type filters match Humanoid 40, Dragon 37, Elemental 23, Fiend 23, Undead 23, Monstrosity 20, Giant 15, Aberration 14, Beast 14, Construct 13, Faerie 13, Angel 11, Plant 10 and Ooze 3. Counts overlap. Nineteen entries have two types across seven combinations. File names are organizational, e.g. demons contains Fiends. The inner type adds size, including “Small or Medium”.
- All 246 monster blocks have numeric strings for `hp`, `guard`, `spirit` and `pb`. [Monster](../src/components/Monster/index.tsx) displays these four and derives shaken as floor of half numeric HP for non-summons. Monster PB happens to be 2/4/6 by tier. Retain the authored value. Hazard PB already derives from [hazardProficiency](../src/components/Hazard/proficiency.ts).
- Of 240 primary monsters, 102 specify speeds, 124 vision, 148 resistances and 103 weaknesses. Across all 246, those counts are 103, 126, 151 and 105. Vision includes night (122) and blind at one or three zones (4). The reading guide assumes land 1. Explicit land 0 matters. Preserve multiple travel modes, climb, swim, burrow, flight and four linked phasing expressions. Resistances include conditional choices such as “chosen element (except physical)”.
- There are 235 primary melee lines and 73 ranged lines, plus six additional melee lines. Iron Hound, Flame Drake, Frost Drake, Poison Drake and Ancient Swamp Dragon have neither basic line. Named attacks remain separate. Nascent Elder God has a birth-only strike. Elemental Minion and Greater Elemental Minion have type-dependent strike text without the usual explicit ranged distance. Never fill missing values from a typical monster.

### Ability inventory

Counts are individual records. Parentheses count records with a defense field.

| Population | Passive traits | Actions | Maneuvers | Free actions | Reactions | Boss actions |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Primary monsters | 240 | 326 (309) | 99 (24) | 0 | 51 (5) | 153 (75) |
| Additional monsters | 1 | 2 (2) | 0 | 0 | 0 | 0 |
| Hazards | 3 | 16 (15) | 0 | 0 | 0 | 0 |

- Across 647 active records, 430 declare Guard or Spirit. A defense can exist without damage. Attacks also occur in prose, e.g. Void Seer's eight Eye Ray choices and Wraith Minion's Vengeful Death trait. Aberrant Cultist's Summon Tentacle is a Guard attack. Its name alone would suggest the wrong behavior.
- All 51 bosses have three ordered boss actions with rounds 1, 3 and 5. All 51 reactions have triggers. There are six requirements, 65 durations, 75 critical fields and 40 partial fields. The latter display as **Failure**. No explicit frequency, failure, partialOrLower, basic flag or free action is populated. Recharge occurs in 99 keyword fields. Preserve order and spelling.
- Major Monster (53), Boss Monster (51) and Major Hazard (3) each repeat identical visible text within their group. Share each exact passage once with an explicit reference at its original position. Compare rich markup before deduplicating other similarly named traits.
- Rich fields include targets, descriptions, triggers, effects and outcomes. The two lists inside Eye Ray and Pixie Dust, italic emphasis, 895 authored Link elements to 25 destinations, 58 tooltip elements and 24 Modifier elements need structural parity. Keep generated keyword links to `/abilities-and-keywords#keywords` and string processing by ModifierText too.

### Hazard behavior and embedded creatures

[HazardList](../src/pages/Hazards/hazardList.tsx) contains 13 standard d4 and three major d8 countdowns. All have a separate typed-damage consequence for failed or partially successful skill rolls and one action. The guide rules out basic actions, maneuvers and reactions. Major hazards carry an explicit two-turn and half-damage trait. Consequence, action damage and remaining countdown are separate concepts.

| Hazard | Distinction to preserve |
| --- | --- |
| Siphoning Spirits | Variable target count within one zone, hindered |
| Storm Altar | Compare the same roll to a second Guard once |
| Astral Rift | Removal, return location and different critical duration |
| Temporal Flux | Dazed duration changes on critical |
| Doom Chimes | No damage field on attack, critical adds prone |
| Bloodsoaked Ground | Major, multi-target seizure |
| Restless Tomb | No attack, up to four summoned per use, five active per source, disappear when overcome |
| Carnivorous Vines | Guard, seized, no keywords |
| Sporespawn Fungus | Guard, hindered, no keywords |
| Howling Tree | Dazed until overcome |
| Cursed Idol | Major, ranged, hindered until overcome |
| Eldritch Obelisk | Major, ranged, dazed until overcome |
| Blasphemous Tome | Ongoing unholy damage |
| Clockwork Turret | Up to two targets, no success field |
| Raging Fire | Ongoing fire damage, no keywords |
| Doom Eclipse | Variable enemy count within three zones |

| Owner | Additional block | Important distinction |
| --- | --- | --- |
| Flesh Golem | Detached Limb | Minor Bruiser with its own turn |
| Medusa | Animated Statue | Four animated victims |
| Alpha Werewolf | Lesser Werewolf | Four appear together |
| Necro Ooze | Necro Slime | Splitting, creation and consumption have distinct limits and effects |
| Rot Woodlord | Rot Spawn Minion | Group strike rider, distinct from Rot Spawn |
| Restless Tomb | Ghostly Warrior | Monster owned by a hazard |

These are sibling blocks under the same accordion. None has a standalone destination. Other prose references public creatures, including Voidlings, Angel High Guards, Horned and Winged Demons, elemental and undead minions, Dryad and Awakened Tree. Preserve the prose. Add explicit definition references for confirmed relationships when needed. Never infer links from matching names, pluralization or a word like “summon”.

## Existing interfaces and dependencies

[Bestiary](../src/components/Bestiary/index.tsx) owns controlled CollectionSearch, Dropdown filters, counts, reset, empty state, sort buttons and Pagination. Local search trims and lowercases a name substring. Filters apply immediately and combine with AND. Tier compares a prefixed string, role and threat match exactly, and type uses substring inclusion. Hazard threat options are Standard and Major. [useSortedEntries](../src/utils/useSortedEntries.ts) sorts a copy by locale name or tier with ascending name ties. Default is name ascending. Results page in twenties. Reset clears search and filters and returns to page one while preserving sort.

Both pages supply a render callback with lazy, neutral PowerAccordion panels. They omit Standard in subtitles, show descriptions, include monster tactics, and clone the block with its heading hidden only for an exact name match. An extra block retains its heading. [StatBlock](../src/components/Monster/StatBlock.tsx) renders the grid's surrounding frame, traits and compact action groups, icons, keyword and recharge treatment, outcome labels and boss guidance. Keep that presentation. Reuse Bestiary in 15B with a selection action outside the accordion button. Isolate routing in a thin wrapper or optional navigation input so two catalogs in a builder never compete for the same hash. Keep a single implementation of filtering, sorting and paging.

### Public identity and universal search

1. Preserve `/monsters`, `/hazards`, both `#rules` headings and `#rules/reading-monster-entries` and `#rules/reading-hazard-entries` on their respective routes. The Building Monsters page links to both collections. The inventory records all public hashes. Current [collectionId](../src/utils/collectionId.ts) lowercases and replaces literal spaces with hyphens. No duplicate public fragments within either route.
2. Give each definition a permanent literal ID such as `monster.air-elemental` or `hazard.restless-tomb` and store the existing fragment as literal `anchor`. Seed once, independent of family, future display names and ordering. Use owner-scoped child IDs such as `hazard.restless-tomb.ghostly-warrior` and permanent local ability and trait IDs. Never use an array index or inner name as identity.
3. Use the same anchor for Bestiary target lookup, accordion DOM ID and search destination. Keep [useCollectionTarget](../src/utils/useCollectionTarget.ts) normalization, location key handling, selective clearing of incompatible criteria, page selection, lazy opening and scrolling. Keep search IDs like `monster:air-elemental` by passing the fragment without a path override to the current add function. Retain old anchors through renames. Resolve child links to the parent.
4. [extract.ts](../scripts/search/extract.ts) requires MonsterList spreads through specific relative imports. [equipment.ts](../scripts/search/equipment.ts) expects HazardList and literal Hazard JSX. Both use [syntax.ts](../scripts/search/syntax.ts) on primary and secondary blocks. Monster tactics are outside that extraction. Hazards prepend countdown, derived PB and consequence. Move these readers to a focused bestiary adapter in the existing build pipeline. Read explicit fields in published order, resolve shared passages, exclude internal IDs and preserve keyword sets, excerpt text, metadata, result order and parent ownership. Keep ruleEntries reading the introductory pages. Preserve plugin invalidation and lazy virtual modules. No second hand-maintained index.

## Proposed architecture

Follow [content authoring](content-authoring.md), [abilities.ts](../src/content/abilities.ts) and [companions.ts](../src/content/companions.ts). Use statically readable, ordered arrays with `as const satisfies readonly …[]`. Keep authored JSX for rich leaves only. No React component instance should contain the only copy of a statblock or mechanical field.

| Proposed location | Responsibility |
| --- | --- |
| `src/content/bestiary/types.ts` | Shared readonly types, tier and classification unions, definition and entry shapes |
| `src/content/bestiary/traits.tsx` | Exact shared passages with explicit keys |
| `src/content/bestiary/monsters/<family>.tsx` | Existing 14 groups, preserving current file stems, order and owner-local additional blocks |
| `src/content/bestiary/monsters/index.ts` and `hazards.tsx` | Separate ordered public arrays. Keep imports independent so loading hazards never imports all monsters |
| `src/components/Bestiary/` | Existing browsing controls, shared entry panel and small mappings into Monster, Hazard and StatBlock |
| `scripts/search/bestiary.ts` | Build-only source adapter for both categories |
| Future `src/encounters/` | Definition lookup by ID, validation of custom input, encounter plans and runner state in separate modules as each phase needs them |

### Definition contract

- A public entry contains anchor, description, one primary definition, monster tactics where applicable and an ordered list of zero or more additional monster definitions. Define name, ID, kind, tier and threat once on the definition. The corrected dragon needs no heading override. A lightweight projection supplies Bestiary with name, string tier, threat, role, joined type and anchor. Derive it from the definitions once per catalog. No separate metadata file.
- Monster definitions carry numeric tier 1–3, HP, `guard`, `spirit` and PB, size text and ordered creature type tags. Use a discriminated union for roleless Minion versus Minor, Standard, Major or Boss with a role. Keep optional movement, vision, resistance and weakness text with rich movement where needed. Use optional melee and ranged strike records with amount, damage type and optional zone range for regular cases, or an exclusive authored-text variant for exceptions. Generate the existing line from one representation. Keep conditional prose intact.
- Hazard definitions constrain threat to Standard or Major, store countdown die and consequence independently, and supply one action plus optional traits. Preserve the literal die as the initial value and derive PB through the existing helper. Validate official die and threat pairings. Never derive consequences from attack damage or the creation table.
- Give traits an ID, name and rich description or a shared reference. Retain ordered ability groups matching StatBlock. Use the group as the sole source of action type. Reuse the applicable [AbilityContent](../src/content/abilities.ts) fields, including keywords, trigger, requirement, target, duration, defense, damage, effect, frequency and outcomes. Narrow defense to Guard or Spirit where present. Require round 1, 3 or 5 on boss entries. Support Boss Action locally without adding it to player choices. Keep trait, action and strike IDs stable through reordering.
- Use [outcomeFields](../src/components/AbilityCard/fields.ts) for non-cast labels after parity tests. Supply the same fields to AbilityCard when a full card is needed. Preserve StatBlock's compact groups on public pages. Accept readonly arrays at the component boundary or map to the existing prop types. Keep string and JSX handling, heading suppression and special boss instructions. Avoid a second authoring format for runner cards.
- For 15D, validate versioned custom JSON at load and import. Use generated IDs in a separate custom namespace, plain text for rich leaves and the same numeric fields and ordered groups. Normalize to the shared read model. Never serialize JSX, accept executable markup or mutate official definitions. Cloning gives a new ID. Keep private records outside public search. Resolve missing IDs explicitly and keep unresolved plans recoverable.

### Future consumers and rules boundary

**15B** stores party size and tier, definition references, counts, grouping and optional objective or notes. Keep budget policy in one future pure rules module. The [encounter rules](../src/pages/EncounterDesign/index.tsx) use same-tier adversaries. No CR, XP or fixed per-monster budget property is needed.

| Threat | Adversaries | Consequences for future tools |
| --- | --- | --- |
| Minion | One per 4 / 5 / 6 at party tier 1 / 2 / 3 | Monster only. Distinguish purchased groups from individual bodies and same-type turn groups |
| Minor | ½ each | Pair two for one adversary and one shared turn |
| Standard | 1 | Monster or hazard |
| Major | 2 | Monster or hazard, two nonconsecutive turns and half damage on failed attacks |
| Boss | 6 | Monster only, two nonconsecutive turns and half damage on failed attacks. Round powers are separate from turns |

Easy spans half the hero count up to but excluding equality. Medium equals the count. Hard exceeds it up to twice the count, with explicit latitude for a climactic battle. Flag tier mismatches as outside the guidelines. Summons from threat abilities add no separate budget, even when their definition also exists as a selectable public monster. Party adjustments belong on a particular encounter. For two or three heroes the guide removes half or a quarter of boss HP respectively. Four to five is the baseline. Six to seven adds a third and a third turn, eight or more doubles HP and gives a fourth turn. Extra lackeys are an alternative for larger parties. Preserve the distinction between planned allies and in-play summons. Safe-rest guidance, combat objectives and skill encounter progress dice do not change these base values.

**15C** resolves a plan into independently keyed instances. Keep a reference to the definition, optional source instance and group ID, per-instance overrides, current HP or remaining countdown, manual shaken and other conditions, notes, recharge and usage marks keyed by ability ID. Track round, turn slots and optional objective counters separately. Two identical monsters must never share wounds or recharge. Minions need individual shaken/dead state, the choice of action or maneuver, same-zone group strikes and manual overkill. Allow the GM to record boss turns, direct damage to end effects, summons, caps and removal without scripting them. Keep zone choice, targeting, outcomes, damage, countdown changes and victory decisions manual. For saved encounters record a schema version and custom revision or snapshot so an edit cannot silently rewrite an active fight.

**Dice and publication** — Reuse [dice.ts](../src/pages/CharacterSheet/dice.ts) for PB, fortune and misfortune cancellation, d20 rolls, formula and breakdown. Use strike presence and explicit defense for ordinary attack affordances. Review prose-only attacks individually using the existing AttackEffect pattern. Never infer rolls from damage, names or rendered text. Keep hero-point rerolls and hero-specific adjustments out of GM defaults. Countdown tracking and variable target dice are separate from d20 resolution.

Extract only the reusable parts of [abilityMessage](../src/pages/CharacterSheet/abilityMessage.ts) and [useRollSharing](../src/pages/CharacterSheet/beyond20.ts) when the runner needs them. Project authored nodes to labeled fields before transport. Keep tooltip labels, modifiers, links as text, detection, local fallback, literal escaping, card and text modes and publication of the actual roll result. Avoid importing the entire hero feature graph. The current hook has a hero fallback name, a Hero Point suffix, a stored hero preference and public whisper value 0. Give GM sharing a separate explicit opt-in and speaker. Never publish hidden tactics, state or notes by default.

## Suggested batches and estimate

Estimates are focused engineering days for one developer, assuming a one-off source transformation with manual review, unchanged rules and reuse of existing controls. Review wait time and phases 15B–D are excluded.

| Batch | Scope | Days |
| --- | --- | ---: |
| 1 | Capture independent baseline, types, renderer mappings, search compatibility and test harness | 2–3 |
| 2 | Pilot beasts and oozes, 15 monsters plus one child. Exercise sorting, bosses and nested blocks | 1–2 |
| 3 | All 16 hazards plus Ghostly Warrior. Verify countdown, PB, consequence and parent search | 1 |
| 4 | Angels, constructs, faeries, giants and plants, 59 monsters plus two children | 2–3 |
| 5 | Humanoids, demons and undead, 83 monsters. Check roles, minions and cross-family references | 2–3 |
| 6 | Aberrations, dragons, elementals and monstrosities, 83 monsters plus two children. Review rich choices and exceptions | 3–4 |
| 7 | Remove temporary readers, validate all destinations, compare bundles, update authoring guide | 1–2 |

**Total 12–18 days.** Re-estimate after the pilot. During transition, keep a single ordered registration of sources. Let migrated families feed the legacy page shape through a temporary projection and teach search to read both shapes. Switch each family atomically and delete its old source at that point. Never maintain two editable copies. Keep the page lazy imports, lazy accordions and search chunks. Measure before adding a separate deferred loader. The approved corrections below precede the migration.

## Parity and permanent regression plan

1. Before moving content, record the old source independently of the new renderer. Capture ordered rows, presence versus omission, all props including hidden values, raw strings, rich node kind and order, link targets and labels, tooltip presets, modifier counts and lists. Export the current search rows separately. Compare canonical projections of old and new sources per batch with field-level differences. Normalize only approved representation changes such as numeric strings and resolved shared references. Never use scraped HTML as data.
2. Add a permanent bestiary check to `npm run check:content` alongside character and search checks. Keep a reviewed ID-to-anchor manifest, per-entry semantic digests and readable exception fixtures. Check unique IDs and destinations, resolvable references, valid tiers, roles and types, numeric stats, ordered groups and rounds, hazard dice, missing strikes and parent-only children. Require deliberate baseline updates for authorized content edits. Keep full transitional exports out of production.
3. Extend `scripts/search/check.mjs` to compare indexed names, routes, IDs, summaries, tags, keywords and mechanics, including child-only matches, derived hazard headings and both storm dragons. Verify no extra child hits or internal IDs. Keep the existing Air Elemental and Raging Fire tests. Exercise the Vite development watcher and production lazy search.
4. Use a browser regression script against the old and new builds. Compare text, links, icons, tooltips and accessible states for every expanded entry and capture representative screenshots. Test 320, 360, 375, 390, 768 and 1280 px. Cover keyboard and touch, simultaneous expansion, inert collapsed panels, pagination, all filters including dual types, sort ties, reset, no results, direct and repeated hashes, conflicting filters, back/forward and scrolling. Include examples, a mount and a player summon as shared-renderer controls.
5. Run strict lint, content checks, production build, existing companion checks and Git whitespace checks per batch. Compare route and search chunk sizes and first-load requests. Later extend sheet dice and sharing tests for GM speakers, opt-in, escaping and isolation of repeated instances. No calculator or runner is required to prove content parity.

## Designer rulings applied before migration

These corrections update the existing TSX and establish the new parity baseline. No definitions were relocated, no shared schema was implemented and no gameplay automation was added.

- **Editorial correction.** The [Ancient Storm Dragon](../src/pages/Monsters/AllMonsters/dragons.tsx#L1239) inner name now matches its outer name. The accordion supplies the heading, so the page suppresses the redundant inner heading. Adult Storm Dragon remains a separate creature. Both original fragments survive. Search now reads the correct inner name.
- **Hazard guidance.** The [creation table](../src/pages/BuildingMonsters/index.tsx#L725) now recommends 2, 4 and 6 consequence damage for tiers 1, 2 and 3. That equals PB. Double PB was too punishing because a partial success can advance the countdown and still inflict damage. All 16 published hazard values, attack damage recommendations and [skill encounter complications](../src/pages/EncounterDesign/index.tsx) remain unchanged. Future custom defaults can suggest PB while preserving authored consequences.
- **Terminology.** Removed both hazard-specific TN references from [Reading Hazard Entries](../src/pages/Hazards/index.tsx). The normal skill roll thresholds are 10–14 for partial success and 15+ for success. Neither the shared schema nor future editor should add a hazard TN or vary thresholds by tier.
- **Obsolete field cleanup.** A source and script reference check found 267 authored Might values and one optional Monster prop declaration. The renderer, search field allowlist and calculations did not consume them. Removed all 246 catalog values including secondary creatures, 17 spell summon values, three equipment mount values, one mount example value and the declaration.
- **Defense field cleanup.** Renamed Evasion (`evn`) to `guard` and Resolve (`res`) to `spirit` across Monster props, the renderer and all 268 explicit pairs. These comprise 240 public monsters, six additional creatures, 17 spell summons, three equipment mounts and two instructional examples. The four [companion profiles](../src/content/companions.ts) already used Guard and Spirit internally. Their reference formatter now uses those names too. Mount search extraction and spell supplement checks follow the new fields. The shared schema needs no legacy defense adapter.
- **Hazard and rolling rules.** The designer revised [Rolling Rules](../src/pages/RollingRules/index.tsx#L220) to refer to difficulty. [Skill Rules](../src/pages/SkillRules/index.tsx#L241) explains how difficulty adjusts the normal outcomes. No hazard-specific TN remains in types, definitions, rendering or search metadata. General roll rules and unrelated TN mechanics, including dispelling magical effects, remain intact.

## Designer-approved automatic damage

Both cases now use the existing Effect field. Neither has a separate damage field, defense or attack roll. Keep these effects in the shared content, reference, search and future runner exactly as authored. Do not infer a roll from the damage text or the owner's failed-attack trait. The existing StatBlock ability renderer needs no change.

- [Void Herald · Psychic Death Throes](../src/pages/Monsters/AllMonsters/aberrations.tsx#L1022) is a magical, range reaction. It triggers when the void herald sees an ally reduced to 0 HP within one zone. All **enemies** engaged to the triggering ally take 3 psychic damage. The effect specifies the affected enemies directly. The previous separate all-creatures target is gone.
- [Kraken · Constrict](../src/pages/Monsters/AllMonsters/monstrosities.tsx#L1794) is a maneuver targeting all creatures seized by the kraken’s tentacles. Each target takes 6 physical damage. A target holding their breath also loses 1d4 rounds of air. The separate Tentacle attack retains its Guard defense. The Serpentfolk Abomination's same-name Constrict is also a separate ability.

### Verification before migration

The comparison baseline includes the designer's edits to Rolling Rules and both automatic effects. All 256 entries and six additional blocks matched after mapping the two defense keys. The complete generated search index matched byte for byte across 1,975 entries, including destinations and mechanics. No character save fields changed. The statblock names are presentation inputs, and calculated companion profiles remain derived from hero choices.

Production browser checks covered both storm dragons, both automatic effects, the Restless Tomb's Ghostly Warrior, hazard guidance and the creation table at 320, 360, 375, 390, 768 and 1280 px. Companion sheet checks passed at the same widths. Printable sheet tests passed for martial, caster, summoner and stress fixtures. Strict lint, TypeScript and the production build passed with only the existing Sass import deprecations during build.

## Future tool decisions

- Before 15B, decide how to handle incomplete groups, fractional boss HP, below-half or mixed-tier rosters and adjusted solo bosses outside the normal range. Keep these decisions out of content records.
- Before 15C, confirm GM speaker and disclosure preferences, including whether private rolls are needed. Keep local play independent.
