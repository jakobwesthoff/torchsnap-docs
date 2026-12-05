---
title: "Name the Heroicons set and version for gadget icons"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Name the Heroicons set and version for gadget icons

Valid for the GPUI build, first written on 2026-11-15. The GPUI app embeds a fixed Heroicons set in its binary, so which icon names a gadget can use depends on that set. The author pages still link to heroicons.com without a version: `development/manifest.mdx` (the `icon` row and the `heroicons:sparkles` example), `development/your-first-gadget.mdx`, `development/search.mdx` ("Icons", `HeroIcon(name)`) and `style-reference.mdx`. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until the GPUI release ships (Jakob, 2026-11-15).

Source: torchsnap ADR 0014 (commits `a71bded9`, `d3263881`, branch `rw-f2b`). Check against the merged code.

## To state once, on the manifest page

- Gadget authors name icons as `heroicons:<name>` from the Heroicons v2.2.0 outline set (the 24 px outline set).
- An unknown name shows the command-line icon without an error, so a typo does not fail.
- A gadget cannot use the solid or mini variants. Verify this against the resolver before writing it; the note only says the outline set exists.
- Check that the example names in the docs exist in v2.2.0 (`sparkles`, `calculator`, `globe-alt`, `chat-bubble-left-right`, `puzzle-piece`).

## Open

- Whether the Tauri build used the same version. If the GPUI set is newer, an icon name valid on 0.16 could be missing or renamed. Compare the two lists before writing that old gadgets keep their icons.
