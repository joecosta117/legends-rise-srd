# Phase 12 · Calculated companions and summons

> **Historical record.** See the [current developer guides](../../README.md) for today’s workflow.

Approved design for Legends Rise 1.5. Phase 12A covers shared reference data and editor choices. Phase 12B adds the companion resolver. Phase 12C adds the conditional Companions tab and manual gameplay state. Phase 12D integrates companion rolls and sharing with the existing dice roller and Beyond20 publisher. The rules below summarize the shared SRD sources linked in each section. Those sources remain authoritative.

**Approved interface.** Add Companions after Combat when the resolved hero owns a qualifying feature. Calculate one Minor Summons profile, one Major Summons profile, one Primal Beast profile and one Empowered Familiar profile, showing only those granted. A Beastheart or Binder with Summoner Multiclass can have both systems. Keep Combat access and share its underlying actions and expenditures.

**Settled scope.** Always show a single reusable minor statblock, regardless of number summoned. No minor HP or temporary HP inputs, instances, active list, tokens, position, group size state or replicated blocks. Players handle individuals on Roll20 tokens or paper. No regular spell summons, generic pets, automation of commands, summoning, targeting, focus, spending, damage or rests, new accounts or backend.

## Rules audit

### Shared calculations

Use the hero's resolved proficiency bonus **P** and tier **T**. Normal progression at levels 1–4, 5–7 and 8–10 is T = 1, 2, 3 and base P = 2, 4, 6. Path benefits, active relics and manual PB adjustments can change P independently. Use level directly for explicit level gates. See [class progression](../../../src/character/classes.ts), [effective PB](../../../src/character/inventory.ts) and [sheet resolution](../../../src/character/resolve.ts).

| Profile | Size | Max HP | Guard | Spirit | Base melee vs Guard |
| --- | --- | --- | --- | --- | --- |
| Minor Summons | Medium | P per minion | 10 + P | 8 + P | T physical |
| Major Summons | Medium | 10T | 10 + P | 8 + P | P physical |
| Primal Beast | Medium Animal | 8T | 10 + P | 8 + P | P physical |
| Empowered Familiar | Medium | 8T | 10 + P | 8 + P | P physical |

- [Summon keyword](../../../src/pages/ReadingAbilities/index.tsx) sets default land speed 1 unless specified. A summon can be commanded on use and thereafter by maneuver, once per turn, for an action or maneuver. It uses the hero's reaction. Without a command, incoming attacks take one Misfortune until next turn ends. At 0 HP the effect ends. Apply specific exceptions below. Primal Beast has its own command text. Its presentation flag alone grants no keyword.
- [Strike](../../../src/content/combat/strike.tsx) and [combat rules](../../../src/pages/CombatRules/index.tsx) give 1d20 + P vs Guard for strikes, with the listed creature damage replacing weapon damage. Melee normally requires engagement. Use the named defense for other attacks. Success deals full base damage, critical at defense + 5 adds P under the general rule. The general Glancing Blows rule covers creatures controlled or summoned by heroes. Preserve explicitly authored failure effects. Players resolve results, tier differences and conditions manually. Overcome uses 1d20 vs 10 without P.
- For ordinary HP counters show shaken at floor(max HP / 2), following [rounding](../../../src/pages/RulesPage/index.tsx). Temporary HP is separate and uses the higher amount when refreshed. Resistance/weakness downgrades/upgrades attacks or halves/doubles nonattack damage. Matching types cancel. Show labels only.

### [Summoner](../../../src/content/classes/summoner.tsx)

At level 1 both conjurations are Magical, Range, Summon actions within one zone.

- **Conjure Minions** is at will, P creatures per use, caps 4/5/6 by tier, until dismissed free or dead. Master Conjurer fills to cap at encounter start. Show the numbers as reference even if P changes. One group acts together, one action or maneuver each. A lesser damaging hit shakes a minion and further damage kills a shaken one. Single-target attack overkill can carry within the group and zone. Same-zone group strikes against one target use one roll and multiply only base damage by participating attackers. Show per-minion damage and that instruction beside the quick roll and in chat. No count input needed.
- **Conjure Summons** is encounter frequency, until scene end or death. Each command permits action plus maneuver or two maneuvers. Summon's Adaptation grants a tier 1 class talent. Summons Enhancement grants the matching level 3 action. All five enhancements are at will.

Alignment applies to both profiles unless qualified. Each Elementals row describes an elemental creature. Use the chosen element even if later traditions differ.

| Alignment | Persistent changes and conditional effects | Enhancement |
| --- | --- | --- |
| Air | Resist lightning, fly 1 | Elemental Burst, physical |
| Earth | Guard +2, major max HP +P | Elemental Burst, physical |
| Fire | Resist fire, weak cold, fire strikes. Major critical strike adds T ongoing fire | Elemental Burst, fire |
| Ice | Resist cold, weak fire, cold strikes. Major critical strike seizes until next turn ends | Elemental Burst, cold |
| Water | Swim 1, breathe underwater, resist fire, weak cold | Elemental Burst, physical |
| Angels | Angel, Guard and Spirit +1, resist holy, weak unholy, holy strikes. Allies in major's zone gain one Fortune on overcome | Celestial Challenge, taunt by major until next turn ends |
| Constructs | Construct, Guard +2, resist arcane, major max HP +P | Sentry's Slam, ally in same zone gains T temporary HP through scene |
| Fiends | Fiend, night vision, resist unholy, weak holy, unholy strikes. Major replaces P with 3T damage | Corrupting Touch, hinder until next turn ends |
| Shadows | Undead, night vision, resist necrotic, necrotic strikes. Cover raises targeting penalty to two Misfortune | Draining Touch, major gains T temporary HP through scene |

Elemental Burst targets 1d4+1 enemies in the major's zone vs Guard for T of the indicated type. The other four direct a major **melee** strike and add their effect on success or better. Preserve published action ownership and keywords. Display target dice as text. Keep elemental critical strike riders off Burst.

#### Talent coverage

Apply only acquired talents. Tier identifies the published category, not automatic acquisition.

| Tier | Talent | Sheet consequence |
| --- | --- | --- |
| 1 | Loyal Defender | Major max HP +P, stacking with Earth or Construct. Hero reaction can impose one Misfortune on an engaged attacker's attack against another target under the stated conditions |
| 1 | Ranged Combatant | Both gain Far Strike, magical ranged action within 3 zones, vs Guard with melee damage, type, applicable critical riders and group attack rules |
| 1 | Special Adaptations | Repeatable with distinct choices, both gain chosen fly 1, climb 1, land 2, swim 1 with underwater breathing, or night vision |
| 1 | Explosive Sacrifice | At-will action, 1d4+1 enemies in chosen summon’s zone vs Spirit, T arcane for minor or 2T for major. Attacker dies manually |
| 1 | Coordinated Movement, Spell Conduit | Retain hero reaction to move on command and magical origin/benefit sharing rules |
| 1 | Expanded Summoner Magic, Summoner Warrior | Hero learning, gear and durability only |
| 2 | Absorb Life, Damning Summons, Invigorating Summons | Absorb Life heals the major for T once per turn on death in its zone. Fiends hinder P chosen enemies there until next turn ends on conjure. Angels give hero and allies P scene temporary HP on conjure |
| 2 | Sentinel's Sacrifice | Construct reaction within one zone of major, halve triggering damage and major takes half original |
| 2 | Destructive Aura | Choose an appropriate damage type when learning. Optional dangerous major zone on conjure, T damage, can end free on later command |
| 2 | Supernatural Growth | Optional Large major or Huge from level 8. While Large, same-zone melee option at one Misfortune. Huge is engaged with everyone in its zone and takes no such penalty. Size is manual |
| 2 | Elemental Link | Hero benefits only. Keep separate from alignment |
| 3 | Double Conjuring | Once per safe rest on Conjure Summons, two majors commanded together for one maneuver |
| 3 | Elemental Throes | On death, engaged enemies take T for minor or P for major, same type mapping as Burst |
| 3 | Endless Army | Up to three minors at turn start within cap, reminder only |
| 3 | Greater Angels, Winged Terrors | Both gain fly equal to final land speed. Angels add another +1 Guard. Fiend major damage becomes 4T unholy |
| 3 | Rapid Reconstruction, Umbral Entrance | Construct major at 0 can heal shaken value for T mana. Shadow major can teleport up to one zone to engage on command |

[Staff of Summoning](../../../src/content/equipment/relicImplements.tsx) grants each conjured creature scene temporary HP of P for one creature or T for multiple. Surface the active item's rule, never change maximum HP or infer how many appeared.

### [Ranger · Beastheart](../../../src/content/classes/ranger.tsx)

Primal Beast at level 1 grants one allied spirit. Air adds fly 1. Water adds swim 1 and can breathe **only** underwater. Land gets Pounce, knocking prone on a melee strike success. Preserve the exact success wording. No listed resistances or weaknesses.

Once per turn a maneuver commands an action or maneuver. The beast uses the hero's reaction. Healing by spending a recovery heals the beast for its shaken value (4T). At 0 it dies. A recovery during a short rest resummons it at full HP. After a safe rest resummoning and type change are free.

Dual Predators (tier 2) permits command with Mark Prey and adds T to strikes against prey only. Double Prey affects target choice. Undying Companion (tier 3) is an encounter free action at 0 to heal 4T. Keep conditional bonuses visible beside damage without assuming prey or applying hero equipment.

### [Occultist · Binder](../../../src/content/classes/occultist.tsx)

The published class is Occultist. Warlock is a sibling subclass without Binder's grant. Binder’s Familiar at level 1 grants [Arcane Familiar](../../../src/content/themes/arcane.tsx) with aberration, fiend or undead type and grants Empower Familiar. The normal familiar remains a noncombat reference only, without a calculated profile or counters. Normal telepathy reaches one mile, continent, then realm by tier. Death at 0 allows full resummoning for a recovery or free after safe rest.

Empower Familiar is an at-will Magical Summon action costing T mana, Focus until scene ends. Show the focus reminder and command rules. At 0 it reverts. Hex Challenger makes the Hex target taunted by the empowered familiar. Keep Hex and Twin Hex target decisions manual.

| Type | Empowered defenses | Greater Familiar, tier 3, empowered only |
| --- | --- | --- |
| Aberration | Resist psychic | Successful strike against Hex target dazes until next turn ends |
| Fiend | Resist unholy, weak holy | Fly 1 and +T strike damage against Hex target |
| Undead | Resist necrotic, weak holy | At 0, overcome for 1 HP instead, bypassed by critical success damage or holy damage |

Defensive Sacrifice (tier 2) is an encounter reaction when a visible creature in the empowered familiar's zone takes damage. The familiar takes it instead and excess at 0 returns to the original target. No automatic transfer or form switch.

### Inherited grants and exclusions

[Multiclass rules](../../../src/pages/HeroicArchetypes/index.tsx) limit gains to listed features and exclude second-class talents. [Summoner Multiclass](../../../src/content/archetypes/summoner-multiclass.tsx) grants both conjurations and level 1 subclass features at 5 without the theme, then Enhancement and the level 3 subclass feature at 7. Include group rules as reference. Exclude Master Conjurer and Summon's Adaptation. [Ranger](../../../src/content/archetypes/ranger-multiclass.tsx) and [Occultist](../../../src/content/archetypes/occultist-multiclass.tsx) multiclass grants omit Beastheart and Binder. No other direct grants found in shared archetypes. A standalone theme Familiar, Nature companion, Divine servitor, spell grant or Summon keyword never qualifies by itself.

## Architecture and proposed data model

1. **Shared definitions.** [Companion data](../../../src/content/companions.ts) supplies all four published Monster blocks. Numeric HP and melee terms are per tier. PB terms use effective proficiency. Guard and Spirit are bases before adding P. [Class constants](../../../src/content/classes/shared.tsx) supply alignment and talent modifiers to the Summoner reference. [Monster](../../../src/components/Monster/index.tsx) renders Guard and Spirit from the corresponding `guard` and `spirit` fields. Keep rich traits in their class modules. The resolver reads shared values and retains references to the rich traits.
2. **Eligibility and choices.** Use [classFeatures and classDetails](../../../src/character/classes.ts) and [paths().inherited](../../../src/character/archetypes.ts) for active grants. Match class.summoner.conjure-minions and class.summoner.conjure-summons independently, subclass.ranger.beastheart.primal-beast and subclass.occultist.binder.binders-familiar with its granted Empower action. Respect actual grant levels and existing GM exceptions. Use classChoice.picks[featureId][0] for companionTypes and elementChoice, path picks.subclass and picks[elementFeatureId + ":0"] for inherited Elementals. Never infer alignment from spell lists. Check actual acquired talent IDs and prerequisites.
3. **Persistent choices.** The [class editor model](../../../src/character/classes.ts) uses classChoice.picks keyed by "talent:" + learned entry ID. Each Special Adaptations purchase needs a distinct option. Destructive Aura accepts the ten published damage types. The player judges subclass fit. Choose at acquisition, including GM grants. Class and Subclass allows corrections and completion of older saves. Review surfaces missing choices. Never infer a default. Aura grants no resistance.
4. **Derived sheet data.** [resolveHero](../../../src/character/resolve.ts) returns `companions` alongside `hero`. The [pure resolver](../../../src/character/companions.ts) receives the final hero progression, already loaded class details and active relics. It matches live grants against owned abilities, then computes optional `minor`, `major`, `beast` and `empowered` profiles. No profile data enters a draft or save. Each profile's `sourceId` identifies the published feature and `abilityId` identifies the learned instance. The latter lets two views share an expenditure in a later phase.

   - `pending` identifies missing or invalid choices. Known base values remain available. Without a valid alignment, the resolver omits the affected strikes and enhancement. Unknown adaptations and aura types contribute no guessed benefit. An incomplete Beastheart or Binder selection retains the common physical attack and omits type-specific benefits.
   - Resolve land speed before land-based flight. Derive Far Strike from the final melee profile, including group eligibility and critical effects. The enhancement has a separate reference to the owned action. Elemental Burst uses its own attack and damage.
   - Conditional effects stay separate from base damage and HP. Examples include `melee.againstPrey`, `melee.againstHex`, `melee.onCritical` and `conditional.destructiveAura`. Growth exposes the Large option's penalty and Huge eligibility. Double Conjuring is a flag on one major profile.
   - [Permanent numerical regressions](../../../scripts/check-companion-resolver.mjs) run with `npm run check:content`. They cover class and inherited grants, missing picks, removal, tier boundaries, effective PB, all variants and the separation of derived data from saved state.

5. **Play state.** Version 1 accepts an optional `GameplayState.companions` object. The [model](../../../src/character/model.ts) allows `major`, `secondMajor`, `beast` and `empowered` health records with current `hp` and optional `temporaryHP`, plus a separate `doubleConjuringUsed` boolean. [Import validation](../../../src/character/validateSheet.ts) requires nonnegative safe integers and rejects unknown companion fields, including individual minions or calculated statistics.

   - Unedited counters display full HP and zero temporary HP. Visiting the tab does not write to a save. Full HP restores only the selected counter and leaves temporary HP unchanged.
   - [Reconciliation](../../../src/character/companionState.ts) follows full HP to the new maximum after build, equipment or proficiency changes. Wounded HP remains unchanged up to the new maximum. Zero stays zero. Removing a qualifying grant lists the lost counters in the existing change preview. Removing Double Conjuring drops only its second row and safe-rest use. Changing a choice within a retained profile keeps its counters.
   - Conjure Summons, Undying Companion and Defensive Sacrifice use the same earned ability IDs in all views. Reset Powers clears encounter and scene expenditures. HP, temporary HP and the manual safe-rest checkbox remain independent.

## Compact sheet and sharing

- [CharacterTabs](../../../src/pages/CharacterSheet/index.tsx) loads [Companions](../../../src/pages/CharacterSheet/Companions.tsx) on first visit for a playable hero with at least one profile. Hidden tabs retain accordion state. The sheet uses the shared Counter, PowerAccordion, AbilityCard and encounter controls. The grant's published creature supplement stays in the existing hero references.
- Run `npm run check:content` for numerical and gameplay state coverage. The [browser regression](../../../scripts/check-companion-sheet.mjs) follows the Chrome setup of the dice checks. Run `node scripts/check-companion-sheet.mjs dist` after building. Append an existing directory to capture review screenshots.

### Phase 12D · Dice and Roll20

- The [sheet roller](../../../src/pages/CharacterSheet/roller.ts) holds two Fortune and Misfortune pairs for the current sheet session. The Companions tab selects the shared companion pair for manual rolls. Other tabs select the hero pair. The proficiency toggle applies to manual rolls, including overcome with proficiency off. All attack buttons use effective PB and the attacker's modifiers, even when a player opens a summon enhancement from Combat or Hero.
- **Designer ruling.** Companion rolls count as the controlling hero's rolls for [Hero Points](../../../src/pages/RollingRules/index.tsx). Spending remains manual. Rerolling keeps the higher d20, original PB, original modifier die, attack identity and resolved companion fields even after switching tabs.
- [Companion attacks](../../../src/pages/CharacterSheet/companionAttacks.tsx) builds transient strike cards and resolves learned attacks. Melee Strike and Far Strike share applicable critical effects and group instructions. Elemental Burst has its own damage. Explosive Sacrifice shows both amounts on the general card and the appropriate amount on each profile. Roll identity includes the attacker while encounter expenditure uses the original learned ID.
- [Attack controls and Share Ability](../../../src/pages/CharacterSheet/Combat.tsx) serve all three tabs. The send icon beside a Strike shares the full ability without rolling. [Ability fields](../../../src/pages/CharacterSheet/abilityMessage.ts) and [Beyond20](../../../src/pages/CharacterSheet/beyond20.ts) retain the hero as speaker, qualify attack names by profile and preserve template formatting, escaping and single-line plain text. No active creature or minion count is required.
- The [companion browser checks](../../../scripts/check-companion-sheet.mjs) capture simulated Beyond20 events. Live review should verify the destination campaign, chat appearance and plain text delivery with the actual extension.

## Published wording

**Resolved in Phase 12C.** [Glancing Blows](../../../src/pages/CombatRules/index.tsx) now explicitly includes creatures controlled or summoned by heroes. Companion profiles omit this general rule. Authored failure effects remain unchanged.

**Resolved after Phase 12E.** [Absorb Life](../../../src/content/classes/summoner.tsx) explicitly names the major summon as the recipient of the healing. The trigger, amount and once-per-turn limit are unchanged.

### Remaining suggestions for owner review

- [Ranged Combatant](../../../src/content/classes/summoner.tsx) describes matching damage and type but leaves Strike interactions implicit. State that Far Strike is a ranged Strike against Guard, retaining applicable critical effects and group attack rules. Keep melee-only instructions on enhancements.
- In the same class, specify distinct purchases for Special Adaptations, choice at acquisition for Destructive Aura, and the major summon as recipient for Draining Touch. A brief cross-reference to Huge engagement could prevent applying the Large penalty twice.

## Delivery estimate after approval

Assumes one developer familiar with the project, existing local storage and Beyond20, and no redesign of the published rules.

| Increment | Acceptance checkpoint | Developer days |
| --- | --- | ---: |
| 12A · Shared content and selections | Rulebook parity, per-purchase adaptation choices, old saves readable | 1.5–2.5 |
| 12B · Projection | All variants, inherited grants, progression and conditional riders covered by fixtures | 2–3 |
| 12C · Sheet and persistence | Conditional tab, compact profiles, counters and reset isolation | 1.5–2.5 |
| 12D · Actions and chat | Reused rolls, cards, attack messages and full shares | 1–2 |
| 12E · Regression and review | Save round trips, responsive interaction, publishing and build checks | 1–2 |
| **Total** | **Before owner review and deployment** | **7–12** |

### Phase 12E release checks

See [authoring guidance](../../content-authoring.md#class-companions-and-summons) for the shared values and mechanical metadata. The [resolver suite](../../../scripts/check-companion-resolver.mjs) covers primary profiles at every level and inherited summons at levels 5–10. The [companion sheet suite](../../../scripts/check-companion-sheet.mjs) exercises the production UI with local Beyond20 events. Live Roll20 acceptance remains a separate manual check.

A signed adjustment can put maximum HP outside the save format. Preserve recorded health and show a correction prompt until the maximum is a nonnegative safe integer. Explicit zero HP stays zero when a maximum increases.

- Exercise levels 1–10, all five elements and four other alignments, three beasts and three familiar types. Compare primary and inherited access including dual systems and negative controls. Test talent removal, changed tradition, repeated choices and missing picks.
- At T2 with adjusted P5, expect minor HP 5, cap 5, major base HP 20, default Guard 15 and Spirit 13, beast and empowered HP 16, Earth or Construct plus Loyal Defender major HP 30. Fiend major deals 6 unholy. At T3 with Winged Terrors and land 2 expect 12 unholy and fly 2. Check far and melee parity.
- Round-trip old and new saves through reload, import, export, advancement and rebuild. Verify zero HP, separate major rows, absence of minor state, cross-tab expenditures and safe-rest isolation. Compare rulebook text, links, tooltips and order.
- Run [dice checks](../../../scripts/check-sheet-dice.mjs) and [recovery checks](../../../scripts/check-sheet-recovery.mjs). Verify quick and expanded rolls, reroll, opposing modifiers, independent hero and companion settings across switches, no-P overcome, full shares without rolls, escaped text/template events, disabled sharing and real Roll20 delivery when available.
- Check keyboard, focus, touch, expanded and collapsed controls and overflow at 320, 360, 375, 390, 768 and 1280 px. Run lint with zero warnings, production build, bundle warning review and Git whitespace checks. The projection uses the existing hero resolution cache and requires no new content requests.
