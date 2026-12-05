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

Scrolling (F5): the log keeps the newest line in view until the user scrolls up. Lines that arrive meanwhile are counted, the view does not move, and a "new lines" hint offers the way back. Scrolling to the bottom, or the hint, resumes following. Applying a filter jumps to the newest match. The overlay scrollbar shows only while the pointer is at its edge and fades out over 0.25 s after the pointer leaves, or is always visible when the system setting "hide scrollbars automatically" is off (torchsnap `4e9a7a7f`, round 69).

Where the logs go (F11):

- Debug builds write log records to stderr (Torchsnap's own crates from info, dependencies from warn). Release builds write nothing to stderr, only warnings and errors to a log file (see the todo `Document the torchsnap.log file of release builds`). With the console on, records also go to the console: own crates at every level, dependencies from warn.
- A panic writes `crash.log` in `~/Library/Application Support/app.torchsnap/`: version, time, thread, source location, panic message and a backtrace. Only the last crash is kept. The file is written whether the console is on or not and never leaves the machine. The console shows a note about a new crash once, when a console window opens. With the console off the note waits and the file stays. The key names `time:`, `thread:`, `location:`, `message:`, `backtrace:` are stable (the console reads `message:`). Docs should tell users to attach `crash.log` to bug reports; see the crash.log todo.

Tray (F8c): "Developer Tools..." appears in the tray menu only while `devConsole.enabled` is on and opens the console window.

Contributors (belongs in the torchsnap repo docs, not on the site): host code in the gadget runtime (`wasm/`, the loader, the gadget host, `caps/`) writes through a `Log` handle (`record!(log, Info, "gadget.load", key = v; "format {}")` or an `Operation` from `log.op("target")`). `crates/torchsnap-core/tests/console_paths.rs` fails on `log::` macros and `eprintln!` there. The rest of core and the other crates use the `log` crate, which the app's logger forwards to `Collector::record_log`; the key-value `gadget` names the gadget a `log` record is about. `console::start(store, notifier)` builds the collector from the stored setting before anything that can log; call it first.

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
- Copy: the "Copy" button of the row under the pointer copies one line (`2026-11-15 20:01:02.131 INFO hello-world host gadget.enable ... op=17`). "Copy all" copies every row that passes the filters, gap markers included. The selected row shows it too, and the key `c` copies the selected record (see the batch 5 section below).
- Keys: Cmd+K clears (the buffer for everyone), Cmd+F focuses the filter. Filters are gone when the window closes.
- Crash note: after a crash the next console window shows one Error row "Torchsnap crashed on 2026-11-14 at 23:10. The report is in <app data>/crash.log" with the first line of the panic. `crash.seen` in the app data directory keeps it from showing twice. While the setting is off the note waits and shows at the first window built with the setting on.
- The data directory holds `crash.log` (last crash, always written) and `crash.seen`. Records come from the host and from gadgets through the logging API (the gadget docs own that part).

## Added on 2026-11-17 from the console layout and keyboard notes (batch 5)

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-console.md` and `rw-a11y-console-keyboard.md` (torchsnap branches `rw-console` and `rw-a11y-console`, merged into `gpui-rewrite`). Checked against `crates/torchsnap-app/src/windows/console/` and `CHANGELOG.md` on `gpui-rewrite` (2299f1bb). Where the notes disagree with each other or with the code, this section follows the code. It replaces the keyboard sentence and the column description above where they differ.

Page: `src/content/docs/development/devtools.mdx`, section "Console", its screenshots and key hints. The `devtoolsDark` and `devtoolsLight` images show the Tauri console and are retaken from the GPUI console. The repository's `crates/torchsnap-app/tests/references/console-light.png` and `console-dark.png` show the fixture the tests draw, not a real session.

Rows and columns:

- Rows are flat. Everything a record says is always on screen. The page's "Click any row to expand" and "entries with key-value pairs can be expanded inline" go. Each field (`key=value`) is an item of its own. Items and long messages wrap inside the message column, and a value without spaces (a path) breaks inside the word.
- Columns: Time, Level, Source, a `host` tag for records the app wrote about a gadget, and Message. Time, Level, Source and the tag are as wide as what they hold, so `23:59:59.999` stays on one line and a long gadget name shows in full.
- A header row names the columns. The right edge of Source can be dragged to change its width (up to 40 % of the window). A double click on the edge fits it to the longest source name again. The width lasts while the window is open. Other columns cannot be resized, and resizing is a pointer action. A key command that fits the column is decided but not built yet; do not document it.
- A colour dot before the source name tells gadgets apart, in the rows and in the source filter. A gadget's colour comes from a hash of its id over 16 colours and stays the same across restarts in almost all cases. Records of Torchsnap itself get a grey dot. (The note says the dot is gone; the code has it.)
- The operation number (`#5`) and the duration sit on the record's first line after the message, in the order message, duration, operation. Duration colours: dimmed under 1 ms, normal from 1 ms, amber from 10 ms, red from 100 ms. Clicking the operation shows only that operation, clicking the source only that source.
- Copy: a clipboard icon at the end of a record's first line, shown under the pointer and on the selected row. Clicking copies the record as one line (date, time, level, source, `host` tag, target, message, duration, fields) and the icon turns into a check mark for a moment. "Copy all" copies every record that passes the filters.
- Level filter pills carry their level colour: dot, border and fill in red (Error), amber (Warn), blue (Info) and grey (Debug, Trace), the label in normal text. An off pill keeps a dimmed dot.
- Gone compared with the page: the span pill, the tree view, span rows with "running" badges, zebra rows, the tab bar with one tab and selectable text. Say it plainly or drop the sections "Timing spans" and "Flat view vs tree view" together with the removal decision (CHANGELOG `Removed`: "The developer console has no tree view and no span rows any more.").

Keys, in a hint strip under the list that shows them as key caps (the page has no key hints today):

- The record list is one Tab stop, with a focus ring. Rows are not Tab stops. Up and Down select the previous or next record, Page Up and Page Down move by the rows in view, Home and End select the first or last record.
- `s` shows only the selected record's source, `o` only its operation (nothing when the record has none), `c` copies its line. "Copied" shows next to the counter for 1.5 seconds. These three are single keys that work only while the list has focus, not while typing in the filter. Command K clears, Command F focuses the filter. The strip shows `s`, `o` and `c` only while a record is selected.
- Copy all stays in the toolbar and `c` copies one record. The selected row shows its Copy button, which is one more Tab stop after the list.
- Nothing is selected when the window opens. The first Down or Page Down selects the first record, the first Up or Page Up the last one. Selection stops at both ends and skips the "records were dropped" markers. When the list was scrolled so that the selection is out of view, the first Up, Down, Page Up or Page Down only scrolls it back.
- Moving the selection scrolls the row into view. Selecting a row above the newest stops the list from following new records, and the "n new" button counts what arrives. End or the button resumes.
- The selection belongs to a record, not a position. New records leave it where it is. A filter change keeps it when the record still passes and clears it when not. "Clear" and eviction of the selected record clear it. After that the next arrow key starts at an end of the list.
- Screen readers: the list is "Log records", each row is named with the whole line, and "Record copied to the clipboard" is announced after `c`.

A gadget that crashes during an action: the record of that call in the console carries the trap cause in the field `trap`, and the backtrace is there (the launcher footer shows one line, see the launcher behaviour todo).

## Console behaviour added from the batch-6 notes

Added 2026-11-24 from the batch-6 doc notes.

- Pressing the operation chip `operation #17 x` with the keyboard or the mouse removes the operation filter and puts focus on the record list.
- Escape in the record list clears the operation filter and the source filter together and leaves the selected record selected. Escape does nothing in the filter field, the Sources menu or the toolbar buttons.
- The key strip shows `Esc Show all` only while a source or operation filter is active.
- The key `w` in the list returns the Source column to the width of its longest source name, after a drag of the column edge. The strip shows `W, Fit source column` at all times. Typing w into the filter types the letter.
- The day change row reads `Date changed: <YYYY-MM-DD>` on a full-width tinted band, announced to screen readers the same way.
- After a crash, the next console window shows one Error row with the time of the crash and the path of `crash.log`.
- A stack is shown for an error (always) or a warning (console on) as a chip named `stack` after the fields. Copy copies the line followed by `  stack:` and the frames indented by four spaces.
- Host records about capability failures are Warn records with target `gadget.cap.<name>`, and read `<call> failed: <chain>`. They reach only this console, not the log file.

## Relations

- Relates to: [Retake window screenshots for native title bars](01M7G854YQRNZ78T9BVYEZSYME-retake-window-screenshots-for-native-title-bars.md)
