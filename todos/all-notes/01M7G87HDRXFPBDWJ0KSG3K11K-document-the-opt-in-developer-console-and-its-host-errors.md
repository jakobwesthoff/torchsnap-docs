---
title: "Document the opt-in developer console and its host errors"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# Document the opt-in developer console and its host errors

Valid for the GPUI build, first written on 2026-11-15. `development/devtools.mdx` is rewritten for the built console (Settings switch, rows, filters, keys, copy line, operations, host records, retention in one ring for every level, 50,000 records and 64 MiB since torchsnap ADR 37 of 2026-12-02). What is left is a few facts the page lacks, listed below; the new screenshots are in the todo on window screenshots for native title bars, and the Developer page of Settings is in the todo on the Settings window shell. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until the GPUI release ships (Jakob, 2026-11-15).

## Decisions this rests on

- 2026-11-15, Jakob (round 2c): the developer console is opt-in through a setting, with no log collection when off, and host errors go to the console. He allowed a free redesign of the logging and the console.
- 2026-11-15, Jakob (round 2c): no selectable text, copy buttons everywhere.

## Facts the page lacks

Check each against `crates/torchsnap-app/src/windows/console/` (the window), `crates/torchsnap-console/` (collector, retention, the 5 second "still running" check in `collector.rs`) and `crates/torchsnap-app/src/adapters/console.rs` (the crash note text). Spot-checked 2026-12-05: the "Collecting records from now on" record, the 5 second threshold and the crash note text exist as written; the rest is unchecked.

- With the switch on at start, records are held from the first step after settings load, so start problems are in the list. Turning it on later makes the first record say "Collecting records from now on". With the switch off, a release build does not format log records at all, and a start with it off cannot be read afterwards.
- Follow-tail: the list stays at the newest row until the user scrolls up. A "N new" button then counts what arrives and jumps back, and so does End. Moving the selection above the newest row stops following. Applying a filter jumps to the newest match.
- Crash note: after a crash, the next console window shows one Error row "Torchsnap crashed on <date> at <time>. The report is in <app data>/crash.log" with the first line of the panic, once (`crash.seen` in the app data directory keeps it from showing twice). With the console off the note waits. `crash.log` is written whether the console is on or not and never leaves the machine; `start/troubleshooting.mdx` tells users what to do with it.
- An operation open for 5 seconds gets a warning row "still running". A record about a failed capability call is a Warn record with target `gadget.cap.<name>` that reads `<call> failed: <chain>`, and reaches only this console, not the log file. A stack is shown for an error (always) or a warning (console on) as the `stack` chip.
- Keys the page lacks: the operation chip removes the operation filter and returns focus to the list; the key strip shows `Esc Show all` only while a source or operation filter is active; the strip shows `W, Fit source column` at all times; resizing the Source column is a pointer action (drag its right edge up to 40 % of the window, double click to fit). Screen readers read the list as "Log records", name each row with its whole line and announce "Record copied to the clipboard".

## Relations

- Relates to: [Retake window screenshots for native title bars](01M7G854YQRNZ78T9BVYEZSYME-retake-window-screenshots-for-native-title-bars.md)
