# Phase 17 — Dual classing

> **Historical record.** See the [current developer guides](../../README.md) for today’s workflow.

## 17B–17C • Content and core resolution

The Optional Rules page, search reader and class loader share the ordered packages in `src/content/dualClass.ts`. Each grant points to an official class feature. A modified grant carries its published wording and the relevant exception. Minion Rules are supporting reference material. Only Conjure Minions and Conjure Summons are starting Summoner features.

Version 1 keeps the original class ID and picks. A configured pair adds `classChoice.dual` with the other class ID, defense owner and starting equipment owner. All three use actual class IDs. The limited Summoner subclass and one level 3 feature can remain pending. No other subclass applies. A dual-class Furyspawn needs Fury to select Monstrous Regeneration. Neither starting package supplies Fury.

Use `loadClassInput` with the existing class pipeline. Both owners load in stable package order. Each retains its class root. The sheet has one set of resources and progression. Class membership, owned features and spendable opportunities have separate roles.

The editor, digital and printed sheets and Level Up share the resolved hero.

Run `npm run check:content` for independent package expectations, all 2,100 ordered level cases, the 150 ordinary baselines and search checks.

## 17E–17F • Learning and class systems

The projected features retain their official IDs, starting requirements and independent sources. The pair owns one progression schedule. A single full caster uses its feature ID for level purchases. Two full casters use `dual:magic:<level>`. When a caster remains and the schedule changes, preserve the learned instance at the same level if the new pool permits it. The existing loss preview covers retired opportunities and dependencies. A shared choice evaluates both pools separately for spells and traditions. Talent purchases use the owning class and acquisition tier.

The editor uses the projected feature bodies. Bard and Magesmith retain their individual reference catalogs. The modified Bardic Performance grants Courage alone. Arcane Upgrades changes the number learned while keeping the existing simultaneous limit and item rules. The reduced alignment body shares the ordinary theme and summon modifications. Element choices only grant a tradition through ordinary Summoner Magic. A selected enhancement supplies its matching subclass ability to the existing companion resolver.

## 17G • Advancement and configuration changes

Use `changeClass` for a complete requested configuration, `changePaths` for path edits and `preview` for level changes. Keep the prior draft until the player accepts the returned losses. Preserve picks belonging to retained features when building the requested choice. The resolver removes retired options and their unsupported dependents together. Order and equipment ownership do not affect purchases. Changing defense ownership recalculates the saved defense scores without replacing learned instances.

Pass the draft to `loadClassInput` to include independently granted official prerequisites. Beginning at level 3, `classDetails.thirdLevel` exposes the eligible published features and the selected ID. An empty selection generates one required choice even if only one candidate is eligible. Monstrous Regeneration requires Fury. The existing GM grant mechanism can supply the official feature independently. A stale class grant cannot qualify.

The Phase 17H ruling applies `eligiblePath` to all heroes. A multiclass archetype is unavailable when its associated class matches any starting class. The change pipeline rejects conflicting new purchases and previews the removal of previously acquired paths that become invalid. Path permissions, Mythical Hero and Human Ambitious continue to use the shared talent slots. The ordinary level cap and sparse mythical schedule are unchanged.

The lifecycle regression in `scripts/check-dual-lifecycle.mjs` exercises nine complete heroes through levels 1–12, all third-level choices, both class orders, class replacement, level reduction, mythical benefits, and version 1 round trips.

## 17H • Hero Editor review

Start `npm run dev`, open `/hero-editor` and select **Class and Subclass**. Dual Classing is off by default. Either selector can be filled first. An unfinished pair uses the optional draft field `dualSetup` and leaves any current build in place. Once both classes are selected, the normal class change preview applies. Empty defense and equipment IDs indicate outstanding choices. A completed choice stores a member ID. Swapping preserves those IDs. Turning the rule off keeps the displayed Class A, so swap first to keep Class B.

A saved multiclass conflict remains visible in the archetype section and Review. The editor keeps the saved grants until the player accepts a change that removes them. A conflict cannot be purchased again, including through the extra archetype selector.

Run `node scripts/check-dual-editor.mjs <production-build-directory>` with Chrome and Playwright available. Set `PLAYWRIGHT_MODULE` to a local Playwright module if installed separately. The check creates isolated browser contexts and exercises the production editor. For visual review, compare a level 1 Paladin/Rogue on mobile, a level 5 Bard/Magesmith with Expanded Performances, and a level 3 Summoner/Occultist with Summons Enhancement. Check the class packages, dependent-loss dialog, section counts, reload and Review.

### Phase 17H starting spell ruling

The old Arcanist wording explicitly specified a tier 1 battle spell. Cleric, Druid and Occultist granted a battle spell from each chosen tradition without a tier qualifier. Bard, Magesmith, Summoner and Swordmage likewise omitted the tier for their one tradition. The planner previously interpreted those omissions as a maximum of tier 1. The reduced full-caster packages inherited this difference.

All eight ordinary magic features now specify `startingSpellTier: 1` and one additional spell per starting tradition. The universal tier 0 choice remains separate. The four full casters retain the exact tier 1 spell for their single dual-class starting tradition. Bard, Magesmith and Swordmage have zero additional starting spells in dual classing. The limited Summoner package omits Summoner Magic.

Version 1 purchases made under the previous maximum remain allocated to their original class slot while the eligible tradition and grant remain. Magic and Review flag those choices. Explicit removal reopens an exact tier 1 choice, and loss of the supporting source uses the normal dependent-loss preview. This compatibility exception is confined to already stored class purchases.

Pass an optional screenshot directory after the build directory to `scripts/check-dual-editor.mjs` to capture desktop and phone examples.

## Talent audit and integration milestones

- **17D — Talent eligibility.** The [audit and review record](phase-17d.md) covers all 234 talents. Combined catalogs share slots. A limited Summoner subclass satisfies matching prerequisites. Expanded Summoner Magic is explicitly eligible without Summoner Magic. Summoner Warrior grants training and retains the higher HP and recovery values independently.
- **17E — Learning.** Use one starting tradition per authorized magic grant. Full casters retain their associated starting spell at exactly tier 1 in addition to the tier 0 benefit. Minor magic supplies no ordinary additional starting spell, mana or subsequent class learning. Use the shared two-caster schedule and accept either full caster's independently legal choices. Keep talent pools specific to their source.
- **17F — Class systems.** Connect performance and upgrade catalogs, Arcane Weapon and limited summon configuration. Verify two starting upgrades plus one each at levels 5 and 8. Verify summon modifications, conditional enhancement and the absence of Master Conjurer.
- **17G — Advancement and reconciliation.** Preserve ordinary and mythical opportunities, validate changes with loss previews, and exclude multiclass archetypes matching either member. Preserve other eligible archetypes and character-wide benefits.
- **17I — Sheets and gameplay.** The designer approved all seven manual checks, including live Roll20 delivery through Beyond20.

### Expanded Summoner Magic regression cases for 17D and 17E

Treat each purchase as an independent learning grant restricted to the limited subclass's tradition pool. Test both class orders.

1. Learn an unknown eligible tradition and receive its normal tier 0 spell opportunity.
2. With Fiends Summoner and Occultist, learn an eligible Unholy battle spell when Unholy is already known. Repeat with qualifying traditions supplied by ancestry, archetypes and other legitimate sources.
3. Reject out-of-pool traditions, spells from unknown traditions, duplicate spells and spells exceeding the acquisition tier. Apply the ordinary learning restrictions.
4. Verify each purchase consumes its own opportunity. Neither the subclass nor the talent adds ordinary Summoner Magic, starting traditions, mana or level-based spell opportunities.

## Phase 17J release audit

**Recommendation — ready for final designer approval.** No open critical or high findings. No rules changes, dependency additions or save migration. This audit covers the Phase 17 integration. It does not authorize publication.

### Findings and corrections

| Severity | Evidence and effect | Resolution |
| --- | --- | --- |
| Critical / High | None identified | No blocking findings |
| Medium | `classes.ts` and `resolve.ts` recognized independently granted Fury for Monstrous Regeneration but omitted the counter. | Use `ownedFeatureIds` to identify independent member features. Derive the counter once on the resolved sheet. Test absence, independent ownership and conversion without modifying the saved base. |
| Medium | `companions.ts` looked up learned features only through ordinary class or inherited lists. An independent Master Conjurer grant on a limited Summoner had no effect. | Include the independent grant in companion resolution. Verify absent, granted and removed states in `check-dual-lifecycle.mjs`. Neither starting package gains these features. |
| Medium | `check-dual-talents.mjs` derived expected subclass restrictions from the same metadata it tested. A missing gate could pass. | Compare all 234 entries to the reviewed inventory, including 96 subclass and 20 direct feature requirements. Correct six Muse labels and the inventory count. Keep Diverse Pathfinder’s two conditional branches separate. |
| Low | Review and Manage Heroes formatted class names separately, allowing source order to determine display. TalentEditor repeated feature ownership checks. | Share `classIdentity` in `model.ts` and `ownedFeatureIds` in `talents.ts`. Preserve ordinary labels and keep selected class order independent of mechanics. |
| Low | Subclass conversion could retain stale benefits without failing tests of fresh builds. The guides also described pending sheet support and older eligibility. | Add fresh-versus-converted comparisons to `check-dual-class.mjs`. Update [authoring](../../content-authoring.md#dual-class-packages) and [player setup](../../hero-editor.md#choosing-a-class-and-subclass). |

### Verification

- Compared the fifteen package lists with the pre-migration Optional Rules and official owner IDs. Checked positive grants, modified bodies, each third-level candidate, excluded ordinary features, limited summons and independent sources. The permanent matrix passed for 105 unordered pairs in both orders at levels 1–10, totaling 2,100 saved resolutions. It checks independent HP and recovery maxima, defense ownership, training, themes, proficiency and shared progression.
- Compared all 150 ordinary progression records before hashing against `b4db6e9`. Only Druid’s starting choice label changed at levels 1–10, from a maximum to exact tier 1. The eight ordinary starting definitions, four reduced full casters, three restricted minor packages and omitted Summoner Magic follow the approved ruling above. One full caster grants 1/3/5 mana and learning at 3/6/9. Two grant 2/5/8 and shared learning at 2/4/6/8. Checked faith, tradition overlap, source-specific learning, legacy selections and fixed grants.
- Talent tests covered the reviewed gates, independent alternatives, GM exceptions and shared spending. Class checks included Courage, upgrades at 2/3/4 known, Arcane Weapon and conditional Fury. Companion comparisons covered 180 cases including all five limited subclasses and elemental variants. Nine configured heroes advanced through levels 1–12 and back to 1. Checks included both archetype tiers, starting-class exclusions, all eleven mythical talents, the normal level cap and large levels.
- Version 1 checks covered load, duplication, import/export, class changes, loss previews, supported purchases, stable IDs, inventory, adjustments, notes, experiences, relics, ordering, expenditure and companion state. An isolated level 9 probe compared all 48 ordinary subclasses paired with each of 14 partners and restored the original subclass. All 672 matched on ability content IDs, source IDs, resources and statistics. This probe left optional purchases open. Permanent coverage samples one partner per subclass alongside the configured lifecycle tests.
- Production Chrome checks passed for dual editor and sheets, learning context, mythical editor, companion sheet, sheet and GM dice, ability order, recovery and printing. The responsive matrix used 320, 360, 375, 390, 768 and 1280px. Coverage included 18 editor cases, ordinary controls, keyboard and touch, scroll and focus, loss confirmation, switching, reload, Level Up and simulated Beyond20. The live Roll20 result belongs to the designer’s 17I acceptance.
- Checked 16 dual PDFs for Paladin/Rogue, Warrior/Swordmage, Arcanist/Druid and Summoner/Occultist in Letter and A4, one and two columns. All 39 pages contained text with zero out-of-page characters. Checked expected mechanics, order and omissions in extracted text and spot-checked rendered pages. The short fourth page of single-column Letter Summoner contains Fell Alignment. Kept pagination intact. Ordinary, mythical and stress print fixtures also passed.
- In an isolated copy, editing only Warrior’s Greater Interrupt body updated ordinary and paired content, rendered ability and generated search while retaining `/classes/warrior#talents/greater-interrupt`. Restored the copy. Search generation, destination checks and all 15 Optional Rules package links passed.
- `npm run check:content` passed including TypeScript, character, archetype, learning, equipment, bestiary and search checks. Strict ESLint, production build and whitespace checks passed. Existing Sass import deprecations remain. The temporary external build directory triggered Vite’s directory notice. No new application warnings, large chunks or TypeScript suppressions.

### Production JavaScript

Cold Chrome contexts against local production builds with the same dependencies. Values are bytes after gzip per requested JS file, summed including the entry. Hero routes use a level 1 Paladin or Paladin/Rogue with Class or Combat loaded. Aggregate includes lazy modules across the site and is not a page load. These measurements exclude CSS, images, caching and network timing.

| Scope | Before Phase 17 | Final | Change |
| --- | ---: | ---: | ---: |
| Entry | 100,818 | 100,859 | +41 |
| Home | 103,778 | 103,815 | +37 |
| Optional Rules | 109,090 | 110,188 | +1,098 |
| Ordinary editor | 203,630 | 212,208 | +8,578 |
| Paired editor | unavailable | 215,660 | — |
| Ordinary sheet | 204,278 | 210,894 | +6,616 |
| Paired sheet | unavailable | 214,155 | — |
| Aggregate | 907,907 | 917,143 | +9,236 |

The largest raw chunks were monster content (465,600 bytes, 68,365 gzip), search index (372,766 / 68,463), search options (321,616 / 55,245) and entry (310,393 / 100,859). Shared character code adds cost on ordinary routes. The ordinary fixture requested only Paladin’s class module. The pair added Rogue, costing another 3,452 bytes in the editor and 3,261 on the sheet. No eager loading of the other class catalogs was observed.
