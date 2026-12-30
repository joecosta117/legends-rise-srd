# Phase 17D — Class talent audit

> **Historical record.** The [dual talent checks](../../../scripts/check-dual-talents.mjs) now use published definitions directly. The table below preserves the original review. See the [current developer guides](../../README.md) for today’s workflow.

All 234 published class talents were reviewed against the 15 packages, ordinary feature definitions, subclass requirements and learning grants. The inventory uses the names visible to players. Each ID identifies the authoritative entry under `src/content/classes/`. The runtime reads the class definitions. The regression compares this inventory to the loaded IDs.

## Selection rules

- Access to either class catalog consumes no opportunities. One eligible purchase spends one available slot at its acquisition tier. Existing repeatability, restricted slots and explicit GM exceptions remain in effect.
- Naming a feature as an example does not create a purchase prerequisite. Activation costs still apply at use. An enhancement that needs an omitted feature or an unselected level 3 feature does. A subclass gate still applies alongside a feature gate.
- All 96 subclass requirements remain. Only the ten matching Summoner cases can qualify through limited subclass configuration, two for each subclass. A Furyspawn origin cannot be supplied by a Summoner alignment.
- The 20 direct feature requirements cover variable dependencies. The two Diverse Pathfinder branches specify their own required feature. Unchanged package features are identified in the inventory without redundant purchase checks.
- Additional learning always follows its source. Expanded Summoner Magic qualifies without Summoner Magic. Phase 17E supplies its subclass pool, tier checks and spell learning. Buying it grants no mana or ordinary progression.

## Collections

Numbers in the subclass column count existing gates. The direct checks column names new feature requirements by affected talent. Categories overlap. A dash indicates no case in that category. The inventory below records the precise subclasses, conditions and alternatives.

| Class | Reviewed | Subclass | Direct checks | Independent benefits or alternatives worth distinguishing | Learning grants |
|---|---:|---:|---|---|---|
| Arcanist | 15 | 6 | — | — | Expanded Arcanist Magic, Advanced Learning |
| Bard | 15 | 6 | — | Aggressive Performance, Greater Performance | Expanded Bardic Magic, Many Performances, Arcane Secrets |
| Cleric | 15 | 6 | Invigorating Prayer, Greater Opening Prayer, Opening Condemnation | Sanctified Energy | Expanded Cleric Magic |
| Commander | 15 | 6 | Constant Helper | Twin Command | Expanded Training |
| Druid | 15 | 6 | Nature's Respite | Safe Terrain, Elemental Rage | Expanded Druid Magic |
| Furyspawn | 17 | 8 | Accelerated Fury, Divine Fury, Explosive Fury, Always Angry, Unkillable Monster | Divine Transformation, Frightening Howl | Expanded Training, Origin Magic, Origin Theme |
| Magesmith | 15 | 6 | — | Legendary Relic User | Additional Upgrades, Expanded Magesmith Magic |
| Occultist | 15 | 6 | Constant Curse | — | Expanded Occultist Magic |
| Paladin | 15 | 6 | Communal Restoration, Cleansing Touch, Rejuvenating Touch | Triumphant Blessing | Divine Magic, Expanded Training |
| Ranger | 15 | 6 | — | Diverse Pathfinder | Expanded Training, Nature's Magic |
| Rogue | 15 | 6 | Low Blow, Vanish, Vicious Rhythm | — | Expanded Training |
| Seeker | 15 | 6 | Vigilant Sentinel | — | Expanded Training |
| Summoner | 22 | 10 | — | Explosive Sacrifice, Loyal Defender, Spell Conduit, Summoner Warrior, Winged Terrors | Expanded Summoner Magic |
| Swordmage | 15 | 6 | — | — | Expanded Swordmage Magic, Expanded Training |
| Warrior | 15 | 6 | Greater Interrupt, Swift Interrupt | Tough, Warrior's Charge, Weapon Flexibility | Expanded Training, Expanded Techniques |

## Designer ruling

Master Arcanist grants a second reaction restricted to Arcanist features. Countermagic is an example. The hero may buy the talent before learning any qualifying reaction. The published wording and eligibility remain unchanged.

### Confirmed rulings and applications

- **Summoner Warrior.** The designer confirmed the higher starting HP and higher recovery count independently. Training applies even when neither statistic increases. Manual equipment remains intact.
- **Diverse Pathfinder.** “Choose another environment for favored environment or two creature types for monster bestiary.” The hero can only improve features they own. No branch means no ordinary purchase. Losing the last branch removes the purchase and reports the dependent choice.
- **Warrior’s Charge.** “you can use comeback attack, precision attack, or a technique from your fighting styles that takes an action, but doesn’t include the charge action.” Comeback Attack is present. The talent supplies no missing attack or technique.
- **Rapid Reconstruction.** Mana is a cost on use. The matching Constructs configuration qualifies for purchase. The talent supplies no mana.
- **Origin Magic and Origin Theme.** Both depend on a Furyspawn origin. Expanded Training does not depend on the ordinary Fighting Style feature.
- **Summoner talents.** Endless Army grants a separate start-of-turn effect. Master Conjurer remains absent. Elemental Link depends on the selected element for its actual benefit. Phase 17F supplies the limited subclass configuration.

## Inventory

**Reviewed test input.** `scripts/check-dual-talents.mjs` reads the five columns below. Keep one row per official ID. Begin the dependency cell with `Requires Feature Name` for a required feature and use ` · ` before extra notes. Record a required subclass in its own column. Update these expectations from approved rules independently of application metadata.

“Independent” includes actions, triggers and passives that need no additional class feature to purchase. “Package” identifies an interaction with content already granted or a condition at use. The subclass column applies in every category. A plus sign marks a repeatable purchase.

### Arcanist

| Talent | Tier | Subclass | Classification and dependency | Official ID |
|---|---:|---|---|---|
| Expanded Arcanist Magic | 1+ | — | Learning · Arcanist list | `class.arcanist.expanded-arcanist-magic` |
| Far Spell | 1 | — | Independent | `class.arcanist.far-spell` |
| Powerful Spell | 1 | — | Independent | `class.arcanist.powerful-spell` |
| Safe Spell | 1 | — | Independent | `class.arcanist.safe-spell` |
| Substitute Spell | 1 | — | Independent · Exchange within the same tradition and tier | `class.arcanist.substitute-spell` |
| Advanced Learning | 2 | Wizard | Learning · Two known-tradition spells | `class.arcanist.advanced-learning` |
| Arcane Vitality | 2 | Sorcerer | Subclass | `class.arcanist.arcane-vitality` |
| Effortless Spell | 2 | — | Independent | `class.arcanist.effortless-spell` |
| Magic Surge | 2 | Warmage | Subclass · High Magic | `class.arcanist.magic-surge` |
| Immediate Spell | 2 | — | Independent | `class.arcanist.immediate-spell` |
| All Knowing | 3 | Wizard | Subclass | `class.arcanist.all-knowing` |
| Arcane Ascension | 3 | Sorcerer | Subclass · Unleash Arcane | `class.arcanist.arcane-ascension` |
| Master Arcanist | 3 | — | Independent · Class reactions including learned talents. See designer ruling. | `class.arcanist.master-arcanist` |
| Overpower Magic | 3 | Warmage | Subclass | `class.arcanist.overpower-magic` |
| Unparalleled Magic | 3 | — | Package · High Magic | `class.arcanist.unparalleled-magic` |

### Bard

| Talent | Tier | Subclass | Classification and dependency | Official ID |
|---|---:|---|---|---|
| Expanded Bardic Magic | 1+ | — | Learning · Bard list | `class.bard.expanded-bardic-magic` |
| Inspiring Spell | 1 | — | Independent | `class.bard.inspiring-spell` |
| Many Performances | 1+ | — | Learning · Another performance | `class.bard.many-performances` |
| Running Performance | 1 | — | Package · Bardic Performance | `class.bard.running-performance` |
| Vicious Performance | 1 | — | Package · Bardic Performance | `class.bard.vicious-performance` |
| Arcane Secrets | 2+ | Muse of Lore | Learning · Any tradition | `class.bard.arcane-secrets` |
| Aggressive Performance | 2 | — | Multiple benefits or alternatives · Performance trigger, then strike or tier 0 spell | `class.bard.aggressive-performance` |
| Next Song | 2 | — | Package · Requires another performance to switch at use | `class.bard.next-song` |
| Inspiring Drama | 2 | Muse of Drama | Subclass | `class.bard.inspiring-drama` |
| Violent Rewards | 2 | Muse of Valor | Subclass | `class.bard.violent-rewards` |
| Bloodlust Performance | 3 | Muse of Valor | Subclass · Bardic Performance | `class.bard.bloodlust-performance` |
| Favorite Performance | 3 | — | Package · Choose a known performance. Overlap needs another at use | `class.bard.favorite-performance` |
| Greater Performance | 3 | — | Multiple benefits or alternatives · Courage qualifies. Apply other clauses only to known performances | `class.bard.greater-performance` |
| Heroic Encore | 3 | Muse of Drama | Subclass | `class.bard.heroic-encore` |
| Loremaster | 3 | Muse of Lore | Subclass | `class.bard.loremaster` |

### Cleric

| Talent | Tier | Subclass | Classification and dependency | Official ID |
|---|---:|---|---|---|
| Cleansing Prayer | 1 | — | Package · Quick Heal from Prayer of Healing | `class.cleric.cleansing-prayer` |
| Expanded Cleric Magic | 1+ | — | Learning · Faith list | `class.cleric.expanded-cleric-magic` |
| Guiding Spell | 1 | — | Independent | `class.cleric.guiding-spell` |
| Sanctified Energy | 1 | — | Multiple benefits or alternatives · Resistance applies independently of damage conversion | `class.cleric.sanctified-energy` |
| Vitality Spell | 1 | — | Independent | `class.cleric.vitality-spell` |
| Invigorating Prayer | 2 | — | Requires Opening Prayer | `class.cleric.invigorating-prayer` |
| Mass Inspiration | 2 | Shepherd | Subclass · Divine Inspiration | `class.cleric.mass-inspiration` |
| Purifying Spell | 2 | — | Independent | `class.cleric.purifying-spell` |
| Wartime Healing | 2 | Champion | Subclass · Quick Heal | `class.cleric.wartime-healing` |
| Wrathful Healing | 2 | Invoker | Subclass · Quick Heal | `class.cleric.wrathful-healing` |
| Battle Blessings | 3 | Champion | Subclass | `class.cleric.battle-blessings` |
| Greater Inspiration | 3 | Shepherd | Subclass · Divine Inspiration | `class.cleric.greater-inspiration` |
| Greater Opening Prayer | 3 | — | Requires Opening Prayer | `class.cleric.greater-opening-prayer` |
| Opening Condemnation | 3 | Invoker | Requires Opening Prayer | `class.cleric.opening-condemnation` |
| Plentiful Prayers | 3 | — | Package · Prayer of Healing | `class.cleric.plentiful-prayers` |

### Commander

| Talent | Tier | Subclass | Classification and dependency | Official ID |
|---|---:|---|---|---|
| Debilitate Command | 1 | — | Independent | `class.commander.debilitate-command` |
| Inspiring Command | 1 | — | Independent | `class.commander.inspiring-command` |
| Expanded Training | 1+ | — | Learning · Style or technique | `class.commander.expanded-training` |
| Expert Helper | 1 | — | Independent · Ordinary Help | `class.commander.expert-helper` |
| Greater Inspiration | 1 | — | Package · Inspiring Attack | `class.commander.greater-inspiration` |
| Dread Presence | 2 | Warlord | Subclass | `class.commander.dread-presence` |
| Final Gambit | 2 | — | Independent | `class.commander.final-gambit` |
| Inspiring Presence | 2 | Inspirer | Subclass | `class.commander.inspiring-presence` |
| Tactical Presence | 2 | Tactician | Subclass | `class.commander.tactical-presence` |
| Uplifting Aid | 2 | — | Independent · Ordinary Help | `class.commander.uplifting-aid` |
| Constant Helper | 3 | — | Requires Quick Aid | `class.commander.constant-helper` |
| Tactical Stratagem | 3 | Tactician | Subclass · Inspiring Attack | `class.commander.tactical-stratagem` |
| Terrifying Attack | 3 | Warlord | Subclass · Inspiring Attack | `class.commander.terrifying-attack` |
| Twin Command | 3 | — | Multiple benefits or alternatives · Qualifying action such as Commanding Attack | `class.commander.twin-command` |
| Uplifting Attack | 3 | Inspirer | Subclass · Inspiring Attack | `class.commander.uplifting-attack` |

### Druid

| Talent | Tier | Subclass | Classification and dependency | Official ID |
|---|---:|---|---|---|
| Dangerous Terrain | 1 | — | Package · Shape Terrain | `class.druid.dangerous-terrain` |
| Elemental Spell | 1 | — | Independent | `class.druid.elemental-spell` |
| Expanded Druid Magic | 1+ | — | Learning · Druid list | `class.druid.expanded-druid-magic` |
| Grasping Spell | 1 | — | Independent | `class.druid.grasping-spell` |
| Safe Terrain | 1 | — | Multiple benefits or alternatives · Applies to qualifying zones, independent of Nature’s Ally | `class.druid.safe-terrain` |
| Behemoth Form | 2 | Shifter | Subclass · Primal Form | `class.druid.behemoth-form` |
| Dual Attunement | 2 | Elementalist | Subclass · Elemental Attunement | `class.druid.dual-attunement` |
| Nature's Shield | 2 | — | Independent | `class.druid.natures-shield` |
| Spirit’s Aid | 2 | Shaman | Subclass · Call Spirit Animal | `class.druid.spirits-aid` |
| Wider Terrain | 2 | — | Package · Shape Terrain | `class.druid.wider-terrain` |
| Elemental Rage | 3 | Elementalist | Multiple benefits or alternatives · Elemental Attunement. Dual Attunement is optional | `class.druid.elemental-rage` |
| Nature's Respite | 3 | — | Requires Nature’s Ally | `class.druid.natures-respite` |
| Perfect Transformation | 3 | Shifter | Subclass · Primal Form | `class.druid.perfect-transformation` |
| Spirit Shift | 3 | Shaman | Subclass · Call Spirit Animal | `class.druid.spirit-shift` |
| Terrain Manipulator | 3 | — | Package · Shape Terrain and mana on use | `class.druid.terrain-manipulator` |

### Furyspawn

| Talent | Tier | Subclass | Classification and dependency | Official ID |
|---|---:|---|---|---|
| Accelerated Fury | 1 | — | Requires Fury | `class.furyspawn.accelerated-fury` |
| Expanded Training | 1+ | — | Learning · Style or technique | `class.furyspawn.expanded-training` |
| Origin Magic | 1 | — | Learning · Origin tradition. No Furyspawn origin in the dual package | `class.furyspawn.origin-magic` |
| Origin Theme | 1 | — | Learning · Origin theme and restricted pick. No dual origin | `class.furyspawn.origin-theme` |
| Rapid Transformation | 1 | — | Package · Monstrous Form | `class.furyspawn.rapid-transformation` |
| Divine Fury | 2 | Divine | Requires Fury | `class.furyspawn.divine-fury` |
| Dual Calamity | 2 | Calamity | Subclass · Chosen Calamity | `class.furyspawn.dual-calamity` |
| Explosive Fury | 2 | — | Requires Fury | `class.furyspawn.explosive-fury` |
| Monstrous Titan | 2 | — | Package · Monstrous Form | `class.furyspawn.monstrous-titan` |
| Savage Rend | 2 | Beast | Subclass · Monstrous Form | `class.furyspawn.savage-rend` |
| Wraith Form | 2 | Undeath | Subclass · Monstrous Form | `class.furyspawn.wraith-form` |
| Always Angry | 3 | — | Requires Fury | `class.furyspawn.always-angry` |
| Divine Transformation | 3 | Divine | Multiple benefits or alternatives · Divine form. Angel uses regeneration, demon retaliates | `class.furyspawn.divine-transformation` |
| Greater Calamity | 3 | Calamity | Subclass · Chosen Calamity | `class.furyspawn.greater-calamity` |
| Greater Drain | 3 | Undeath | Subclass | `class.furyspawn.greater-drain` |
| Frightening Howl | 3 | Beast | Multiple benefits or alternatives · Monstrous Form or Fury triggers | `class.furyspawn.frightening-howl` |
| Unkillable Monster | 3 | — | Requires Fury · Also uses Monstrous Form | `class.furyspawn.unkillable-monster` |

### Magesmith

| Talent | Tier | Subclass | Classification and dependency | Official ID |
|---|---:|---|---|---|
| Additional Upgrades | 1+ | — | Learning · Two extra Arcane Upgrades | `class.magesmith.additional-upgrades` |
| Expanded Magesmith Magic | 1+ | — | Learning · Magesmith list | `class.magesmith.expanded-magesmith-magic` |
| Infuse Armor | 1 | — | Independent | `class.magesmith.infuse-armor` |
| Infuse Weapon | 1 | — | Independent | `class.magesmith.infuse-weapon` |
| Rapid Upgrade | 1 | — | Package · Arcane Upgrades | `class.magesmith.rapid-upgrade` |
| Advanced Mech | 2 | Magemech | Subclass · Chosen mech model | `class.magesmith.advanced-mech` |
| Mass Rune | 2 | Runesmith | Subclass · Etch Rune | `class.magesmith.mass-rune` |
| Recharge Magic Item | 2 | — | Independent | `class.magesmith.recharge-magic-item` |
| Skittering Turret | 2 | Machinist | Subclass · Arcane Turret | `class.magesmith.skittering-turret` |
| Spell Store | 2 | — | Independent | `class.magesmith.spell-store` |
| Dual Functioning Turret | 3 | Machinist | Subclass · Arcane Turret | `class.magesmith.dual-functioning-turret` |
| Legendary Relic User | 3 | — | Multiple benefits or alternatives · Sets alignment limit directly. Expert Relic User is unnecessary | `class.magesmith.legendary-relic-user` |
| Master Upgrader | 3 | — | Package · Arcane Upgrades | `class.magesmith.master-upgrader` |
| Signature Rune | 3 | Runesmith | Subclass · Etch Rune | `class.magesmith.signature-rune` |
| Superior Mech | 3 | Magemech | Subclass · Mech suit | `class.magesmith.superior-mech` |

### Occultist

| Talent | Tier | Subclass | Classification and dependency | Official ID |
|---|---:|---|---|---|
| Curse Spell | 1 | — | Independent | `class.occultist.curse-spell` |
| Dark Favor | 1 | — | Package · Hex | `class.occultist.dark-favor` |
| Expanded Occultist Magic | 1+ | — | Learning · Occultist list | `class.occultist.expanded-occultist-magic` |
| Punishing Spell | 1 | — | Independent | `class.occultist.punishing-spell` |
| Rapid Hex | 1 | — | Package · Hex | `class.occultist.rapid-hex` |
| Blinding Spell | 2 | — | Independent | `class.occultist.blinding-spell` |
| Burning Hex | 2 | — | Package · Hex | `class.occultist.burning-hex` |
| Defensive Sacrifice | 2 | Binder | Subclass · Empowered familiar | `class.occultist.defensive-sacrifice` |
| Dimensional Hex | 2 | Curseblade | Subclass · Hex | `class.occultist.dimensional-hex` |
| Risky Exchange | 2 | Warlock | Subclass | `class.occultist.risky-exchange` |
| Constant Curse | 3 | — | Requires Weakening Curse | `class.occultist.constant-curse` |
| Dark Link | 3 | Warlock | Subclass · Hex | `class.occultist.dark-link` |
| Greater Familiar | 3 | Binder | Subclass · Empowered familiar and its creature type | `class.occultist.greater-familiar` |
| Lifedrinker | 3 | Curseblade | Subclass · Hex | `class.occultist.lifedrinker` |
| Twin Hex | 3 | — | Package · Hex | `class.occultist.twin-hex` |

### Paladin

| Talent | Tier | Subclass | Classification and dependency | Official ID |
|---|---:|---|---|---|
| Burning Smite | 1 | — | Package · Divine Smite | `class.paladin.burning-smite` |
| Communal Restoration | 1 | — | Requires Restorative Touch | `class.paladin.communal-restoration` |
| Divine Magic | 1 | — | Learning · Holy or Unholy | `class.paladin.divine-magic` |
| Expanded Training | 1+ | — | Learning · Style or technique | `class.paladin.expanded-training` |
| Punishing Smite | 1 | — | Independent | `class.paladin.punishing-smite` |
| Blinding Smite | 2 | Censor | Subclass · Divine Smite | `class.paladin.blinding-smite` |
| Divine Martyr | 2 | Guardian | Subclass · Divine Shield | `class.paladin.divine-martyr` |
| Cleansing Touch | 2 | — | Requires Restorative Touch | `class.paladin.purifying-touch` |
| Triumphant Blessing | 2 | — | Multiple benefits or alternatives · Overcome trigger, independent of Blessed Aura | `class.paladin.triumphant-blessing` |
| Vengeful Reprisal | 2 | Avenger | Subclass · Oath of Vengeance | `class.paladin.vengeful-reprisal` |
| Avenger's Aura | 3 | Avenger | Subclass | `class.paladin.avengers-aura` |
| Banishing Smite | 3 | — | Package · Divine Smite | `class.paladin.banishing-smite` |
| Omnipresent Shield | 3 | Guardian | Subclass · Divine Shield | `class.paladin.omnipresent-shield` |
| Rejuvenating Touch | 3 | — | Requires Restorative Touch | `class.paladin.rejuvenating-touch` |
| Relentless Judgement | 3 | Censor | Subclass · Gaze of Judgement | `class.paladin.relentless-judgement` |

### Ranger

| Talent | Tier | Subclass | Classification and dependency | Official ID |
|---|---:|---|---|---|
| Expanded Training | 1+ | — | Learning · Style or technique | `class.ranger.expanded-training` |
| Nature's Magic | 1 | — | Learning · Nature | `class.ranger.natures-magic` |
| Relentless Hunter | 1 | — | Package · Mark Prey | `class.ranger.relentless-hunter` |
| Spring the Trap | 1 | — | Package · Mark Prey | `class.ranger.spring-the-trap` |
| Study Prey | 1 | — | Package · Mark Prey and ordinary Study | `class.ranger.study-prey` |
| Diverse Pathfinder | 2+ | — | Restricted alternatives · Each purchase selects only an owned branch | `class.ranger.diverse-pathfinder` |
| Dual Predators | 2 | Beastheart | Subclass · Primal Beast and Mark Prey | `class.ranger.dual-predators` |
| Hunter’s Defenses | 2 | Hunter | Subclass · Mark Prey | `class.ranger.hunters-defenses` |
| Studious Slayer | 2 | — | Independent · Ordinary Study | `class.ranger.studious-slayer` |
| Warden’s Grasp | 2 | Warden | Subclass · Mark Prey | `class.ranger.wardens-grasp` |
| Double Prey | 3 | — | Package · Mark Prey | `class.ranger.double-prey` |
| Predator Sight | 3 | — | Package · Mark Prey | `class.ranger.predator-sight` |
| Undying Companion | 3 | Beastheart | Subclass · Primal Beast | `class.ranger.undying-companion` |
| Predator's Camouflage | 3 | Hunter | Subclass · Mark Prey | `class.ranger.predators-camouflage` |
| Warden's Vigor | 3 | Warden | Subclass · Mark Prey | `class.ranger.wardens-vigor` |

### Rogue

| Talent | Tier | Subclass | Classification and dependency | Official ID |
|---|---:|---|---|---|
| Cull the Weak | 1 | — | Independent | `class.rogue.cull-the-weak` |
| Expanded Training | 1+ | — | Learning · Style or technique | `class.rogue.expanded-training` |
| Feint Attack | 1 | — | Independent | `class.rogue.feint-attack` |
| Finish the Wounded | 1 | — | Independent | `class.rogue.finish-the-wounded` |
| Poisonous Attack | 1 | — | Independent | `class.rogue.poisonous-attack` |
| Insightful Movement | 2 | Investigator | Subclass | `class.rogue.insightful-movement` |
| Low Blow | 2 | — | Requires Cheap Shot | `class.rogue.low-blow` |
| Meld the Shadows | 2 | Shadow | Subclass · Shadow Leap | `class.rogue.meld-the-shadows` |
| Start with Style | 2 | Swashbuckler | Subclass · Panache | `class.rogue.start-with-style` |
| Vanish | 2 | — | Requires Slippery | `class.rogue.vanish` |
| Cunning Precision | 3 | — | Package · Cunning Strike | `class.rogue.cunning-precision` |
| Investigator's Sight | 3 | Investigator | Subclass | `class.rogue.investigators-sight` |
| Mobile Panache | 3 | Swashbuckler | Subclass · Panache | `class.rogue.mobile-panache` |
| Shadow Afterimage | 3 | Shadow | Subclass · Shadow Leap | `class.rogue.shadow-afterimage` |
| Vicious Rhythm | 3 | — | Requires Cheap Shot | `class.rogue.vicious-rhythm` |

### Seeker

| Talent | Tier | Subclass | Classification and dependency | Official ID |
|---|---:|---|---|---|
| Essence Blast | 1 | — | Independent | `class.seeker.essence-blast` |
| Expanded Training | 1+ | — | Learning · Style or technique | `class.seeker.expanded-training` |
| Force Shift | 1 | — | Independent | `class.seeker.force-shift` |
| Greater Shatter | 1 | — | Package · Shatter Essence | `class.seeker.greater-shatter` |
| Phase Rush | 1 | — | Independent | `class.seeker.phase-rush` |
| Dimensional Echo | 2 | Echo Warrior | Subclass · Spirit Echo | `class.seeker.dimensional-echo` |
| Effortless Manipulations | 2 | Sage | Subclass · Manipulate Essence | `class.seeker.effortless-manipulations` |
| Expanded Telekinesis | 2 | — | Independent | `class.seeker.expanded-telekinesis` |
| Purge Essence | 2 | — | Independent | `class.seeker.purge-essence` |
| Spirit Jaunt | 2 | Sentinel | Subclass | `class.seeker.spirit-jaunt` |
| Dual Manipulations | 3 | Sage | Subclass · Manipulate Essence | `class.seeker.dual-manipulations` |
| Sacrifice Echo | 3 | Echo Warrior | Subclass · Spirit Echo | `class.seeker.sacrifice-echo` |
| Spirit Sight | 3 | — | Independent | `class.seeker.spirit-sight` |
| Total Harmony | 3 | — | Independent | `class.seeker.total-harmony` |
| Vigilant Sentinel | 3 | Sentinel | Requires Mystic Deflection | `class.seeker.vigilant-sentinel` |

### Summoner

| Talent | Tier | Subclass | Classification and dependency | Official ID |
|---|---:|---|---|---|
| Coordinated Movement | 1 | — | Package · Command a summoned creature | `class.summoner.coordinated-movement` |
| Expanded Summoner Magic | 1+ | — | Learning · Subclass pool. No Summoner Magic required | `class.summoner.expanded-summoner-magic` |
| Explosive Sacrifice | 1 | — | Multiple benefits or alternatives · Minor or major summon | `class.summoner.explosive-sacrifice` |
| Loyal Defender | 1 | — | Multiple benefits or alternatives · Major HP and protection near either summon | `class.summoner.loyal-defender` |
| Ranged Combatant | 1 | — | Package · Minor and major summons | `class.summoner.ranged-combatant` |
| Special Adaptations | 1+ | — | Package · Choose distinct adaptations | `class.summoner.special-adaptations` |
| Spell Conduit | 1 | — | Multiple benefits or alternatives · Cast from a summon or share a major summon effect | `class.summoner.spell-conduit` |
| Summoner Warrior | 1 | — | Multiple benefits or alternatives · Keep higher HP and recoveries independently. Always grant training | `class.summoner.summoner-warrior` |
| Absorb Life | 2 | Shadows | Subclass · Major summon | `class.summoner.absorb-life` |
| Damning Summons | 2 | Fiends | Subclass · Conjure Summons | `class.summoner.damning-summons` |
| Destructive Aura | 2 | — | Package · Major summon and damage type choice | `class.summoner.destructive-aura` |
| Elemental Link | 2 | Elementals | Subclass · Chosen element. Element benefits integrate in 17F | `class.summoner.elemental-link` |
| Invigorating Summons | 2 | Angels | Subclass · Conjure Summons | `class.summoner.invigorating-summons` |
| Sentinel's Sacrifice | 2 | Constructs | Subclass · Major summon | `class.summoner.sentinels-sacrifice` |
| Supernatural Growth | 2 | — | Package · Major summon | `class.summoner.supernatural-growth` |
| Double Conjuring | 3 | — | Package · Conjure Summons | `class.summoner.double-conjuring` |
| Elemental Throes | 3 | Elementals | Subclass · Either summon | `class.summoner.elemental-throes` |
| Endless Army | 3 | — | Package · Independent start-of-turn effect using the minor summon cap | `class.summoner.endless-army` |
| Greater Angels | 3 | Angels | Subclass · Both summons | `class.summoner.greater-angels` |
| Rapid Reconstruction | 3 | Constructs | Subclass · Major summon. Spend mana at use | `class.summoner.rapid-reconstruction` |
| Umbral Entrance | 3 | Shadows | Subclass · Major summon | `class.summoner.umbral-entrance` |
| Winged Terrors | 3 | Fiends | Multiple benefits or alternatives · All gain flight and the major strike improves | `class.summoner.winged-terrors` |

### Swordmage

| Talent | Tier | Subclass | Classification and dependency | Official ID |
|---|---:|---|---|---|
| Expanded Swordmage Magic | 1+ | — | Learning · Swordmage list | `class.swordmage.expanded-swordmage-magic` |
| Expanded Training | 1+ | — | Learning · Style or technique | `class.swordmage.expanded-training` |
| Focused Enspell | 1 | — | Package · Enspell Weapon | `class.swordmage.focused-enspell` |
| Safe Enspell | 1 | — | Package · Enspell Weapon | `class.swordmage.safe-enspell` |
| Studious Enspell | 1 | — | Package · Enspell Weapon | `class.swordmage.studious-enspell` |
| Arcane Interrupt | 2 | Mage Hunter | Subclass · Dimensional Interrupt | `class.swordmage.arcane-interrupt` |
| Dimensional Lunge | 2 | — | Independent | `class.swordmage.dimensional-lunge` |
| Dimensional Switch | 2 | Aegis | Subclass · Aegis Shield | `class.swordmage.dimensional-switch` |
| Greater Destructive Enspell | 2 | Chaos Knight | Subclass · Enspell Weapon | `class.swordmage.greater-destructive-enspell` |
| Spell Parry | 2 | — | Independent | `class.swordmage.spell-parry` |
| Dimensional Assault | 3 | — | Independent · Weapon state at activation | `class.swordmage.dimensional-assault` |
| Frequent Interrupt | 3 | Mage Hunter | Subclass · Dimensional Interrupt | `class.swordmage.frequent-interrupt` |
| Rapid Aegis | 3 | Aegis | Subclass · Aegis Shield | `class.swordmage.rapid-aegis` |
| Supreme Swordmage | 3 | — | Package · Enspell Weapon | `class.swordmage.supreme-swordmage` |
| Unleash Chaos | 3 | Chaos Knight | Subclass · Destructive Enspell | `class.swordmage.unleash-chaos` |

### Warrior

| Talent | Tier | Subclass | Classification and dependency | Official ID |
|---|---:|---|---|---|
| Expanded Training | 1+ | — | Learning · Style or technique | `class.warrior.expanded-training` |
| Greater Interrupt | 1 | — | Requires Interrupt Attack | `class.warrior.greater-interrupt` |
| Tough | 1 | — | Multiple benefits or alternatives · Both HP and recovery increases apply | `class.warrior.tough` |
| Unmatched Precision | 1 | — | Independent | `class.warrior.unmatched-precision` |
| Warrior's Charge | 1 | — | Multiple benefits or alternatives · Comeback Attack or eligible known technique. No Precision Attack grant | `class.warrior.warriors-charge` |
| Comeback Technique | 2 | — | Package · Comeback Attack. Choose a valid technique at use | `class.warrior.comeback-technique` |
| Expanded Techniques | 2 | Weapon Master | Learning · Two style or technique selections | `class.warrior.expanded-techniques` |
| Undying | 2 | Juggernaut | Subclass | `class.warrior.undying` |
| Unerring Accuracy | 2 | Slayer | Subclass | `class.warrior.unerring-accuracy` |
| Unyielding | 2 | — | Independent | `class.warrior.unyielding` |
| Greater Technique | 3 | — | Independent · Qualifying technique at use | `class.warrior.greater-technique` |
| Juggernaut's Comeback | 3 | Juggernaut | Subclass · Comeback Attack | `class.warrior.juggernauts-comeback` |
| Mega Critical | 3 | Slayer | Subclass | `class.warrior.mega-critical` |
| Swift Interrupt | 3 | — | Requires Interrupt Attack | `class.warrior.swift-interrupt` |
| Weapon Flexibility | 3 | Weapon Master | Multiple benefits or alternatives · Choose a critical effect, then choose at use | `class.warrior.weapon-flexibility` |
