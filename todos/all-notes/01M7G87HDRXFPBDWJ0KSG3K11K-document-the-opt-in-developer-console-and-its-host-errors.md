---
title: "Document the opt-in developer console and its host errors"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# Document the opt-in developer console and its host errors

Valid for the GPUI build, written on 2026-11-15. In the rewrite the developer console is opt-in through a setting. While it is off, the app collects no logs at all, so there is no ring buffer. Host errors show in the console, and Jakob gave the rewrite free rein to redesign how logging and the console work. The devtools page describes an always-available panel with a 10,000-entry history and tree-shaped spans, which will not stay true. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

## Decisions this rests on

- 2026-11-15, Jakob (round 2c): dev console opt-in through a setting, no log collection when off, host errors go to the console. He is not happy with the current structured, tree-shaped logging and allowed a free redesign.
- 2026-11-15, Jakob (round 2c): no selectable text, copy buttons everywhere. In the console a copy button is enough.

Not settled: the logging format, the setting's name and place, how entries and spans look after the redesign.

## What is true after the rewrite

- The console is off until the user turns it on in Settings. Turning it on starts collecting logs; entries from before that moment do not exist.
- Host errors appear in the console.
- Text in the console cannot be selected. Copy buttons copy an entry.
- The console is a native window with a native title bar.

## Pages that change

- `src/content/docs/development/devtools.mdx` (146 lines): rewrite as a whole against the final console.
  - Delete the Aside titled "TODO: Settings toggle" at the top (lines 20 to 24 on 2026-11-15) and describe the real setting.
  - "Opening the panel" (tray item "Developer Tools...", the launcher entry for "devtools", "debug", "console", "logs"): re-verify both ways and add that the console must be enabled first.
  - "Console": the entry fields (timestamp, level badges, source, message, expandable metadata) and "a copy button appears on hover" follow the final format.
  - The Aside on the ring buffer of 10,000 entries goes away, or states the new retention.
  - "Timing spans" and "Flat view vs tree view": keep, change or delete as the redesign decides.
  - "Tips for gadget debugging": re-check.
- `src/content/docs/start/settings.mdx`: add the new setting where it lands, with its default (off).
- Screenshots `devtools-console` and `devtools-flat`, light and dark. The flat and tree pair may reduce to one. See the todo on window title bars.

## Facts to verify before writing

- torchsnap: the setting key and default, the logging pipeline, the console window, whether gadget log output and host errors share one view.

## Open edges

- The logging format, filtering and the span model stay open until the redesign lands. Ask Jakob for anything not in the final implementation.

## Relations

- Relates to: [Retake window screenshots for native title bars](01M7G854YQRNZ78T9BVYEZSYME-retake-window-screenshots-for-native-title-bars.md)
