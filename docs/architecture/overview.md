# Application architecture

Legends Rise 1.5 runs as a React and TypeScript single-page app. Vite builds the site and generates search data. Netlify serves the static files and [routes direct visits](../../netlify.toml) back to `index.html`. Heroes stay in the browser. See [persistence](persistence.md) before changing how they load or save.

## Source map

| Location | Responsibility |
| --- | --- |
| [main.tsx](../../src/main.tsx) and [App.tsx](../../src/App.tsx) | Mount React, load global styles and map URLs to lazy route components. |
| [src/pages](../../src/pages/) | Render rulebook chapters, the editor, digital and printable sheets, and GM tools. General instructions and some indexed rules live directly on these pages. |
| [src/content](../../src/content/) | Own the published definitions, rich rules text, identifiers and structured fields shared across consumers. |
| [src/character](../../src/character/) | Read drafts, apply choices, load selected content and compute [character values](character-system.md). |
| [src/components](../../src/components/) and [src/styles](../../src/styles/) | Share cards, accordions, navigation, controls, dice and presentation. See [component styles](../../README.md#component-styles). |
| [scripts/search](../../scripts/search/) and [src/search](../../src/search/) | Extract records during development and builds, then load and rank them in the browser. |
| [scripts](../../scripts/) | Check content and character behavior and run the browser suites. |

## Follow a published entry

The [Fireball definition](../../src/content/spells/fire.tsx) supplies the card to the book and to heroes that learn it. Search reads the same source. Mechanics such as eligibility and grants depend on explicit fields. Keep them in sync with the printed rule.

- **Official content IDs** such as `spell.fire.fireball` let saves and other definitions refer to a published entry. Keep them stable and never reuse a retired ID.
- **Public anchors** such as `fire-fireball` identify destinations within a route. Some derive from names or parents. A rename can break bookmarks and search destinations even with a stable content ID. Follow the [rename checklist](../content-authoring.md#rename-without-breaking-a-character-or-bookmark).
- **Local instance IDs** distinguish repeated purchases, sources and items on a particular hero. See [sources and learning](character-system.md#sources-and-learning).

For a new entry in a registered list, follow its neighbors and publication order. For a new collection or owner, trace the page import, ordered list or route, character lookup where applicable, and search reader. [Registration](../content-authoring.md#register-a-new-owner-once) varies by collection. For example, [monster families](../../src/content/bestiary/monsters/index.ts) feed the bestiary and GM tools, while [ability](../../src/character/abilities.tsx) and [equipment](../../src/character/equipment.ts) loaders let a hero request selected definitions without importing every rulebook page.

## Search and loading

The [Vite plugin](../../scripts/search/plugin.ts) calls [generateIndex](../../scripts/search/extract.ts). Its readers inspect TypeScript and supported JSX syntax. Keep indexed fields statically readable. New helper calls or computed values may need reader support even when React displays them correctly.

The plugin splits search records into four virtual modules and emits separate spell tier and tradition description data for gameplay. On first use, [loadSearch](../../src/search/load.ts) imports the engine and four search modules together and caches the initialization promise. This keeps search loading independent of route and character imports. In development, edits to watched inputs trigger a reload. Restart Vite after changing the plugin or registering a source. See [search maintenance](../../scripts/search/README.md).

## Validation

From the repository root, run `npm ci` on a fresh checkout and `npm run dev` to inspect the site. Run `npm run validate` for strict lint, TypeScript, character, content and search checks. `npm run build` produces the production site separately. Keep the [PNG inlining exclusion](../../vite.config.ts) and check build warnings.

Use `npm run browser:smoke` for focused browser coverage or `npm run browser:full` for broad changes. The [command and suite reference](../../README.md#build-and-check) includes prerequisites, individual checks, temporary build output and Git whitespace checks.
