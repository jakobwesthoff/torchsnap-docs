---
title: "Check three launcher facts the launcher page leaves out"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Check three launcher facts the launcher page leaves out

Valid for the GPUI build, written on 2026-11-15 and cut down on 2026-12-03. `src/content/docs/start/launcher.mdx` now covers where the launcher opens, the ways it closes, pointer selection, the footer lines and the notices. Three facts from the earlier notes are not on the page because they could not be confirmed in the code on `gpui-rewrite` (80fb79a09). Unreleased docs work goes to the `next` branch; public wording stays unchanged until the GPUI release ships.

- Whether a footer line that is longer than one row is cut, and whether its whole message shows as a tooltip. An old note says so. A search of `crates/torchsnap-app/src/shared/launcher_parts/launcher_footer.rs` and `windows/launcher/` finds no tooltip.
- Whether macOS also passes a click on the clear area around the card to the app below. Check on screen; until then the page claims neither.
- Whether an entry whose gadget view is missing still says "<entry title>: view not available yet" in the footer. Search the launcher code for the text before the page says anything about it.
