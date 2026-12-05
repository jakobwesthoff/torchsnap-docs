---
title: "Retake window screenshots for native title bars"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# Retake window screenshots for native title bars

Valid for the GPUI build, written on 2026-11-15. In the rewritten Torchsnap every window except the launcher has a native macOS title bar. Each documentation screenshot of such a window shows the old frame and is retaken after the final look is frozen. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); the public wording stays unchanged until then.

## Decision this rests on

- 2026-11-15, lead, following from Jakob's rewrite ground rules (19:18): native macOS title bars in all windows. Jakob's own answer was "settings closer to the native macOS look"; the title bar rule is the lead's consequence of it, recorded in the decision log.

Only the fact is settled, not the pixels.

## What is true after the rewrite

- Settings, the dev console, the install review, the update window and the welcome window have the standard macOS title bar with traffic lights and a window title.
- The launcher is not part of this change.
- Every window exists only while it is shown. The old hide behaviour (`order-out`) is deleted, so any docs sentence that implies a window is kept hidden in the background needs checking.

## Screenshots to retake

All in `src/assets/screenshots/`, light and dark each:

- The developer console: `development/devtools.mdx` has no screenshot now and a comment `TODO: Take new light and dark screenshots of the console window` where it goes. The pictures need the Mac. The console has one flat list, so a single `devtools-console` pair in light and dark replaces the old `devtools-console` and `devtools-flat` pairs, which stay in `src/assets/screenshots/` unreferenced until the new pair is in and are then deleted.
- `install-review`, `install-review-replace`: `src/content/docs/start/gadgets/installing.mdx`.
- The ten `settings-*` pairs: covered by the todo on the Settings window screenshots, which should be done in the same pass.
- The update window and the welcome window have no screenshots yet. The existing todo listed below plans them. They are taken with the native title bar from the start.

Whether GPUI's in-process rendering (no window shadow, no title bar chrome) is acceptable for documentation images, or whether a screen capture with the title bar is needed, is a question for Jakob. The title bar only appears in a screen capture.

## Pages that change besides the pictures

- Check every `alt` text and caption of these screenshots for a description of the old frame. Check prose that describes how to close or move a window.

## Open edges

- The title text of each window is not settled.
- Retake only after the final look is frozen.

## Relations

- Relates to: [Screenshots for updating and the welcome window](01M3A79BY72PDRSQTK5HBD4K77-screenshots-for-updating-and-the-welcome-window.md)
- Relates to: [Retake the Settings window screenshots for the native GPUI look](01M7G84WSETVTZX28BVPNMCQQS-retake-the-settings-window-screenshots-for-the-native-gpui-look.md)
