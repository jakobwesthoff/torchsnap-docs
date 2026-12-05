---
title: "Document the torchsnap.log file of release builds"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the torchsnap.log file of release builds

Valid for the GPUI build, written on 2026-11-17. A release build of the GPUI app writes warnings and errors to a log file in `~/Library/Logs/Torchsnap/`, also while the developer console is off. The docs have no troubleshooting page and no privacy page, so the file is not mentioned anywhere. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-filelog.md` (torchsnap ADR 0091). Checked against `crates/torchsnap-app/src/{file_log.rs,log.rs}`, `crates/torchsnap-core/src/app_dirs.rs` and `CHANGELOG.md` on `gpui-rewrite` (2299f1bb).

## What users see

- A release build writes `~/Library/Logs/Torchsnap/torchsnap.log`. Console.app lists it under Log Reports. Debug builds write no file and log to stderr. A test instance started with `TORCHSNAP_PROFILE_DIR` writes `<profile>/logs/torchsnap.log` in release builds.
- It holds `warn` and `error` records of Torchsnap and its dependencies, nothing below warn, one line each: `<time> <LEVEL> <target>: <message>`. Warnings and errors of gadgets (the WIT `logging.log` calls) are in it as `gadget:<id>` lines.
- It is written independently of the developer console setting.
- The file is rotated at 1 MiB into `torchsnap.log.1`, so the two together stay near 2 MiB.
- It is created at the first record, so a healthy run leaves no file.
- A disk error never affects the app. Queued lines are dropped when the disk stalls or the process ends.

## Pages that change

- A place for bug reports: there is no troubleshooting page. The crash.log todo already asks where bug reports go (ask Jakob, do not invent a channel). Whatever page results says to attach `torchsnap.log` and `crash.log` (app data directory) to a bug report.
- A privacy sentence on this page (Jakob, 2026-11-17): the log file stays on the machine and Torchsnap sends it nowhere. Verify in the code that nothing uploads it before writing so. A privacy page for the site is being written separately, so this todo does not wait for it.
- `development/devtools.mdx`: one sentence that warnings and errors of a release build are in the file even with the console off. Gadget authors also see their `warn!` and `error!` records there.

## Relations

- Relates to: [Tell users to attach crash.log to bug reports](01M7GEJH81TVR8DSAZR6NW25ER-tell-users-to-attach-crash-log-to-bug-reports.md)
