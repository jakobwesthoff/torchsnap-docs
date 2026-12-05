---
title: "Document gadget settings declared in the manifest"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# Document gadget settings declared in the manifest

Valid for the GPUI build, written on 2026-11-15. In the rewrite a gadget declares its settings in its manifest and the host draws the form. Gadget authors no longer ship a React settings panel. The author docs need a new page for the declaration and the old settings panel page goes. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

## Decision this rests on

- 2026-11-15, Jakob (19:18 and 19:25): gadget settings are in scope, he likes gadgets declaring settings simply and the host rendering consistent, good-looking generic forms. At 19:25 he chose the full declarative schema (fields, actions, stats) with the three bundled gadgets migrated.

The schema itself is only designed (architecture document, settings section), not implemented. Field types and actions are final when they land.

## What is true after the rewrite

- A gadget's manifest has a settings declaration with fields, actions and statistics. The host renders it as a form in the Settings window, in the same look as the host's own sections.
- Reads and writes go through the existing settings host functions, so the key scoping (`gadgets.<id>.*`) described in `development/interfaces/imports.mdx` is expected to stay. Verify.
- No bundle, no JS, no CSS is needed for settings.

## Pages that change

All under `src/content/docs/`:

- `development/manifest.mdx`: new section for the settings declaration, with every field type, the actions and the stats, and a full example. Rework "Settings defaults" (the existing defaults section) if the declaration carries the defaults now. Delete the "Settings panel" part of "Frontend bundles".
- New page next to `development/manifest.mdx`, for example `development/settings.mdx`, that walks through declaring a gadget setting with a screenshot of the resulting form. Sidebar order to be set.
- `development/frontend/settings-panels.mdx`: deleted or replaced (see the todo on custom views).
- `development/packaging.mdx`: remove the `settings-bundle` and `settings-css` rows.
- `development/your-first-gadget.mdx`, `development/index.mdx`: check for steps that mention a settings panel.
- `development/interfaces/imports.mdx`: check the settings section against the final API.

## Screenshots

- At least one of a generic gadget form in the Settings window, light and dark, for the new page. Final look: no.

## Facts to verify before writing

- torchsnap: the manifest section and its parser (the manifest schema crate), the field types and actions as implemented, the three bundled gadgets' manifests as worked examples (`gadgets/bangs`, `gadgets/calculator`; no `gadgets/clipboard-manager` directory exists at 0.16.0, so find where the Clipboard Manager lives).
- ADR for the settings schema, once written (cite its number).

## Open edges

- Field types, actions and statistics as implemented.
- Whether old gadgets with a React settings panel keep working in any way. The custom views todo covers React frontends in general.

## Relations

- Relates to: [Decide how the docs treat gadget custom views that fall back to result rows](01M7G85QPHCDY3NHXJP4NEE0Q2-decide-how-the-docs-treat-gadget-custom-views-that-fall-back-to-result.md)
