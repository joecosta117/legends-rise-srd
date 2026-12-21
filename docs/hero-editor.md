# Hero Editor through Phase 10C-3

Open Hero Creation → Hero Editor at `/hero-editor`. Follow the numbered
sections or jump directly to one. All sections stay available at every level.
The sidebar stays in view on desktop and scrolls locally on shorter
screens. The mobile section dropdown offers the same 13 destinations.
Review links back to each section.

Name, level, ancestry, class, subclass, experiences and equipment are editable.
Defenses shows calculated scores and any GM overrides. Unfinished sections have temporary
planning fields. Replace these as each workflow arrives. Preserve prior
entries for reference. Phase 10A Talents text remains under Class Talents
(`notes.talents`). Themes and Theme Talents uses `notes.themes`. If an old
draft has ancestry or class notes, its section shows them read-only.

## Choosing ancestry

1. Select an ancestry. For a single ancestry the hero gains both trait
   slots. For mixed ancestry, select a different second parent. The first
   supplies the primary trait and the second supplies the secondary trait.
   Swap Traits reverses the roles. Select a size offered by either parent.
2. Resolve the choices offered by the selected parents. These include
   Elven Heritage, Draconic Heritage, Elemental Soul, Beastkin characteristics
   and the category of Human’s Ambitious talent. A partial selection can
   be saved. Other Traits shows the unselected alternatives.
3. Check the summary and the printed benefits. GM-Approved Exceptions
   supports size, creature type and one custom benefit shown as a passive
   on the sheet. Clear an override to restore the default.

The editor lazily reads [the published list](../src/content/ancestries/index.ts).
The sheet loads only selected owners through the existing ability registry.
[Ancestry choices](../src/character/model.ts) store parent IDs, choice
values, characteristic IDs and expected grant IDs. The optional ancestry
field extends the version 1 record. The public rules retain their JSX.
Place structured options and unconditional benefits beside their printed
rules. Use `sizeOptions` for size prose. Plain Small and Medium labels
already supply a single size. Keep the actual sizes, trait slots, ancestry
choices and spell references synchronized with the printed text.

[Ancestry resolution](../src/character/ancestry.ts) includes both parents’
`features` slots regardless of trait direction. This includes Wight’s
Undead and both heritage and soul instructions. Elementalkin always chooses
a soul, but only the primary grants the matching spell. Beastkin only
chooses characteristics with the primary trait. The secondary Elf trait
depends on heritage. Umbraling grants Darkness with its primary trait.
Gnome’s secondary grants the Illusion tradition. Talent and tradition
picks beyond these benefits await their own workflows.

Each generated source and learned instance uses a stable `origin:` ID.
Independent copies keep their own IDs and expenditure. Changing parents
or swapping traits replaces automatic grants immediately. The optional
`automaticSize` marker distinguishes a fixed size carried into mixed ancestry
from a size the player picked. Older drafts use the available sizes to
identify fixed defaults. The editor
retains unrelated equipment, notes, overrides, custom abilities and gameplay
state. Dependent groups can keep a previous source as Custom. On the first
edit of a legacy sheet, matching inline ancestry powers move to the new
source and matching ancestry resistance is removed from the stored base.
Legacy sheets lack provenance for overlapping resistances, so review those
values on conversion.

For full sheets, apply fixed size, creature type, vision, resistances,
movement, Guard and resource adjustments to base values, then apply
overrides. Current counters remain player-controlled. Conditional effects
such as transformations and scene-specific casting terms stay
in the printed text. Incomplete sheets show granted powers and features
without populating class statistics.

## Choosing a class and subclass

Choose Class and Subclass to load a published class. Compare Subclasses
marks the active subclass and lets you preview alternatives without changing
the draft. Upcoming Features lists the required level for future class and
subclass features. Only acquired features appear on the sheet.

You can leave the subclass and individual choices open. Choice needed or
a remaining count identifies unfinished selections. The sheet displays
the selection beside the feature on Combat and Hero. Where benefits share
one block of published prose, as in Chosen Calamity, the complete text stays
available for reference. Read it for conditions and exceptions.

Class start shows the class and subclass starting values. Maximums include
applicable ancestry adjustments and level-based mana. Base defenses exclude
ancestry, equipment and overrides. The sheet uses current / maximum values
for resources with a limit and groups the hero’s themes under Themes. Use GM-Approved
Exceptions in Defenses to override Guard or Spirit. Clearing a field restores calculation.

- [Class choices](../src/character/model.ts) use an optional version 1
  `classChoice` with class ID, optional subclass ID and `picks` keyed by
  published feature ID or learned talent instance. Values include option
  IDs, a weapon instance ID or
  a free-form Cleric divine origin agreed with the GM. Other examples are
  the Ranger bestiary, Druid attunement and Magemech suit. Choosing a suit
  lists its action on the sheet. Equipping it is still a gameplay decision.
- [Class resolution](../src/character/classes.ts) reads the same lazy owners
  as the character sheet. Class, subclass, theme and fixed tradition sources
  use stable local IDs prefixed with `grant:`. A subclass points to its class.
  Each theme points to its grantor. Bard receives two Theme sources and
  Summoner gets its theme through its subclass. A character can also have
  independently acquired themes and traditions.
- The saved sheet contains resolved base stats and learned IDs for play.
  Class, subclass, feature choice and level edits refresh these defaults.
  Class features unlock at levels 1 and 3. Tier, proficiency, defenses, mana
  totals and relic capacity follow the published breakpoints. Starting HP
  excludes later archetype gains until those selections exist. Conditional
  effects, session resets and equipment acquisition
  remain manual. Starting instructions and suggested loadouts are shown
  verbatim. No inventory item is created or replaced by a class edit.
- New playable drafts initialize counters including ancestry benefits.
  Counters at their previous starting totals follow the new totals. Spent
  counters remain player-controlled. Check them after a reduction in maximum.
  Existing equipment, attacks, experiences, independent powers, overrides
  and notes survive. Current uses of surviving powers retain their IDs.
- Replacing automatic grants requires no confirmation. Removing picks asks
  for confirmation with the affected values. Changing subclass preserves
  class choices. Level reductions retain temporarily unavailable picks.
  Dependent independent groups keep a previous source as Custom for review.
  Opening a legacy sheet such as Vesper reads its existing groups. An explicit
  class edit adopts matching official grants and refreshes the stored
  class base scores. The shared calculation handles equipped armor. Legacy sheets lack complete
  provenance, so review imported training and statistics after conversion.

### Authoring and learning opportunities

Edit `stats` in the [published class](../src/content/classes) to change
core values. [Core lines](../src/content/classStats.ts) supply the same
labels, list punctuation and values to the rulebook and search. Keep
`equipment` as a list item including its suggestions and optional `origins`
as a fragment. Where a feature has an unconditional adjustment, keep
`benefit` beside its full text and check both when editing the rule.
[PublishedFeature](../src/components/ClassHeader/PublishedFeature.tsx)
renders the printed cards and rules in both views.

Learning opportunities are computed from the granting feature IDs and
progression, so a draft does not need to store another copy of the rules.
A fighting style includes a technique from that style. Arcanist grants
Arcane and restricts the other pick. Occultist offers two eligible picks.
Cleric offers Holy or Unholy and a faith-associated choice. Its three
faith associations are a separate pool agreed with the GM. Summoner
uses its subclass pool and receives an extra tier 1 class talent at level 1.
Magesmith upgrades use their own learning counts.

### Class choices and linked grants

- Bard grants Performance of Courage through the level 1 feature. The editor
  uses the published performance collection for previews and choices at
  levels 1 and 3. Each acquired Many Performances instance adds a choice.
  Store the selected performance ID under its granting feature ID or
  `talent:<learned instance ID>` in `classChoice.picks`. The sheet resolves
  each active selection once. Independently learned performances remain owned.
- Ranger's Monster Bestiary allows two creature types initially, three at
  level 5 and four at level 8. Each acquired Diverse Pathfinder instance
  lets the player add two types or one environment. Preserve over-limit picks
  for review when the allowance drops. These controls read talents already
  present on a character. Choosing new talents remains a later phase.
- Elemental Alignment stores one persistent choice using the published
  elemental tradition IDs. The subclass automatically grants the matching
  starting tradition. The initial battle spell comes from that tradition.
  There is no separate starting tradition picker. Keep GM exceptions and
  independently learned traditions separate from this grant.
- Summoner Magic offers one spell or tradition at each of levels 3, 6 and 9.
  Each opportunity keeps the granting feature ID. For Elementals, `eligible`
  lists other unlearned traditions and `spellTraditions` preserves the full
  subclass pool for spell learning. A Fire Summoner who later learns Ice
  retains Fire summons, their modifications and any Fire Elemental Link
  benefits. Never infer the chosen element from the latest tradition.
- Elemental Link remains an optional tier 2 Elementals class talent available
  from level 6. Resolve its learned ID through the shared class collection.
  The sheet uses the same persistent choice to filter two independent lists
  of published benefits. Both Earth summon sizes gain 2 Guard, and only
  major summons gain maximum HP. Earth Elemental Link instead gives the hero
  2 Guard while unarmored or in mystic robes and a separate maximum HP bonus.
  Both HP increases equal the hero’s proficiency bonus. Apply these benefits
  manually. The editor and rulebook retain the full published comparisons.
- A subclass feature with a class-level `grantedBy` appears under its parent
  in Upcoming Features. At level 3 the Summoner sheet shows the actual
  subclass ability with Summons Enhancement as its origin.
- Wrap only a generic introduction to a separate action in
  [GrantReference](../src/components/ClassHeader/GrantReference.tsx).
  The sheet substitutes the owned card's name while retaining the enclosing
  conditions. The rulebook, editor and search keep the full wording.

A future read-only view could calculate summon and companion statistics
from the hero's level, tier and proficiency bonus. Defer those calculations.
Summon management and combat resolution remain manual.

Keep every editor section visible and show eligibility or an unavailable
message in place. Heroic and Legendary Archetypes normally unlock at levels
5 and 8 respectively. Show every theme with its source even when no talent
is available. Additional themes expand the pool without adding picks.
Ambitious gives a Human one shared tier 1 class-or-theme choice. Count it
once across both sections. Honor GM exceptions and later sources of access.
Talent, style, technique, tradition, spell and ritual pickers remain future work.

## Writing experiences

Choose **Experiences** and **Add Experience**. Write a background, trait or
phrase in your own words. **Creating Your Experiences** shares the examples
and guidance from [Hero Creation](../src/content/experiences.tsx). The GM
decides whether one experience applies to a skill roll. Add proficiency
during play.

- Start with two selections. Gain one at level 5 and another at level 8.
  Acquired features can add selections. The counter ignores blank fields.
  If the allowance drops, existing entries stay editable and appear on the
  sheet. Review any excess with your GM.
- **Downtime Training** records experiences earned through Train. Resolve
  the roll, reward choice and any cost during play. **GM-Approved Exceptions**
  records extra experiences separately. Neither uses a regular selection.
- Edits save immediately. Removing a filled row asks for confirmation.
  Empty rows can be removed directly. Previous planning notes remain visible
  and unchanged. Review and the Hero tab show the acquired experiences,
  including on a draft with no class or ancestry.

The version 1 draft stores ordinary entries in optional `experiences` until
the first class selection transfers them to the existing `sheet.experiences`.
Optional `trainedExperiences` and `gmExperiences` stay separate. Each list
holds strings in entry order. [Draft helpers](../src/character/drafts.ts)
combine nonblank entries for display. Existing sheets such as Vesper keep
their original entries. No text matching or skill catalog is involved.

For an unconditional grant, put `experienceChoices` on the published card
or text feature beside its printed rule, or on a custom ability definition.
[Experience resolution](../src/character/experiences.ts) uses acquired
instances from the sheet and ancestry and the same tier thresholds as
class progression. No current published feature grants a fixed extra pick.
Human’s conditional proficiency benefit does not grant an experience.

## Managing equipment

**Equipment** and the sheet’s **Gear** tab use the same [inventory
editor](../src/components/Inventory/index.tsx). The editor also displays
the class’s published starting entitlement and suggestions. Use them once
at creation. Class changes and advancement never supply or remove gear.

- Choose **Add** in a category, configure the item and select **Add to
  Inventory**. The pencil opens the same form for edits. **Save Changes**
  keeps the item ID. Cancel discards the form. The trash button asks for
  confirmation and identifies linked powers or an Arcane Weapon selection.
- Give each weapon a name, type and group. The picker suggests groups
  based on the examples in Weapons. Every group remains available.
  Check unusual combinations with your GM. Mark a weapon used as an
  implement or add a separate named Magic Implement. Handle the 10-minute
  preparation and wielding requirements during play.
- Combat lists each carried weapon and shield by name with **Strike** as
  the secondary label. Expand it for the published ability. Type supplies
  range, hands and base damage. The group supplies the critical effect.
  Training affects the attack roll. Handle distance penalties, hand use,
  weapon changes and conditional effects at the table.
- Choose the armor type first. Leave the name blank to use the type’s name,
  such as Heavy Armor or Shield. Clear a custom name to restore the default.
  Equip armor and a shield independently. Untrained items can be carried
  and equipped. **Equipped bonuses** shows the trained contributions
  already included in the calculated defenses.
- Choose a relic category and a relic to preview its published rules. Add
  a weapon profile or base armor where applicable. Expand **Relic Properties**
  to review the rules later. **Align** applies the relic’s benefits and
  **Unalign** removes them while retaining the item. Equipping armor or a
  shield is independent of alignment.
  The player tracks the 10 minutes, any wear or wield requirements and
  conditional effects. Enter attuned damage types and use Notes for
  variable choices such as a wand’s infused spell.
- The alignment limit follows tier and applicable Magesmith benefits.
  Free a slot to align another relic. Reducing the limit keeps
  existing selections for review. Unaligning does not refresh spent uses.
- Gold accepts fractional amounts. Gold and Miscellaneous Gear save on
  edit. Record potions, supplies and other possessions as text. Imported
  structured items remain intact under Other Items. There is no automatic
  purchase, sale or quantity adjustment.

### Equipment records and authoring

Version 1 drafts may store `equipment` before class selection. The first
class selection transfers it to `sheet.equipment`. Existing inventory,
custom descriptions, attacks, quantities, previous planning notes and
gameplay counters remain separate from generated display values.

[Strike resolution](../src/character/equipment.ts) fills missing outcomes
from the published type and group. Existing linked attacks keep their IDs
and explicit overrides. A weapon without an attack gets a derived Strike
keyed to its local ID. This includes Vesper’s bow. Removing a weapon
removes its linked attacks. Renaming the Swordmage’s Arcane Weapon keeps
the selection. Removing it reopens the choice.

The saved `item.active` flag means **Aligned**. There is no separate general
activation step. Armor and shield equipment uses `equippedIds`. Older sheets
saved checked alignment boxes as numbered entries in `state.aligned` without
item IDs. Each checked box reserves one slot so opening the save preserves
the player’s count. A number alone cannot identify a relic or grant powers.
When recording that relic, choose **Release Legacy Slot** for the corresponding
number, then **Align** on the item. Only saves with checked boxes need this
compatibility behavior. New alignments use the item directly.

Follow the [equipment authoring guide](content-authoring.md#equipment-benefits)
when editing the [equipment definitions](../src/content/equipment).
Armor uses numeric Guard or Spirit and the shield’s Strike damage alongside
the printed text. Relics use `ability` for a nested card, `grants` for
existing spell IDs and `benefit` for direct adjustments. Keep the full
rules for conditional benefits in the body. [Inventory resolution](../src/character/inventory.ts)
uses each aligned item’s ID as its source. The sheet derives powers, passive
rules, maximums, movement, vision, resistances and other fixed bonuses
without overwriting base values or current counters. Explicit overrides
take precedence.

## Checking defenses

Open **Defenses** to see Guard and Spirit and the source of each bonus.
The top scores match Review and the character sheet. The **Calculated**
row always shows the totals before overrides. Use **GM-Approved Exceptions**
here to enter a final Guard or Spirit score. Clear a field to use the
current calculation again. The same saved override fields previously
appeared under Class and Subclass. Prior Defenses Notes remain editable.

- Both scores start at 8 plus proficiency. Class and subclass bonuses
  appear on separate rows. Before class selection, the editor shows a
  preview without class bonuses or armor training.
- Equipment and Gear both update defenses. One trained suit of armor or
  set of robes and a trained shield can contribute together. Untrained
  armor still counts as worn. If an import lists several items for one
  slot, the last equipped ID in that slot determines the contribution.
  The editor flags the conflict and keeps all the items.
- Forgeborn’s Armored Core follows the acquired trait. Beastkin’s Scales
  applies without body armor, including when using only a shield.
  Warmage’s War Magic requires mystic robes. Robes count as worn armor.
- Relic armor uses its equipped base type for armor training and bonuses.
  Alignment controls magical benefits. Bracers of Defense and Headband of
  Will adjust one defense each. Ring of Heroism adjusts both through
  proficiency. Duplicate copies of the same effect contribute once.
  Players manage wear and wield requirements during play, including the
  conditional Guard bonus while holding a Staff of the Mage. Handle temporary
  transformations, combat effects and other situational bonuses at the table.

The [shared calculation](../src/character/defenses.ts) reconstructs scores
from the selected published class, acquired benefits and gear. It leaves
saved statistics and gameplay counters intact. For example, Vesper’s stored
Guard of 12 already includes light armor. Rebuilding from Swordmage gives
11 before armor, 12 while equipped and 11 after removal. If a full sheet’s
class cannot be resolved, the editor warns and uses its saved scores without
adding armor again. Check those values with the GM. Explicit overrides
apply last.

## Confirming a change

The editor uses a shared [confirmation dialog](../src/components/ConfirmationDialog/index.tsx)
for ancestry, class, subclass, experience and equipment removal, and unsaved draft changes. Replacing automatic
grants or directly editing a choice normally saves immediately. When a change
would remove another selection, such as a Beastkin characteristic or a mech
suit, the dialog lists the affected values. It also identifies lost expended
uses and separately lists retained abilities or groups whose source will no
longer apply. A custom ancestry benefit and GM overrides survive parent changes.

Cancel receives focus first. Tab and Shift+Tab cycle through the actions.
Escape or Cancel dismisses the dialog without writing to the draft. Confirm
applies the proposed change. If local saving fails, switching drafts or
importing a hero also asks before discarding unsaved edits.

## Keeping a draft

New Hero starts a blank level 1 draft. The first edit or Save Draft creates
the browser copy. Further edits save immediately. Load Hero opens a saved
copy, including an unnamed draft. Export JSON downloads the current draft
even if saving failed. Import JSON reads a version 1 draft and saves a copy
under a fresh hero ID, preserving local source IDs. Backups include personal
notes, so review them before sharing.

Open Sheet takes you to `/character-sheet?hero=<id>`. Edit Hero returns to
the same saved record. A blank draft offers Gear and Notes. Weapons unlock
Combat before class selection. Experiences unlock Hero. Choosing ancestry
adds Combat and Hero for its grants. Full characters retain
Combat, Hero, structured equipment and the dashboard. Opening
`/character-sheet` starts with Vesper. Save Hero or the first edit creates a
local copy that this route reopens. The bundled fixture stays unchanged.
Export JSON works from either view.

Each draft uses a separate `legends-rise:hero:<id>` localStorage key.
Storage is specific to the browser profile and site. Clearing site data loses
local drafts. Keep exports for backup and transfers. If another tab changed
the saved record, export the current changes before reloading. The comparison
before writing can detect a stale copy. Simultaneous writes can still race.
Malformed or newer records are skipped with a warning. Add a reader or migration before changing
the version. Run `npm run check:content` for the draft and content regressions.

## Version 1 and recovery

- Identity, sources, planning notes, explicit overrides and mutable
  gameplay state live once in the record. The optional `sheet` adds the rest
  of CharacterConfig, including tier and proficiency bonus. A level edit
  refreshes class defaults for drafts with `classChoice`. Older sheets keep
  their stored values until the user makes a class selection.
- `fromCharacter` converts an existing character to this format.
  `sheetConfig` assembles the play view and overlays explicit defenses
  without mutating stored base scores. Learned and equipped instances use
  official IDs or character-owned custom data. Published JSX remains in the
  book. Miscellaneous Gear is a single optional GameplayState string.
- Import checks the version, field shapes, unique instance IDs and links to
  local sources, equipped items and weapons. Invalid files leave the current
  hero intact. Ability and equipment lookups use the existing lazy loaders.
  Unavailable references remain in storage and backups. Both views warn and
  the sheet still offers free-form Gear and Notes. Retry after restoring
  access to the published content. Source group labels and owner IDs are
  retained without checking eligibility or verifying every owner.
- Early Phase 10A planning drafts without sheet or state receive empty
  gameplay state. Later schema changes should use a new version and an
  explicit migration.

## Review checkpoint

Run `npm run check:content` to include the permanent
[ancestry regressions](../scripts/check-ancestry-editor.mjs). These
exercise every ordered pair of distinct parents and test selection,
serialization, source isolation and overrides. The approved mixed Wight
clarification changes only the mechanics text in the Wight and Undead
search records. The pre-revision 1,975-record digest including the newline was
`fa6fe3f814bb968065054e94608a8b86bac56d2aa8a579f134db6824a096865d`.

[Class regressions](../scripts/check-class-editor.mjs) cover all 15 classes
and 48 subclasses at levels 1, 3, 5, 8 and 10. They check grants, source
links, representative restrictions, counters, overrides, legacy data and
JSON round trips. The approved Elementals revision changes only the text of
Elementals, Elemental Alignment and Elemental Link. The subsequent wording
refinement affects only Elementals and Elemental Alignment. All 1,975 IDs and
destinations are unchanged. The updated SHA-256 of the generated JSON
including the newline is
`f8711bf4eaeb812acfcbef4ce7d66f7afaf29693f9db25148f8dcda612cc4f19`.

Phase 10C-1 keeps that index byte-for-byte identical. The
[draft checks](../scripts/check-drafts.mjs) cover experience allowances,
simulated feature grants, training, GM exceptions, incomplete drafts,
storage, JSON validation and preservation during class and level changes.

Phase 10C-2 preserves the same search digest. [Equipment regressions](../scripts/check-equipment-editor.mjs)
cover weapon pairings, Strike profiles, armor stacking, training, alignment,
relic grants, legacy items, class changes, custom overrides and JSON round trips.

Phase 10C-3 preserves the same search digest. [Defense regressions](../scripts/check-defenses.mjs)
cover class and subclass bonuses, mixed ancestry, armor training, relics,
duplicate effects, advancement, overrides, Vesper and imported scores.

Stop for visual and functional approval before Phase 10D, Class Talents,
Themes and Theme Talents.

## Adding choices in later phases

- [HeroDraft](../src/character/drafts.ts) holds incomplete player input.
  Keep legacy notes intact. Add typed selections as their controls arrive.
  [FeatureSource](../src/character/model.ts) groups choices by stable local
  ID. Use optional `contentId` for the published owner and `sourceId` for the
  local granting source. A Bard can have two Theme entries pointing to one
  Class entry. A further theme can point to another source. Treat styles and
  traditions the same way. Keep repeated instances distinct. Resolve owner IDs through shared
  content when selections become interactive.
- Read published definitions lazily. Derive fixed themes, training, resources,
  and features from class and progression. Keep starting equipment as
  guidance and player-owned items separate from generated defaults. Some core
  rules remain JSX and will need structured fields or player confirmation.
- Collect learning opportunities from ancestry, class, subclass, talents,
  archetypes and GM-approved custom sources. Use level, benefits and these
  opportunities to guide section availability. Preserve access for recorded
  choices and exceptions. Never infer magic or style access solely from the
  starting class.
- Apply explicit overrides last. An absent Guard or Spirit override inherits
  the calculated value.
  Materialize a complete CharacterConfig for play once sufficient data exists.
  Keep learned instance IDs, owned item IDs and source links intact. Replace
  edited arrays and objects for the sheet caches. Preserve GameplayState
  separately when rebuilding, including current HP, mana and expended uses.

### Phase 10G — Custom relics and character-owned abilities (deferred)

Extend the existing character-owned content model. Keep custom relics and
abilities on the hero without introducing a separate homebrew content system.

- Let players enter a relic’s name, tier, category and freeform description
  of its properties and mechanics. Allow them to attach one or more custom
  ability cards or leave the relic without cards.
- Require only a name, ability type, frequency and freeform rules text for
  each ability. Reuse the ability editor for other GM-approved character
  features. Players should never need to write code, JSX, JSON or formulas.
  Keep rules text freeform and leave interpretation to the table.
- Link each granted ability to its source relic’s local ID. Show it in the
  appropriate Combat tab category while the relic is aligned. Reuse existing
  ability card styling and encounter expenditure tracking where applicable.
  Unaligning the relic preserves its cards and any spent uses.
- Preserve custom content and source links through browser-local storage
  and JSON import and export.

Custom consumables and miscellaneous items can remain freeform inventory text.
