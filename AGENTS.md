# AGENTS.md

## Project Overview

Legends Rise is a high-fantasy tabletop roleplaying game and its accompanying web-based system reference document (SRD).

The website serves both players and game masters as a resource for learning the game, creating characters, advancing characters, and referencing rules during gameplay.

The application uses React, TypeScript, Vite, SCSS, React Router, and Netlify hosting.

The project owner is also the game's designer and has final authority over game mechanics, content, visual design, and architectural decisions.

## Repository Layout

- `src/main.tsx` mounts the app. `src/App.tsx` defines React Router routes and lazy imports from `src/pages/`.
- Look in `src/components/` for shared UI and `src/utils/` for helpers.
- Check `src/index.scss` for rulebook headings and `src/styles/variables/_colors.scss` for shared colors.
- Preserve the PNG inlining exclusion in `vite.config.ts` and the Netlify fallback to `/index.html` in `netlify.toml` for direct route visits.

## Game Design Philosophy

Legends Rise emphasizes:

- Heroic, cinematic, high-fantasy adventures.
- Tactical, zone-based combat.
- Deep and expressive character customization.
- Meaningful character progression across ten levels.
- Streamlined resolution mechanics.
- Low procedural overhead for players and game masters.
- Flexible narrative play outside combat.
- Distinct class identities and character fantasies.
- Intentional differences in class complexity.

Accessibility should not come at the expense of mechanical depth, tactical decisions, or character customization.

Favor elegance over simplification for its own sake.

## Game Rules and Content Authority

Treat existing game mechanics as intentional unless the project owner explicitly requests changes.

Do not independently:

- Rebalance abilities, classes, monsters, hazards, or equipment.
- Change numerical values, frequencies, requirements, or progression.
- Rename game mechanics or keywords.
- Change the meaning of rules through editorial revisions.
- Remove character options or meaningful flavor text.
- Resolve apparent mechanical inconsistencies without approval.

Report suspected mechanical errors or inconsistencies separately.

The current published game is Legends Rise 1.5. Do not introduce planned second-edition mechanics into the current game without explicit authorization.

In particular, the current game uses the Action + Maneuver action economy.

## Development Principles

- Inspect existing implementations before proposing or making changes.
- Prefer focused, incremental improvements.
- Reuse established components and utilities.
- Avoid duplicating functionality.
- Preserve existing behavior outside the requested scope.
- Avoid unnecessary abstractions, dependencies, and architectural rewrites.
- Use TypeScript types rather than `any` or suppression directives.
- Do not weaken linting or compiler settings to resolve errors.
- Preserve route-level lazy loading.
- Preserve optimized image assets.
- Keep changes maintainable for a single primary developer.

Do not rename legacy directories or internal properties solely for consistency unless requested.

## Content Organization

Use progressive disclosure to make large collections easier to browse.

### Keep Expanded

- Core class features.
- General rules and instructional content.
- Character creation instructions.
- Progression rules.
- Category and tier headings.
- AbilityCards granted directly by core features.
- AbilityCards nested inside expanded complex options.

### Use Individual Accordions

- Battle spells.
- Rituals.
- Class talents.
- Theme talents.
- Subclasses.
- Bardic performances.
- Magesmith upgrades.
- Other comparable collections of selectable options when approved.

Individual accordions should default to collapsed and allow multiple entries to remain expanded simultaneously.

Do not collapse entire collections or tier groups when individual choices are the intended browsing unit.

Do not introduce unnecessary layers of nested accordions.

Keep selection prerequisites visible while collapsed. Ability activation requirements belong within the ability body.

## Class Page Organization

The details tab (`{name} Details`) contains the class introduction, core statistics, class features, subclass selection, and level progression.

Subclass choices appear directly beneath the existing subclass selection feature.

Each subclass uses a neutral accordion with its existing name and approved secondary title.

The talents tab (`{name} Talents`) remains a dedicated tab.

Bardic Performances and Magesmith Upgrades retain dedicated tabs because they are distinct class-specific collections.

Use `src/components/ClassHeader/ClassTabs.tsx` for class navigation. Its sections are `details`, `talents`, and the optional `reference` collection.

Preserve contextual navigation between class features and their associated collections.

## Avoid Redundant Content

Avoid repeating information already communicated by surrounding headings, components, or instructions.

Examples:

- Do not repeat an ability's name in a heading immediately above a same-name AbilityCard.
- Remove introductory phrases such as "You gain the following ability" when they communicate no additional information.
- Do not repeat subclass names inside their expanded accordion bodies.
- Avoid repeating feature level information when the surrounding section already establishes that level.

Preserve meaningful passive feature names, prerequisites, choices, additional benefits, and progression information.

Do not remove headings that organize complex mechanical content.

## Shared Component Architecture

Reuse the shared components under `src/components/`.

- `AbilityCard/` contains `AbilityCard` and `AbilityHeader`.
- `Accordion/` contains `PowerAccordion`, `TalentAccordion`, `AbilityTalent`, and `SubclassAccordion`. `SpellAccordion.tsx` re-exports the default `PowerAccordion` implementation.
- `ClassHeader/` contains `ClassTabs`.
- `ToolTip/`, `Modifier/`, and `ScrollableTable/` each provide the corresponding component.

Extend existing components where practical rather than introducing competing implementations.

Keep ability rendering centralized.

Use scoped component styles to avoid unintended effects on unrelated content.

The legacy general Accordion remains in use for collections that have not yet been modernized. Do not globally redesign its consumers without approval.

## Visual Design System

The website uses a compact dark fantasy reference-book aesthetic.

Prioritize readability, consistency, information density, and ease of reference over decorative complexity.

### Standard Headings

- H1: Left-aligned off-white text with a thin muted gold underline.
- H2: Off-white text with a thin muted red underline.
- H3: Muted gold text without a filled background.
- H4: Muted champagne text with subtle letter spacing.

Established heading colors:

- Gold: `#dbc58d`
- Red underline: `#964437`
- Champagne: `#d8cbb2`

Preserve meaningful semantic heading hierarchy.

Specialized component headings may use scoped visual treatments.

### Buttons and form controls

Use the shared styles in `src/styles/_controls.scss` on semantic buttons and links. Use title case, 7px corners, semibold text, compact 10px by 16px padding, and visible keyboard focus. Keep hover, active and disabled states distinct.

- Pair `.button` with `.button--primary` for prominent actions and submission. Use muted gold on the background with `#242424` text.
- Use `.button--secondary` for supporting navigation and pagination with a `#363636` background, `#555555` border and muted gold text.
- Use `.button--tertiary` for reset and sorting with transparent fill and `#bbbbbb` text. Reserve red for destructive actions.

Use `.field-label` for small left-aligned labels and `.field-control` for dark fields with a `#363636` background, `#555555` border, `#dedede` text and 7px corners. Reuse Dropdown with its gold Lucide chevron and keyboard navigation. Display unrestricted filters as “All” while preserving their values and explicit Apply Filters behavior.

### Tables

Use ScrollableTable with a descriptive label and semantic table sections. Preserve local keyboard scrolling, natural sizing, grouped cells and rich content. Use 7px corners, a `#484848` border, 8px by 10px cell padding and horizontal `#414141` separators. Use semibold muted gold headers on `#363636` and `#dedede` text on alternating `#292929` and `#303030` rows. Left-align descriptions and center short numeric columns where appropriate.

Only the Level Progression Table uses muted gold separators before levels 5 and 8 and semibold gold numbers for those levels.

### Neutral Accordions

- Header background: `#363636`
- Body background: `#292929`
- Border: `#484848`
- Primary title: `#dbc58d`
- Secondary titles use `#bbbbbb`. Prerequisites use `#cccccc` on neutral headers and `#eeeeee` on ability-colored headers in `src/components/Accordion/choice.scss`.
- Maximum width: 600px
- Corner radius: 7px
- Compact spacing and padding
- Lucide expansion chevrons

Secondary titles and prerequisites appear beneath the primary title in smaller, regular-weight neutral text.

Allow long titles to wrap naturally.

### Ability Presentation

Ability headers communicate action type through both color and an explicit icon and text label.

Established action type colors:

- Action: `#733737`
- Maneuver: `#36582e`
- Free Action: `#604477`
- Reaction: `#88521f`
- Ritual: `#344f80`
- Boss Action: `#77602c`

See `src/components/AbilityCard/header.scss`. Both `Free` and `Free Action` use the same accent.

Preserve established frequency treatments, keyword presentation, flavor text, mechanical labels, and outcome colors.

Use ability-colored accordion headers for standalone, same-name abilities when appropriate.

Use neutral outer accordions for passive options, complex options, and options that grant differently named abilities.

Do not duplicate an ability header inside its own expanded accordion.

Color should reinforce information rather than be the only means of communicating it.

Preserve the distinction between solid-underlined navigation links and dotted-underlined tooltip references.

## Accessibility and Responsive Design

Support desktop, tablet, and mobile browsing.

Optimize primarily for widths of 375px and above while maintaining functional layouts down to 320px.

Avoid unintended horizontal page overflow.

Use localized horizontal scrolling for genuinely wide tables rather than clipping page content.

Interactive components should support:

- Keyboard navigation.
- Native button semantics where appropriate.
- Enter and Space activation.
- Visible keyboard focus.
- Touch interaction.
- Accurate ARIA states and relationships.
- Inert collapsed content.
- Reduced-motion preferences.

Preserve functional tooltips, links, and controls inside expanded content.

Do not rely exclusively on hover or color to communicate information.

## Navigation and Deep Links

Preserve existing routes, identifiers, hashes, and internal links.

When moving content, inspect its existing navigation targets and maintain compatibility where applicable.

Avoid arbitrary timing delays when coordinating navigation, lazy loading, expansion, and scrolling.

Future global search will require stable identifiers and explicit navigation into tabs and accordion panels.

Do not introduce a comprehensive identifier migration or search architecture unless requested.

## Validation

Run appropriate checks from the repository root after implementation changes.

| Command                     | Purpose                                                                     |
| --------------------------- | --------------------------------------------------------------------------- |
| `npm run dev`               | Start the Vite development server for browser checks.                       |
| `npm run lint`              | Run `eslint .`. Use `npm run lint -- --max-warnings 0` to fail on warnings. |
| `npm run build`             | Run `tsc -b` followed by `vite build`. Inspect warnings even on success.    |
| `npm run preview`           | Serve the production build locally after building.                          |
| `git diff --check`          | Check unstaged changes to tracked files for whitespace errors.              |
| `git diff --cached --check` | Check staged changes for whitespace errors.                                 |

Check untracked files separately. The package defines no standalone test or type-check script.

Maintain:

- Zero ESLint errors and warnings.
- Successful TypeScript compilation.
- Successful production builds.
- Zero new TypeScript suppressions.
- Zero Vite large-chunk warnings.
- Zero non-import Sass deprecation warnings.
- Clean Git diff whitespace validation.

Existing legacy Sass import warnings are known technical debt. Do not suppress them or undertake a full Sass migration during unrelated tasks.

For visual and interaction changes, use browser-based validation at representative viewport widths:

320px, 360px, 375px, 390px, 768px, and 1280px.

Reuse existing regression checks where available and extend them to cover newly affected components.

Verify keyboard interactions, touch interactions, navigation, and expanded and collapsed states where applicable.

For content relocation or presentation changes, compare original and updated content to verify that mechanics, links, tooltips, requirements, and ordering remain intact.

Do not claim that tests were performed if they were not.

## Implementation Reports

After completing a meaningful implementation task, provide a concise report covering:

- Changes implemented.
- Important architectural decisions.
- Files modified.
- Content preservation.
- Validation performed and results.
- Relevant performance impact.
- Remaining limitations or concerns.

Include representative screenshots or visual comparisons for significant presentation changes when practical.

Clearly distinguish verified results from assumptions.

Report any unexpected findings or scope discrepancies.

## Scope and Approval

Do not expand a task into unrelated redesigns or refactors.

If implementation requires a meaningful decision not covered by the request or these instructions, ask the project owner for clarification.

The project owner reviews and approves changes before deployment.

Do not commit, push, or deploy unless explicitly requested.

More recent explicit project-owner instructions take precedence over these standing conventions.
