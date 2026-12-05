---
title: "Decide how the docs treat gadget custom views that fall back to result rows"
kind: docs
component: docs
status: needs-discussion
origin: discussion
tags: [gpui-rewrite]
---
# Decide how the docs treat gadget custom views that fall back to result rows

Valid for the GPUI build, written on 2026-11-15. The first GPUI release does not run gadget React frontends. A gadget that returns a custom or inline view falls back to plain result rows. Every docs page that teaches custom views, inline views or React settings panels describes something the app no longer does. How the docs say so (mark as planned, remove, or keep) is open, so this todo needs a decision before anyone edits pages. Apply it when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

## Decisions this rests on

- 2026-11-15, Jakob (updater, gadget views and docs rule, 19:25): accept the loss of gadget custom views for now. Before a real release the gadget UI design must be solved anyway. Everything else must run; calculator and clipboard may not work for now.
- 2026-11-15, Jakob (round 2c, confirmed): public wording in torchsnap-docs and the website stays unchanged now and is adapted later through the doc todos.

Not settled: what the gadget UI design will be, and whether the first GPUI release goes out with this loss or after the design exists.

## What is true after the rewrite

- A `CustomUi` or `InlineUi` response renders as result rows. Custom launcher views, inline strips above the results and React settings panels do not run.
- The manifest `[frontend]` section no longer does anything for the host.

## Options for the docs (to decide)

1. Mark the frontend pages as planned, with a note that the first GPUI release shows result rows. Keeps the pages, risks readers building something that does not run.
2. Remove the frontend pages and every reference. Clean, but throws away text that comes back once the gadget UI design exists.
3. Keep the pages as they are. Only honest if the release still runs React views, which contradicts the decision above.

## Pages that change (whichever option)

All under `src/content/docs/`:

- `development/frontend/index.mdx`, `views.mdx`, `settings-panels.mdx`, `messaging.mdx`: the whole frontend section.
- `development/manifest.mdx`: the "Frontend bundles" section with "Custom views", "Inline views" and "Settings panel" (the `[frontend]` fields and `[frontend.views]`, `[frontend.inline-views]`).
- `development/packaging.mdx`: the frontend rows of the bundle table (`[frontend] launcher-bundle`, `launcher-css`, `settings-bundle`, `settings-css`) and the "build the frontend bundles" step.
- `development/index.mdx`, `development/your-first-gadget.mdx`, `development/search.mdx` (`CustomUi` and `InlineUi` rows and the Frontend Views links), `development/interfaces/exports.mdx` (`CustomUi` row, `view` field, the Messaging section about the frontend's `sendMessage`), `development/interfaces/index.mdx`.
- Gadget pages: `start/gadgets/calculator.mdx` (the sentence about the dedicated calculator view), `start/gadgets/clipboard-manager.mdx` (history view with a preview pane), `emoji-picker.mdx`, `bangs.mdx`, `zerotier.mdx`. Check each against the final behaviour. `rg -il "frontend|view"` over `src/content/docs/start/gadgets/` finds the exact sentences. Screenshots of the gadget views (`gadget-calculator`, `gadget-clipboard-manager`, `gadget-emoji-picker` and others) are covered by the launcher screenshot work.
- Site: torchsnap-web: `web/src/landing/gadgets/EcosystemPillars.astro` (the pillar "Optional React frontends", lines near the top comment and the card text) and `web/src/landing/gadgets/gadgets.ts` (comment at the top about the custom React grid). torchsnap-web has only `main` and a push deploys, so change it only when the release ships.

## Open edges

- Which of the three options. Ask Jakob.
- `clipboard-manager` is inferred to have a frontend from Jakob's note; verify in torchsnap.
- Whether the control API pages mention the launcher's "frontend" (`control-api/commands.mdx`); that wording is about the launcher window, not gadget frontends, and needs its own check once the control API changes.

## Added on 2026-11-15 from the launcher actions (batch 4)

Source notes `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-l3-gadget-views.md` (torchsnap branch `rw-l3`, head `1a9f4d5d`, merged into `gpui-rewrite`; commit `35d777d2` "Tell the user in the footer when an entry asks for a gadget view").

What a gadget author and a user see until the launcher can show gadget views:

- An entry whose action asks for a custom gadget view (the `ShowCustomUI` post action) keeps the launcher open and shows "<entry title>: view not available yet" in the footer, in the error colour. The next key clears it.
- Gadgets that open a view from a global shortcut (`show_launcher_with_gadget_view`) do nothing visible yet. The host logs the request.
- Whichever option is decided above, the docs list the gadgets that rely on views as limited until gadget views return. In the repository only the built-in clipboard gadget (`crates/torchsnap-core/src/gadgets/clipboard/mod.rs`) returns the custom-view post action. The gadgets under `gadgets/` were not scanned for views of their own, so scan them before writing the list.
