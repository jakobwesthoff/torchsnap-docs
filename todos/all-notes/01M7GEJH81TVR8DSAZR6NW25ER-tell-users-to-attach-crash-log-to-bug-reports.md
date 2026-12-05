---
title: "Tell users to attach crash.log to bug reports"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Tell users to attach crash.log to bug reports

Valid for the GPUI build, written on 2026-11-15. A panic of the GPUI app writes `crash.log` into the data directory. The docs have no place that says where it is or what to do with it. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-f11-logging-and-dev-console-opt-in.md` (torchsnap branch `rw-f11`, commit `a837c279` "Add the app logger's console sink and a crash.log panic hook", merged into `gpui-rewrite` via `rw-f1-batch`; status rough). Check against the merged code.

## What is true after the rewrite

- A panic writes `~/Library/Application Support/app.torchsnap/crash.log` with version, time, thread, source location, panic message and a backtrace. Only the last crash is kept.
- The file is written whether the developer console is on or not and never leaves the machine. Users send it themselves.
- The developer console shows a note about a new crash once, when a console window opens. With the console off the note waits and the file stays on disk.
- The key names `time:`, `thread:`, `location:`, `message:`, `backtrace:` are stable. The console reads `message:`.

## Pages that change

There is no page on bug reports or troubleshooting today (`rg -i "crash|bug report" src/content/docs` finds nothing on 2026-11-15). The home is a decision:

- `src/content/docs/development/devtools.mdx`: a short section "After a crash" with the path, what the file holds and the console note. This is the minimum and needs no decision.
- A user-facing mention, for example a "Troubleshooting" part of `start/installation.mdx` or the Torchsnap site's issue template in torchsnap-web: ask Jakob where bug reports are filed (GitHub issues) and whether the docs should point there. Do not invent a reporting channel.
- Say that the file contains file paths of the machine and a backtrace, so the user may want to read it before attaching it. Verify what the file contains on a real crash before writing that.

## Added on 2026-11-15 from the console window (batch 4)

Source note `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-wc-dev-console.md` (torchsnap branch `rw-wc`, head `d7bdfc9b`, merged into `gpui-rewrite`). After a crash the next console window shows one Error row "Torchsnap crashed on 2026-11-14 at 23:10. The report is in <app data>/crash.log" with the first line of the panic. `crash.seen` in the app data directory keeps the row from showing twice. While `devConsole.enabled` is off the note waits and shows at the first console window built with the setting on. The data directory therefore holds `crash.log` (last crash, always written) and `crash.seen`.

## Relations

- Relates to: [Document the opt-in developer console and its host errors](01M7G87HDRXFPBDWJ0KSG3K11K-document-the-opt-in-developer-console-and-its-host-errors.md)
