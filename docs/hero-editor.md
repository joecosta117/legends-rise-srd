# Hero Editor

For routine rule changes, start with the [content quick reference](content-quick-reference.md). This guide covers editor behavior, save compatibility and historical engineering notes.

Open Hero Creation → Hero Editor at `/hero-editor`. Follow the numbered
sections or jump directly to one. Mythical Talents appears above level 10.
The sidebar stays in view on desktop and scrolls locally on shorter
screens. The mobile section dropdown offers the same destinations as the desktop menu.
Review links directly to the sections with outstanding selections.
**Next** and **Back** skip inapplicable learning sections and locked
archetypes. Use the full menu for browsing or GM-approved exceptions.

Name, level, ancestry, class, subclass, experiences, equipment, class talents, theme talents, fighting styles, techniques, magic and both archetypes are editable.
Defenses shows calculated scores and any GM overrides. Previous planning notes remain available for reference. Phase 10A Talents text remains read-only under Class Talents
(`notes.talents`). Themes and Theme Talents retains `notes.themes` the same way. If an old
draft has ancestry or class notes, its section shows them read-only.

## Mythic levels

With GM permission, select **11+** in Identity, enter the actual level and
choose **Apply Level**, or use **Level Up** from the sheet. The hero keeps
level 10 ordinary progression. Level 11 opens one mythical talent opportunity,
level 12 opens a second and so on. Unspent opportunities remain available.
Review lists unfinished choices separately from unspent opportunities.

**Mythical Talents** assigns the earliest open level. Replacing a pick keeps
its level. Lowering level removes picks above the new level. Review any
dependent losses before confirming. Removing Mythical Relic User can leave
a hero over the alignment limit. The hero keeps the equipment.

- For **Mythical Hero**, spend the shared tier 3 opportunity once in Class
  Talents or Theme Talents, including authorized archetype exchanges. Follow
  the usual learning prompts for any further choices.
- For **Mythical Resistance**, choose two different nonphysical types per
  purchase. Shared types remain while any source supplies them.
- For **Mythical Magic**, choose any battle spell, including a known one.
  The hero learns no tradition and spends no ordinary learning slot.
- **Mythical Mana** requires at least one maximum mana before its bonus.
  Spending the last mana is safe. Losing the underlying maximum can remove
  the talent. **Mythical Luck** changes starting Hero Points. Reloading a
  spent counter does not award points.

### Fixed spell grants

On the sheet, a spell available only through a free cast shows the source,
frequency and no-mana cost in its header. A spell the hero can also cast
normally keeps its base mana cost. Expand the single card for the published
spell. Mark each free use on the spell or granting trait. Both controls
reference the same entry in `state.expended` for that grant. Elemental Magic
and Mythical Magic can grant separate uses of the same spell. **Reset Powers**
restores the uses. Mythical Magic uses the hero's tier once per scene. No
control deducts mana automatically. In Magic, check **Acquired** for sources.

## Review and advancement

On the sheet, **Edit Hero** opens the editor. Below level 10, **Level Up**
previews changes to resolved statistics, automatic features and new choices.
Cancel leaves the hero unchanged. Confirm saves the reconciled hero and
opens the first section with new choices, or Review when none are due.
During advancement, **Next** and **Back** follow outstanding choices added
by that level and any follow-up choices unlocked along the way. Choosing
Pyromancer, for example, adds Magic to the route. Review still lists all
unfinished choices. Opening **Edit Hero** starts ordinary editing again.
Editing the sample or confirming its advancement saves a local copy.

To undo an accidental advance, choose the previous level in **Identity**.
Review the changed statistics, lost features and dependent selections before
confirming. Experiences over the new allowance remain available for GM review.
Saving at the bottom of Review keeps **Open Sheet** in reach.

Ability attacks always use effective proficiency with the current Fortune
and Misfortune. The proficiency toggle applies to manual rolls. Rerolls
retain the original modifiers and extra die. Apply casting effects and track
expenditure manually. See [fixed spell grants](#fixed-spell-grants).

Use **Review** during creation and after changing level. The summary shows
identity, class, subclass, ancestry and archetypes, followed by progression,
resource limits, Guard and Spirit. Current counters remain on the sheet.
**Save Hero** and **Open Sheet** work with incomplete characters.
On narrow screens, Review uses the identity shown above the section menu
and places one set of actions after the acquired options.
The editor also accepts JSON exports and imports at any point.

- **Outstanding Selections** groups unspent choices by section. Select a row
  to open that section. At levels 5 and 8, look here for the new experience
  and archetype, along with any other open choices from your class, talents,
  magic or training. Earlier unspent opportunities stay visible.
- A Human’s unreserved Ambitious opportunity has two destinations in one
  row. The sidebar counts it once under Class Talents with an asterisk.
  The mobile menu names the shared choice. Spending it in either section
  updates both. Reserving a category in Ancestry assigns the count to that talent section.
- A checkmark means the section’s current required selections are complete.
  Numbers count open selections. Locks show the normal archetype level.
  Equipment, Defenses and Review stay neutral. Optional downtime activities,
  custom content and extra GM grants can be handled in their own sections.
- Once no required choices remain, **✓ All character selections complete.**
  replaces the list. Compatibility warnings and recorded GM-approved
  exceptions can still appear. Review never blocks saving, export or play.
- **Acquired Options** summarizes the hero’s choices. Previous section notes
  remain readable here and in their respective sections. Use the sheet’s
  Notes tab for ongoing campaign notes.

A level change uses the same reconciliation and confirmation as changes to
archetypes. On a legacy sheet with a recognized class, review the prompt
before adopting the current class defaults. Opening Review alone leaves
the save unchanged. If a style is still granted by an archetype, the
associated techniques keep their instance IDs and expended uses. The
archetype’s alternative choice is rechecked against the new grants.

## Choosing ancestry

1. Select an ancestry. For a single ancestry the hero gains both trait
   slots. For mixed ancestry, select a different second parent. The first
   supplies the primary trait and the second supplies the secondary trait.
   Swap Traits reverses the roles. Select a size offered by either parent.
2. Resolve the choices offered by the selected parents. These include
   Elven Heritage, Draconic Heritage, Elemental Soul, Beastkin characteristics
   and an optional reservation for Human’s Ambitious talent. A partial selection can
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

For a dual-class hero, enable **Dual Classing** in Class and choose two
different classes in **Class A** and **Class B**. Select one complete defense
package and one source of starting equipment guidance. Changing this guidance
leaves owned gear intact. **Swap Classes** changes their display order.
Turning off Dual Classing keeps Class A.

Choose the limited Summoner subclass when applicable. At level 3 select one
eligible feature from the two candidates. Both classes share one level,
talent budget and set of resources. Follow each learning opportunity to its
source. Review any dependent losses before confirming a change. Use Review
to find outstanding choices and open the same sheet from the editor or
Manage Heroes. Version 1 saves keep an unfinished pair in `dualSetup` and
a configured pair in `classChoice.dual`.

Choose Class and Subclass to load a published class. Compare Subclasses
marks the active subclass and lets you preview alternatives without changing
the draft. Upcoming Features lists the required level for future class and
subclass features. Only acquired features appear on the sheet.

You can leave the subclass and individual choices open. Choice needed or
a remaining count identifies unfinished selections. The sheet displays
the selection beside the feature on Combat and Hero. Where benefits share
one block of published prose, as in Chosen Calamity, the complete text stays
available for reference. Read it for conditions and exceptions.

Class start shows the class and subclass starting values. Maximums include ancestry, archetypes, equipment, level-based mana and manual adjustments. Base defenses exclude ancestry, equipment, manual adjustments and overrides. The sheet uses current / maximum values
for resources with a limit and groups the hero’s themes under Themes. Use GM-Approved
Exceptions in Defenses to override Guard or Spirit. Clearing a field restores the calculation including any manual adjustment.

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
  excludes later archetype gains. Conditional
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
  class edit or confirmed level change adopts matching official grants and refreshes the stored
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
### Magesmith Upgrades

Under **Class and Subclass**, expand an upgrade to preview its rules. **Eligible**
shows what you can learn now. **All** includes restrictions and **Acquired**
shows each selection’s source and Remove control. Review lists acquired upgrades
and links outstanding choices back to this section. Prior notes stay intact.

Arcane Upgrades grants four choices at level 1 and one each at levels 5 and 8.
Each copy of Additional Upgrades grants two. Choices keep the tier of the
grant, even if spent later. The editor uses the lowest eligible required
choice first. A weapon restriction applies when infusing, so learning the
upgrade does not require a weapon in inventory. GM-approved talent choices
remain optional for completion.

The [upgrade plan](../src/character/upgrades.ts) reads the published class
reference. Each learned ability has a stable local ID and an optional
`upgradeSlot` keyed to the feature, level and position or the granting
talent instance and position. New GM-approved Additional Upgrades talents
record `upgradeGrantTier` because they lack a progression slot. Older exceptions
without a recorded tier use the hero’s current tier. Changing sources previews
dependent losses before confirmation. Multiclass archetype picks retain their
own controls and sources.

Hero shows the upgrade rules. Combat lists Destruction Field, Gravity Field
and Dimensional Step under Maneuvers when their upgrades are known. Track
infusions, equipped items, damage choices and once-per-scene casting during
play. Learning an upgrade alone changes no permanent statistics. Master
Upgrader changes active capacity only.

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
  for review when the allowance drops. The Class section reads the copies learned in Class Talents.
- Favored Environment and Elemental Attunement apply the permitted picks in
  selection order. Dual Attunement allows two realms. Subterranean adds Blind
  Vision within 1 zone to existing Night Vision or True Sight. Movement
  granted at land speed follows equipment changes, including a single +1
  from Boots of Speed regardless of the number of active copies.
- Sanctified Energy stores the deity damage type under `talent:<ability ID>`
  for both Invoker grants and learned talents. The choice grants resistance.
  Decide whether to convert qualifying damage during play.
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
  Both HP increases equal the hero’s proficiency bonus. The sheet applies the
  hero’s benefits automatically. Track summon benefits manually. The editor and rulebook retain the full published comparisons.
- A subclass feature with a class-level `grantedBy` appears under its parent
  in Upcoming Features. At level 3 the Summoner sheet shows the actual
  subclass ability with Summons Enhancement as its origin.
- Wrap only a generic introduction to a separate action in
  [GrantReference](../src/components/ClassHeader/GrantReference.tsx).
  The sheet substitutes the owned card's name while retaining the enclosing
  conditions. The rulebook, editor and search keep the full wording.

Summon management and combat resolution remain manual.

Keep every editor section visible and show eligibility or an unavailable
message in place. Heroic and Legendary Archetypes normally unlock at levels
5 and 8 respectively. Show every theme with its source even when no talent
is available. Additional themes expand the pool without adding selections.
Ambitious gives a Human one shared tier 1 class-or-theme choice. Count it
once across both sections. Honor GM exceptions and later sources of access.
See [Learning magic](#learning-magic) for traditions, spells and rituals.

## Heroic and Legendary Archetypes

Choose one heroic archetype at level 5 and one legendary archetype at level 8.
A multiclass archetype matching either starting class or your single class
is unavailable. Older conflicting choices remain saved on load. Check Review
and inspect the dependent losses before replacing them.
Use **Browse Archetypes** before those levels
to plan ahead. Search by name, feature or heroic category. Expand previews
to compare the published features, including those at levels 7 and 10.

After selection, use the links under **Learning and Grants**. Learn spells
and traditions in Magic, styles and techniques in Fighting Styles and
Techniques, and talents in the appropriate talent section. Class and Subclass
handles extra Bard performances and Magesmith upgrades. Record personal choices and
optional class talent reservations in the archetype section. Applying
upgrades and resolving conditional effects during play remain manual.

When a feature allows it, use **Spend Class Talent** directly in Magic or
Fighting Styles and Techniques. The editor uses an eligible dedicated
selection first. Class Talents and Review count each unspent talent once,
even when both sections offer alternatives. Only talents gained at or after
the permission's printed level qualify. Saint can use the level 9 talent,
including during direct creation, but cannot use an unspent level 6 talent.
See the [archetype learning audit](phase-3-archetype-learning.md).

**Change Archetype** reopens the catalog. Replacement, removal and level
reduction preview losses before confirmation. **GM-Approved Exceptions**
adds an independent selection, including before the normal level. An early
grant gives the initial features immediately. Later features follow their
printed levels. Previous heroic and legendary notes remain read-only.

[Archetype resolution](../src/character/archetypes.ts) uses a version 1
feature source with a local ID, published owner ID, optional GM marker and
personal picks. Generated children use the local ID in their `path:` prefix.
Learned choices retain their own IDs and original slots. The editor loads
catalogs on demand. Restoring a saved hero loads just the selected owners
and any referenced second class. A second class grants only listed features
and leaves theme and class talent access unchanged.

The first magic archetype in progression order supplies its conditional
mana and exact-tier spells when the class gives no mana. Fixed traditions
and explicit spell grants apply independently. Repeated fixed styles use
their printed alternative. The sheet groups features by source under Hero
and uses the same learned instances and encounter state in Combat.

## Themes and Theme Talents

Each Theme source records one grant using the published theme ID and its
local grantor. [Theme resolution](../src/character/themeTalents.ts) groups
all grants by published ID for display. Removing one source leaves the
others intact. There is no limit of two themes. Both starting classes contribute their themes once per source.

- Bard automatically receives Arcane and Cunning. At level 2, choose one
  talent across both. **All Acquired Themes** and the individual theme
  filters appear when the hero has multiple themes. Summoner receives
  its theme from the chosen subclass.
- **Eligible**, **All** and **Acquired** share Class Talents' previews,
  search, tier filter and allocation rules. With no selections left,
  review acquired cards using the same filters. With no acquired talents
  or selections, choose **Browse All Talents** to plan ahead.
  Human Ambitious appears in both sections until used or reserved.
- The level 2, 4, 6 and 9 selections retain their respective tier limits
  of 1, 1, 2 and 3. A restricted selection can reach outside the acquired
  themes. Rogue's Expertise lets the hero choose a Cunning talent and
  Ranger's Survivalist offers Nature. Neither grants the whole theme.
  Origin Theme grants both its theme and a selection from that theme.
  Each Jack of All Trades instance unlocks one lower-tier talent outside
  Cunning, linked to that instance. Removing the parent previews the loss.
- Binder’s Familiar, Talented Artificer and Commanding Presence grant
  published talents directly. They use no selection and follow their
  granting feature. The sheet resolves talents through the ordinary power
  registry, including Rapid Construction under actions.
- Primal Talents and Magic Specialist save distinct options in the optional
  `talentChoice` field. Magic Specialist uses traditions recorded on the
  hero. Primal Talents derives
  movement or vision on the sheet. Living Legend increases starting hero
  points. Spell Learner and Technique Learner describe downtime training
  opportunities. Resolve conditional effects and downtime at the table.
- **GM-Approved Exceptions** can grant an extra theme, including a second
  source for a class theme, or an individual talent outside the usual tier
  and theme restrictions. The latter leaves ordinary selections and theme
  access unchanged. Existing notes, independent grants, and unrelated
  selections survive source edits. Confirm losses before saving the change.

## Choosing class talents

When a remaining class talent can pay for another kind of learning, the
summary lists the granting archetype and the eligible selections. **Learn
Magic** and **Learn Fighting Styles or Techniques** open the corresponding
section without spending a selection. Use **Spend Class Talent** on an
option there. The summary counts selections spent, including those used
outside Class Talents.

Class Talents summarizes remaining selections and their sources. **Eligible**
shows talents the hero can learn now. **All** includes locked talents with
their full rules for planning. **Acquired** shows each learned talent and
its source. This view opens by default when no selections remain. Search
by name or filter by tier in any list. The sidebar and mobile menu show
the remaining count or a check when all available selections are used.
Heroic and Legendary locks indicate the normal entry levels.

- Learn automatically uses a class-only opportunity before a shared one,
  then favors the lowest sufficient tier. Each opportunity retains the
  tier of its level. Levels 2 and 4 allow tier 1, level 6 allows up through
  tier 2 and level 9 allows all three.
- A level 1 Human Summoner uses Summon's Adaptation first. Ambitious stays
  available for either a class or theme talent. Leave it on Automatic in
  Ancestry or reserve its category there. Themes and Theme Talents shows
  the same shared opportunity. Removing a talent restores its selection.
- Repeatable talents share one preview with a separate source and Remove
  control for each copy. Fixed grants such as Invoker's Sanctified Energy
  use no selection.
- For an extra talent, expand **GM-Approved Exceptions**, choose the talent
  and select **Grant Talent**. This bypasses tier and subclass requirements
  and preserves ordinary selections. Published repeat limits still apply.
- Changes that would remove a learned talent or dependent selection show
  the losses before saving. Cancel keeps the existing draft. The editor
  never chooses a replacement. Prior notes and older learned entries with
  no recorded allocation remain available.
- The sheet uses the ordinary ability resolver and encounter tracking.
  Review additional choices in Class and Subclass, Fighting Styles and
  Techniques, Magic or Themes and Theme Talents. Use notes for choices
  without dedicated controls and resolve situational effects at the table.

The optional `talentSlot` field on a learned ability stores the source
feature ID, a progression key such as `Class:6`, or `gm`. The ability's
own ID stays stable across edits and JSON round trips. Its local `sourceId`
points to a Class Talents group. [Allocation](../src/character/talents.ts)
checks existing assignments against their original sources and honors an
explicit `slotId` when supplied. [Class resolution](../src/character/classes.ts)
rebuilds grants and resources from the selected definitions. Use
`talent:<instance ID>` for dependent choices so removing one copy leaves
the others intact.

## Fighting Styles and Techniques

Use **Eligible** for current selections, **All** to plan ahead and
**Acquired** to review sources or remove a selection. Each learned style
opens one technique selection limited to that style. Save at any point.
The sidebar counts each unspent selection once, including pending techniques.

- Expanded Training lets you learn a style or a technique from a known style.
  Taking a style opens its included technique, even when the talent was
  the last available pick. Choosing a technique directly completes the pick.
  The editor uses a matching style’s included choice before a flexible pick.
- Use **Downtime Training** after resolving Train at the table. Record a
  technique from a known style or, with Technique Learner, record a style.
  Each recorded style includes its own technique choice. Optional training
  does not add to the sidebar count.
- **GM-Approved Exceptions** can grant extra styles and independent techniques,
  even before class selection. Losing a style removes its dependent techniques
  after confirmation. Independent GM grants remain. To replace a style,
  remove it, confirm the listed losses and choose again.
- The sheet resolves the published description and technique cards through
  the shared owner registry. Players check weapon and other requirements.

[Training resolution](../src/character/training.ts) extends the shared
opportunities. A style source keeps its local ID, published ID and grantor.
The optional version 1 `trainingSlot` on a style or ability identifies the
granting feature or talent instance and pick index. The included technique
uses `style:<local style ID>`. Direct and trained techniques point to their
style through `sourceId`. The draft holds pre-class techniques in `techniques`
until class selection transfers them to the sheet. Legacy sheets keep
existing IDs, including Vesper’s Skirmish and Double Charge. A previously
recorded style with its own parent also supplies the included choice.

## Learning magic

Open **Magic** to see remaining choices and their sources. Each of Magic Traditions,
Battle Spells and Rituals has Eligible, All and Acquired views. A hero with no
magic can use **Browse Magic**. Search spells by name and filter by tier or
tradition. Battle spells and both talent lists use the same expanded tier
headings for matching cards. Mana costs appear beside spell tiers. The sidebar
counts each flexible choice once. Magic, navigation and Review use the same
required choices. Unmet prerequisites appear separately while optional GM
and downtime follow-ups stay available in Magic. Earlier Magic notes remain
visible as text.

- Learning a tradition opens one tier 0 choice. A second grant of the same
  tradition offers another unlearned tier 0 spell if one exists. When all
  are known, the grant adds no choice, warning or replacement benefit.
  An independent spell from that feature remains available. For example,
  an Arcanist with Fire Burst and Flame Bolt can still learn one Fire spell
  through Pyromancer.
- When a feature requires a tradition and every eligible tradition is
  already known, use **Choose** on a known tradition. Cleric Multiclass
  and Saint still grant their separate spell from the chosen tradition.
  Divine Magic only offers traditions with a tier 0 spell left. Once
  all four are known, there is nothing to select. Each source can be
  removed separately. Flexible purchases still require a new tradition.
- Starting spells are separate choices for each starting tradition.
  All eight ordinary magic features require exactly tier 1 for the additional
  starting spell. The tradition itself still grants a tier 0 spell. In a pair,
  Arcanist, Cleric, Druid and Occultist retain the additional spell. Bard,
  Magesmith and Swordmage receive only the tradition benefit. Summoner has
  no starting magic package in a pair. Magic and Review flag older tier 0
  purchases. They stay while their grant and tradition qualify. Removing
  one reopens an exact tier 1 choice.
  Later choices keep the tier of the
  granting level. A spell or tradition choice pays for either path. Picking
  a tradition leaves its included tier 0 choice open. An individual grant
  such as Quick Heal leaves the Life tradition locked unless learned separately.
- Druid Magic progression and Expanded Druid Magic allow spells from Nature
  and other known traditions on the Druid list. Nature is already granted
  and cannot be purchased again. Spell access still respects explicit
  exclusions, subclass lists and faith requirements.
- Clerics record three associations agreed with the GM under **Faith Associations**.
  These restrict learning and do not spend the separate Holy or Unholy choice.
- **Downtime Training** records successful Train activities. Spell Learner
  also allows a tradition. Handle costs and rolls at the table. For ritual
  study at tier 3, record an experience and confirm its relevance and study
  of the instructions. Resolve casting manually. **GM-Approved Exceptions**
  keeps independent grants separate from earned selections.
- Review losses before confirming changes. The sheet groups learned spells
  by action and lists rituals under Rituals. The Hero tab lists learned
  spells by tradition and tier with acquisition sources. A standalone spell
  leaves its tradition unlearned. Mana follows class progression or the applicable archetype schedule.

[Magic resolution](../src/character/magic.ts) uses optional version 1
`magicSlot` values on tradition sources and learned abilities. A dependent
choice uses `zero:<local tradition ID>`. Pre-class spells and rituals live
in `spells` until the first class selection. Faith associations live in
`classChoice.picks.faith`. The Vite extractor emits a compact official
ID-to-tier lookup so checking outstanding choices can skip the rich catalog.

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

## Manual stat adjustments

On the character sheet, open **Hero → Stat Adjustments** below Hero Statistics.
Enter signed whole numbers for maximum HP, recoveries, mana, proficiency bonus,
Guard or Spirit. Add an optional note and select **Apply Adjustments**. Clear
a field or enter zero to remove that adjustment. The panel previews the result
before saving. Closing the tab without applying discards unsubmitted edits.

The **Calculated** column includes published benefits. Proficiency changes
also feed the calculated HP and defenses. **Total** includes the direct
adjustment for that row. An existing GM override fixes the final Guard or
Spirit score until cleared in the editor. Its adjustment stays saved while
the override is active. Resource maximums stop at zero. A mana adjustment
can give a hero a mana pool without teaching spells.

Full counters follow their new maximum when it is a whole number from
0 through 9,007,199,254,740,991. If a custom or adjusted maximum is outside
that range or fractional, the sheet flags it and retains the recorded
counter. The original maximum and adjustment stay in the export. A counter
above its maximum can still be spent one point at a time. Gold can include
fractions.

Damage, spent recoveries and spent mana stay at their current values.
As with other reductions, check a spent counter if the new maximum falls
below it. Gear changes preserve current counters. Temporary HP, encounter
uses and unrelated notes stay intact.

The optional version 1 `adjustments` object travels with local copies and
JSON exports. [The resolver](../src/character/resolve.ts) combines it with
the base sheet at display time. Demigod’s Divine Body and the Ring of Heroism
already increase proficiency. The effective bonus feeds the roller, strike
criticals, defenses, applicable HP benefits and Legendary Relic User’s
alignment limit. The class resolver determines eligibility from the published
benefit for both the base capacity and the live limit. Other heroes keep
their stored capacity. Leave automatic bonuses out of manual entries.

## Checking defenses

Open **Defenses** to see Guard and Spirit and the source of each bonus.
The top scores match Review and the character sheet. The **Calculated**
row includes proficiency changes and precedes direct defense adjustments and final overrides. Use **GM-Approved Exceptions**
here to enter a final Guard or Spirit score. Clear a field to use the
current calculation again. The same saved override fields previously
appeared under Class and Subclass. Prior Defenses Notes remain available as read-only text.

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
for ancestry, class, subclass, talent, experience and equipment changes,
unsaved edits and permanent hero deletion. Replacing automatic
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

**New Hero** starts a blank level 1 draft. The first edit or **Save Hero**
creates its browser copy. Further edits save immediately. The editor URL
tracks the open saved hero so refreshing returns to the same record.
Choosing Hero Editor from the main menu keeps your current hero. After
switching away from a saved hero, Back and Forward reopen the saved versions
of the heroes you visited. Individual edits do not add history entries.

The editor and sheet briefly show **Saved** for three seconds after an
automatic save. A successful manual save changes **Save Hero** to
**✓ Saved!** for four seconds. Both indicators wait for the browser write
to succeed. A failed write leaves edits in memory and shows a persistent
warning. **Export JSON before leaving, reloading or changing browser settings.**
Keep the exported file until you verify a successful save.

- **Storage limit reached** — back up your heroes before freeing space. Clearing site data removes local heroes.
- **Storage blocked** — check the site's storage permissions and retry.
- **Changed or missing copy** — open Manage Heroes after exporting. Load the latest copy or import your backup as a separate hero.
- **Invalid draft** — check the edited fields. A backup with invalid values may need repair before import.
- **Unreadable saved copy** — keep the unsaved export and use Manage Heroes to download the original separately if available.
- **Other failures** — the browser did not establish a specific cause. Keep the export and check browser storage before retrying.

In the editor and on the sheet, **Retry Save** uses the last successful save
to check for changes in another tab. Back and in-app links ask before
discarding failed edits. Cancel to keep editing, then retry or export.
The browser may also warn before a reload or tab close. Unsaved edits
exist only in the open tab until a write succeeds or you export them.

**Use one editing tab per hero.** Each tab keeps the version it last loaded
or saved. Before saving or deleting, the app compares that version with
browser storage. If another tab has already saved a different version or
deleted the hero, the stale action fails. Retry uses the same baseline.
Export the conflicting draft first, then reopen Manage Heroes for a fresh
list. Load the latest saved copy or import your backup as a separate hero.
Duplication copies the saved snapshot shown in Manage Heroes.

The comparison and write are separate. Two overlapping saves can both
report success while only one edit survives. Open tabs do not live-sync.
Keep JSON backups when transferring edits between tabs or devices.

**Export JSON** downloads the current draft even if saving failed.
**Import JSON** reads a version 1 draft and saves a copy under a fresh
hero ID, preserving local source IDs. If you edit the draft, change sections
or switch heroes while the file is being read, the editor cancels that import.
Choose the file again when ready. Backups include personal notes, so
review them before sharing.

Import accepts files up to **10 MiB** including the encoded portrait.
The editor checks file size before reading. A failed import leaves the open
hero and any unsaved edits in place. Browser storage can fill up even for
a file within the limit. Keep your backup until you verify the saved copy.

The sheet displays embedded base64 PNG, JPEG, GIF and WebP portraits up to
**2 MiB** of image file data after base64 decoding. External addresses,
unsupported formats and broken images use the usual placeholder. Export
retains the portrait string. An oversized supported portrait in an existing
save stays hidden. To import a backup containing one, shrink or remove the
image in a separate copy first.

If a saved hero needs numerical repair, open **Manage Heroes** and choose
**Export Original JSON**. Keep the original safe. Edit a copy in a text
editor, find the field named in the warning (for example, `state.hp` means
`hp` inside `state`) and enter the intended value. Import the corrected
copy and check the sheet. If another field is flagged, correct it too.
The original remains in browser storage and its warning stays visible.

**Unreadable record** means the app could not safely interpret the stored
text or match its ID to the storage key. **Manage Heroes** lists it by
storage ID and offers **Export Original JSON** whenever the browser can
read the text. The download preserves the text exactly, including malformed
JSON and whitespace. Keep it as a backup. Correct a separate copy before
importing it. Export cannot recover deleted or inaccessible browser data.

### Review Rules Updates

**Review Rules Updates** appears on the saved hero's sheet and in Hero
Editor when a stored class value differs from the current rules or a
class resource needs attention. The sheet link opens the comparison
in the editor. A difference may be intentional. Opening a hero, checking
the comparison or dismissing it leaves the saved record alone.

1. Use **Export Backup** to download the saved hero before making changes.
2. In **Character Rules Update**, check only the values you want to
   replace. The left side shows the saved base and the right side shows
   the published value. **After Applying** shows changes to effective
   totals and counters, including the effect of existing adjustments.
3. Choose **Apply Selected Changes** to save, or **Cancel** or Escape to
   keep everything. Unchecked differences can keep the review link visible.
   If saving fails, use **Export JSON** to keep the edited copy. Retry
   after addressing the storage issue. Preserve both copies if another
   tab changed the record.

This action supports ordinary single-class heroes through level 10 with a
recorded class and consistent progression, without archetypes or pending
dual setup. It can update base HP, recoveries, an existing mana maximum,
a single recorded Land speed with a matching class bonus, and additions
to weapon or armor training. It leaves GM adjustments and overrides intact.
A later selection or level change that would replace a flagged base shows
a separate warning. Read the proposed values before confirming.

A full counter follows a changed maximum when the previous limit is
known. For example, 14 base HP with a +3 adjustment and 17 current HP
becomes 21 current HP if the base rises to 18. Spent and surplus amounts
remain. If an old limit depends on a benefit that may have changed, the
current amount stays put. Check that amount with your GM. Temporary HP
and companion state stay intact. A stored balance alone cannot establish
a class resource. An unverified class tracker may be hidden while the
original data stays in your backup. Gear and adjustments can still supply
mana separately.

Review reductions in training, custom movement, unavailable resources,
complex builds and retired choices with your GM. **Review in Editor**
opens Review for outstanding selections and warnings. Check Class and
Equipment for training changes. Older sheets without an explicit class
may have no comparison at all. Published ability text, spells, defense
bonuses, active relic effects and companion profiles continue to resolve
when you open the hero. They can change even if you keep a saved base.

### When published choices change

A saved version 1 hero can still appear in the library and import with a
retired feature or talent. The editor and Review identify unavailable
references or purchases that no longer qualify. Open **Export JSON** to
keep a copy including the original identifiers, learned instances, sources
and gameplay state. Import creates a separate hero. Opening a record does
not replace an outdated choice with the current option.

The sheet restricts combat and populated printing while references or
eligibility are unresolved. Gear, Notes and recorded experiences remain
accessible. Review the flagged choices with your GM before changing them.
Use the existing replacement controls where available and read the loss
preview. If a retired package cannot be selected in the current editor,
keep the original and review an exported copy with the designer. A stored
total is not proof that a benefit still applies.

### Opening the sheet

Open Sheet takes you to `/character-sheet?hero=<id>`. Edit Hero returns to
the same saved record. A blank draft offers Gear and Notes. Weapons unlock
Combat before class selection. Experiences unlock Hero. Choosing ancestry
adds Combat and Hero for its grants. Full characters retain
Combat, Hero, structured equipment and the dashboard. Opening
`/character-sheet` starts with Vesper. Save Hero or the first edit creates a
local copy that this route reopens. The bundled fixture stays unchanged.
Export JSON works from either view.

The sheet combines overlapping weapon training for display. All grants
remain on the hero. Expand a technique or spell to see detailed acquisition
sources when the header shows only the shorter label.

Each draft uses a separate `legends-rise:hero:<id>` localStorage key.
Storage is specific to the browser profile and site. Clearing site data loses
local drafts. Keep exports for backup and transfers. If another tab changed
the saved record, export the current changes before reloading. The comparison
before writing or deleting can detect a stale copy. Simultaneous writes can still race.
Malformed or newer records appear separately under **Manage Heroes** with
an original download when the stored text is available. Add a reader or
migration before changing the version. Run `npm run check:content` for the
draft and content regressions.

## Version 1 and recovery

- Identity, sources, planning notes, explicit overrides and mutable
  gameplay state live once in the record. The optional `sheet` adds the rest
  of CharacterConfig, including tier and proficiency bonus. Changing normal
  progression refreshes recognized class defaults. A level-only change within
  levels 10 and above preserves the base sheet when sources are unchanged.
- Version 1 accepts older heroes without `mythicalTalents`. Each purchase
  uses a stable `mythical:<level>` slot and catalog ID. Only the spell ID
  or resistance choices live with the pick when applicable. Mythical Hero
  purchases stay with their usual owners. Import validates safe integer
  levels, slot bounds, uniqueness, repeatability and choice shape. Missing
  references remain recoverable. See [authoring and tests](content-authoring.md#mythical-talents).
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
  access to the published content. The reader retains source group labels
  and owner IDs. Resolution checks managed purchases against current grants
  without claiming to verify every legacy or custom source.
- Review includes available resource bonuses and manual adjustments even
  when a power is unavailable. Rebuilding class and archetype grants keeps
  unrecognized generated powers and their spent uses. An unavailable spell
  keeps its original selection while the source and opportunity remain.
- Early Phase 10A planning drafts without sheet or state receive empty
  gameplay state. Later schema changes should use a new version and an
  explicit migration.

> The review checkpoints and later phase notes below document the implementation history. For current authoring steps see the [detailed authoring guide](content-authoring.md).

## Phase 5 review — Learning and browsing

Within each learning section, learning and removal keep the current tabs,
filters, search text and expanded cards. A card that no longer matches the
current list disappears. Its open state returns if it appears again in the
same section. Leaving the section starts a fresh browsing session. These
preferences are local to the editor and are omitted from hero saves.

| Acceptance case | Expected result |
| --- | --- |
| Level 6 Shadow Rogue with Chronomancer | Only the level 6 class talent offers Magic. Learning and removing Haste keeps Time expanded under Acquired, retains the spell filters and keeps the card in view under All. |
| Same Rogue in Class Talents and Theme Talents | Learning and removing Low Blow and Mighty Deed preserves search, tier and expanded cards. Spending the level 6 class talent hides Learn Magic. |
| Level 6 Arcanist with Archer | The summary offers martial learning. Learning and removing Assisting Shot or Bastion leaves the other list and its filters intact. |
| Level 9 Arcanist with Archer and Saint | Both actions appear. Opening either leaves the saved hero unchanged. Spending the level 9 talent on Nature leaves only the level 6 martial choice. Spending it on Bastion hides both actions. |

Run [the learning browser checks](../scripts/check-learning-context.mjs)
with `node scripts/check-learning-context.mjs` after building. These also cover
sheet advancement, level reduction, cancellation, guided steps, dropdowns,
Review and equipment scroll position, and scene resets. The Chrome,
Playwright and build directory settings match the recovery checks below.

## Review checkpoint

After a production build, run `node scripts/check-sheet-recovery.mjs` with
Chrome and Playwright available. Set `PLAYWRIGHT_MODULE` to the absolute path
of Playwright’s `index.mjs` if it is installed separately. The optional first
argument selects a build directory other than `dist`. This browser check
uses isolated contexts and simulated storage failures.

Run `node scripts/check-rules-browser.mjs` with the same Chrome settings
to check rules review, partial acceptance, recovery, export, reimport and
print at six widths. Pass the build directory first and optionally an
existing screenshot directory second. The [rules checks](../scripts/check-rules-update.mjs)
run within `npm run check:content` using temporary in-memory definitions.

Run `node scripts/check-concurrent-tabs.mjs` for sequential stale writes,
deletion, retry, navigation cancellation and backup recovery with two tabs
sharing storage. See the [browser setup](../README.md#browser-regression-reference).

Run `node scripts/check-character-import.mjs` with the same settings for
portrait request interception, import boundaries, failed writes, original
backup recovery and counter round trips through storage and JSON. Run
`node scripts/check-companion-sheet.mjs` for companion HP and temporary HP.

Run `node scripts/check-sheet-dice.mjs` with the same settings to compare
the universal roller, expanded attacks and header d20 buttons. The check
uses fixed dice draws in isolated browser contexts and covers Vesper Vale,
custom attacks, adjusted proficiency, opposing counters and rerolls.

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

Phase 10D-1 retains the same search digest. [Talent regressions](../scripts/check-talent-editor.mjs)
cover tier limits, shared and reserved picks, repeatable instances, dependent
grants, exceptions, expenditure and JSON round trips.

Phase 10D-2 adds [theme regressions](../scripts/check-theme-editor.mjs)
for every published theme talent, duplicate sources, restricted opportunities,
cross-section allocation, repeated choices, automatic grants, sheet resolution
and JSON round trips. Run them with `npm run check:content`.

Phase 10E-1 retains the same search digest. [Training regressions](../scripts/check-training-editor.mjs)
exercise each style and technique, repeatable grants, dependencies, downtime,
incomplete drafts, legacy IDs and JSON round trips.

[Magic regressions](../scripts/check-magic-editor.mjs) cover the published
catalog, source changes, progression, ritual study, simulated Flame Magic
and Time Magic, legacy Vesper and JSON round trips. Phase 10E-2 preserves
the search digest.

[Archetype regressions](../scripts/check-archetype-editor.mjs) cover all 68
owners, level gates, feature progression, HP, multiclass exceptions, talent
and training choices, retained state and JSON round trips. Magic checks now
select Pyromancer and Chronomancer through the editor resolver. Phase 10F
retains the same search digest. Phases 10G-1 through 10G-4 retain this digest.

[Stat regressions](../scripts/check-stat-adjustments.mjs) cover Vesper, signed
changes, full and spent resources, advancement, overrides, Earth Elemental
Link, proficiency stacking, critical damage and relic alignment limits.

[Magesmith regressions](../scripts/check-magesmith-editor.mjs) exercise every
upgrade and subclass, tier restrictions, repeated grants, sheet powers,
source changes, retained state and JSON round trips.

[Integration regressions](../scripts/check-hero-review.mjs) run through
`npm run check:content`. They cover section counts, tier transitions,
overlapping sources, retained exceptions, custom content and Vesper.
[Section progress](../src/pages/HeroEditor/progress.ts) feeds both navigation
layouts and Review. [Hero resolution](../src/character/resolve.ts) supplies
the same progression, defenses and resources to Review and the sheet.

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

### Phase 10G-1 — Custom relics and custom abilities

In **Equipment** or **Gear**, choose **Add Relic** and switch **Relic Source**
to **Custom Relic**. Choose the category and tier, then configure the base
weapon, armor or shield as applicable. The category stays fixed after creation.
Use the pencil to change the name, tier, configuration, description, properties
or abilities. Each **Save Ability** updates the open relic form. Finish with
**Add to Inventory** or **Save Changes** to persist the relic.

- **Add Granted Ability** can be used repeatedly or skipped entirely. Relic
  Properties in Gear shows the definitions even when the relic is unaligned.
- Align the relic within the usual slot limit. Armor and shields also need
  to be equipped for their custom powers to appear. Handle wielding and other
  situational requirements at the table. Base equipment uses the usual Strike
  and defense rules. Freeform properties never modify calculated values.
- For blessings, curses and other independent gifts, use **Hero → Custom
  Features → Add Custom Feature**. Choose **Passive** for a simple effect.
  Use **Optional Details** for keywords, requirements or flavor. Active cards
  can display mana costs. Players spend mana manually.
- Use **Partial Success (skill rolls only)** only when the ability calls for a
  skill roll. Leave it blank for attacks. The preview and both sheet tabs
  show **Partial Success** when filled. Existing saves keep their outcome text.
- **Encounter** and **Once per scene** uses are shared across Combat and Hero.
  Tap **Ready** or **Expended** to switch an individual use. Both frequencies
  refresh at the start of the next scene. Tap **Reset Powers** in Combat
  to restore both together, including powers hidden by equipment changes.
  A limited free cast belongs to its granting feature or item. Learning the same spell separately
  leaves it available for ordinary casting.
- Unaligning or unequipping a relic keeps its spent uses until the next reset.
  Editing names, rules text or switching between the two equivalent frequencies
  preserves spent uses. Switching to an unlimited power clears its spent marker.
  Removing a custom relic ends access.
  **Removed Custom Relics → Restore** returns it unaligned with its original
  definitions. As with other equipment, removal clears spent uses and Strike overrides.

Version 1 saves can include optional `customFeatures` on the draft and
`customRelic` on an item. Both use the same plain ability definitions and
stable local IDs. The sheet derives granted instances from the item ID and
grant ID. Class edits and duplication preserve these records. Older learned
custom entries remain attached to their original sources.

### Phase 10H — Local hero management and save feedback (completed early)

**Manage Heroes** opens the local library. The current hero is marked
**Currently Open**. Each entry shows its name, level, class when known
and the last successful save time when available. Older records without
the optional version 1 `modifiedAt` timestamp remain readable. The next
successful save adds the timestamp.

- **Load** opens a saved hero in Identity. The editor asks before discarding
  unsaved changes.
- **Duplicate** creates an independent saved copy with a new hero ID and
  a copy suffix. It keeps the original open and preserves the copy’s
  talents, source associations, inventory, notes and gameplay state.
- **Export JSON** in the manager downloads that hero’s saved copy. To
  include unsaved edits, use the editor’s export instead.
- **Delete** requires the styled confirmation dialog. Confirm permanently
  deletes only that browser record. Deleting the open hero starts a blank
  draft with a fresh ID. It stays unsaved until edited or manually saved.

See [Keeping a draft](#keeping-a-draft) for save feedback and recovery.
This work was brought forward during Phase 10D-1.

### Phase 11 — Optional accounts and cross-device synchronization (future)

Offer optional user accounts with backend character storage and cross-device
synchronization. Keep local guest characters available without an account
and retain portable JSON backups through import and export. All backend
implementation is outside the scope of Phase 10.

### Future sheet enhancements

- Spell summons may depend on the effective casting tier. Account for
  upcasting, High Magic and Warlock features before deriving statistics.
  The printed spell tier alone may give the wrong result.
- Class summons and companions whose statistics depend on proficiency
  bonus may support deterministic scaling from the hero’s effective PB.
- Let players reorder combat abilities and persist their preferred order
  per hero across sessions.
