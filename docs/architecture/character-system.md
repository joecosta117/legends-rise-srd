# Character system

The [Hero Editor](../hero-editor.md) works on a draft. A change can produce a proposed draft and a list of dependent losses. The player reviews those losses before the editor saves the change. Review, the digital sheet and printing resolve the resulting data against published content.

## What a hero owns

| Type | Role |
| --- | --- |
| [HeroDraft](../../src/character/drafts.ts) | The versioned record, including incomplete choices, sources, notes, adjustments, overrides and gameplay state. Before class selection it can hold a [portrait](persistence.md#embedded-portraits), spells, techniques, experiences and equipment without a full `sheet`. |
| [CharacterConfig](../../src/character/model.ts) | Identity, progression, statistics, resource limits, learned abilities, attacks and equipment for play. `sheetConfig` combines the draft with its optional stored sheet, which holds base values and selections. |
| [GameplayState](../../src/character/model.ts) | Mutable values such as current HP, temporary HP, mana, expended uses, gold, companion health and campaign notes. A change to a maximum and a change to a current counter have different effects. |

For example, the stored HP maximum, an aligned relic bonus and current HP have separate owners. Resolve the bonus for display. Saving the resulting maximum over the base would apply the bonus again on the next load.

## Sources and learning

Follow one purchase through [the model](../../src/character/model.ts). A `FeatureSource` groups grants under a local ID. Its optional `contentId` identifies a published owner and its `sourceId` can point to the granting source. A Bard can have two theme sources with the same class parent.

A `LearnedAbility` has its own instance ID, a local `sourceId` and either a published `contentId` or custom data. Separate instances can refer to the same rule while tracking independent uses. Keep those IDs stable across edits. For equipment, the owned item supplies the source identity.

The editor computes learning opportunities from grants, progression and existing choices. The [talent](../../src/character/talents.ts), [theme](../../src/character/themeTalents.ts), [training](../../src/character/training.ts), [magic](../../src/character/magic.ts) and [upgrade](../../src/character/upgrades.ts) modules check eligibility. Slot fields on purchases identify which opportunity was spent.

For example, a fighting style grants a technique from that style. A shared talent choice can appear in two sections but can be spent only once. [Editor progress](../../src/pages/HeroEditor/progress.ts) supplies navigation counts and Review. See [grants and progression](../content-authoring.md#grants-and-progression) for authoring.

## Level 1 starter builds

[Starter definitions](../../src/character/starterBuilds.ts) use the published subclass ID as the key. List discretionary purchases and their intended sources. Class features supply automatic grants. Keep carried weapons in the intended order. Natural attacks from a form stay with its feature. For a weapon or shield that doubles as an implement, flag that item once. Arcane Weapon links to the new weapon’s inventory ID. Check allowances against the class and subclass text because the inventory editor also accepts gear acquired later.

[ClassEditor](../../src/pages/HeroEditor/ClassEditor.tsx) loads the catalog with the Class section. The editor and [applyStarterBuild](../../src/character/applyStarterBuild.ts) share the [level 1 guard](../../src/character/starterEligibility.ts). Only Next on a selected starter loads the application helper. It resolves normal grants, learning and inventory changes in memory. The editor checks its revision and passes the result through the existing saved-value preview and save workflow once. Storage failures use the same open draft and retry path as other edits.

The [creation helpers](../../src/pages/HeroEditor/creation.ts) scope the pending selection and section history to the current router entry, hero ID and class. On a new entry, `currentCreation` checks whether the draft can start creation. Custom Build keeps the session while using sequential navigation. Leaving level 1 or enabling dual classing records `null` on the entry. Refresh, returning to level 1 and turning off dual classing all respect that decision.

Personal gear and experiences can precede class selection. A matching creation session carries them through class selection and later class changes. The guard still excludes subclasses, class picks and conflicting purchases. A fresh visit to a class sheet with equipment or filled experiences uses ordinary editing. The helper reuses each matching item once and preserves filled experiences. It fills the first open ordinary experience within the [current allowance](../../src/character/experiences.ts) and checks ordinary, trained and GM-approved entries for duplicates.

During creation, a different class goes through `changeClass` and the usual loss preview. The router entry remembers the original contents and IDs of newly supplied gear and the text of any experience the starter added. Compare the current values to those originals so edits made on the sheet also survive. Include unchanged starter gear, the unchanged suggestion in any slot and any tier 0 spell transferred to the new class’s fixed tradition in the proposal. Confirming starts a fresh choice for the new class.

**Change Build** opens the same cards for a configured class in the active creation session. The pending card stays in the router entry. An ordinary subclass edit keeps supported class purchases. Explicit starter replacement uses the existing upgrade, training, magic and class removal operations to release those choices in memory. It then uses the same creation preview and guarded starter helper. Recheck Divine Origin and surviving talent choices against the result. Only the confirmed proposal goes through the normal save workflow. Switching to Custom Build changes navigation and keeps the draft intact. The saved hero contains only ordinary editable choices.

After Experiences, use `newChoices` from editor progress with an empty baseline. Offer unfinished sections in order, once per pass. Review still lists skipped choices. Clerics have editable faith associations and leave Divine Origin to the player. Leave ancestry opportunities open. When ancestry already supplies a listed talent or spell, preserve its source and leave the corresponding class choice open. The guard follows ancestry-funded talent instances through their learning slots, including a style’s technique or a tradition’s tier 0 spell. The same principle applies if a talent already supplies the new starter’s Bardic performance. See the [mechanical checks](../../scripts/check-starter-builds.mjs) and [live editor checks](../../scripts/check-starter-editor.mjs).

## Pregenerated heroes

The [pregenerated catalog](../../src/character/pregeneratedHeroes.ts) pairs a profile and two experiences with ancestry choices and a level 1 build. Use published IDs for the selections. Keep the choices independent of the starter suggestions for the same subclass. Both catalogs share `StartingChoices` and [applyStartingChoices](../../src/character/applyStarterBuild.ts).

Call [createPregeneratedHero](../../src/character/createPregeneratedHero.ts) with a catalog ID for each copy. It creates a fresh, unsaved `HeroDraft` and puts the profile in editable Backstory text. An ancestry spell spends its own opportunity before class selection. An ancestry talent such as Ambitious can fund a purchase when the class is applied. Leave automatic grants such as Quick Heal to the class.

Use `resolveHero(draft)` for the playable configuration and `draft.state` for counters. Save the draft through the [ordinary save workflow](persistence.md#read-and-write-a-hero). The catalog ID stays out of the save. The [mechanical checks](../../scripts/check-pregenerated-heroes.mjs) cover the choices, equipment, independent copies and populated print output. The [browser checks](../../scripts/check-starter-editor.mjs) import each hero and exercise Review, the digital sheet and advancement.

The lazy [Pregenerated Heroes page](../../src/pages/PregeneratedHeroes/index.tsx) lists profiles at `/pregenerated-heroes`. The URL fragment selects a catalog ID. [Search extraction](../../scripts/search/extract.ts) reads the same definitions at build time. Only a selected profile loads the [summary and actions](../../src/pages/PregeneratedHeroes/HeroPanel.tsx). The summary resolves an unsaved draft. Play Hero builds a fresh draft, guards against concurrent clicks and opens the digital sheet only after persistence succeeds. On failure, retry and JSON export use the same unsaved draft.

The [populated print loader](../../src/pages/PrintableSheets/Populated.tsx) accepts `/printable-character-sheets?pregen=<catalog-id>`. It recreates the unsaved draft on refresh and skips the hero library. A saved `?hero=<draft-id>` takes precedence if both parameters appear. Both paths share resolution, reference columns and print layout. The [public browser suite](../../scripts/check-pregenerated-heroes-browser.mjs) compares the two projections and exercises navigation, storage recovery and independent play.

## Advancement and reconciliation

1. [Level Up](../../src/pages/CharacterSheet/advancement.ts) calls `changePaths` and resolves the current and proposed drafts to preview differences. [classes.ts](../../src/character/classes.ts) coordinates path, class and level changes through `changePaths`, `changeClass` and `applyClass`.
2. Establish the new grants and retained purchases before checking their dependents. Recheck eligibility against the granting sources and slots. Preserve surviving instance IDs and spent uses. Report unsupported choices and affected state for [confirmation](../hero-editor.md#confirming-a-change).
3. Cancel keeps the original draft. After a successful advance, the editor guides the player through newly available choices. See [review and advancement](../hero-editor.md#review-and-advancement).

**Dual classing.** An incomplete `dualSetup` leaves the existing build in place. A configured pair uses `classChoice.dual`. [loadClassInput](../../src/character/dualClass.tsx) loads both members in [published package order](../../src/content/dualClass.ts) and retains distinct sources. The pair shares progression, resources and learning opportunities. Changing display order preserves purchases. See [dual-class packages](../content-authoring.md#dual-class-packages).

**Mythical progression.** [Ordinary progression](../../src/character/progression.ts) stops at level 10. Each level above 10 adds one opportunity. The draft retains the actual level and stores only purchased [mythical slots](../../src/character/mythicalTalents.ts), keyed by level. Moving from level 10 to 11 with unchanged sources preserves the base sheet. Losing a spent Mythical Hero opportunity can require reconciling its dependent purchases. See [mythic levels](../hero-editor.md#mythic-levels).

## Resolution and sheets

[resolveHero](../../src/character/resolve.ts) checks references and managed purchases, computes defenses and resources, applies active benefits and returns the playable configuration where available, along with missing references and rules differences. It caches the promise by draft object. Replace changed objects and arrays so cached results stay valid.

Keep read-only class calculations in [classDetails.ts](../../src/character/classDetails.ts). Resolution and [defenses](../../src/character/defenses.ts) read them directly. Importing them through `classes.ts` would recreate a cycle because mythical changes resolve both drafts.

[Companion resolution](../../src/character/companions.ts) matches live feature grants with owned abilities. It derives Minor and Major Summons, Primal Beast and Empowered Familiar profiles from [shared definitions](../../src/content/companions.ts), choices and effective statistics. [Companion state](../../src/character/companionState.ts) reconciles recorded health and Double Conjuring use when a build changes. Minor summons have no individual health slots.

The [digital sheet](../../src/pages/CharacterSheet/index.tsx) combines resolved values with the open draft’s state and supports partial heroes. [Populated printing](../../src/pages/PrintableSheets/Populated.tsx) reads a saved snapshot by hero ID, with a bundled Vesper fallback for the sample. It requires a resolved hero with no missing references. Reload the preview after a save. [Blank pages](../../src/pages/PrintableSheets/index.tsx) work independently of hero storage. See [persistence](persistence.md) for failed writes and historical records.

### Direct ability upgrades

An official [TextFeature](../../src/content/abilities.ts) can list stable target content IDs in `upgradesAbilityIds`. This controls presentation only. Keep learning eligibility in `requiresFeature`. The [Paladin talents](../../src/content/classes/paladin.tsx) illustrate the three Restorative Touch links. Cleansing Touch retains its historical `purifying-touch` ID.

The cached [ability loader](../../src/character/abilities.tsx) collects direct links from the hero’s learned official entries, including independent grants. It deduplicates upgrade sources by content ID and groups them by target in published collection order, using the collection key for deterministic ordering across sources. Each owned base receives the matching IDs, names and contextual JSX bodies. The loader selects each source’s `upgradeBody` when present and its original `body` otherwise. Nested display grants do not establish ownership. No relationship is followed recursively or written to version 1 saves.

[ExpandablePower](../../src/pages/CharacterSheet/Combat.tsx) uses the same collapsed section for learned cards and named passive features on Hero and Combat. The [Ranger examples](../../src/content/classes/ranger.tsx) reuse the same JSX in both places. Keep selection details, attack controls and use records on the standalone entries.

The sheet passes the same list to [Copy Ability](../../src/components/AbilityCard/CopyAbility.tsx) through the ability context and to [Beyond20](../../src/pages/CharacterSheet/beyond20.ts) on the shared power. Both use the resolved list without reading the accordion DOM. Conjure Summons also carries available amounts and the selected Aura damage type from the companion projection. Public cards have no learned upgrades. Print retains the individual learned features without a second upgrade section.

One upgrade can list multiple bases. For example, Advanced Mech lists both suit actions and appears with the one the player learned. Greater Performance enumerates Courage and the six reference performances. A spell only shows its own direct upgrades, even if a passive feature changes how the hero uses that spell. The [companion view](../../src/pages/CharacterSheet/Companions.tsx) shows the learned Conjure Summons action with its existing upgrades and encounter use. Profiles have no upgrade relationships. The major profile keeps Destructive Aura and the joint command reminder visible beside its statistics.

[Companion projections](../../src/pages/CharacterSheet/companionAttacks.tsx) use validated variants and resolved values for the sheet, print, copying and sharing. Permanent benefits already contribute to statistics and generated actions. Conditional damage, reactions and survival rules remain manual. Missing or stale Aura picks produce a derived reminder only. Nothing about a projected trait, upgrade or outcome is saved.

Run [relationship checks](../../scripts/check-ability-upgrades.mjs) with `npm run check:content` and the [browser checks](../../scripts/check-ability-upgrades-browser.mjs) with `node scripts/check-ability-upgrades-browser.mjs dist` after a build.

### Generated equipment Strikes

[Equipment resolution](../../src/character/equipment.ts) associates authored attacks by `weaponId` and generates `strike:<itemId>` for each remaining weapon or shield. The [inventory preview](../../src/components/Inventory/catalog.ts) passes the current form values and loaded catalog definitions to the same `resolveStrike` function used by the digital and printed sheets. Keep the attack ID stable when equipment changes.

Version 1 records store optional `strikeOverrides` on the individual [item](../../src/character/model.ts) and a signed `adjustments.strikeDamage` on the draft. Adjustment notes remain shared. Resolve archetype changes and aligned relic benefits first. Add both flat adjustments after tier scaling and clamp success at zero. Round half that amount down for failure. Add the normal proficiency or relic bonus and any group damage to success for a critical. Replacing the group effect removes its numerical bonus too. Training controls the roll bonus independently. These adjustments apply only to the hero’s equipment Strikes.

Manual overrides persist through alignment changes. Treat target, keywords, damage type, defense and group effect as replacements. Append additional effect text to any existing effect. Explicitly authored attack fields take precedence. If any outcome is authored, show the resolved outcome strings instead of summarizing the attack as entirely numerical. The [shared editor](../../src/components/Inventory/StrikeEditor.tsx) lists the affected outcomes and keeps changes local until the player saves. See [Strike customization](../hero-editor.md#customizing-a-strike), [editor checks](../../scripts/check-strike-editor.mjs) and [Strike regressions](../../scripts/check-strikes.mjs).

### Strike output and Beyond20

[Combat](../../src/pages/CharacterSheet/powers.tsx) builds the Strike body from the configured attack. Copy Ability and Share Ability use that body, including flavor and authored outcomes. The [print table](../../src/pages/PrintableSheets/Paper.tsx) uses the same resolved values. The [reference](../../src/pages/PrintableSheets/Populated.tsx) includes full cards for flavor, authored rules, unresolved damage, target or keyword overrides, an alternate defense, a replacement critical effect or an additional effect. Damage adjustments and type changes alone fit in the table.

[Sharing](../../src/components/DiceRoller/sharing.ts) formats the existing roll as a single Result field for heroes, companions and the GM. Template emphasis wraps the numeric total and escaped upgrade names. Chat uses square brackets for individual dice and the local roller keeps parentheses. Keep user text on the literal escaping path, separate from numeric formatting. Title preferences leave speaker metadata intact.

[Attack messages](../../src/pages/CharacterSheet/abilityMessage.ts) follow Result with available keywords, target, defense, outcomes and other effects. One final **Upgrades** field follows the base fields on full shares and attack rolls when applicable. A Hero Point reroll keeps the original attack, upgrade list and modifier dice. Full shares retain the complete card without a Result field. The [output regression](../../scripts/check-strike-output.mjs) compares both editors, Gear, Combat, clipboard formats, simulated extension requests and print. Verify final delivery and rendering in Roll20 separately.
