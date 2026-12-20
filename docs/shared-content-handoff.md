# Legends Rise shared content handoff

Read `AGENTS.md` and inspect the working tree first. The published SRD is
Legends Rise 1.5 (Action + Maneuver). Preserve its mechanics, wording, order,
links, tooltips, public routes and approved UI. Report discrepancies to the
owner. Do not commit, push or deploy without instruction.

## Status after Phase 4

- Phases 1–2 moved Vesper's seven official powers into shared definitions.
  Cambion and Swordmage still mix shared features with page JSX.
- Phase 3 moved all 198 battle spells (22 traditions) and five rituals.
  The complete search baseline at this checkpoint is 1,975 records in 24
  categories. The published ritual destination is `/rules/magic#ritual-…`.
  The former standalone ritual route is inactive. Its drafts are unpublished.
- Phase 4 moved all 12 fighting styles, their 60 techniques, the three
  basic actions, seven basic maneuvers and three death actions. The complete
  serialized index remains byte-identical to the Phase 3D working tree.
  All 85 public targets and 73 resolvable abilities were checked in Chrome.
- Stop here until the owner authorizes Phase 5. Keep the Hero Editor deferred
  until character-facing content migration is complete.

## Where content lives

Official rules belong in typed TSX modules under `src/content/`. Keep general
explanations, collection structure, headings and interaction state in pages.
Use existing renderers and keep route-level lazy imports. Avoid a global eager
catalog or rules engine.

- `abilities.ts` derives `AbilityContent` from `AbilityCard`. Follow
  `styles/skirmish.tsx` for a card, `ancestries/cambion.tsx` for passive
  text and `classes/swordmage.tsx` for a parent feature with a usable grant.
- `spells/types.ts` and `spells/water.tsx` show battle spell metadata, rich
  outcomes and optional supplementary JSX. The Battle Spells page imports
  every tradition for immediate local filtering. `spells/rituals.tsx` uses
  cast time and skill outcomes. Rituals have no mana cost or tradition.
- Keep IDs permanent and independent of display names. Preserve explicit spell
  and ritual anchors. For other features check name-derived anchors and all
  nested parents before changing labels. Preserve search IDs separately.
- Author named literal records or ordered arrays with `as const satisfies`.
  Keep rich JSX inline, including Link, ToolTip and Modifier. Follow
  [search authoring](../scripts/search/README.md) for supported syntax.

## Phase 4 architecture and measurements

Each module in `src/content/styles/` owns one style and an ordered array of
five technique cards. The Fighting Styles page lists the imported styles in
publication order. The parent supplies the introduction and URL context.
Keep `style.<slug>` and `technique.<slug>.<technique>` stable independently
of names. Double Charge retains `technique.skirmish.double-charge`.

`src/content/combat/basic.tsx` exports the basic cards, including a re-export
of the standalone `strike.tsx`. The CombatActs page imports Strike directly
and keeps the two display groups and alphabetical All view. The character
sheet imports just Strike for configured attacks. It uses the official
name, action type, descriptor, frequency and defense. Weapon identity,
properties, targeting, keywords and outcomes come from the character.
The generic damage instruction stays on the universal card. Vesper has
one configured attack and no separate collection of learned basic actions.
Keep attack rolls and instance state in the sheet. Equipment remains local.

`combat/death.tsx` holds three text features shown in Combat Rules. Search
retains the Death Action classification. These situational choices have no
new sheet group or regular action cost. The trigger stays in Combat Rules.

Retain the explicit dynamic imports. Each new style needs one registration
and its entire ID union is inferred. The production Vesper route loaded
Skirmish and Strike without other styles, basic cards or death actions.
The cost is more requests when opening the full collection. Reassess if
registration drift or route performance becomes a measured problem.

Chrome cold-route JavaScript totals in bytes, summing gzip per requested
file for the pre-Phase 4 and Phase 4 production builds, before opening search:

| Route | JS requests | Gzip before | Gzip after |
| --- | --- | ---: | ---: |
| Fighting Styles | 14 → 25 | 94,957 | 101,012 |
| Basic Combat Abilities | 12 → 14 | 90,947 | 91,920 |
| Combat Rules | 13 → 14 | 97,340 | 98,071 |
| Character Sheet | 14 → 15 | 100,632 | 102,093 |

## Characters and search

`src/character/model.ts` keeps learned instance `id`, `sourceId` and either
`contentId` or serializable `custom` fields. In `src/character/abilities.tsx`,
register one explicit dynamic import per source prefix. The final dotted
segment identifies the entry. The resolver infers official IDs and adapts
records for display. Both Combat and Hero use the same promise cached by
learned-array identity. Replace the array when selections change. Keep
expenditure keyed to the learned instance. Never copy official summaries.

Vite's `scripts/search/plugin.ts` builds four lazy virtual modules.
`extract.ts` reads TypeScript syntax via the watched source reader.
`syntax.ts` binds supported direct feature references. `options.ts` covers
rituals, techniques, traits and other options. See `classes.ts`, `equipment.ts`
and `ruleEntries.ts` for other adapters. Migrate the relevant adapter with
each source. Preserve field distinctions, ordering, metadata, aliases and
destinations. Leave the ranking engine and UI intact.

## Migration checkpoint

1. Capture the published source, screenshots and production route sizes
   before editing. Save the full index outside the repository. From the root
   with Node 22.6+ run the following twice with different output filenames.

   ```sh
   node --experimental-strip-types --input-type=module -e 'import {generateIndex} from "./scripts/search/extract.ts"; console.log(JSON.stringify(generateIndex()))' > /tmp/lr-before.json
   ```

2. Move one coherent batch. Remove the old published bodies in the same
   change. Compare every field, rich component, link and ordering against
   the baseline. Run `cmp /tmp/lr-before.json /tmp/lr-after.json` and
   `node --experimental-strip-types scripts/search/check.mjs`. Extend tests
   for new shapes. Investigate any parity failure before continuing.
3. Run `npm run lint -- --max-warnings 0`, `npm run build`,
   `git diff --check` and `git diff --cached --check`. Inspect new files and
   build warnings. Only legacy Sass import deprecations are expected.
   Use a temporary Vite output directory to avoid changing tracked builds.
4. Compare desktop and mobile at 320, 360, 375, 390, 768 and 1280 px.
   Verify keyboard, touch, filtering, direct links, search navigation,
   expanded parents, sheet grouping and shared encounter state. Resolve
   IDs and check route requests for unrelated modules. Test a temporary
   edit in the rulebook, live search and resolver. Restore it and recheck
   the full index. Browser comparisons require a separate harness.

## Remaining roadmap

Phase 5 is pending approval. The remaining sequence covers ancestries and
themes, classes and subclasses with
talents and dedicated collections, archetypes, and equipment and magic items.
Defer monsters and hazards until a GM-facing feature needs them. Reassess
scope with the owner before beginning new phases.
