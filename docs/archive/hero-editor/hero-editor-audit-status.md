# Hero Editor and character sheet correction status

> **Historical record.** See the [current developer guides](../../README.md) for today’s workflow.

All 14 findings from the Legends Rise 1.5 audit have been addressed. This is a correction review. Final release validation and v1 sign-off remain pending.

## Original findings

| ID | Completed correction | Evidence |
| --- | --- | --- |
| C1 | Unavailable generated class and archetype abilities and slotted spells retain their IDs, sources and spent state across unrelated edits. | [Review regressions](../../../scripts/check-hero-review.mjs) check loss lists and JSON round trips. Rowan’s level 2 export retained the unavailable Warrior ability. |
| C2 | Failed sheet saves retain the edited draft. Navigation protection covers Back, internal links and unload. The player can retry, export or explicitly discard. | [Recovery browser checks](../../../scripts/check-sheet-recovery.mjs) cover failed writes and stale copies. |
| C3 | Favored Environment, Elemental Attunement and Elemental Link apply permanent hero movement, vision and resistance benefits. | [Benefit checks](../../../scripts/check-permanent-benefits.mjs) include Air Fly 1 and lightning resistance, and Earth Guard 14 and max HP 14 in the test build. |
| C4 | Multiple aligned Boots of Speed grant one speed increase. Inventory instances remain independent. | Base Land 1 becomes 2 with one or two pairs. Unaligning either pair leaves Land 2. |
| C5 | Primal Talents resolves Climb and Swim against current Land speed. | Both follow Land from 1 to 2 and back. A fixed Coastal Swim 1 remains 1. |
| C6 | Required tradition choices can use an eligible known tradition when the entire pool is known. Exhausted tier 0 grants provide no compensation. Separate eligible spells remain available. | [25-case matrix and rulings](phase-3-tradition-review.md) and [Magic regressions](../../../scripts/check-magic-editor.mjs). |
| H1 | Review includes available resource adjustments while flagging missing references. | Rowan shows max HP 21, comprising 14 base, 2 Dwarf and 5 manual. |
| H2 | Sanctified Energy records the damage type for both granted and learned copies and resolves the matching resistance. | Benefit checks cover advancement, replacement and removal. Combat substitution stays manual. |
| H3 | Druid Magic progression and Expanded Druid Magic permit Nature spells. Acquisition pools and known spell access are evaluated separately. | Shielding Tree and Wild Morph can be learned. Explicit exclusions, faith and subclass requirements remain. |
| M1 | Magic, navigation and Review share required counts. Prerequisites and optional selections are separate. | An Elementals Summoner awaiting alignment has no spendable starting selection until the element is chosen. |
| M2 | Class calculations, Class and Subclass, Review and both inventory views now use the same published proficiency-based alignment eligibility. | [Alignment checks](../../../scripts/check-stat-adjustments.mjs) cover base 6, adjusted 9, level reduction to 4 and legacy capacity 7. Removing the benefit from a test definition while keeping its ID disables the proficiency rule. |
| M3 | Permanent tests assert numerical outcomes from the rules and verify retention through changes and serialization. | [Permanent benefits](../../../scripts/check-permanent-benefits.mjs), [Review](../../../scripts/check-hero-review.mjs) and [equipment](../../../scripts/check-equipment-editor.mjs) run under the content suite. |
| L1 | The sheet and class preview collapse redundant weapon categories for display. Detailed technique and compound spell sources appear in expanded cards. | Mira shows All and retains both training grants. Hail of Arrows shows Archery in the header and Archer · Archer Tactics inside. |
| L2 | Mobile Review keeps the library identity and one Save Hero and Open Sheet group after the options. Desktop retains both access points with consistent wording. | Mira’s completed Review was checked at all six widths, including keyboard save and opening the sheet. |

## Additional approved corrections

- Applied inherited benefits and reconciled dependent choices, including Ranger Multiclass, Diverse Pathfinder and Dual Attunement. Subterranean adds Blind Vision within 1 zone to Night Vision or True Sight. Existing faster movement is preserved where the rule grants a minimum.
- Audited [48 heroic and 20 legendary archetypes](phase-3-archetype-learning.md). Fifty grant a magic or martial spending permission, including Legendary Hero’s branch choice. Each class talent is counted once. Its original level controls eligibility, including the level 10 Incredible Achievements class talent. Compatible replacement sources preserve purchases. Incompatible changes preview losses.
- The [Phase 5 learning review](review-notes.md#phase-5-review--learning-and-browsing) covers retained browsing context and direct links to eligible learning sections. The designer accepted both changes.
- The Hero Creation Guide links to the Hero Editor. Desktop and mobile Hero Options place Spells between Fighting Styles and Theme Talents.

## Verification boundary

The closing pass ran the permanent content and search checks, TypeScript, strict lint, production build and whitespace checks. Focused Chrome checks used Mira, Rowan and a level 9 Magesmith at 320, 360, 375, 390, 768 and 1280px. The Magesmith’s live limit changed from 9 to 8 when the Ring of Heroism was unaligned. The earlier recovery and learning browser results belong to their respective phases.

These changes retain the version 1 save format, existing routes and selected content loading. Existing Sass import deprecations remain. Failed edits still depend on the open tab until they are saved or exported. Conditional combat adjudication and summon statistics remain outside the approved correction scope.
