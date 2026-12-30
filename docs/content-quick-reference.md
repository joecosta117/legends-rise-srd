# Everyday content edits

Start in [src/content](../src/content/). Search for the printed name or official ID. Save the old public URL before renaming anything. General rules and introductions also live in [src/pages](../src/pages/). Check the [content style guide](content-style-guide.md) for capitalization, modifiers, tooltips and links.

## Edit the existing record

Keep its official ID, public anchor and local ability IDs. Saved heroes use IDs. Bookmarks use anchors. Change the prose and any fields the editor uses to calculate, grant or restrict the benefit. The editor cannot infer a rule from prose.

| Example | What to edit | What to verify |
| --- | --- | --- |
| Fireball | [spells/fire.tsx](../src/content/spells/fire.tsx) · edit the damage on the card. For a tier change also match the frequency label and list order. | Read each outcome on the page and the learned card. |
| Undying | [classes/warrior.tsx](../src/content/classes/warrior.tsx) · keep `requiresSubclass` and `prerequisite` wording together. For a single required feature use only `requiresFeature` with its ID. | Check the collapsed label, search and eligibility with and without the prerequisite. |
| Expert Helper | [classes/commander.tsx](../src/content/classes/commander.tsx) · use `upgradesAbilityIds` for [direct upgrades](content-authoring.md#direct-ability-upgrades). Keep prerequisites separate. | Check Quick Aid on the sheet, in copies and in shares with and without Expert Helper. The public card stays unchanged. |
| Giant Shark | [bestiary/monsters/beasts.tsx](../src/content/bestiary/monsters/beasts.tsx) · edit the trait on the definition. Check for shared traits before editing a shared constant. | Open its anchor, search for it and compare the copied statblock. |
| Deara | Edit [shared statistics and abilities](../src/content/adventuringCompanions.tsx). Keep [starting resources](content-authoring.md#adventuring-companions) in the scene. | Compare the full example at `/companions#deara` with Scene 1 in Suncrest. |
| Bracers of Defense | [equipment/relicOther.tsx](../src/content/equipment/relicOther.tsx) · change both `benefit.guard` and the printed `body`. | Align once, verify the Guard difference, then unalign. |

Class base values live in `classes/<class>.tsx` under `stats`. Dual grants and their published wording live in [dualClass.ts](../src/content/dualClass.ts). Reference existing feature IDs. Find techniques in `styles/`, traits in `ancestries/` and hazards in `bestiary/hazards.tsx`.

## Add an entry

1. Follow a neighbor in the same array. Give the entry a new permanent ID and a unique destination where applicable. Replace copied text, references and mechanics. Keep tier order and literal fields readable by search.
2. Existing registered lists usually need only the new record. For a new monster, give each strike, trait and action an ID unique within its statblock. Register **new families** in [monsters/index.ts](../src/content/bestiary/monsters/index.ts).
3. For a new collection, follow the [registration checklist](content-authoring.md#register-a-new-owner-once) for page placement, registry, lazy character loader and search reader. Verify each one. Never reuse a retired ID.

## Validate from the repository root

After `npm ci`, run `npm run validate` for strict lint, TypeScript, character and content checks, then search. For just the checks after lint use `npm run check:content`. Fix the first failure and rerun.

- **Duplicate or unknown ID** — check the reported owner, prefix, reference and registration. Preserve the original ID.
- **Missing result or wrong label** — check page placement, literal fields and [search extraction](../scripts/search/README.md).
- **Wrong score, eligibility or lost selection** — compare the printed rule, structured fields and the test's expected and actual values. Try an existing hero as well as a new one. See [Hero Editor behavior](hero-editor.md).
- **Search fixture no longer matches** — inspect the named example and update its selector only after verifying the same behavior. No routine hash, snapshot or phase table update is required. Change a focused expected result only when an approved rule changes the behavior it tests.

For a changed link, display or learning flow, run `npm run dev` and check desktop and phone. With [Chrome installed](../README.md#browser-regression-reference), run `npm run browser:smoke` for saves, rules updates and the bestiary. For a single affected suite, use a separate build.

```sh
build=$(mktemp -d)
npm run build -- --outDir "$build"
node scripts/check-bestiary-browser.mjs "$build"
# For learning or prerequisite changes
node scripts/check-learning-context.mjs "$build"
```

Review the diff for lost IDs and test old links. Passing checks cannot confirm the intended meaning of prose.
