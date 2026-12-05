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

## Built behaviour (added 2026-11-15, replaces the design state above where they differ)

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-lg2-logging-and-dev-console-opt-in.md` (torchsnap branch `rw-lg2`, commits `9b516cf2`, `a95cc1e4`, `15a815d6`, `7efcdea5`; not merged into `gpui-rewrite` when written), `rw-f11-logging-and-dev-console-opt-in.md` (branch `rw-f11`, commit `a837c279`, merged into `gpui-rewrite` via `rw-f1-batch`), `rw-f5-scrolling.md` (branch `rw-f5`, commits `b39241a8`, `010f2342`, `a7011088`) and `rw-f8c-tray.md` (branch `rw-f8c`, commits `91f35faf`, `ddbd4a8a`). The console window itself is another package (WC); check its note when it exists. Both LG2 and F11 were marked "rough".

Collecting:

- The console collects nothing while `devConsole.enabled` is off (default). With it on at start, records are held from the first step of the process, so errors while Torchsnap starts show up. Turning it on later collects from that moment and the first record says "Collecting records from now on". Turning it off drops everything held and closes the console window. With it off, a release build does not even format log records.
- Limits: at most 10,000 records and 16 MiB. Warn and Error have their own share (2,000 records, 4 MiB), so a flood of Debug records cannot push errors out. When records were dropped before the window read them, a row says how many. Messages are cut to 4 KiB, text values to 512 bytes, field keys to 64 bytes, and a record keeps 16 fields. A cut keeps the beginning and the end.

What a row holds:

- Time, level, the gadget (or "Torchsnap"), a `host` tag when Torchsnap wrote a record about a gadget, message, duration and all fields. Records of a gadget about itself and of the host about that gadget share the gadget's id; the host marks its own with `host`.
- Operations (enable, disable, a task, a message, an action, loading) write one record when they end. Records written while one call into a gadget ran share an operation number, and a filter narrows the list to it. A call that waited more than 1 ms for the gadget's previous call has a `wait` field. An operation open for 5 s gets a warning that it is still running.
- Debug shows by default, Trace does not. A search writes no record per gadget and keystroke; a gadget gets one only when its search failed or warned. Capability calls (command, HTTP, SQL, ...) are Trace records, or Warn when the host denied or could not complete them.
- "Copy all" and the per-row copy button produce one line per record: date and time, level, source, `host` tag, target, message, duration, `key=value` fields, `op=N`.

Scrolling (F5): the log keeps the newest line in view until the user scrolls up. Lines that arrive meanwhile are counted, the view does not move, and a "new lines" hint offers the way back. Scrolling to the bottom, or the hint, resumes following. Applying a filter jumps to the newest match. The overlay scrollbar behaves as the system setting "hide scrollbars automatically" says: shown while scrolling for about 0.9 s then faded out over 0.25 s and visible under the pointer, or always visible with the setting off.

Where the logs go (F11):

- Debug builds write log records to stderr (Torchsnap's own crates from info, dependencies from warn). Release builds write nothing to stderr. With the console on, records also go to the console: own crates at every level, dependencies from warn.
- A panic writes `crash.log` in `~/Library/Application Support/app.torchsnap/`: version, time, thread, source location, panic message and a backtrace. Only the last crash is kept. The file is written whether the console is on or not and never leaves the machine. The console shows a note about a new crash once, when a console window opens. With the console off the note waits and the file stays. The key names `time:`, `thread:`, `location:`, `message:`, `backtrace:` are stable (the console reads `message:`). Docs should tell users to attach `crash.log` to bug reports; see the crash.log todo.

Tray (F8c): "Developer Tools..." appears in the tray menu only while `devConsole.enabled` is on and opens the console window.

Contributors (belongs in the torchsnap repo docs, not on the site): host code in the gadget runtime (`wasm/`, the loader, the gadget host, `caps/`) writes through a `Log` handle (`record!(log, Info, "gadget.load", key = v; "format {}")` or an `Operation` from `log.op("target")`). `crates/torchsnap-core/tests/console_paths.rs` fails on `log::` macros and `eprintln!` there. The rest of core and the other crates use the `log` crate, which the app's logger forwards to `Collector::record_log`; the key-value `gadget` names the gadget a `log` record is about. `console::start(store, notifier)` builds the collector from the stored setting before anything that can log; call it first. See the contributor crate layout todo.

## Added on 2026-11-15 from the console window package, the General page and the launcher (batch 4)

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-wc-dev-console.md` (torchsnap branch `rw-wc`, head `d7bdfc9b`, merged into `gpui-rewrite`), `rw-s3-settings-pages-general.md` (branch `rw-s3`, head `150587ee`, in `rw-f1-batch`, not yet on `gpui-rewrite`) and `rw-l3-launcher-actions.md` (branch `rw-l3`, merged into `gpui-rewrite`). These describe the built console and replace the design state above where they differ. Check against the merged code.

What users see:

- The console is off by default. The switch `devConsole.enabled` ("Developer console") sits in the Advanced group of the General page next to the Control API switch (`controlChannel.enabled`); the docs list what each does. While it is off nothing is collected, the tray item "Developer Tools..." and the launcher entry "Developer Tools" are hidden (a search never lists the entry), and asking for the window (control channel, a gadget's host effect) does nothing but log a refusal.
- Turning it on starts collection at that moment. Turning it off closes the window and frees the records. A start with the setting on collects from the first step after settings load, so start problems are in the list. A start with it off cannot be read afterwards. Say that records from before the switch was turned on do not exist, and that the setting costs nothing while off.
- Window "Developer Tools": 900x600, at least 700x400. Top row: level pills Error, Warn, Info, Debug, Trace with the count of held records (Trace starts off, the others on), "Copy all", "Clear". Second row: the source select, the text filter and a count such as "317 of 1,521 · 0 missed".
- One flat row per record: time, level, source (gadget id or "Torchsnap"), a `host` tag on host records about a gadget, message, duration, then all fields as `key=value` and `#<op>`. Nothing expands. Text cannot be selected.
- Source select: a multi select with "All sources". Unchecking one source from "All" hides only that one, and a source that appears later is shown. Clicking a gadget id in a row shows only that gadget, "All sources" undoes it.
- Text filter: case-insensitive over message, target, gadget id and fields. Clicking `#17` narrows the list to that operation, the chip "operation #17 x" removes it.
- Follow-tail: the list stays at the newest row until the user scrolls up, then a "N new" button appears at the bottom and jumps back.
- A row that stands for dropped records ("N records were dropped before this point") sits between rows and hides none.
- Copy: the "Copy" button of the row under the pointer copies one line (`2026-11-15 20:01:02.131 INFO hello-world host gadget.enable ... op=17`). "Copy all" copies every row that passes the filters, gap markers included. Keyboard users have "Copy all" only.
- Keys: Cmd+K clears (the buffer for everyone), Cmd+F focuses the filter. Filters are gone when the window closes.
- Crash note: after a crash the next console window shows one Error row "Torchsnap crashed on 2026-11-14 at 23:10. The report is in <app data>/crash.log" with the first line of the panic. `crash.seen` in the app data directory keeps it from showing twice. While the setting is off the note waits and shows at the first window built with the setting on.
- The data directory holds `crash.log` (last crash, always written) and `crash.seen`. Records come from the host and from gadgets through the logging API (the gadget docs own that part).

## Relations

- Relates to: [Retake window screenshots for native title bars](01M7G854YQRNZ78T9BVYEZSYME-retake-window-screenshots-for-native-title-bars.md)
