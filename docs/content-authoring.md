# Writing and revising Legends Rise content

Use the [everyday quick reference](content-quick-reference.md) for routine edits and the [content style guide](content-style-guide.md) for wording, links and gameplay components. This detailed guide covers registration, special cases and mechanical integration.

**Changing a rule?** Find its name in [src/content](../src/content/), edit the existing record, and keep its IDs and anchors. **Adding a new option?** Copy a neighbor in the same list, give it a fresh ID and public destination, then replace all borrowed rules and selection details. **Letting another feature use an existing power?** Reference that power instead of copying it.

Run `npm run check:content` from the repository root. For a rename, save the old URL **before** editing.

## Balance changes at a glance

| Change | Edit | Also check |
| --- | --- | --- |
| Action cost | Battle spell → outer `actionType`. Other named cards → `card.actType`. | Use Action, Maneuver, Reaction or Free Action. Keep Ritual for rituals. The sheet normalizes legacy Free. Move a basic combat card between the arrays in `src/pages/CombatActs/index.tsx` if its group changes. |
| Damage or results | `card.damage`, `defense`, `critical`, `success`, `partial`, `partialOrLower`, `failure`, or the actual sentence in `effect` or `body` | Read each outcome, scaling clause, linked condition and accompanying stat block. Changing one string never recalculates another. |
| Uses or duration | `card.frequency`, `card.duration` and any exceptions in the text | Exact `"Encounter"` enables encounter tracking on ordinary cards. A battle spell uses its numeric tier for the sheet's mana label. |
| Spell tier | Outer `tier` **and** `card.frequency` | Match the tradition label exactly, e.g. `"Spell 0 (Shadow)"`. Move the record into reading order and review fixed grants. |
| When or how to use it | `card.trigger`, `requirement`, `target`, `keywords`, `effect` | Keep the requirement inside the card. A talent's selection prerequisite belongs outside it. |
| Who can learn it | Talent `tier`, `prerequisite`, `requiresSubclass`, `requiresFeature`, `repeatable` where applicable | Update the actual instructions and any choice counts. The sheet doesn't determine eligibility. |
| Passive benefit | `body` or the imported shared passage | Check all uses of shared text before changing it for one option. |

For example, a hypothetical [Shadow Dart](../src/content/spells/shadow.tsx) revision would change only the relevant lines of the existing record. These examples don't change the published game.

```diff
- actionType: "Action",
+ actionType: "Maneuver",
```

```diff
- damage: "2 necrotic damage per your tier",
+ damage: "3 necrotic damage per your tier",
```

Keep the plain name, `spell.shadow.shadow-dart`, and `shadow-shadow-dart`. Check the action label in the book and search, the action group on a character that knows it, and the damage in the expanded card.

## Where to write

Paths below start in `src/content/`. An **owner** is the tradition, style, class or other group that publishes a list of options. For an existing registered owner, the book renders its list, search extracts supported fields from the source, and the sheet can resolve an explicitly selected entry by ID. You don't add a search row or a sheet copy. This does **not** teach anything to a character, assign an item, or apply a rule automatically.

| Task | File and fields | What to expect |
| --- | --- | --- |
| Add a battle spell | `spells/shadow.tsx` → `shadowSpells`, or the matching tradition | Tier grouping, search result and lookup follow the array. Optional `supplement` holds a stat block. The book and editor share introductions in [traditions.tsx](../src/pages/BattleSpells/traditions.tsx). |
| Add a ritual | `spells/rituals.tsx` → `rituals`. Use `ritual.<slug>`, `ritual-<slug>`, a Ritual card with `cast`, `success`, `partial`, `failure` and any `requirement`. | MagicRules, search and lookup share the entry. Learning rules stay on the page. No mana label. |
| Add a technique | `styles/skirmish.tsx` → `techniques`, with ID and card | The style supplies the parent in the book and search. Lookup uses the style prefix. A sixth technique needs no registration or count edits. |
| Change a universal action | `combat/basic.tsx`, `combat/strike.tsx` or `combat/death.tsx` | New exports need placement in CombatActs or the CombatRules death list. Keep basic anchors and death list IDs. Configured Strike uses weapon outcomes, so also check `character/equipment.ts` under `src/`. |
| Add a class talent | `classes/warrior.tsx` → `talents`. ID, tier 1–3 and either card or name and block body. | The talents tab groups by tier. Search and lookup follow the list. Keep ascending tier order. |
| Add a theme talent | `themes/arcane.tsx` → `talents`. ID, name, tier 1–3, inline JSX body. | Neutral book and search presentation. Optional outer `actType` groups Rapid Construction on the sheet. Use `repeatable` only where printed. Set `distinctChoice` for different options and `sharedTalent` for identical non-repeatable entries across themes. Spell out its cost in the body. |
| Add a subclass feature | In the class file, find the correct `subclasses[]` entry and append to its `features`. Use its full ID prefix, level and a card or named body. | Appears in that subclass in array order, with search and lookup. Level alone won't print a new heading. Follow Summoner for level 3. |
| Add an ancestry trait | `ancestries/cambion.tsx` → `traits`. ID, `slot` of `features`, `secondary` or `primary`, then a card or named block body. | Book groups by slot. Search includes parent and trait. For named choices follow Beastkin's `choose`, `choices` and special loader. |
| Add an archetype | New file in `archetypes/` plus registration below | Ordinary features have search destinations. Multiclass lists share one owner result but resolve individually. |
| Add a consumable | `equipment/consumables.tsx` → `consumables`. ID, name, tier 1–3, string or JSX `body`. | Book, search and equipment lookup follow the array. A consumable isn't a learned card. |
| Add a relic | `equipment/relicArmor.tsx`, `relicWeapons.tsx`, `relicImplements.tsx` or `relicOther.tsx`. ID, name, tier, optional flavor `description`, and `body` or `ability` or both. | Order both item lists by tier. Nested cards resolve separately. Search adds a child result only for a different name. |
| Edit other gear | `equipment/{weapons,groups,armor,goods,mountCosts,mounts}.tsx` and `prices.ts` | Keep numeric fields numeric. Check book tables, search excerpts and equipment labels. Blade damage also affects configured attacks. |

General rules, introductions and acquisition instructions still live under [src/pages](../src/pages/). See the [search guide](../scripts/search/README.md) for coverage outside the shared library.

### Adding an adventure

1. Add one literal entry to [the catalog](../src/content/adventures/index.ts). Choose a permanent lowercase, hyphenated ID for the URL. Keep the title, designation, level, party size, duration and description safe for players. The library and search both read this entry.
2. Create a folder under `src/content/adventures/`. Follow [Suncrest](../src/content/adventures/suncrest/index.tsx) for an ordered array of sections with stable IDs, titles and TSX content. The first section opens by default. Keep each scene together and preserve published fragments such as `#scene-4`. Use [ReadAloud and Teaching](../src/components/Adventure/Passages.tsx), semantic headings, lists, labeled ScrollableTables and existing rule destinations.
3. Compare each statblock with the [shared bestiary](#shared-bestiary). Import matching definitions directly from the relevant family. Keep differences in a [local module](../src/content/adventures/suncrest/monsters.tsx) with adventure-specific IDs. Check strikes, damage types, durations, triggers and scaling before sharing a definition. Keep these variants out of the public bestiary.
4. Add a small page like [Suncrest.tsx](../src/pages/Adventures/Suncrest.tsx) and register its own lazy `/adventures/<id>` route in [App.tsx](../src/App.tsx). Keep scene imports out of the catalog. Update the TSX source after approval so all presentations use the same content.
5. Extend [content checks](../scripts/check-adventures.mjs) for the adventure's choices, encounters and references. Run `npm run validate`, build, then run [the adventure browser suite](../scripts/check-adventures-browser.mjs) against that build. Check the catalog card, search result, direct links and narrow layouts.

#### Encounter tools

Keep each adventure’s starting values in its content folder. In [Suncrest’s encounter data](../src/content/adventures/suncrest/encounters.ts), `suncrestSetup(heroes)` counts player heroes only. It supplies the jailers, starting positions, rescue countdown and dragon HP. The scaling table uses the same HP rows as the statblock. Use the adventure’s approved numbers and the shared `shakenThreshold` helper. Pass the adjusted definition to [`monsterBlock`](../src/components/Bestiary/monsterEntry.tsx) so the displayed and copied statistics agree.

For a three-zone battlefield, pass a descriptive `label` and a `ZoneLayout` to [`ZoneDiagram`](../src/components/Adventure/ZoneDiagram.tsx). Give each zone a unique name, starting occupants and an optional feature. In a `triangle` all zones connect and the first appears above the other two. In a `line` the second zone connects the two ends. Put flexible placement instructions below the zones. An initial `light` value of `Light`, `Dim` or `Darkness` enables manual lighting for that zone. Describe torches as they start.

Pass the starting value to [`RescueCountdown`](../src/components/Adventure/RescueCountdown.tsx) through `initial`. Keep outcomes, complications and pacing in the scene for the GM. Check every party size, corrections, resets, and reopening scenes in the browser suite.

#### Printable adventures

Register a lazy `/adventures/<id>/print` route alongside the reader. Follow [PrintSuncrest](../src/pages/Adventures/PrintSuncrest.tsx) and pass the catalog entry and the same ordered sections to [PrintableAdventure](../src/pages/Adventures/PrintableAdventure.tsx). Keep narrative, callouts, rule links and creature definitions in the shared sections. The reader links to the print route automatically.

Give each interactive reference a static equivalent where it occurs in the scene.

- Build scaling tables from the encounter data for every supported party size. Suncrest uses four heroes for the dragon’s statblock and shows HP and shaken for all four sizes nearby.
- Pass the initial layout and `print` to `ZoneDiagram`. Use a neutral label for the heroes, show initial lighting in words and retain placement exceptions. Keep the physical countdown instructions, outcomes and pacing. Omit the live counter.
- Use [`monsterStats`](../src/components/Monster/monsterStats.tsx) for paper and `monsterBlock` for the reader. Supply identical definitions and scene-specific starting resources. Keep essential instructions in visible text. The preview prints tooltip labels and converts modifiers to words.

Run `node scripts/check-adventures-browser.mjs dist <output-directory>` after building. The [print checks](../scripts/check-adventure-print.mjs) exercise a live encounter and export Letter and A4 PDFs. Inspect both for page numbers, legible rules, intact diagrams, table rows and ability entries. Browser pagination can vary with the selected paper, fonts and print settings.

### Suggested monster features

Edit [monsterFeatures.tsx](../src/content/monsterFeatures.tsx) for both **Determine the Role** and the **Monster Stat Generator**. Each role has five examples. The monster’s recommended allowance comes from [monsterStats](../src/content/monsterCreation.ts). Ordinary conditions on a Disabler’s special attacks are a role benefit and don’t spend that allowance.

Write each example’s mechanics once in `rules`. Without statistics, show the general formula. With statistics, use the resolver’s `pb`, `tier`, `automatic` and `damage` values. Sweeping Strike uses `damage("melee").atWill` for each target. Volley and Devastating Blast use the at-will and recharge values from `damage("range-multi")`. Preserve the “not recommended” guidance for missing Minor damage values. Minions have no role.

Use linked terms and the shared card fields where appropriate. Keep design notes in `guidance` and bestiary links in `examples` so **Copy Feature** uses the monster statblock format for the name and resolved rules. These suggestions have no grants, statblock entries or independent search records. Run `node scripts/check-monster-generator.mjs <build-directory> <review-directory>` for responsive screenshots, rule text and clipboard samples.

### Adventuring companions

Keep an independent ally’s full statistics, strikes and abilities in [adventuringCompanions.tsx](../src/content/adventuringCompanions.tsx). Use `kind: "companion"`, a tier, a role and numeric maximum HP. Give the example a stable heading and spoiler-free introduction on the [Companions page](../src/pages/Companions/index.tsx). Global search reads that heading and prose.

Render the public example with `monsterStats(deara)`. In [Suncrest](../src/content/adventures/suncrest/index.tsx), `block(deara, { starting: { hp: 6, recoveries: 4 } })` supplies 6/10 HP and 4/5 recoveries to the reader, clipboard and printed statblock. The [statblock](../src/components/Monster/monsterStats.tsx) derives shaken from maximum HP and maximum recoveries from role. Keep the reason for spent resources in the scene.

Use `<MonsterGenerator companion />` for design guidance. It uses [Standard calculations and role recoveries](../src/content/monsterCreation.ts) for every tier. An authored companion can have individual adjustments, such as Deara’s Guard 11 and Spirit 11. Check both modes and their clipboard output with [the generator regression](../scripts/check-monster-generator.mjs).

[Healing NPCs](../src/pages/CombatRules/index.tsx) gives ordinary NPCs, including [class companions and summons](#class-companions-and-summons), 1 recovery regardless of tier, threat or role. Leave this default off ordinary statblocks. A genuinely new summon has its own recovery. Recalling the same creature preserves expenditure until a safe rest. Use narrative healing only when resources need no tracking. Preserve specific healing abilities such as the Beastheart’s primal beast feature.

### Shared bestiary

Edit the existing array in the appropriate [monster family](../src/content/bestiary/monsters/) or [hazards](../src/content/bestiary/hazards.tsx). The published pages and universal search read these sources. For an existing family, change only the definition. Keep the arrays and their properties statically readable. Follow the [entry types](../src/content/bestiary/types.ts) and the surrounding entries.

#### Adding and editing entries

1. Add one object in source order. Set a literal public `anchor`, a plain-text `description` and the `primary` definition. Monsters also have `tactics`, which may contain JSX. Edit the name, tier, threat, statistics and abilities on the definition itself. The page derives its headings and filters from these values.
2. Choose permanent lowercase IDs with hyphenated words. Use `monster.giant-wolf` or `hazard.restless-tomb` as a pattern. The anchor controls the URL, such as `/monsters#giant-wolf`. Keep both values when renaming, moving or reordering an entry. Do not include the route or `#` in the anchor. Check that the destination is unique on its page.
3. Give each trait, ability and strike a literal ID unique within its definition. Examples include `trait.pack-tactics`, `action.fist`, `boss-action.create-spawn` and `strike.melee`. Preserve these IDs when editing text or changing order. Use the definition ID and local ID together when referring to a member.
4. Put an owned statblock in the parent's `additional` array with a complete monster definition and a permanent ID such as `monster.necro-ooze.necro-slime`. [Necro Ooze](../src/content/bestiary/monsters/oozes.tsx#L176) and [Restless Tomb](../src/content/bestiary/hazards.tsx#L206) show both parent kinds. The child has no separate public row or anchor. [findDefinition](../src/content/bestiary/lookup.ts) accepts the relevant catalog and a primary or child ID and returns both the definition and its public owner. Keep references to other public monsters in the authored text without copying their statblocks.

#### Statistics and mechanics

- **Monsters** — Follow [Giant Wolf](../src/content/bestiary/monsters/beasts.tsx#L610). Set `kind` to `"monster"`. Use numbers for `hp`, `guard`, `spirit`, `pb` and `tier`. Put the full size, including alternatives, in `size` and list creature tags in display order in `types`. Omit role on minions. Preserve special movement, vision, resistances and weaknesses where present.
- **Hazards** — Use `kind: "hazard"`, a numeric tier, the authored consequence and a single action in `actions`. Standard hazards use `"d4"` and Major hazards use `"d8"` for `countdown`. PB derives from tier. Keep consequence damage separate from action damage. Do not add a hazard skill TN.
- **Threat traits** — Import the appropriate [shared trait](../src/content/bestiary/traits.tsx) directly into the ordered `traits` array. Use `majorMonster`, `bossMonster` or `majorHazard`. Give unique mechanics their own literal records.
- **Strikes** — Use `melee` or `ranged` with an ID, numeric `amount`, `damageType` and numeric `zones` when printed. Use the [text form](../src/content/bestiary/strike.ts) for exceptions such as `{ id: "strike.melee", text: "9 physical (birth only)" }` or [conditional elemental damage](../src/content/bestiary/monsters/elementals.tsx#L390). Omit missing strikes and ranges.
- **Abilities** — Keep each ability in its authored group and order. Use `actions`, `maneuvers`, `freeActions`, `reactions` and `bossActions` as appropriate. Preserve requirements, triggers, targets, keywords including recharge, outcomes and effects. Boss rounds are the strings `"1"`, `"3"`, `"5"` in that order.
- **Attacks** — Use `defense` for structured attacks. Add `attackRoll: true` on a trait or ability when the creature makes an attack described in prose, including conditional or delegated attacks. [Eye Ray](../src/content/bestiary/monsters/aberrations.tsx#L729) keeps each defense with its ray. An attack bonus, a trigger involving another creature's attack or the presence of damage alone does not establish a roll.
- **Automatic effects** — Write the complete outcome, including damage, in `effect`. [Psychic Death Throes](../src/content/bestiary/monsters/aberrations.tsx#L938) and [Kraken’s Constrict](../src/content/bestiary/monsters/monstrosities.tsx#L1677) have no attack flag, defense or separate damage field.
- **Rich text** — Preserve links, ToolTip presets, Modifier counts and deliberate spaces at JSX boundaries. For a list effect, put the introductory text and list beside each other in a fragment. Use `<ol>` for numbered results and `<ul>` for choices such as [Pixie Dust](../src/content/bestiary/monsters/faeries.tsx#L548). Put each option in a separate `<li>` and let the list supply its marker.

#### Discovery and review

Local search matches the displayed name. [Universal search](../scripts/search/README.md) reads literal fields, shared traits and authored mechanics, including embedded creatures under their parent's destination. Tactics remain page-only. Keep normal edits in the TSX source. Dynamic builders and computed properties need explicit extractor support.

Run `npm run check:content`. Check the named definition against its search destination, published fields and copy source. Review removed IDs and anchors in the diff. The check compares current consumers directly.

Run strict lint and use the isolated production build shown in the [quick reference](content-quick-reference.md). With Playwright and Chrome available, run `node scripts/check-bestiary-browser.mjs "$build"` against that build. Check the direct URL, global search destination and relevant filters. Review narrow and wide layouts for new rich text. Update targeted fixtures when an approved change affects a specific assertion.

#### Adding a source family

Only a new family needs registration. Create `src/content/bestiary/monsters/<family>.tsx` with a literal array named after the file, ending in `as const satisfies readonly MonsterEntry[]`, and default-export it. In the [catalog](../src/content/bestiary/monsters/index.ts), import it under that same name and spread it once into `monsters` in source order. Both consumers follow this order. A family is independent of creature type. A genuinely new type also needs the type union and Bestiary filter choices updated. Run the same review as for a new entry.

### Attack rolls on the character sheet

When adding or revising an ability, check whether its user makes an attack roll. The [sheet](../src/character/abilities.tsx) reads structured fields across all sources and action types. It doesn't infer attacks from the wording.

- **The card names a defense.** A nonblank `card.defense` automatically enables both roll controls. [Gust](../src/content/spells/air.tsx) uses `defense: "Guard"`. Omit `attackRoll`.
- **The effect or body calls for an attack without a printed defense field.** Set `attackRoll: true` on the published ability, alongside `card` or `body`. This includes attacks made through another action, such as [Double Charge](../src/content/styles/skirmish.tsx), and conditional attacks, such as [Wind Wall](../src/content/spells/air.tsx). Keep the conditions in the rules text.
- **The user makes no attack.** Leave both fields off. This includes abilities that only modify a future attack, grant a reroll, or direct an ally to attack. Remove a copied flag if the new ability no longer calls for an attack.

### Choosing the attack passage for Roll20

Keep the published ability as the single source of truth. **Share Ability** uses the full ability, while attacks and their Hero Point rerolls send a shorter selection alongside the dice. Edit the original fields or prose once. Never maintain a second description for chat.

| Published content | What to author | Example |
| --- | --- | --- |
| A structured attack | Supply applicable `keywords`, `target`, `defense`, `damage`, `effect` and outcome fields. The sheet includes those mechanics automatically. | [Gust](../src/content/spells/air.tsx) has Guard, general attack damage and a separate critical effect. |
| A structured effect that calls for an attack | Set `attackRoll: true` beside `card`. Keep the instruction in `card.effect`. | [Double Charge](../src/content/styles/skirmish.tsx) includes the linked Charge and move instructions. |
| Prose entirely about the attack | Set `attackRoll: true` beside `body`. The whole passage is relevant, so leave it unmarked. | [Frightening Howl](../src/content/classes/furyspawn.tsx) includes an introductory paragraph and a list of outcomes. |
| Prose mixing an attack with other benefits or story text | Set `attackRoll: true` beside `body` and wrap the attack passage in a single `<AttackText>` marker. | [Celestial Ascension](../src/content/archetypes/archangel.tsx) separates the attack from the hero's return and eventual ascension. |

**The flag enables rolling. The marker selects prose.** Adding a marker alone never creates a roll control. The [message formatter](../src/pages/CharacterSheet/abilityMessage.ts) looks for the first marker in a prose body. It uses the entire body if none is present. Structured cards use their own fields.

#### Marking and revising prose

1. Import [AttackText](../src/components/AbilityCard/AttackText.tsx) alongside the other components. From an archetype or equipment file, use `import { AttackText } from "../../components/AbilityCard/AttackText";`.
2. Wrap the existing passage in place. Include the attack instruction, defense, conditions needed to interpret the roll, and all associated results. Keep unrelated text outside. Preserve links, tooltip terms, modifiers and spaces at both edges.
3. Use one contiguous marker. It can sit inside a paragraph or surround several paragraphs and a list. Keep a complete list together. The marker renders its children in place on the sheet.
4. When revising the feature, check both ends of the marker. Move them if an outcome or restriction moves. Remove the wrapper if the whole body becomes attack text. If the ability stops calling for an attack, revisit the flag and defense as well.

This abbreviated example shows the structure of [Dread Presence](../src/content/archetypes/lich.tsx). The opening sentence stays in the full feature. The attack and its once-per-turn limitation travel together.

```tsx
attackRoll: true,
body: (
  <p>
    Your very presence invokes terror in lesser mortals.{" "}
    <AttackText>
      {/* Existing trigger, linked attack roll, defense and success text */}
      {/* Keep the per-target limit inside this same marker. */}
    </AttackText>
  </p>
),
```

#### Paragraphs, lists and outcomes

Use JSX paragraphs for separate thoughts and one `<li>` per item inside a list. [Enspell Weapon](../src/content/classes/swordmage.tsx) has an introduction and three list items in its effect. It modifies a subsequent strike, so it needs neither an attack flag nor a marker. Keep inline links and spans within the sentence they belong to.

Keep general attack text in `damage` or `effect` and conditional results in their existing outcome fields. Check the [shared outcome labels](../src/components/AbilityCard/fields.ts) before changing a legacy partial-result field. Preserve the published distinction between Failure, Partial Success and Partial or Lower.

The default Roll20 template uses line breaks inside a field for structured paragraphs and bullets. Plain chat keeps inline separators so the message stays together. Literal text is sanitized. Avoid embedded HTML, macro syntax, manual bullet separators and Roll20-specific escape sequences.

#### Verifying the two messages

1. Run `npm run check:content`, then `npm run build` and `node scripts/check-sheet-dice.mjs` with Chrome and Playwright available. The browser check accepts `PLAYWRIGHT_MODULE` for an external Playwright installation.
2. With Beyond20 enabled and pointed at a test campaign, roll from the header and the expanded card. Compare each chat result with the local dice and the published attack passage. Check the combined **Result**, keywords, target, defense, individual outcomes, general effect and any restrictions. Confirm a Hero Point reroll keeps the attack details, all d20s, the kept value and any extra die.
3. Use **Share Ability** on the same card. Confirm the surrounding prose and applicable card fields return, with no new roll, expenditure or change to the latest result. Share Enspell Weapon and check that all three bullets start on separate lines within one Effect field.
4. Open **Roll20 Setup & Settings** with sharing enabled. Clear **Include Character Name** and verify that only the hero prefix disappears from both titles. Companion names and the Hero Point suffix should remain. This browser preference defaults to enabled and applies across heroes.
5. Repeat with **Use Plain Text** enabled. Check that the wording and order survive in one message. The automated checks inspect outgoing messages. Verify final layout in Roll20 itself.

### Checking rich JSX in each consumer

Keep meaningful words in JSX children when practical. A helper that generates a label internally can look correct in the browser while search or a shared message loses the label.

| Authored content | What to check |
|---|---|
| Paragraphs, emphasis, lists and rules links | Search and chat keep the words. Ability, bestiary and generator exports keep emphasis, numbered lists and absolute links to local rules in HTML. Plain text keeps list markers and link labels. |
| ToolTip and Modifier | Check the visible game term, count and sign. Search uses static labels. Clipboard and chat use `inlineRuleLabel`. |
| OrdinaryGrant | Book and class search use children. A dual sheet and its message use `limited` or omit that grant. Check the separate Optional Rules package text. |
| GrantReference | Book and search use the introduction and separate ability entry. With a matching grant from the same source, the sheet and message name the ability. |
| ElementBenefit | Book, editor and search include every branch. A configured sheet and its message show only the selected element. |
| AttackText | Book and full share retain surrounding rules. The roll uses the marked passage. Keep attack metadata separate. |

For a new helper, extend [the projection fixture](../scripts/projection-fixture.tsx) or test a real owner in [check-projections.mjs](../scripts/check-projections.mjs). Compare expected words, links and applicable branches with `npm run check:content`. Check the book and search result in the browser. Run `check-sheet-dice.mjs` for outgoing Beyond20 messages. For clipboard actions, run [the ability checks](../scripts/check-ability-copy.mjs), `check-bestiary-browser.mjs` or `check-monster-generator.mjs`. Clipboard handles trusted authored elements. Keep HTML escaping separate from Roll20 macro and template filtering.

**Copy Ability** uses the same [card rules](../src/components/AbilityCard/rules.tsx) as the screen. Keep spell supplements and class creatures on their existing definitions. Compare the published card with a configured sheet copy when a weapon, selection or casting grant changes the result. Test a paste, save and reopen in Roll20 before confirming compatibility there.

**Search probes.** The reader passed to `generateIndex` can substitute source parsed by the TypeScript reader, including class TSX. Use `probeIndex` in [search checks](../scripts/search/check.mjs) and verify the targeted result after the source match. Some shared data, including `dualPackages` and `packageLines`, is imported directly by `ruleEntries.ts`. For that path edit an isolated copy and run extraction in a fresh Node process from that copy. A reader override leaves an imported module unchanged.

## Copyable entries

Replace every placeholder. Insert **one object** into the matching array and keep the file's `as const satisfies` ending. Use literal strings and numbers, direct JSX, and the existing Link, ToolTip and Modifier patterns. Preserve field order for search excerpts. Avoid computed labels, spreads and new wrappers. Search reads the code without running React.

```tsx
// spells/shadow.tsx
{
  id: "spell.shadow.new-slug",
  anchor: "shadow-new-slug",
  name: "New Spell",
  tier: 0,
  actionType: "Action",
  card: {
    descriptor: "What the casting looks like.",
    frequency: "Spell 0 (Shadow)",
    effect: "What happens.",
  },
},
```

```tsx
// styles/skirmish.tsx
{
  id: "technique.skirmish.new-slug",
  card: {
    name: "New Technique",
    actType: "Maneuver",
    descriptor: "What the hero does.",
    frequency: "At-will",
    effect: <span>What happens.</span>,
  },
},
```

Ordinary cards require name, actType and descriptor. Add the relevant mechanical fields from the quick reference. Frequency is optional on ordinary cards. A spell keeps name and action outside the card and requires frequency. A type-correct card can still lack a playable effect.

```tsx
// Separate examples for four different lists
{ id: "class.warrior.new-slug", tier: 1, name: "New Talent", body: <p>Benefit.</p> },
{ id: "subclass.warrior.slayer.new-slug", level: 1, name: "New Feature", body: <p>Benefit.</p> },
{ id: "theme.arcane.new-slug", tier: 1, name: "New Talent", body: <span>Benefit.</span> },
{ id: "ancestry.cambion.new-slug", slot: "secondary", name: "New Trait", body: <p>Benefit.</p> },
```

```tsx
// equipment/consumables.tsx
{ id: "item.consumables.new-slug", name: "New Item", tier: 1, body: "Use and effect." },
// equipment/relicOther.tsx
{
  id: "item.relicother.new-slug",
  name: "New Relic",
  tier: 1,
  body: <p>Benefit and restrictions.</p>,
  ability: {
    id: "item.relicother.new-slug.new-power",
    card: {
      name: "New Power", actType: "Action", descriptor: "What happens.",
      frequency: "Encounter", effect: "Rules.",
    },
  },
},
```

## Rename without breaking a character or bookmark

1. Copy the current search result URL. Find references to the old name, official ID and URL fragment separately. Include parent names, child links, prerequisites, test fixtures and character source labels.
2. Keep the official `id` forever for the same option. Use lowercase dotted segments with hyphens inside a segment for new IDs. Change `name`, `card.name` or the archetype's `title` and related prose.
3. Preserve explicit `anchor` values on spells, rituals, basic cards, ancestries and themes. For class talents and relics, set the full old fragment without `#` if a rename would change it.
4. Techniques, many features and nested choices derive destinations from labels and parents. Changing a parent or a level heading can move several results. Where there's no anchor field, arrange compatibility in the page and search adapter before publishing. Don't invent an unsupported field.
5. Open the old URL directly, refresh, and search the new name. Verify the correct tab, expanded entry and scroll position. Search IDs include the destination.

[Paladin](../src/content/classes/paladin.tsx) illustrates the change from Purifying Touch to Cleansing Touch.

```diff
  id: "class.paladin.purifying-touch",
  tier: 2,
- name: "Purifying Touch",
+ anchor: "talents/purifying-touch",
+ name: "Cleansing Touch",
```

For a new rename, you can do this in the same record. For example, if Greater Interrupt became Revised Interrupt, keep `class.warrior.greater-interrupt` and add `anchor: "talents/greater-interrupt"`. The search ID remains `classTalent:/classes/warrior#talents/greater-interrupt`. A second, already circulated URL would also need a route redirect.

For Cleansing Touch the result still opens `/classes/paladin#talents/purifying-touch`. The [route](../src/pages/Paladin/index.tsx) also redirects the alternate URL that circulated.

**Where an anchor alone is insufficient**

- A theme or ancestry anchor preserves the owner. Individual talents, traits and choices still depend on their names. Style and technique names, subclass and core feature headings, performances, upgrades and archetype feature headings also contribute to URLs.
- A relic anchor preserves the parent portion of its ability URL. Renaming a differently named nested card can change its final segment. Consumables use tier and name, so even moving tiers can break a link. Other gear uses page-specific labels.
- Check all descendants when changing a parent. For these cases, preserve the old destination in both the renderer and extractor or add an explicit redirect and verify the canonical search ID. A redirect alone can keep an old bookmark working while the search ID changes.

## Mythical talents

Edit the ordered [mythical talent catalog](../src/content/mythicalTalents.tsx)
for published names, rules bodies, links, repeatability and the minimum mana
requirement. Keep stable `mythical.*` IDs. The optional rule and editor share
this content. Preserve existing IDs and check search destinations after edits.

1. For a new talent, add one catalog entry. Omit `repeatable` for a unique
   choice. Keep prerequisites in the visible text and enforce them in
   eligibility and reconciliation. Changing prose alone does not change stats.
2. Use [progression](../src/character/progression.ts) for the boundary.
   `draft.level` is the actual level for identity, advancement and ownership.
   Use `normalProgressionLevel` for ordinary scaling, capped at 10.
   `mythicalTalentCount` counts levels above 10 without allocating slots.
3. Keep version 1 saves sparse. Each selected level owns one
   `mythical:<level>` entry regardless of class or array order. Extend the
   [selection type and validator](../src/character/mythicalTalents.ts) together
   for new dependent fields, including incomplete editor choices. Update
   MythicalEditor, Review and the summary. Keep derived benefits out of saves.
4. Route permanent benefits through existing calculations. Use movement grants
   for Flight, resourceTotals for Fortitude, Luck and Mana, proficiencyAdjustment
   for PB changes and the final alignment limit for Relic User. Check Mana
   before adding its own bonus. Keep changes to starting values separate
   from current counters. Use the [damage catalog](../src/content/damageTypes.ts)
   for Resistance. Deduplicate only the resolved result.
5. Mythical Hero supplies one shared tier 3 talent slot. Keep its purchase in
   the normal learning system, keyed to the slot. Use `changeMythicalTalents`
   for edits so losing an owner reconciles its dependent grants.
6. For fixed free casts, follow [ability resolution](../src/character/abilities.tsx)
   and [sheet grouping](../src/pages/CharacterSheet/powers.tsx). Associate
   `freeSpellId` with the specific spell instance. Group by published spell
   ID for display and track expenditure by granting ability ID. Mythical
   Magic uses `mythical:<level>:power`. Preserve the original card and each
   independent permission. See [sheet behavior](hero-editor.md#fixed-spell-grants).

Run `npm run check:content` for ordinary progression, sparse saves, mechanics and
spell compatibility. Against a production build run
`node scripts/check-mythic-editor.mjs dist` and
`node scripts/check-print-sheets.mjs dist` with Playwright and Chrome.
The former covers six widths and overlapping sources. The latter checks
complete Warrior, Arcanist and Summoner builds through level 15 and back.

## Grants and progression

- **Revise the power everywhere** by editing its original definition. For a change limited to one source, put the exception on that source. A free use of Move doesn't change Move's normal cost.
- **Grant an existing power** by updating both the link and conditions in the body and the applicable ID field. Cleric uses `spellGrants: [{ contentId: "spell.life.quick-heal" }]`. Dimensional Boots uses `grants: ["spell.teleportation.dimensional-step"]`. Archetypes also support `techniqueGrant`, `ritualGrant` and `classGrants`. Don't assign a fixed spell when the player chooses one.
- **Publish a distinct power** as a new card. A sibling class card can identify its parent with `grantedBy` as in Bard. For a usable clause within one feature, follow [Arcane Weapon](../src/content/classes/swordmage.tsx) with inline `body`, `grant.body` and `grant.actType`. Keep the written cost in sync. This remains one ID.
- **For one hero**, use [Custom Features or Custom Relic](hero-editor.md#custom-relics-and-custom-abilities) in the app. Enter plain text and preview the card. Keep these definitions in the hero save and out of published registries, rulebook routes and search. Leave **Partial Success (skill rolls only)** blank for attacks. The custom editor retains the saved outcome keys for compatibility. Use the published workflow below only for official content.
- **Put it on a character** with a learned instance's own `id`, local `sourceId` and official `contentId`. See [Vesper](../src/character/vesper.ts). Separate use pools need separate instance IDs. The sheet derives aligned relic powers from the owned item’s ID. Skip the manual learned entry for these powers.

For a **selection change**, start with the written rule. Warrior's Expanded Techniques pairs `prerequisite: "Requirement: weapon master subclass"` with `requiresSubclass: "subclass.warrior.weapon-master"`. Its `training: { choose: 2, from: ["style", "technique"] }` mirrors “Learn two”. A change to three needs both edits. Use `repeatable: true` only when explicitly allowed. Check upgrades' `minimumTier` and `weaponOnly` alongside their prerequisites.

**Magesmith upgrades** live in [the class reference](../src/content/classes/magesmith.tsx). Keep `upgradesLearned` on the granting feature and `learnUpgrades` on the granting talent in sync with the published text. The editor compares `minimumTier` with the tier of each choice when granted. `weaponOnly` describes application to an item. It does not require a weapon to learn the upgrade.

Keep item-dependent effects in the upgrade body. Use `wielderAbility` for a nested card or `spellGrants` with the existing spell ID and `wielderCast` for the casting conditions shown in Combat. The sheet resolves the original card without adding a learned spell or tradition. Run `npm run check:content` and update [the Magesmith checks](../scripts/check-magesmith-editor.mjs) when the published list or grants change.

The Hero Editor reads the same class talent list as the book. Keep the full
rule in the card or body. Add structured fields only for benefits the editor
applies. See [Class Talents](hero-editor.md#choosing-class-talents).

- Use `talentGrant` on a feature for a specific free talent and `extraTalentTier`
  for a class pick. Keep Human’s Ambitious as one shared ancestry grant.
- On a talent, `benefit.hp` and `benefit.recoveries` set starting values.
  Summoner Warrior also sets `armor` and `weapons`. Tough uses
  `hpPerProficiency: 1` and `extraRecoveries: 1` for additive bonuses.
  Seeker's Total Harmony lists both `defenses`. Legendary Relic User uses
  `alignmentByProficiency: true` for its replacement limit.
- A feature granting one fighting style uses `training: { choose: 1, from: ["style"] }`.
  Every acquired style automatically supplies one technique selection from
  that style. Never add a second pick for the included technique. Use
  `from: ["technique"]` for a separate technique from a known style.
  Fixed style grants should create a Fighting Style source with the official
  style ID and its local grantor. Suggestions in the book remain optional.
- Expanded Training uses `training: { choose: 1, from: ["style", "technique"] }`
  for one choice across both lists. Use `spellOrTradition` for the class
  magic pool, `knownTraditionSpells` for a count, and `traditionChoice` for
  a restricted list. One listed tradition is granted directly. Keep
  `learnPerformances`, `learnUpgrades` and other counts on their granting
  talents. Check repeated copies and removal in `npm run check:content`.

For a **progression change**, review these together.

| Scope | Where to edit |
| --- | --- |
| One class | `classes/<owner>.tsx` → `stats`, `equipment`, optional `origins`, feature text, `benefit` and `level`, subclass instructions, learning counts, fixed grants and eligibility. Review related multiclass exceptions. Core features group at 1 and 3. Subclass selection is at 1. |
| Magic | On the feature, keep `magic.mana` **totals** at 1/5/8, tradition restrictions, starting picks and `spellOrTraditionLevels` aligned with prose. Starting spells per tradition are additional to the general tier 0 benefit. Archetype `withoutMana` is conditional. |
| Everyone | `classes/types.ts` → `talentLevels` feeds class instructions. Also check `src/components/ClassHeader/PublishedClassPage.tsx` for fixed headings, four slots and ordinal endings, plus `src/pages/Classes/index.tsx` for the table and `src/pages/ThemeTalents/index.tsx` for independent text. New level structures require code and test changes. |

### Direct ability upgrades

Add `upgradesAbilityIds` to an approved upgrading [TextFeature](../src/content/abilities.ts). List the stable official ID of each affected card or named passive. For example, [Expert Helper](../src/content/classes/commander.tsx) lists `["class.commander.quick-aid"]`. The sheet shows its rules only when both entries are owned. Keep `requiresFeature` for learning prerequisites. Neither field implies the other.

- Enumerate every approved target. [Greater Performance](../src/content/classes/bard.tsx) includes Performance of Courage as well as each reference performance. Check this list when adding a performance.
- Keep complete rules, rolls and uses on the source. The upgrade section defaults to its full body. For a partial rule, define the shared JSX once in [shared.tsx](../src/content/classes/shared.tsx), include it in the full body and assign that same value to `upgradeBody`. [Warden Training and Dual Predators](../src/content/classes/ranger.tsx) show how to preserve a condition link and a single sentence. This excerpt applies to every listed base for that source.
- Keep links direct. Upgrading Chosen Calamity does not also upgrade Monstrous Form. Do not derive links from a name, prerequisite or keyword. Universal actions, companion profiles and relic-dependent effects remain outside this presentation.
- Update the expected relationships in [the checks](../scripts/check-ability-upgrades.mjs) when the approved set changes. Run `npm run check:content` to verify valid IDs, unique targets and no self-links. Check the [digital sheet](../scripts/check-ability-upgrades-browser.mjs) with and without the source, including the standalone entry.
- Compare the collapsed and expanded card’s clipboard output and simulated Beyond20 requests. Check both clipboard formats, absolute rules links, visible tooltip text and list structure. The same owned rules should appear once in a final **Upgrades** field for full shares, attacks and rerolls. Public rulebook copies stay generic. Printed references retain standalone descriptions.

### Talent prerequisites

For a single required class feature, set only `requiresFeature` to its official ID on the talent. For example, Constant Helper uses `"class.commander.quick-aid"`. The book, editor and search derive Quick Aid from the owner's feature or card. The editor checks ownership even when a dual package omits the feature. Independent grants count. Keep activation conditions in the ability and avoid turning examples into selection restrictions.

Keep explicit `prerequisite` wording for subclass restrictions, alternatives or additional conditions. Opening Condemnation combines its Invoker subclass line with the derived Opening Prayer label. Diverse Pathfinder needs Favored Environment **or** Monster Bestiary. Keep the branch IDs in `additionalChoices` and the choice counts in its body. Origin Magic and Origin Theme require a Furyspawn origin.

The checks read current structured gates, compare published labels and test eligibility independently. Run `npm run check:content` and `node scripts/check-learning-context.mjs` against a production build. Check the collapsed header, search summary and both owned and missing cases. A feature rename still needs a review of literal prose, test fixtures and old public links. A name-derived feature fragment may need a route alias even when its ID stays fixed.

### Archetype benefits

Keep the printed text and [feature data](../src/content/archetypes/types.ts)
together. Only the acquisition level gates the catalog. Record HP once on
the owner or on each applicable branch. Put permanent changes on the
granting feature’s `benefit`, including training, movement, resistance and
resource changes. Use `weapon` for base damage or range adjustments to a
published weapon type. Leave temporary forms and triggered effects in prose.

Use `style` with `ifStyleKnown` for style grants, `training` for free choices
and `insteadOfClassTalent` for substitutions. Keep additional techniques
and spells independent of the included technique and tier 0 spell. Reuse
`heroicMana` or `legendaryMana` in `magic.withoutMana`. Use `classGrants`
for multiclass references and preserve explicit exceptions to class rules.
Check [the editor workflow](hero-editor.md#heroic-and-legendary-archetypes)
and extend the archetype regressions for new kinds of choices.

### Dual-class packages

1. Find the official class and feature IDs in `src/content/classes/<class>.tsx`. In [dualPackages](../src/content/dualClass.ts), add or edit the ordered class row. List only starting grants in `grants`, using the exact feature `id` and the published Optional Rules `text`. Set `thirdLevelFeatureId` separately, for example `class.arcanist.countermagic`. Use `requires` for its prerequisite. Keep the package title stable. Optional Rules and search share `packageLines` and derive the public fragment from `contentId("dual-class", row.title)`.
2. Reuse the ordinary feature body. For changed wording, see Magesmith’s `<OrdinaryGrant limited={2}>4</OrdinaryGrant>` and the `starting` projection in [dualClass.tsx](../src/character/dualClass.tsx). Use the package’s `performance`, `upgradesLearned` or `magic` fields for actual restrictions. Check the effective card, print and shared message together. Never copy the talent or ability catalog.
3. Keep the eligible traditions and `startingSpellTier: 1` on the ordinary magic feature. Full and minor grants use the shared schedules in `dualMagic`. Each tradition supplies its own tier 0 choice. Only full grants retain the additional tier 1 choice in a pair. Shared level purchases can qualify through either full caster. Talent learning stays with the granting class and spends one shared opportunity.
4. For a talent that needs a specific feature, set [`requiresFeature`](#talent-prerequisites) to the official ID. Independent ownership counts. Use `requiresSubclass` for an actual subclass requirement. Leave independently usable talents ungated. For Diverse Pathfinder, each branch specifies its own `additionalChoices.environments.feature` or `creatureTypes.feature`. Learning a talent does not grant the missing alternatives.
5. Check the package against the intended rule, including missing prerequisites and retained purchases in both class orders. Run `npm run check:content` and verify the existing class and Optional Rules links open the right panels. Check [legacy spell handling](archive/dual-classing/phase-17.md#phase-17h-starting-spell-ruling) before changing a grant or slot ID.

### Magic traditions

Use `fixedTradition` for a mandatory class tradition and `startingSpellTier`
only for an exact starting tier. Count only additional spells in
`startingSpellsFromTradition`. The editor derives tier 0 choices from the
published catalog and skips exhausted grants. Keep independent spell benefits
even when no tier 0 spell remains. An individual `spellGrants` ID teaches
only that spell. See [Learning magic](hero-editor.md#learning-magic).

### Checking a grant across the editor

When adding a benefit or a choice, update its existing owner and learning
plan. [Section progress](../src/pages/HeroEditor/progress.ts) reads class
picks, ancestry options, experience allowances, talent slots, training,
magic and archetype choices. Keep stable granting IDs and distinct learned
instance IDs. The sidebar, mobile menu and [Review](hero-editor.md#review-and-advancement)
consume this data without storing completion flags. Use
[hero resolution](../src/character/resolve.ts) for sheet statistics,
equipment benefits, overrides and missing references.

Check the grant before and after its level threshold, then change or remove
its source. Confirm that a second valid source preserves supported picks,
that losses appear before confirmation and that cancel leaves the hero
intact. Keep extra GM grants and downtime opportunities optional. Test
shared options from both destinations and count each opportunity once.
Extend [the integration checks](../scripts/check-hero-review.mjs) for new
interactions and run `npm run check:content`. Keep prior planning notes
readable when replacing an input with a structured selection.

Search follows indexed text and supported fields, not every progression instruction. Existing saves refresh class defaults on the next class or level edit. See [Hero Editor](hero-editor.md#authoring-and-learning-opportunities).

## Defense bonuses

Keep the written rule and its structured value together on the granting definition.
The editor and sheet use the same [defense calculation](../src/character/defenses.ts).

- Use class `stats.defenses` or a feature’s `benefit.defenses` for fixed +1 bonuses. Juggernaut’s Unstoppable lists both `"Guard"` and `"Spirit"`. Keep armor training in the corresponding `armor` list.
- Use ancestry `benefit.guard` for a fixed increase like Armored Core. For bonuses with the same equipment requirements as Scales or War Magic, use the ancestry field `benefit.guardUnarmored` or class feature field `benefit.guardInRobes`, respectively.
- Keep armor and relic values on the items below. Leave temporary and situational rules in their published text. Use archetype feature `benefit.defenses` for fixed bonuses or `guardUnarmored` for Draconic Power’s unarmored or mystic robes bonus. Keep derived totals out of saved base statistics.

Run `npm run check:content` and check the source row in Defenses. For equipment requirements, verify the score with and without the item.

## Automatic benefits and manual adjustments

Keep deterministic bonuses beside their published rules. Demigod’s Divine Body
uses `benefit.proficiency` on its archetype feature. The Ring of Heroism uses
the same field on its relic. The [character resolver](../src/character/resolve.ts)
includes both before applying the hero’s signed proficiency adjustment.
Use `hpPerProficiency` for a scaling HP benefit. Class and archetype base HP
already include their starting proficiency contribution, so only subsequent
proficiency changes increase or decrease that contribution.

For Earth Elemental Link, `elementBenefits.earth` on the Summoner talent
uses the saved Elemental Alignment choice. Its HP bonus scales with effective
proficiency. Its Guard benefit applies unarmored or in mystic robes. Keep
summon benefits separate from hero statistics.

Reserve the draft’s optional `adjustments` for player-entered changes.
Keep published bonuses out of that object. Freeform notes and custom ability
text never change statistics. Existing Guard and Spirit overrides remain
final scores. Test grant, removal, stacking and spent counters in the
[stat regressions](../scripts/check-stat-adjustments.mjs).

## Class companions and summons

Edit the four base profiles in [companion definitions](../src/content/companions.ts). A numeric `hp` or `melee.amount` is multiplied by tier. The literal `"PB"` uses effective proficiency, including adjustments. Guard and Spirit add effective PB to the listed bases. The published `companionBlocks` format these same values. Keep movement, familiar resistances and the weakness type and affected forms here. Pass the same rich trait array to both `Monster` and `companionTraits`, as in [Ranger](../src/content/classes/ranger.tsx) and [Binder](../src/content/classes/occultist.tsx).

For [Summoner](../src/content/classes/summoner.tsx), start with [shared values](../src/content/classes/shared.tsx) and [class metadata](../src/content/classes/types.ts).

- Use `minionCaps` for the level brackets in Conjure Minions. Keep alignment effects on the subclass's `alignment` and companion talent effects in `summonBenefit`. The hero's `elementBenefits` describe a separate recipient.
- Add `majorHpPerPB` bonuses independently. A `majorDamagePerTier` value replaces the damage formula. Use `fly: "land"` when flight follows final land speed. Keep conditional riders off base statistics.
- Preserve feature IDs and purchase IDs. Each Special Adaptations purchase has a distinct choice from `adaptations` under `classChoice.picks["talent:" + entry.id]`. Use `chooseAuraDamageType` for Destructive Aura at acquisition. Inherited element choices belong to the archetype. Leave missing choices unresolved.
- Mark enhancements that use a melee Strike with `attackRoll` and specify the recipient of `temporaryHPOnStrike` where applicable. Elemental Burst uses its own attack. The [resolver](../src/character/companions.ts) checks grants and derives Far Strike from the completed Strike. The [attack cards](../src/pages/CharacterSheet/companionAttacks.tsx) supply the same results to the sheet and chat. Keep calculated values out of saves.

For mixed benefits, share [authored JSX fragments](../src/content/classes/shared.tsx) between the complete published text and the contextual reference. For example, both summon profiles reuse Loyal Defender’s reaction while maximum HP already includes its bonus. Keep all variants in the book and editor. Use the resolved selection in personalized references and the resolved recipient and amount in a single enhancement Effect. Keep situational benefits manual. Conjure Summons displays its owned ability upgrades through the learned action.

Run `npm run check:content` after editing. Update [content checks](../scripts/check-companion-content.mjs) and [numerical fixtures](../scripts/check-companion-resolver.mjs) for approved rules changes. Check [search extraction](../scripts/search/README.md) when moving bindings or JSX spreads. With a production build and Playwright available, run `node scripts/check-companion-sheet.mjs dist` for counters, rolls and sharing.

## Equipment benefits

Edit the original [equipment entry](../src/content/equipment) and keep its ID stable. Write the full published rule first. In the same entry, mirror only the values the sheet can apply directly. Omit unused fields. Keep situational effects, timing and wear or wield requirements in the printed rules for players to resolve.

| When editing | Keep in sync with the rule |
| --- | --- |
| Armor and shields | Match numeric `guard` and `spirit` to the printed `defense`. Match shield `strikeDamage` to the damage in `other`. |
| Weapons | Maintain `damage`, `range`, `hands` and `examples` on the type. On the group, use `critical` for a written effect or `damagePerTier` for extra critical damage. |
| Relic base item | Use `shield: true` for a shield. Use `requires: "ranged"` or `"blades"` for the corresponding published weapon requirement. |
| Relic powers | Use `ability` for the relic’s own card or `grants` for existing spell IDs. Only add `freeCastAtHeroTier: "Once per scene"` when the rule grants that use, as on Dimensional Boots. |

For fixed relic adjustments, add a single optional `benefit` object. For example, `benefit: { guard: 1 }` adds one Guard while aligned. Remove a field if the printed benefit goes away.

- Use `proficiency`, `guard`, `spirit` and `speed` for bonuses to proficiency, defenses and land speed. Use `hpPerProficiency` for the HP multiplier and `recoveries` or `mana` for increases to maximums.
- Use `movement` for a new Climb, Fly or Swim speed equal to land speed and `vision` for Night Vision or True Sight. Use a damage type for `resistance` or weapon `damageType`. Use `"attuned"` when the player chooses the type on the item.
- On a relic weapon, `damagePerTier` increases base damage before tier scaling. `criticalPerTier` replaces the proficiency bonus portion of critical damage with that value times hero tier. The group’s critical benefit still applies.

Check [the field types](../src/content/equipment/types.ts), run `npm run check:content` and compare the sheet before alignment, while aligned and after unaligning. If a rule needs a new calculation, keep its full text visible and extend [the resolver](../src/character/inventory.ts) and [equipment checks](../scripts/check-equipment-editor.mjs) together.

## Register a new owner once

Copy a complete neighboring module. Keep its named export and `as const satisfies` type. Make a new owner ID and fresh child IDs. Add it in publication order and register one **dynamic import** in [character/abilities.tsx](../src/character/abilities.tsx) unless it's equipment. This lets the sheet load only selected owners. Restart Vite and review both regression scripts.

| Owner | Publication and lookup checklist |
| --- | --- |
| Tradition | Follow Water. Export `waterSpells` from `spells/water.tsx` with the new slug substituted throughout. In `src/pages/BattleSpells/traditions.tsx` import it and add `id`, `title`, `description` and `tiers: spellTiers(waterSpells)`. Register `spell.water` with the array. Review eligible magic lists. |
| Style | Copy Skirmish's ID, name, description and techniques structure. Import into `src/pages/FightingStyles/index.tsx` → `styles`. Register `technique.<slug>` with `styleLoader` returning the whole published style. The picker and sheet share this registry. |
| Ancestry or theme | Add to the folder's `index.ts`. Both need ID, anchor, name and description. Include ancestry size and traits or theme summary and talents. Load traits or talents. Include nested choices explicitly and review overview prose. |
| Archetype | Copy [Ambusher](../src/content/archetypes/ambusher.tsx) or [Legendary Hero](../src/content/archetypes/legendary-hero.tsx). Supply ID, title, description, classification, level and features with IDs and levels. Heroic starts at 5 with features at 5/7 and category Combat Style, Mystical or Multiclass. Multiclass requires `secondClass`. Legendary starts at 8 with features at 8/10. Match HP to introduction or choice text. Import into `heroic.ts` or `legendary.ts`. Register the owner with `archetypeLoader` and include named choices as in Legendary Hero. |
| Class | Copy Warrior's owner and routed page. Register the lazy route in `src/App.tsx`, rating in `src/components/ClassComplexity/index.tsx`, navigation in `src/components/ClassHeader/index.tsx` and listing in `src/pages/Classes/index.tsx`. Match ID to route. Search follows `PublishedClassPage`. Load via `classFeatures`. Add the matching package in `src/content/dualClass.ts`. Include extra reference cards explicitly as in Bard and Magesmith. |
| Equipment source | Match filename and array export. Use a lowercase ID prefix, wire the page, [equipment loader](../src/character/equipment.ts), `scripts/search/equipment.ts` and verify character lookup. |

A genuinely new collection needs a page or section, typed records, lookup for selectable content and a search reader. Follow [Extending coverage](../scripts/search/README.md#extending-coverage) for category, navigation and index wiring. Existing list additions don't need that work.

## Which metadata earns its upkeep?

| Purpose | What to maintain |
| --- | --- |
| Book | Labels, order, slots, headings, prerequisites, rich bodies, cards, supplements and visible choice descriptions. Numeric metadata alone rarely writes the sentence. |
| Search | Literal names, destinations, supported keywords, classifications, tiers, aliases and readable JSX. Reuse the definition. Don't maintain a second excerpt. |
| Sheet today | Stable IDs, loader membership, action grouping, spell tier, encounter frequency, item identity and configured weapon data. The sheet displays most outcomes as written. |
| Guided character creation | Keep levels, tiers, gates, repeat flags, choices and counts, option lists, fixed grants, substitutions, HP, mana and learning schedules. These can tell a future editor what to offer or save. |
| In-play conditions | Write timing, exceptions, thresholds and conditional uses in the published body or card. Keep links to the referenced actions. |

**Track the resource separately from its rules.** A player can record current Fury without the sheet deciding when Greater Fury or Apex Fury applies. Edit Fury, Accelerated Fury and the size exception in Monstrous Titan directly in the published [Furyspawn rules](../src/content/classes/furyspawn.tsx). For Conjure Minions, use the shared caps described under [Class companions and summons](#class-companions-and-summons).

For [Opening Flurry](../src/content/archetypes/skirmisher.tsx), keep the first-turn condition and the choice between Strike and Move in the sentence. A limited use of an existing action doesn't teach a new ability. Keep actual grants, learning levels and selections structured. Monster free-action lists still supply printed stat blocks.

## Check and troubleshoot

Use Node 22.6+ with dependencies installed. Run this from the repository root.

```sh
npm run check:content
```

The command stops at the first failed stage. Fix it and rerun.

1. **TypeScript** checks required properties and allowed values on typed definitions. Check spelling, nesting and the copied type ending. Free-form strings, general numbers and missing optional mechanics can still pass.
2. **Inventory and character checks** compare files in the eight shared content folders with search inputs and character imports. They check collection membership, official IDs, resolution, grants, order, levels and selected prerequisites. They also match the loaded definitions with individual search results, including owner associations and card actions. Some results intentionally combine content, such as multiclass benefits.
3. **Search checks** exercise unique URLs and search IDs, rankings, representative links, excerpts and rename behavior. If a result is missing, check the named import, literal array and JSX shape. If present, clear filters and open the result. See the [index inspection command](../scripts/search/README.md#checking-changes).

For each new or revised ability, [check its attack roll](#attack-rolls-on-the-character-sheet) on a hero who has it. An attack should show a d20 beside the chevron and **Roll d20** inside the expanded card. Confirm that neither control appears on a non-attack ability.

### Character fixtures and shared backups

Keep version 1 gameplay counters in `state` as nonnegative safe integers.
This includes HP, temporary HP, recoveries, mana, Hero Points, class
resources, companion health, legacy quantities and aligned slot indices.
Gold permits finite nonnegative fractions. Signed statistic adjustments
and GM overrides retain their own rules. Avoid capping counters at derived
maxima when preparing fixtures.

For a visible `sheet.portrait`, use a base64 image data URL with a matching
PNG, JPEG, GIF or WebP file up to 2 MiB decoded. Keep the full JSON file
within 10 MiB. Review [backup and recovery guidance](hero-editor.md#keeping-a-draft)
before distributing an example. Export retains hidden portrait strings.

### When a check fails

- **Missing publication or loader.** For example, a new style needs both its import and placement in `FightingStyles` and a dynamic import in `src/character/abilities.tsx`. Fix both even if the page already renders. Check the owner prefix if lookup fails. Keep independent owners directly in their existing folder. A new helper will need an explicit exception in [check-inventory.mjs](../scripts/check-inventory.mjs). A new folder needs validation coverage too.
- **Missing or misclassified result.** Look up the ID printed in the error and compare its name, parent, action, tier and anchor to the expected fields. Check the search adapter if a new JSX pattern is involved.
- **Unexpected order or inventory.** Insert talents in tier order. Compare the current owner list with page placement, loader and search registration. Review changes to public URLs and IDs. Ordinary additions need no count update. Inspect focused examples before changing any expected behavior in [character checks](../scripts/check-character-content.mjs) or [search checks](../scripts/search/check.mjs).
- **A check passed but a link changed.** Registration checks cannot detect every ID removed consistently from all consumers. Check the diff for removed IDs and test old links. A green check doesn't guarantee the same meaning or destination.

Finally, read the rendered rules, compare any mirrored values and test affected links with `npm run dev`. Check the sheet if the example hero has the option. The command can't verify prose meaning, every historical URL, browser behavior or a complete legal build. Run strict lint, production build and Git whitespace checks before release.
