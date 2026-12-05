---
title: "Rewrite the gadget logging API docs for WIT 0.3.0"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Rewrite the gadget logging API docs for WIT 0.3.0

Valid for the GPUI build, written on 2026-11-15. The logging redesign changes the interface gadgets call: new WIT version, new Rust SDK macros, no spans. The author pages teach the old interface and the old macros. This is design state from 2026-11-15, nothing was built when the note was written, and the later notes (LG2, F11, WC) were to confirm or correct each point. Re-check every point against the final interface before writing. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-lg1-logging-and-dev-console.md` (from `plans/rw-lg1-design.md` and the ADR 0084 draft in the experiment folder). The console side is in the todo below.

## What is true after the rewrite

- WIT package `torchsnap:gadget` 0.3.0 and Rust SDK 0.3.0. The `logging` interface has `log(level, message, fields, duration)` and `enabled()`. `span-start` and `span-end` are gone.
- Gadgets built against 0.2.0 do not load and have to be rebuilt. Say so in the author docs and the changelog (breaking for gadgets).
- Limits: a message is cut to 4 KiB and a text field to 512 bytes, keeping the start and the end. A record takes at most 16 fields.
- A panic in a gadget is a trap. The host writes the error record.
- Macros `trace!`, `debug!`, `info!`, `warn!` and `error!` take format arguments and optional typed fields: `warn!(url = url, status = 503; "Fetch failed")`.
- Timing: `logging::op("Loaded bookmarks")`, then `finish()`, `fail(&err)` or `run(|| ...)`. It writes one record with the duration.
- A gadget's records carry its id on their own. The console shows them between the host's records about the same call (loaded, enabled, search answered, failed and why).
- While the console is off, the macros format nothing, and `enabled()` lets a gadget skip expensive work.

## What disappears

- The `log_trace!` to `log_error!` macros with `key => value` pairs, the raw `logging::log` with a span argument, `span_start`, `span_end` and nested spans.

## Pages that change

All under `src/content/docs/development/`:

- `interfaces/imports.mdx`, "Logging" (WIT contract block, "SDK helpers", "Example", the nested spans example): rewrite for the 0.3.0 interface, the new macros, `op`, the limits and `enabled()`. The Aside "Always available. No manifest permission required." stays true if the final interface needs no permission. Verify.
- `interfaces/exports.mdx` (the `enable()` and `disable()` examples use `log_info!("Gadget enabled", "entries" => count)`): switch to the new macro syntax.
- `your-first-gadget.mdx` (lines around 139 and 222 call `logging::log(logging::LogLevel::Info, ..., &[], None)`; lines 243 and 397 link the logging section): update the calls and the sentence about what the example uses.
- `interfaces/index.mdx` (line 46 imports `logging`; line 196 mentions structured logging): check against the version bump. Also check every page that shows the `torchsnap:gadget` version or a gadget's WIT world for the 0.2.0 number.
- A migration example from `log_info!` to the new macros, either on the imports page or as a short section in the author guide.
- `devtools.mdx`: the sections "Timing spans" and the tree view go with the console redesign. See the console todo.

## Screenshots

None.

## Relations

- Relates to: [Document the opt-in developer console and its host errors]($CONSOLE)
