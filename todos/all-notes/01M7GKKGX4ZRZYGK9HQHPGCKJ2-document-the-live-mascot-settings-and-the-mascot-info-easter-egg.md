---
title: "Document the live mascot settings and the mascot info easter egg"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the live mascot settings and the mascot info easter egg

Valid for the GPUI build, written on 2026-11-15. In the GPUI launcher the three mascot settings apply at once, also while the launcher is on screen, and a double click on Snappy opens an info overlay. Check the Appearance rows of `src/content/docs/start/settings.mdx` for wording that says a setting applies to the next show or after a restart. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-l2-launcher-live-settings.md` and `rw-l2-mascot-info-overlay.md` (torchsnap branch `rw-l2`, head `f56d39b4`, merged into `gpui-rewrite`). Verify against the merged code.

## What is true after the rewrite

- `mascotMode` (center, sidekick, off), `randomMascots` and `showNsfwMascots` apply at once with no restart. The docs must say so.
- Off removes the mascot, and switching from off draws a new one. Switching between center and sidekick keeps the variant and mirrors it for sidekick.
- `showNsfwMascots` off replaces an NSFW variant on screen in the same moment. `randomMascots` off shows the original, and on again draws a new variant.
- The image file size follows the screen the launcher opens on: the smallest of 96, 192 and 384 px that covers the mascot at that screen's scale. A mascot decoded for another screen is decoded again before the window shows it. Users see only sharper images, so this needs no docs.
- A double click on Snappy covers the card with the variant's `alt` text (italic, centred) for 3 seconds. The overlay fades in and out over 150 ms. A click on it closes it, another double click on Snappy restarts the 3 seconds. With Reduce Motion on in the OS it appears and disappears in one frame. A variant without `alt` text opens nothing.
- The note calls the overlay an easter egg that the launcher's hints do not mention. Decide with Jakob whether the docs name it at all, since naming an easter egg removes the point. Decided 2026-11-16: the overlay has no keyboard path and is not in the user docs. Leave it out and keep the facts here.

## Relations

- Relates to: [Document the seasonal mascot occasions and the mascot draw](01M7GA5DTAG16R8GSX7ZRY0Y6N-document-the-seasonal-mascot-occasions-and-the-mascot-draw.md)
