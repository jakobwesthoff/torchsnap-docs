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

The design is now drafted (design state of 2026-11-15, nothing built when written; the later notes LG2, F11 and WC were to confirm or correct each point). Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-lg1-logging-and-dev-console.md`, from `plans/rw-lg1-design.md` and the ADR 0084 draft in the experiment folder. The section "Designed behaviour" below carries it. Re-check every point against the merged code. The gadget author side has its own todo (logging API 0.3.0).

## What is true after the rewrite

- The console is off until the user turns it on in Settings. Turning it on starts collecting logs; entries from before that moment do not exist.
- Host errors appear in the console.
- Text in the console cannot be selected. Copy buttons copy an entry.
- The console is a native window with a native title bar.

## Designed behaviour

Where and when:

- The switch is in Settings, General, group Advanced, key `devConsole.enabled`, default off.
- While it is off, the tray menu has no "Developer Tools..." item, the launcher has no "Developer Tools" entry, and Torchsnap collects no log records at all.
- Turning it on starts collecting at that moment. Earlier events do not exist, and the first row says so. With the switch left on, the next start is recorded from the beginning, gadget loading included.
- Turning it off closes the console window and discards what was collected.
- Retention: the newest 10,000 records, fewer when records are large (16 MiB in total). Nothing is written to disk.
- After a crash, the console shows one error row with the time of the crash and the path of `crash.log`, once, the next time the console is opened. With the console off, the note waits.

What the console shows:

- One row per record: time, level, gadget (or "Torchsnap"), a `host` tag when Torchsnap wrote the record about a gadget, the message, a duration where the record reports something that took time, and all fields as `key=value`. No tree, nothing to expand.
- Level pills with counts. Trace is off when the window opens, and its count still shows.
- Source filter: untick a gadget to hide it, or activate a gadget's name in a row to see only that gadget. Text filter over message, kind, gadget and fields. Cmd+F focuses it, Cmd+K clears the console. Filters reset when the window closes.
- A row "N records were dropped before this point" marks where the buffer overflowed before the console read it. Warnings and errors have their own share of the buffer (2,000 of the 10,000), so a flood of debug records does not push them out.
- An operation that runs longer than 5 seconds gets a warning row "still running" while it runs.
- A copy button per row and "Copy all" for every row that passes the filters. Text cannot be selected with the mouse.

Gone compared with 0.16: the tree view, span rows, expanding a row and the coloured source dots. A gadget's records appear between the host's records about the same call (loaded, enabled, search answered, failed and why).

## Pages that change

- `src/content/docs/development/devtools.mdx` (146 lines): rewrite as a whole against the final console.
  - Delete the Aside titled "TODO: Settings toggle" at the top (lines 20 to 24 on 2026-11-15) and describe the real setting.
  - "Opening the panel" (tray item "Developer Tools...", the launcher entry for "devtools", "debug", "console", "logs"): re-verify both ways and add that the console must be enabled first.
  - "Console": the entry fields (timestamp, level badges, source, message, expandable metadata) and "a copy button appears on hover" follow the final format.
  - The Aside on the ring buffer of 10,000 entries goes away, or states the new retention.
  - "Timing spans" and "Flat view vs tree view": keep, change or delete as the redesign decides.
  - "Tips for gadget debugging": re-check.
- `src/content/docs/start/settings.mdx`: add the new setting (General, group Advanced, default off).
- `src/content/docs/control-api/commands.mdx`: line 179 lists the window label `devtools`. Check that it stays.
- Changelog: console opt-in (Changed), tree view removed (Removed). The changelog is written in torchsnap, so this is a check only.
- Screenshots `devtools-console` and `devtools-flat`, light and dark. The flat and tree pair may reduce to one. See the todo on window title bars.

## Facts to verify before writing

- torchsnap: the setting key and default, the logging pipeline, the console window, whether gadget log output and host errors share one view.

## Open edges

- The design above was not built when written. Ask Jakob for anything not in the final implementation. Screenshots: the console with rows from a gadget and from the host, and the Settings row, light and dark. The old `devtools-console` and `devtools-flat` pair becomes one set.

## Relations

- Relates to: [Retake window screenshots for native title bars](01M7G854YQRNZ78T9BVYEZSYME-retake-window-screenshots-for-native-title-bars.md)
