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
