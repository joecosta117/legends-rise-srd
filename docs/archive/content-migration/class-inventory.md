# Published class inventory through Phase 6D

> **Historical record.** See the [current developer guides](../../README.md) for today’s workflow.

All 15 published owners are under [src/content/classes](../../../src/content/classes/). The original Phase 6A inventory was verified against the migrated records and the complete search index. Each class has core statistics, training and equipment, level 1 features and subclass selection, level 2 talent instructions and level 3 progression. Class and theme picks recur at 4, 6 and 9. The general ten-level table stays in Classes. Subclass gates on later talents are separate from automatic subclass progression. Summoner also has explicit third-level subclass headings.

There are 48 subclass placements, 234 talent placements and 154 class feature destinations. Thirteen classes have five talents in each tier. Summoner has 8, 7 and 7. Furyspawn has 5, 6 and 6. Brackets show selection prerequisites. Action labels identify standalone cards. Neutral entries can include actions or multiple benefits. Repetition flags reflect explicit “multiple times” wording. Named features follow publication order, including nested search destinations. Keep suggestions separate from grants.

## Migration coverage

Each entry below links to its authoritative owner. The resolver counts include the dedicated collections, ability grants, and Minion Rules. Choice containers and class or subclass identities have separate IDs. Search additionally includes class and subclass destinations.

| Owner | Batch | Subclasses | Talents | Resolver entries | Destinations |
| --- | --- | ---: | ---: | ---: | ---: |
| [Warrior](../../../src/content/classes/warrior.tsx) | 6B | 3 | 15 | 23 | 27 |
| [Swordmage](../../../src/content/classes/swordmage.tsx) | 6B | 3 | 15 | 23 | 27 |
| [Magesmith](../../../src/content/classes/magesmith.tsx) | 6B | 3 | 15 | 43 | 47 |
| [Commander](../../../src/content/classes/commander.tsx) | 6C-1 | 3 | 15 | 25 | 29 |
| [Paladin](../../../src/content/classes/paladin.tsx) | 6C-1 | 3 | 15 | 23 | 27 |
| [Seeker](../../../src/content/classes/seeker.tsx) | 6C-1 | 3 | 15 | 23 | 27 |
| [Rogue](../../../src/content/classes/rogue.tsx) | 6C-1 | 3 | 15 | 25 | 29 |
| [Arcanist](../../../src/content/classes/arcanist.tsx) | 6C-2 | 3 | 15 | 21 | 25 |
| [Cleric](../../../src/content/classes/cleric.tsx) | 6C-2 | 3 | 15 | 22 | 26 |
| [Druid](../../../src/content/classes/druid.tsx) | 6C-2 | 3 | 15 | 21 | 25 |
| [Ranger](../../../src/content/classes/ranger.tsx) | 6C-3 | 3 | 15 | 24 | 28 |
| [Occultist](../../../src/content/classes/occultist.tsx) | 6C-3 | 3 | 15 | 22 | 26 |
| [Bard](../../../src/content/classes/bard.tsx) | 6C-4 | 3 | 15 | 28 | 32 |
| [Furyspawn](../../../src/content/classes/furyspawn.tsx) | 6C-4 | 4 | 17 | 26 | 31 |
| [Summoner](../../../src/content/classes/summoner.tsx) | 6C-5 | 5 | 22 | 39 | 45 |
| Total | | 48 | 234 | 388 | 451 |

## Architecture assessment

- Reuse CardFeature, TextFeature, the existing grant, JSX links, tooltip presets, modifiers, tables, class tabs and accordion variants. Give owners and their ordered options stable IDs. Keep level, tier, selection gates, repeatability and real learning schedules queryable. Use character instances for choices, configuration for derived statistics and gameplay state for expenditure.
- Martial training opens a style and its technique rules. Expanded choices may mix styles and techniques. Spell lists constrain traditions, with further picks on different schedules for full and partial casters. Preserve mana breakpoints at levels 1, 5 and 8. Do not turn suggestions or conditional effects into automatic grants.
- Preserve Cleric deity examples and Druid Elementalist tables, Occultist and Ranger creature blocks, Summoner information panels, summon modifications and adaptations, Furyspawn form scaling and Fury, Commander assistance, Rogue expertise and Seeker movement. Bard performances and Magesmith upgrades have separate tabs. Suit models grant mutually exclusive cards. Upgrade fields belong to equipped items’ wielders.
- Warrior tests ordinary progression and repeated training. Swordmage tests both learning paths and Arcane Weapon’s inline grant. Magesmith tests an external theme grant, equipment choices and nested cards. All 12 subsequent migrations retain the same owner, renderer and resolver architecture.

## Arcanist (Arcane)

Arcane is fixed. The second tradition uses exclusions. Each teaches an additional tier 1 spell. High Magic modifies a triggering cast.

- Level 1 · Arcanist Magic, High Magic (Free)
- Level 3 · Countermagic (Reaction)
- Wizard · Studious Spell (Reaction)
- Sorcerer · Unleash Arcane (Maneuver)
- Warmage · War Magic
- Tier 1 · Expanded Arcanist Magic (repeatable), Far Spell (Reaction), Powerful Spell (Reaction), Safe Spell (Reaction), Substitute Spell
- Tier 2 · Advanced Learning [wizard subclass], Arcane Vitality (Free) [sorcerer subclass], Effortless Spell (Reaction), Magic Surge [warmage subclass], Immediate Spell (Reaction)
- Tier 3 · All Knowing [wizard subclass], Arcane Ascension [sorcerer subclass], Master Arcanist, Overpower Magic [warmage subclass], Unparalleled Magic
- Mana · 2, increasing to 5 at 5th level, and 8 at 8th level. Further magic choices at 2, 4, 6, and 9.

## Bard (Arcane and Cunning)

One listed tradition and one spell. Performance of Courage is fixed, with one more performance chosen initially and another at level 3. Preserve the six-option reference tab and both themes.

- Level 1 · Bardic Magic, Bardic Performance, Performance of Courage (Action)
- Level 3 · Expanded Performances
- Muse of Drama · Plot Twist
- Muse of Lore · Lore Drop (Reaction)
- Muse of Valor · Bardic Warrior
- Tier 1 · Expanded Bardic Magic (repeatable), Inspiring Spell (Reaction), Many Performances (repeatable), Running Performance (Reaction), Vicious Performance (Reaction)
- Tier 2 · Arcane Secrets [muse of lore subclass] (repeatable), Aggressive Performance (Reaction), Next Song (Reaction), Inspiring Drama [muse of drama subclass], Violent Rewards (Reaction) [muse of valor subclass]
- Tier 3 · Bloodlust Performance [muse of valor subclass], Favorite Performance, Greater Performance, Heroic Encore [muse of drama subclass], Loremaster [muse of lore subclass]
- Reference · Performance of Alacrity (Action), Performance of Dread (Action), Performance of Discord (Action), Performance of Harmony (Action), Performance of Restoration (Action), Performance of Rock (Action)
- Mana · 1, increasing to 3 at 5th level, and 5 at 8th level. Further magic choices at 3, 6, and 9.

## Cleric (Divine)

Holy or unholy plus a faith-appropriate tradition and a spell from each. Divine Origin includes a deity table. Prayer of Healing grants `spell.life.quick-heal` with special casting permissions.

- Level 1 · Divine Origin, Cleric Magic, Prayer of Healing
- Level 3 · Opening Prayer
- Shepherd · Divine Inspiration
- Champion · Sacred Armaments
- Invoker · Divine Wrath
- Tier 1 · Cleansing Prayer, Expanded Cleric Magic (repeatable), Guiding Spell (Reaction), Sanctified Energy, Vitality Spell (Reaction)
- Tier 2 · Invigorating Prayer, Mass Inspiration [shepherd subclass], Purifying Spell (Reaction), Wartime Healing [champion subclass], Wrathful Healing [invoker subclass]
- Tier 3 · Battle Blessings [champion subclass], Greater Inspiration [shepherd subclass], Greater Opening Prayer, Opening Condemnation [invoker subclass], Plentiful Prayers
- Mana · 2, increasing to 5 at 5th level, and 8 at 8th level. Further magic choices at 2, 4, 6, and 9.

## Commander (Martial)

Commanding Presence grants `theme.martial.natural-leader` and modifies its bonus. Keep the passive and its associated active benefits together.

- Level 1 · Fighting Style, Commanding Attack (Action), Inspiring Attack (Action), Tactical Assistance, Quick Aid (Reaction), Commanding Presence
- Level 3 · Strategic Start
- Inspirer · Uplifting Presence
- Tactician · Tactical Attack
- Warlord · Fearful Presence
- Tier 1 · Debilitate Command (Action), Inspiring Command, Expanded Training (repeatable), Expert Helper, Greater Inspiration
- Tier 2 · Dread Presence [warlord subclass], Final Gambit (Action), Inspiring Presence [inspirer subclass], Tactical Presence [tactician subclass], Uplifting Aid
- Tier 3 · Constant Helper, Tactical Stratagem [tactician subclass], Terrifying Attack [warlord subclass], Twin Command, Uplifting Attack [inspirer subclass]

## Druid (Nature)

Nature plus another listed tradition and one spell from each. Elementalist has a table. Nature’s Ally benefits allies as well as the character.

- Level 1 · Druid Magic, Shape Terrain (Action)
- Level 3 · Nature’s Ally
- Elementalist · Elemental Attunement
- Shaman · Call Spirit Animal (Action)
- Shifter · Primal Form (Maneuver)
- Tier 1 · Dangerous Terrain, Elemental Spell (Reaction), Expanded Druid Magic (repeatable), Grasping Spell (Reaction), Safe Terrain
- Tier 2 · Behemoth Form [shifter subclass], Dual Attunement [elementalist subclass], Nature's Shield (Reaction), Spirit’s Aid (Reaction) [shaman subclass], Wider Terrain
- Tier 3 · Elemental Rage (Reaction) [elementalist subclass], Nature's Respite, Perfect Transformation [shifter subclass], Spirit Shift [shaman subclass], Terrain Manipulator
- Mana · 2, increasing to 5 at 5th level, and 8 at 8th level. Further magic choices at 2, 4, 6, and 9.

## Magesmith (Arcane)

One of five traditions plus a spell. Talented Artificer modifies a theme grant. Four upgrades initially, one more at levels 5 and 8. Seventeen upgrades include seven tier gates and three weapon restrictions. Two grant wielder cards and one permits a specific spell. Separate turret commands, suit choice and rune effects.

- Level 1 · Magesmith Magic, Talented Artificer, Arcane Upgrades
- Level 3 · Expert Relic User
- Machinist · Arcane Turret (Action)
- Magemech · Mech Suit, Stalker Mode (Maneuver), Vanguard Challenge (Maneuver)
- Runesmith · Etch Rune (Action)
- Tier 1 · Additional Upgrades (repeatable), Expanded Magesmith Magic (repeatable), Infuse Armor (Reaction), Infuse Weapon (Reaction), Rapid Upgrade (Maneuver)
- Tier 2 · Advanced Mech [magemech subclass], Mass Rune [runesmith subclass], Recharge Magic Item (Action), Skittering Turret [machinist subclass], Spell Store (Free)
- Tier 3 · Dual Functioning Turret [machinist subclass], Legendary Relic User, Master Upgrader, Signature Rune [runesmith subclass], Superior Mech [magemech subclass]
- Reference · Aegis Upgrade [tier 2], Aether Upgrade [tier 2], Awareness Upgrade [tier 2], Climb Upgrade, Destruction Upgrade [tier 2], Destruction Field (Maneuver), Dimensional Upgrade, Elemental Upgrade [only on weapons], Explosive Upgrade [only on weapons], Fly Upgrade [tier 2], Fortitude Upgrade [tier 2], Gravity Upgrade [tier 2], Gravity Field (Maneuver), Keen Upgrade [only on weapons], Phase Upgrade, Resistance Upgrade, Shield Upgrade, Sight Upgrade, Water Upgrade
- Mana · 1, increasing to 3 at 5th level, and 5 at 8th level. Further magic choices at 3, 6, and 9.

## Occultist (Arcane)

Two listed traditions and one spell from each. Hex has multiple end conditions. Preserve the embedded creature block.

- Level 1 · Occultist Magic, Hex (Maneuver)
- Level 3 · Weakening Curse (Reaction)
- Warlock · Dark Empowerment
- Binder · Binder’s Familiar, Empower Familiar (Action)
- Curseblade · Curseblade Training
- Tier 1 · Curse Spell (Reaction), Dark Favor, Expanded Occultist Magic (repeatable), Punishing Spell (Reaction), Rapid Hex (Reaction)
- Tier 2 · Blinding Spell (Reaction), Burning Hex, Defensive Sacrifice (Reaction) [binder subclass], Dimensional Hex [curseblade subclass], Risky Exchange [warlock subclass]
- Tier 3 · Constant Curse, Dark Link [warlock subclass], Greater Familiar [binder subclass], Lifedrinker [curseblade subclass], Twin Hex
- Mana · 2, increasing to 5 at 5th level, and 8 at 8th level. Further magic choices at 2, 4, 6, and 9.

## Paladin (Divine)

Smites modify Strike, including damage-type choice and conditional benefits. Distinguish at-will and encounter cards from passive aura rules.

- Level 1 · Fighting Style, Protective Smite (Action), Divine Smite (Action), Restorative Touch (Maneuver)
- Level 3 · Blessed Aura
- Guardian · Divine Shield (Reaction)
- Avenger · Oath of Vengeance (Maneuver)
- Censor · Gaze of Judgement (Reaction)
- Tier 1 · Burning Smite, Communal Restoration, Divine Magic, Expanded Training (repeatable), Punishing Smite (Action)
- Tier 2 · Blinding Smite [censor subclass], Divine Martyr [guardian subclass], Cleansing Touch, Triumphant Blessing, Vengeful Reprisal (Reaction) [avenger subclass]
- Tier 3 · Avenger's Aura [avenger subclass], Banishing Smite, Omnipresent Shield [guardian subclass], Rejuvenating Touch, Relentless Judgement [censor subclass]

## Seeker (Martial)

Spirit Strike changes the defense and damage type for Strike. Seeker Speed changes all speeds. Keep the changes local to the feature.

- Level 1 · Fighting Style, Spirit Strike (Action), Shatter Essence (Action), Mystic Deflection (Reaction)
- Level 3 · Seeker Speed
- Sentinel · Ally Deflection
- Sage · Manipulate Essence (Maneuver)
- Echo Warrior · Spirit Echo (Action)
- Tier 1 · Essence Blast (Action), Expanded Training (repeatable), Force Shift (Action), Greater Shatter, Phase Rush (Maneuver)
- Tier 2 · Dimensional Echo [echo warrior subclass], Effortless Manipulations [sage subclass], Expanded Telekinesis, Purge Essence (Maneuver), Spirit Jaunt (Action) [sentinel subclass]
- Tier 3 · Dual Manipulations [sage subclass], Sacrifice Echo (Reaction) [echo warrior subclass], Spirit Sight, Total Harmony, Vigilant Sentinel [sentinel subclass]

## Ranger (Nature)

Studied Attack sequences two basic abilities. Favored Environment offers a selection with both a common benefit and environment-specific effects. Preserve the companion block.

- Level 1 · Fighting Style, Studied Attack (Action), Mark Prey (Maneuver), Monster Bestiary, Survivalist
- Level 3 · Favored Environment
- Hunter · Stalker’s Fury
- Beastheart · Primal Beast
- Warden · Warden Training
- Tier 1 · Expanded Training (repeatable), Nature's Magic, Relentless Hunter, Spring the Trap (Reaction), Study Prey (Maneuver)
- Tier 2 · Diverse Pathfinder (repeatable), Dual Predators [beastheart subclass], Hunter’s Defenses [hunter subclass], Studious Slayer, Warden’s Grasp (Reaction) [warden subclass]
- Tier 3 · Double Prey, Predator Sight, Undying Companion (Free) [beastheart subclass], Predator's Camouflage [hunter subclass], Warden's Vigor [warden subclass]

## Rogue (Martial)

Cunning Strike is conditional passive damage. Expertise grants a Cunning theme talent choice at level 1.

- Level 1 · Fighting Style, Cloak and Dagger (Action), Cunning Strike, Cheap Shot (Reaction), Expertise
- Level 3 · Slippery
- Shadow · Umbral Techniques, Shadow Leap (Maneuver)
- Investigator · Eye for Detail
- Swashbuckler · Panache
- Tier 1 · Cull the Weak, Expanded Training (repeatable), Feint Attack (Action), Finish the Wounded, Poisonous Attack (Action)
- Tier 2 · Insightful Movement (Maneuver) [investigator subclass], Low Blow, Meld the Shadows [shadow subclass], Start with Style [swashbuckler subclass], Vanish
- Tier 3 · Cunning Precision (Reaction), Investigator's Sight [investigator subclass], Mobile Panache [swashbuckler subclass], Shadow Afterimage [shadow subclass], Vicious Rhythm

## Summoner (Determined by your subclass)

Subclass supplies theme, eligible magic and summon modifications. Summon’s Adaptation grants a tier 1 class talent at level 1. Minor summon limits are 4, 5 and 6 by tier. Special Adaptations has five options. Each subclass line below pairs its alignment with its level 3 card.

| Subclass | Theme | Eligible traditions |
| --- | --- | --- |
| Elementals | Nature | Air, Earth, Fire, Ice, Water |
| Angels | Divine | Holy, Life, Protection |
| Constructs | Arcane | Arcane, Enchantment, Protection |
| Fiends | Divine | Fire, Toxic, Unholy |
| Shadows | Arcane | Death, Illusion, Shadow |

Preserve the separate minion rules, minor and major summon blocks and encounter setup.

- Level 1 · Summoner Magic, Conjure Minions (Action), Minion Rules, Conjure Summons (Action), Master Conjurer, Summon's Adaptation
- Level 3 · Summons Enhancement
- Elementals · Elemental Alignment, Elemental Burst (Action)
- Angels · Celestial Alignment, Celestial Challenge (Action)
- Constructs · Mechanical Alignment, Sentry's Slam (Action)
- Fiends · Fell Alignment, Corrupting Touch (Action)
- Shadows · Umbral Alignment, Draining Touch (Action)
- Tier 1 · Coordinated Movement (Reaction), Expanded Summoner Magic (repeatable), Explosive Sacrifice (Action), Loyal Defender, Ranged Combatant, Special Adaptations (repeatable), Spell Conduit, Summoner Warrior
- Tier 2 · Absorb Life [shadows subclass], Damning Summons [fiends subclass], Destructive Aura, Elemental Link [elementals subclass], Invigorating Summons [angels subclass], Sentinel's Sacrifice (Reaction) [constructs subclass], Supernatural Growth
- Tier 3 · Double Conjuring, Elemental Throes [elementals subclass], Endless Army, Greater Angels [angels subclass], Rapid Reconstruction [constructs subclass], Umbral Entrance [shadows subclass], Winged Terrors [fiends subclass]
- Mana · 1, increasing to 3 at 5th level, and 5 at 8th level. Further magic choices at 3, 6, and 9.

## Swordmage (Arcane)

One style, one of nine traditions and a spell. The player selects the arcane weapon. Recall scales with tier. The suggested technique is Double Charge from Skirmish.

- Level 1 · Fighting Style, Swordmage Magic, Arcane Weapon, Enspell Weapon (Maneuver)
- Level 3 · Dimensional Enspell
- Chaos Knight · Destructive Enspell (Reaction)
- Aegis · Aegis Shield (Reaction)
- Mage Hunter · Dimensional Interrupt (Reaction)
- Tier 1 · Expanded Swordmage Magic (repeatable), Expanded Training (repeatable), Focused Enspell (Maneuver), Safe Enspell (Reaction), Studious Enspell (Maneuver)
- Tier 2 · Arcane Interrupt [mage hunter subclass], Dimensional Lunge (Action), Dimensional Switch [aegis subclass], Greater Destructive Enspell [chaos knight subclass], Spell Parry (Reaction)
- Tier 3 · Dimensional Assault (Action), Frequent Interrupt [mage hunter subclass], Rapid Aegis [aegis subclass], Supreme Swordmage, Unleash Chaos [chaos knight subclass]
- Mana · 1, increasing to 3 at 5th level, and 5 at 8th level. Further magic choices at 3, 6, and 9.

## Warrior (Martial)

One starting style. Expanded Training allows one technique or style per pick. Expanded Techniques allows two in any combination with the Weapon Master gate.

- Level 1 · Fighting Style, Precision Attack (Action), Comeback Attack (Action), Interrupt Attack (Reaction)
- Level 3 · Indomitable
- Slayer · Super Critical
- Juggernaut · Unstoppable
- Weapon Master · Extraordinary Technique
- Tier 1 · Expanded Training (repeatable), Greater Interrupt, Tough, Unmatched Precision, Warrior's Charge
- Tier 2 · Comeback Technique, Expanded Techniques [weapon master subclass], Undying [juggernaut subclass], Unerring Accuracy [slayer subclass], Unyielding
- Tier 3 · Greater Technique, Juggernaut's Comeback [juggernaut subclass], Mega Critical [slayer subclass], Swift Interrupt, Weapon Flexibility [weapon master subclass]

## Furyspawn (Martial)

The route uses the Vessel module. Beast and Calamity associate with Nature, Divine with Divine and Undeath with Arcane. Origin Magic and Origin Theme are talent choices. Track Fury separately from the published thresholds at 4 and 8 points. Accelerated Fury changes the thresholds to 3 and 7. Monstrous Titan adds the huge option at level 8. The once-per-turn gain limit and scene expiry remain rules text.

- Level 1 · Fighting Style, Reckless Attack (Action), Monstrous Form (Maneuver), Fury
- Level 3 · Monstrous Regeneration
- Beast · Strength of the Hunter
- Calamity · Chosen Calamity
- Divine · Divine Type
- Undeath · Drain Life
- Tier 1 · Accelerated Fury, Expanded Training (repeatable), Origin Magic, Origin Theme, Rapid Transformation
- Tier 2 · Divine Fury [divine subclass], Dual Calamity [calamity subclass], Explosive Fury, Monstrous Titan, Savage Rend [beast subclass], Wraith Form [undeath subclass]
- Tier 3 · Always Angry, Divine Transformation [divine subclass], Greater Calamity [calamity subclass], Greater Drain [undeath subclass], Frightening Howl [beast subclass], Unkillable Monster

## Known issues carried forward from Phase 6B

- Phase 9B verified the Swordmage suggestion against Double Charge.
- Phase 9B separated Stalker Mode from the Vanguard introduction in search. Mech Suit retains both suit descriptions.
