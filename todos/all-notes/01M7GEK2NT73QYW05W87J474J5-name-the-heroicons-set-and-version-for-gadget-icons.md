---
title: "Name the Heroicons set and version for gadget icons"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Name the Heroicons set and version for gadget icons

Valid for the GPUI build, written on 2026-11-15. The GPUI app embeds a fixed Heroicons set in its binary, so which icon names a gadget can use depends on that set. The author docs link to heroicons.com without a version. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-f2b-fonts-and-icons.md` (torchsnap branch `rw-f2b`, commits `a71bded9` "Embed Inter and the Heroicons and find the mascots through the resolver", `d3263881`, ADR 0076; merged into `gpui-rewrite` via `rw-f1-batch`; status rough). Check against the merged code.

## What is true after the rewrite

- Gadget authors name icons as `heroicons:<name>` from the Heroicons v2.2.0 outline set (the 24 px outline set). An unknown name shows the command-line icon without an error. The docs list the set or link to heroicons.com and say the version.
- Users see Inter in every window, in Regular and SemiBold. Nothing is read from disk for fonts or icons.

## Pages that change

Every place that links Heroicons without a version, on 2026-11-15:

- `src/content/docs/development/manifest.mdx`, field table row `icon` (line 104) and the example at line 27.
- `src/content/docs/development/your-first-gadget.mdx` (line 63 example, line 320 description of the `icon` field).
- `src/content/docs/development/interfaces/imports.mdx` (line 49, `EntryIcon`, `HeroIcon`) and `interfaces/index.mdx` (line 100).
- `src/content/docs/development/search.mdx` (line 443, `HeroIcon(name)`, examples `"calculator"`, `"globe-alt"`).

Add once, on the manifest page: the set is the v2.2.0 24 px outline set, an unknown name shows the command-line icon silently (so a typo does not fail), and a gadget cannot use the solid or mini variants. Verify that last claim against the resolver before writing it; the note only says the outline set exists. Check that the example names in the docs exist in v2.2.0 (`sparkles`, `calculator`, `globe-alt`).

## Open edges

- Whether the Tauri build used the same version. If the GPUI set is newer, an icon name valid on 0.16 could be missing or renamed. Compare the two lists before writing that old gadgets keep their icons.

## Added on 2026-11-15 from the Gadgets page (batch 4)

Source note `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-s5-gadgets-page.md` (torchsnap branch `rw-s5`, head `4fc130b0`, own branch only). The manifest `icon` may name a Heroicon (`heroicons:name`). An image path is accepted but not drawn yet: a gadget whose manifest names an image icon shows the fallback icon in the sidebar and on its Gadgets page until the gadgets port can read the image from the archive. Say that in the same passage, and check whether the gap is closed by then.
