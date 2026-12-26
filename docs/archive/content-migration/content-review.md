# Legends Rise 1.5 content review

> **Historical record.** See the [current developer guides](../../README.md) for today’s workflow.

This is the running checklist for the post-migration cleanup pass. It covers
findings recorded through Phase 9B, including the [class inventory](class-inventory.md#known-issues-carried-forward-from-phase-6b),
[archetype inventory](archetype-inventory.md#published-references-for-owner-review),
[handoff](shared-content-handoff.md) and [search authoring notes](../../../scripts/search/README.md#shared-archetypes).
The additional cross-checks below distinguish questions about intent from
confirmed wording and indexing defects. A suggested edit is not approval.

During each remaining phase, add new findings here before sign-off. Reuse
the issue number when another source shows the same problem. Include the
phase, category, feature, source, public route, current text, discrepancy,
decision type and proposed correction when known. Preserve the published
rules and serialized search baseline during migration. After owner review,
check an item only when its resolution has been verified or the owner has
decided to retain the wording. Record the decision and date under the item.

**Phase 9B · 2026-12-20** — All 24 findings are complete.
The original descriptions below document the findings before
cleanup. The dated notes record the actual decisions.

## Game design decisions

- [x] **CR-01 · Classes and fighting styles · Swordmage — Fighting Style** (Phase 6B)

  **2026-12-20 · Verified** — Double Charge is the suggested Skirmish technique. No fixed pick was added.

  [Swordmage](../../../src/content/classes/swordmage.tsx) · `/classes/swordmage#details/fighting-style`

  [Skirmish](../../../src/content/styles/skirmish.tsx) · `/fighting-styles#skirmish`

  The suggestion says “skirmish fighting style and hit and run technique.”
  Hit and Run disappeared in commit `186799e`. Double Charge already existed
  before that change and has different mechanics. Choose which published
  technique to recommend, or remove the technique suggestion. This affects
  the example only. The actual style choice remains open.

- [x] **CR-02 · Heroic archetypes · Summoner Multiclass — subclass progression** (Phase 7 cross-check)

  **2026-12-20 · Verified** — The level 5 list grants first-level subclass features. The level 7 list grants Summons Enhancement and the third-level subclass feature. Both levels are explicit in metadata.

  [Summoner Multiclass](../../../src/content/archetypes/summoner-multiclass.tsx) · `/heroic-archetypes#summoner-multiclass`

  [Summoner](../../../src/content/classes/summoner.tsx) · `/classes/summoner#details/summons-enhancement` · `/classes/summoner#details/elementals/elemental-burst`

  At level 5 the list says “but only you gain the subclass’s 1st-level
  features.” At level 7 it grants Summons Enhancement, whose entire instruction
  is “You gain a feature depending on your subclass.” Each subclass has a
  3rd-level feature. Confirm whether the first-level limit applies only at
  acquisition and whether the level 7 grant unlocks that later feature.
  Clarify both sentences together after the decision.

- [x] **CR-03 · Heroic archetypes · Summoner Multiclass — theme eligibility** (Phase 7 cross-check)

  **2026-12-20 · Verified** — The original theme remains the sole basis for eligibility. The level 5 list excludes the subclass theme while retaining subclass magic.

  [Multiclassing rules](../../../src/pages/HeroicArchetypes/index.tsx) · `/heroic-archetypes#rules/heroic-archetype-rules/multiclassing`

  [Summoner Multiclass](../../../src/content/archetypes/summoner-multiclass.tsx) · `/heroic-archetypes#summoner-multiclass`

  [Summoner alignments](../../../src/content/classes/summoner.tsx) · `/classes/summoner#details/elementals/elemental-alignment`

  The general rule says “Your theme doesn’t change.” The archetype grants
  first-level subclass features, which include a theme such as “Theme: Nature.”
  Confirm whether the alignment's theme is ignored for theme talent eligibility
  or grants additional access. Keep the subclass tradition and summon benefits
  separate from this question.

- [x] **CR-19 · Classes and battle spells · Cleric Magic — suggested Holy spell** (Phase 9A)

  **2026-12-20 · Verified** — The suggestion uses Sacred Fire and Boon. No grant was added.

  [Cleric](../../../src/content/classes/cleric.tsx) · `/classes/cleric#details/cleric-magic`

  [Holy](../../../src/content/spells/holy.tsx) · `/battle-spells#holy`

  The suggestion pairs “sacred bolt and boon”. No Sacred Bolt is published.
  The two tier 0 choices are Blessed Aegis and Sacred Fire. Confirm which
  spell to recommend. Leave the choice open and do not infer a grant.

## Editorial corrections

- [x] **CR-04 · Heroic archetypes · Occultist Multiclass — renamed level 7 grant** (Phase 7)

  **2026-12-20 · Verified** — The level 7 grant resolves to `class.occultist.weakening-curse`.

  [Occultist Multiclass](../../../src/content/archetypes/occultist-multiclass.tsx) · `/heroic-archetypes#occultist-multiclass`

  [Occultist](../../../src/content/classes/occultist.tsx) · `/classes/occultist#details/weakening-curse`

  “You gain the occultist’s disrupting curse feature.” Commit `5ccb174`
  renamed the class heading and card from Disrupting Curse to Weakening Curse.
  The old name has no official record. Update the reference to “weakening
  curse” and associate the level 7 list with `class.occultist.weakening-curse`
  during cleanup. Update the grant regression at the same time.

- [x] **CR-05 · Heroic archetypes and techniques · Combat Medic — Emergency Visit** (Phase 7)

  **2026-12-20 · Verified** — Both references use Doctor's Visit. The technique ID, alternative and free use remain intact.

  [Combat Medic](../../../src/content/archetypes/combat-medic.tsx) · `/heroic-archetypes#combat-medic/emergency-visit-5th-level-feature`

  [Medic](../../../src/content/styles/medic.tsx) · `/fighting-styles#medic/doctors-visit`

  Both the learning clause and the free-action permission say “doctor visit.”
  The technique is Doctor's Visit. Use “doctor's visit” in both places.
  Retain the existing ID, alternative technique and once-per-scene permission.

- [x] **CR-06 · Class talents · Cleric — Shepherd prerequisites** (Phase 6 cross-check)

  **2026-12-20 · Verified** — Both gates display lowercase “shepherd” and retain the same subclass ID.

  [Cleric](../../../src/content/classes/cleric.tsx) · `/classes/cleric#talents/mass-inspiration` · `/classes/cleric#talents/greater-inspiration`

  Mass Inspiration displays “Requirement: Shepherd subclass” and Greater
  Inspiration displays “Requirement: shepherd subclass.” Both require
  `subclass.cleric.shepherd`. Use lowercase “shepherd” in Mass Inspiration
  to match the other subclass requirements. Eligibility is identical.

- [x] **CR-07 · Character advancement · Level Progression** (Phase 7 cross-check)

  **2026-12-20 · Verified** — The text uses “and”, matching the table at levels 5 and 8.

  [Classes](../../../src/pages/Classes/index.tsx) · `/classes#rules/level-progression`

  “At 5th level, you choose a heroic archetype, or a legendary archetype
  at 8th level.” The table awards both choices at their respective levels.
  Replace “or” with “and” and state each acquisition separately.

- [x] **CR-08 · Heroic archetypes · Ranger Multiclass — Monster Bestiary** (Phase 7 cross-check)

  **2026-12-20 · Verified** — The owner used “creature type at 5th and 8th level”. Both exclusions remain.

  [Ranger Multiclass](../../../src/content/archetypes/ranger-multiclass.tsx) · `/heroic-archetypes#ranger-multiclass`

  [Ranger](../../../src/content/classes/ranger.tsx) · `/classes/ranger#details/monster-bestiary`

  “A new creatures type at 5th and 8th level” uses a plural noun as the
  modifier. Use “a new creature type at levels 5 and 8.” Preserve the
  multiclass exclusion at both levels.

- [x] **CR-09 · Heroic archetypes · Graviturgist — Force Magic** (Phase 7 cross-check)

  **2026-12-20 · Verified** — The printed text and excerpt use “gravitational”.

  [Graviturgist](../../../src/content/archetypes/graviturgist.tsx) · `/heroic-archetypes#graviturgist/force-magic-7th-level-feature`

  “Your gravational magic shoves enemies away from you.” Change
  “gravational” to “gravitational.”

- [x] **CR-20 · Classes and battle spells · Druid Magic — suggested Fire spell** (Phase 9A)

  **2026-12-20 · Verified** — The example uses Flame Bolt and Fireball.

  [Druid](../../../src/content/classes/druid.tsx) · `/classes/druid#details/druid-magic`

  [Fire](../../../src/content/spells/fire.tsx) · `/battle-spells#fire-flame-bolt`

  The example says “flamebolt and fireball”. Use “flame bolt” to match
  Flame Bolt. Preserve the spell ID, fragment and choice of tradition.

- [x] **CR-21 · Magic rules · Mana** (Phase 9A)

  **2026-12-20 · Verified** — The owner used “represents” and “a high-tier battle spell”. Mana costs and recovery are unchanged.

  [Magic Rules](../../../src/pages/MagicRules/index.tsx) · `/rules/magic#rules/mana`

  “Mana represent” and “Casting a high tier battle spells requires” have
  agreement errors. Use “Mana represents” and “Casting a high-tier battle
  spell requires”. Keep the expenditure and recovery rules intact.

- [x] **CR-22 · Ancestries · Elementalkin** (Phase 9A)

  **2026-12-20 · Verified** — The introduction uses “is thin” and the water benefit uses “breathe”. Soul options are unchanged.

  [Elementalkin](../../../src/content/ancestries/elementalkin.tsx) · `/ancestries#elementalkin` · `/ancestries#elementalkin/elemental-affinity`

  The introduction says “the barrier between the mortal realm and elemental
  realms are thin”. Use “is thin”. Change “can breath underwater” to “can
  breathe underwater” in the water benefit. Preserve all five soul options.

- [x] **CR-23 · Ancestries · Beastkin — Primal Connection** (Phase 9A)

  **2026-12-20 · Verified** — The example uses “such as a bird beastkin”.

  [Beastkin](../../../src/content/ancestries/beastkin.tsx) · `/ancestries#beastkin/primal-connection`

  “Such a bird beastkin communicating with birds” is missing “as”.
  Use “such as a bird beastkin communicating with birds”.

## Search metadata and excerpts

- [x] **CR-10 · Editorial · Magesmith — Stalker Mode** (Phase 6B)

  **2026-12-20 · Verified** — Stalker Mode ends at “hostile ability.” Mech Suit retains the Vanguard description.

  [Magesmith](../../../src/content/classes/magesmith.tsx) · [class search adapter](../../../scripts/search/classes.ts)

  `/classes/magesmith#details/magemech/stalker-mode` · `/classes/magesmith#details/magemech/vanguard-challenge`

  Stalker Mode's indexed mechanics continue after “if you use a hostile
  ability.” The next text begins “Vanguard: This model counts as heavy armor”.
  End the Stalker excerpt with its own effect. Keep the Vanguard introduction
  with its suit in Mech Suit. The two cards already render separately.

- [x] **CR-11 · Editorial · Heroic archetypes — multiclass search excerpts** (Phase 7)

  **2026-12-20 · Verified** — All 15 multiclass records have a single separating space. Only the twelve listed joins changed.

  [Heroic owners](../../../src/content/archetypes/heroic.ts) · [example source](../../../src/content/archetypes/arcanist-multiclass.tsx) · [option search adapter](../../../scripts/search/options.ts) · [regression](../../../scripts/search/check.mjs)

  Twelve indexed descriptions run into the next paragraph, for example
  “arcane magic.You gain the following features”. Insert one space when
  joining these paragraphs in search. The rendered paragraphs are separate.
  Preserve the single destination per owner and the already correct spacing
  for Bard, Furyspawn and Summoner. Affected public locations follow.

  - [Arcanist Multiclass](../../../src/content/archetypes/arcanist-multiclass.tsx) · `/heroic-archetypes#arcanist-multiclass`
  - [Cleric Multiclass](../../../src/content/archetypes/cleric-multiclass.tsx) · `/heroic-archetypes#cleric-multiclass`
  - [Commander Multiclass](../../../src/content/archetypes/commander-multiclass.tsx) · `/heroic-archetypes#commander-multiclass`
  - [Druid Multiclass](../../../src/content/archetypes/druid-multiclass.tsx) · `/heroic-archetypes#druid-multiclass`
  - [Magesmith Multiclass](../../../src/content/archetypes/magesmith-multiclass.tsx) · `/heroic-archetypes#magesmith-multiclass`
  - [Occultist Multiclass](../../../src/content/archetypes/occultist-multiclass.tsx) · `/heroic-archetypes#occultist-multiclass`
  - [Paladin Multiclass](../../../src/content/archetypes/paladin-multiclass.tsx) · `/heroic-archetypes#paladin-multiclass`
  - [Ranger Multiclass](../../../src/content/archetypes/ranger-multiclass.tsx) · `/heroic-archetypes#ranger-multiclass`
  - [Rogue Multiclass](../../../src/content/archetypes/rogue-multiclass.tsx) · `/heroic-archetypes#rogue-multiclass`
  - [Seeker Multiclass](../../../src/content/archetypes/seeker-multiclass.tsx) · `/heroic-archetypes#seeker-multiclass`
  - [Swordmage Multiclass](../../../src/content/archetypes/swordmage-multiclass.tsx) · `/heroic-archetypes#swordmage-multiclass`
  - [Warrior Multiclass](../../../src/content/archetypes/warrior-multiclass.tsx) · `/heroic-archetypes#warrior-multiclass`

- [x] **CR-24 · Search · Summoner subclass descriptions** (Phase 9B)

  [Summoner](../../../src/content/classes/summoner.tsx) · [class adapter](../../../scripts/search/classes.ts) · `/classes/summoner#details/elementals` · `/classes/summoner#details/angels`

  **2026-12-20 · Verified** — Search now separates the description from the
  alignment paragraph in “havoc. You gain” and “you. You gain”. Only the
  Elementals and Angels excerpts changed. Regression coverage checks all
  five Summoner subclasses. The published JSX is unchanged.

## Phase 8 equipment findings

CR-12 through CR-17 cover editorial and naming review. CR-18 concerns search only.

### Editorial and naming review

- [x] **CR-12 · Editorial · Tier 3 Spell Scroll** (Phase 8)

  **2026-12-20 · Verified** — The tier 3 text names a battle spell and retains the tradition requirement.

  [Consumables](../../../src/content/equipment/consumables.tsx) · `/consumables#tier-3/tier-3-spell-scroll`

  “One specific tier 3 battle.” The first two scrolls specify a battle spell.
  Insert “spell” after “battle” and retain the tradition requirement.

- [x] **CR-13 · Terminology · Bane Weapon** (Phase 8)

  **2026-12-20 · Verified** — The creature list now uses “faerie”.

  [Weapons](../../../src/content/equipment/relicWeapons.tsx) · `/relics#weapons/bane-weapon`

  The creature list says “fairie”. The [bestiary](../../../src/content/bestiary/monsters/faeries.tsx)
  uses “Faerie”. Confirm the intended label and standardize its spelling.

- [x] **CR-14 · Editorial · Energy Weapon variants** (Phase 8)

  **2026-12-20 · Verified** — Both variants use “critically successful”. The owner also aligned Keen Weapon’s phrasing without changing its multiplier.

  [Weapons](../../../src/content/equipment/relicWeapons.tsx) · `/relics#weapons/greater-energy-weapon` · `/relics#weapons/superior-energy-weapon`

  Both use “On a critical successful strike”. Change “critical” to
  “critically” in the shared effect, consistent with Energy Weapon.

- [x] **CR-15 · Editorial · Communication Stones** (Phase 8)

  **2026-12-20 · Verified** — The verb is “comes”. Only one holder needs alignment.

  [Other items](../../../src/content/equipment/relicOther.tsx) · `/relics#other-items/communication-stones`

  Change “This relic come in a pair” to “This relic comes in a pair”.
  Retain the alignment exception for the second holder.

- [x] **CR-16 · Editorial · Revealing Dust** (Phase 8)

  **2026-12-20 · Owner confirmed** — The owner separated the creature and object triggers and confirmed the final wording correction.

  [Other items](../../../src/content/equipment/relicOther.tsx) · `/relics#other-items/revealing-dust`

  “Any invisible creature or objects that starts” mixes singular and plural.
  Use “object” and confirm how the start-of-turn trigger applies to objects
  before making any further change.

- [x] **CR-17 · Naming · Gauntlets of Giant Strength** (Phase 8)

  **2026-12-20 · Verified** — Both names use “Giant Strength”. The original official IDs, public paths and search IDs for the greater item and Giant Form were verified.

  [Other items](../../../src/content/equipment/relicOther.tsx) · `/relics#other-items/gauntlets-of-giant-strength` · `/relics#other-items/greater-gauntlets-of-giants-strength`

  The greater version uses “Giant’s Strength” and the first uses “Giant
  Strength”. Choose a consistent form and preserve both existing fragments
  if renaming either item.

### Search metadata

- [x] **CR-18 · Search · Natural Melee** (Phase 8)

  **2026-12-20 · Verified** — Natural Melee omits the pricing sentence. The Weapons introduction and five constructed weapon types retain it.

  [Weapon types](../../../src/content/equipment/weapons.tsx) · [adapter](../../../scripts/search/equipment.ts) · `/weapons#item/natural-melee`

  The search excerpt includes “All constructed weapons” with the tier and
  gold price. Consider omitting this sentence from the Natural Melee result
  to avoid implying a purchase price. Preserve the constructed weapon rule.
