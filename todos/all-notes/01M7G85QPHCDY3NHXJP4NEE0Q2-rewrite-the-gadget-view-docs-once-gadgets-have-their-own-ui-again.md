---
title: "Rewrite the gadget view docs once gadgets have their own UI again"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# Rewrite the gadget view docs once gadgets have their own UI again

Valid for the GPUI build, first written on 2026-11-15. The gadget author pages are rewritten for gadget API 0.12 and its declarative gadget UI (torchsnap ADR 0035 and the ADRs that follow it; docs commits `38f1ec7` and `90f0ae0`, checked against torchsnap `2fc0f7bb`). What is left is the renderer detail that no page names, the user pages of the bundled gadgets and the website. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until the GPUI release ships (Jakob, 2026-11-15).

## Decisions this rests on

- 2026-11-17, Jakob (asqr 01M7MQ56X70H2BPZ45TT9ZN1ED): there is no release before gadgets can show their own UI again in some form. The pages teach the new design, not the old React frontends.
- 2026-11-28, Jakob (asqr round 72): the docs site gets its pass for API 0.12 after the landing's squash in torchsnap. The running log of API decisions that fed that pass is retired, because every line of it is on a page or listed here.

## Facts on no page yet

Check each against the code before writing.

- Renderer (torchsnap `5d59cc217`): the grid span and start rule and the sizing an actionable or a pulsing `animate` takes over from its child are on the UI Kit pages `div.mdx` and `interaction.mdx` now. `development/frontend/index.mdx` still says only that a `div` lays out as a grid of equal columns or rows. It names a colour per state for `text`, `time` and `icon`; check that it says that disabled wins over hover and pressed.
- The emoji picker draws its own caption as `base` text on a 28 pt row (torchsnap `e413b4c2`). `development/frontend/views.mdx` describes the selection event this caption is built from and can carry the example.

## Gadget user pages

`start/gadgets/index.mdx` and `start/gadgets/clipboard-manager.mdx` were rewritten in the first pass. Check the others against what the bundled gadgets do now that views are back (`rg -il "frontend|view"` over `src/content/docs/start/gadgets/` finds the sentences):

- `calculator.mdx`: the sentence that `=` opens a dedicated calculator view. The setting "Detect math expressions without prefix" still works (checked 2026-12-05): `gadgets/calculator/manifest.toml` declares it as `heuristic_enabled` and `gadgets/calculator/src/lib.rs` reads it (line 118) and passes it to `heuristic_mode_search` (line 215), so the page may keep describing it. Check that the view sentence matches what `=` does in `lib.rs`.
- `emoji-picker.mdx`, `bangs.mdx`, `zerotier.mdx`. ZeroTier (not bundled) declares no settings page, so its remembered networks list and token override cannot be set from the UI; check whether that still holds.
- Screenshots of the gadget views (`gadget-calculator`, `gadget-clipboard-manager`, `gadget-emoji-picker` and others) belong to the launcher screenshot work.

## Website

torchsnap-web (branch `next`, checked 2026-12-05): the pillar in `web/src/landing/gadgets/EcosystemPillars.astro` is already "Native custom views", so that file is done. `web/src/landing/gadgets/gadgets.ts` still has a top comment about the "custom React grid" and "its own frontend" (lines 3 to 6); rewrite it for the declarative UI. torchsnap-web changes for an unreleased version go to `next`, never `main` (torchsnap-web ADR 0010).

## Relations

- Relates to: torchsnap todo 01M7V7NPYBDJYBJDA0HGQHS6R5 (Finish the declarative gadget API and gadget UI rebuild); the design is torchsnap ADR 0035
