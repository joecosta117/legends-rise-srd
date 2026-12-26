# Phase 15B · Copy Statblock review

> **Historical record.** See the [current developer guides](../../README.md) for today’s workflow.

Open an entry on Monsters or Hazards and select **Copy Statblock**. The parent button includes every owned creature after its own mechanics. The button on a child copies that creature alone. Neither includes the introduction, tactics, source attribution or controls. There are no copy preferences or saved state.

## Interface

| Example | Screenshot |
| --- | --- |
| Hellhound, 1280 px | [Expanded monster](phase-15b/hellhound-1280.png) |
| Restless Tomb, 375 px | [Parent and Ghostly Warrior controls](phase-15b/restless-tomb-375.png) |
| Giant Wolf, 375 px | [Two-second success feedback](phase-15b/copied.png) |
| Hellhound, 375 px | [Clipboard permission denied](phase-15b/denied.png) |

## Clipboard samples

The [Void Seer preview](phase-15b/void-seer-html.png) and [Restless Tomb preview](phase-15b/restless-tomb-html.png) show the HTML read back from Chrome in a blank browser document. The links use the origin of the page where the copy was made. These previews do not establish how OneNote imports formatting.

The plain-text samples below were read back from the same clipboard items.

~~~text
Hellhound
Tier 1 Standard Bruiser
Medium Fiend
HP: 12 (Shaken 6) · Guard: 12 · Spirit: 10 · PB: +2
Melee: 4 physical
Resistances: fire, unholy
Weaknesses: holy
Vision: night

Actions

Fire Breath (recharge)
Target: 1d4+1 enemies within the hellhound's zone
Attack vs Guard: 3 fire damage
~~~

~~~text
Restless Tomb
Tier 2 Standard Hazard
Countdown Die: d4
PB: +4
Consequence: 4 necrotic damage

Actions

Raise Guardians (magical)
Effect: The hazard summons up to 4 ghostly warriors within 1 zone, to a maximum of 5 active ghostly warriors summoned by this hazard. When the hazard is overcome, all ghostly warriors summoned by it disappear.

Ghostly Warrior
Tier 2 Minion
Medium Undead
HP: 4 (Shaken 2) · Guard: 14 · Spirit: 12 · PB: +4
Melee: 2 necrotic
Resistances: necrotic, physical
Weaknesses: holy
Speeds: fly 1, phasing
Vision: night

Actions

Ghostly Weapon (melee, weapon)
Target: 1 engaged creature
Attack vs Spirit: 2 necrotic damage
~~~

## Implementation and checks

The [formatter](../../../src/components/Bestiary/statblockClipboard.tsx) takes a definition and any owned creatures. It produces HTML and plain text together, walking authored JSX directly and emitting a small set of headings, blocks, emphasis, lists and links. It reuses strike text, hazard proficiency, shaken thresholds, boss guidance, outcome labels, print modifier terminology and the inline labels used by Beyond20 sharing. The [button](../../../src/components/Bestiary/CopyStatblock.tsx) sends one ClipboardItem with both formats where supported, retries with plain text when necessary and reports failure if neither works.

- [Content checks](../../../scripts/check-bestiary.mjs) verify that the published controls receive the authoritative definitions. All 262 blocks passed semantic checks. A separate source comparison checked mechanical text and statistics, including all 704 authored mechanical links and 24 inline modifiers. The 1,975 search records matched the previous index byte for byte.
- The [browser suite](../../../scripts/check-bestiary-browser.mjs) and [copy checks](../../../scripts/check-statblock-copy.mjs) passed at 320, 360, 375, 390, 768 and 1280 px. A test clipboard captured the actual items for all 262 buttons at 1280 px. The suite compared HTML with plain text and checked ordered and unordered lists, automatic effects, recharge, conditional strikes, missing strikes, hazard consequences and parent ownership. It exercised keyboard and touch, plain-text fallback, rich write rejection, denial and unavailable clipboard access.
- A separate headless Chrome run used the browser clipboard API with permissions granted. Both formats were read back for Giant Wolf, Hellhound, Void Seer, Necro Ooze, Restless Tomb and Bloodsoaked Ground. Actual OneNote pasting remains for designer review.
- Strict lint, TypeScript, production build, sheet dice and simulated Beyond20 messaging, companion sheets and printable sheets passed. Existing Sass import deprecations remain. Vite reported no large chunks.

Direct Monsters JavaScript changed from 179,046 to 181,832 gzip bytes and Hazards from 114,294 to 117,142. Each route requests four additional JavaScript files. The two catalogs remain independent and universal search stays lazy.
