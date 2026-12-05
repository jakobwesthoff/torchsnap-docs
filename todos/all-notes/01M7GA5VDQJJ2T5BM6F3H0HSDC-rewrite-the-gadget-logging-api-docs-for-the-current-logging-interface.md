---
title: "Rewrite the gadget logging API docs for the current logging interface"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Rewrite the gadget logging API docs for the current logging interface

Valid for the GPUI build, written on 2026-11-15. The logging redesign changes the interface gadgets call: new Rust SDK macros, no spans. The author pages teach the old interface and the old macros. This is design state from 2026-11-15, nothing was built when the note was written, and the later notes (LG2, F11, WC) were to confirm or correct each point. Re-check every point against the final interface before writing. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003), and public wording stays unchanged until then (Jakob, 2026-11-15). Rewritten 2026-11-24 for gadget API 0.11.

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-lg1-logging-and-dev-console.md` (from `plans/rw-lg1-design.md` and the ADR 0084 draft in the experiment folder). The console side is in the todo below.

## What is true after the rewrite

- The WIT package `torchsnap:gadget` is 0.11.0 in the GPUI build. The `logging` interface has not changed in shape since 0.3.0: `log(level, message, fields, duration)` and `enabled(level)` (see `gadgets/gadget-sdk/wit/deps/host/host.wit` around line 68). `span-start` and `span-end` are gone.
- Gadgets built against an older package version do not load and have to be rebuilt. Say so in the author docs and the changelog (breaking for gadgets).
- Limits: a message is cut to 4 KiB and a text field to 512 bytes, keeping the start and the end. A record keeps every field (no count cap since torchsnap ADR 118, 2026-12-02); a record larger than the console ring's byte budget is cut to fit and ends with `fields_left_out=<count>`.
- A panic in a gadget is a trap. The host writes the error record.
- Macros `trace!`, `debug!`, `info!`, `warn!` and `error!` take format arguments and optional typed fields: `warn!(url = url, status = 503; "Fetch failed")`.
- Timing: `logging::op("Loaded bookmarks")`, then `finish()`, `fail(&err)` or `run(|| ...)`. It writes one record with the duration.
- A gadget's records carry its id on their own. The console shows them between the host's records about the same call (loaded, enabled, search answered, failed and why).
- While the console is off, the macros format nothing, and `enabled(level)` lets a gadget skip expensive work (see the batch 5 section).

## What disappears

- The `log_trace!` to `log_error!` macros with `key => value` pairs, the raw `logging::log` with a span argument, `span_start`, `span_end` and nested spans.

## Pages that change

All under `src/content/docs/development/`:

- `interfaces/imports.mdx`, "Logging" (WIT contract block, "SDK helpers", "Example", the nested spans example): rewrite for the current interface, the new macros, `op`, the limits and `enabled()`. The Aside "Always available. No manifest permission required." stays true if the final interface needs no permission. Verify.
- `interfaces/exports.mdx` (the `enable()` and `disable()` examples use `log_info!("Gadget enabled", "entries" => count)`): switch to the new macro syntax.
- `your-first-gadget.mdx` (lines around 139 and 222 call `logging::log(logging::LogLevel::Info, ..., &[], None)`, lines 243 and 397 link the logging section): update the calls and the sentence about what the example uses.
- `interfaces/index.mdx` (line 46 imports `logging`, line 196 mentions structured logging): check against the current version. Also check every page that shows the `torchsnap:gadget` version or a gadget's WIT world for an outdated number.
- A migration example from `log_info!` to the new macros, either on the imports page or as a short section in the author guide.
- `devtools.mdx`: the sections "Timing spans" and the tree view go with the console redesign. See the console todo.

Done when no text names 0.3.0 as the current version.

## Screenshots

None.

## Built interface (added 2026-11-15, from LG2)

Source note `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-lg2-logging-and-dev-console-opt-in.md` (torchsnap branch `rw-lg2`, commits `a95cc1e4`, `9b516cf2`, status "rough"). This confirms the design above and adds:

- `logging` has `enabled()` and `log(level, message, fields, duration)` with typed fields: text, int, float, flag, and duration in microseconds. `span-start`, `span-end`, the `span` parameter and string-pair metadata are gone. There is no compatibility layer for gadgets built against older versions. Say so in the author docs and the changelog.
- Rust SDK: `trace!`, `debug!`, `info!`, `warn!`, `error!` with the syntax `key = value; "format {}"`, and the prelude brings them in. `logging::op("message")` has `.field()`, `.finish()`, `.fail(&err)` and `.run(|| ...)`. `log_info!` and its siblings are gone. The macros ask the host first and format nothing while nothing is collected.
- Accepted field values: integers, floats, `bool`, `Duration`, `&str`, `String`, and anything else through `logging::display(&x)`. An unsigned integer above `i64::MAX` becomes text.
- A gadget passes no ids: the host adds the gadget, the origin and the operation.
- A panic traps the component. The host writes the Error record, and the gadget cannot.
- Limits as in the console todo: message 4 KiB, text value 512 bytes, field key 64 bytes (the 16-field cap of that time was removed by torchsnap ADR 118), cuts keep beginning and end.
- Pages beyond the list above: the torchsnap repo's `docs/api/logging-system.md` describes the old system (spans, tree view, ring of 10,000, broadcast) and needs a rewrite, and the `logging` section of `docs/api/gadget-development.md` is updated. Those are torchsnap-repo changes, not site pages.

## Added on 2026-11-17 from the batch 5 note

Source note `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-wit03.md` (branch `rw-wit03`, ADRs 0084 and 0087). Checked against `gadgets/gadget-sdk/wit/torchsnap-gadget.wit` (`enabled: func(level: level) -> bool`) and `CHANGELOG.md` on `gpui-rewrite` (2299f1bb). It replaces `enabled()` above.

- `logging.enabled(level)` replaces `enabled()`. The host answers per level and a gadget asks per record. Console on: every level. Console off, debug build: info and above (the stderr mirror). Console off, release build: warn and error, which the log file takes. Nothing mirrored: none.
- The SDK macros keep their signatures and pass their own level. `logging::op` reads the clock only when the host takes an Error record, and each of its records is written only when the host takes its level.
- The TypeScript SDK is gone, so only the WIT package and the Rust SDK carry the version.
- Warnings and errors of a gadget are also in the release log file (see the todo `Document the torchsnap.log file of release builds`).

## Relations

- Relates to: [Document the opt-in developer console and its host errors](01M7G87HDRXFPBDWJ0KSG3K11K-document-the-opt-in-developer-console-and-its-host-errors.md)
