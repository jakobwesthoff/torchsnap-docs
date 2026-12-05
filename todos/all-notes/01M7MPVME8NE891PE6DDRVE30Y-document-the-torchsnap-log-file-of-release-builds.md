---
title: "Document the torchsnap.log file of release builds"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the torchsnap.log file of release builds

Valid for the GPUI build, written on 2026-11-17. A release build of the GPUI app writes warnings and errors to a log file in `~/Library/Logs/Torchsnap/`, also while the developer console is off. The docs have no troubleshooting page and no privacy page, so the file is not mentioned anywhere. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003). Public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-filelog.md` (torchsnap ADR 0087). Checked against `crates/torchsnap-app/src/{file_log.rs,log.rs}`, `crates/torchsnap-core/src/app_dirs.rs` and `CHANGELOG.md` on `gpui-rewrite` (2299f1bb). The facts under "What users see" were updated on 2026-11-24 from the batch-6 doc notes.

## What users see

- A release build writes `~/Library/Logs/Torchsnap/torchsnap.log`. Console.app lists it under Log Reports. A debug build writes no file and logs to stderr. A test instance started with `TORCHSNAP_PROFILE_DIR` writes `<profile>/logs/torchsnap.log` in release builds.
- It holds `warn` and `error` records of Torchsnap and its dependencies, nothing below warn. One record is one line, with control characters and backslashes escaped.
- A line reads `<time> <LEVEL> <source>: <message>[ key=value]`. The source is `gadget:<id>` for what a gadget logs, the target for a host record, and `<target> [gadget:<id>]` for a host record about a gadget.
- The fields of warn and error lines are written as `key=value`, all of them (no count cap since torchsnap ADR 118, 2026-12-02), with `duration=...` and `stack=...` where present. Warnings of Torchsnap's own code carry a stack.
- Gadget log lines are limited to 30 lines and 16 KiB per minute and class. A note with a count of dropped lines says when the limit hit.
- URLs in messages lose user info, query and fragment.
- It is written independently of the developer console setting. The developer console is not needed to get these lines.
- A hung gadget call writes one WARN line `<target> for <gadget> is still running after N s`, also with the console off.
- The file rotates at 5 MiB. Ten files are kept: `torchsnap.log`, `torchsnap.log.1` as plain text, and `torchsnap.log.2.gz` to `torchsnap.log.9.gz`. Older files are gzip and open with Archive Utility or `gunzip`.
- It is created at the first record, so a healthy run leaves no file.
- A disk error never affects the app. Queued lines are dropped when the disk stalls or the process ends.
- A crash report is written to `crash.log` in the app data directory and is never sent anywhere.

## Pages that change

- A place for bug reports: there is no troubleshooting page. The crash.log todo already asks where bug reports go (ask Jakob, do not invent a channel). Whatever page results says to attach `torchsnap.log` and `crash.log` (app data directory) to a bug report.
- A privacy sentence on this page (Jakob, 2026-11-17): the log file stays on the machine and Torchsnap sends it nowhere. Verify in the code that nothing uploads it before writing so. A privacy page for the site is being written separately, so this todo does not wait for it.
- `development/devtools.mdx`: one sentence that warnings and errors of a release build are in the file even with the console off. Gadget authors also see their `warn!` and `error!` records there.
- The page itself must not say who decided any of this.

## Relations

- Relates to: [Tell users to attach crash.log to bug reports](01M7GEJH81TVR8DSAZR6NW25ER-tell-users-to-attach-crash-log-to-bug-reports.md)
