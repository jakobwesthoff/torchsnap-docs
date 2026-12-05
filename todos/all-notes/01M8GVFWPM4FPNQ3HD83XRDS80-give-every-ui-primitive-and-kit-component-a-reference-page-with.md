---
title: "Give every UI primitive and kit component a reference page with screenshots"
kind: docs
component: docs
origin: request
tags: [gpui-rewrite]
---
# Give every UI primitive and kit component a reference page with screenshots

When the gadget author pages are rewritten for the GPUI build, each primitive of the gadget UI and each component of the UI kit gets a page of its own, with screenshots, so an author can page through them and see whether something fits what the gadget needs. Requested on 2026-11-28 while the launcher's confirmation was planned as a kit component.

## What exists to build on

- The primitives are listed, with their props, in the torchsnap repository's `docs/spec/gadget-ui.md` (the table of primitives and the sections after it).
- The kit components are Rust functions that return a tree of primitives, in the torchsnap repository's `gadgets/ui-kit/src/components/` (`badge`, `code`, `collections` with `list` and `grid`, `controls`, `facts`, `feedback`, `frames`, `list_entry`, `split`). Only primitives travel to the host; a component is a builder a gadget calls.
- The renderer's visual stories draw primitives and components to PNG files: `crates/torchsnap-ui/tests/visual/stories/` in the torchsnap repository, references under `crates/torchsnap-ui/tests/references/` (macOS) and `references/linux/`. Pages could take their screenshots from these stories, in light and dark.

## Open

- One page per primitive and per component, or one page per group with an anchor each.
- Whether the screenshots are copied from the stories at release time or rendered by a docs tool.
