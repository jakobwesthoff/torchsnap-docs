---
title: "Write the contributor docs for the GPUI bridge, the settings model and the key table"
kind: docs
component: project
origin: implementation
tags: [gpui-rewrite]
---
# Write the contributor docs for the GPUI bridge, the settings model and the key table

Valid for the GPUI build, written on 2026-11-15. This is a change to the torchsnap repository (a contributor architecture page or the crate docs of `torchsnap-app` and `torchsnap-core`, ADR 0090), not to the site. The rewrite has one queue from core to the GPUI main thread, ports from the models to core and one typed key table for settings. No user docs describe the thread model. Apply this when the GPUI release ships.

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-f6-bridge.md` and `rw-f6-settings-model.md` (torchsnap branch `rw-f6`, commits `67318290`, `bc9770ce`, `e7f04bce`, `5b5b3b05`, `fc5075df`, `b31b05d3`, merged into `gpui-rewrite`). Verify against `crates/torchsnap-app/src/bridge/*.rs`, `app_state.rs`, `crates/torchsnap-core/src/settings/keys.rs`, `ensure_start_defaults` and `SettingsModel::get`.

## Facts to document

Bridge (the two crossings and the port pattern of ADR 0090):

- `bridge::MainThread`: `post` runs a closure on the GPUI foreground without waiting, `ask` waits up to 2 s for its answer. `ask` on the main thread fails at once with `OnMainThread`. A timed-out `ask` cancels its closure, and a closure that already started runs to its end with its answer dropped. From quit on, `ask` fails with `ShuttingDown` and `post` drops its closure.
- `MainThread::recording()` returns a queue and a `Recorder` that a test drains with `run_pending` or `run_next` and that counts closures.
- `bridge::pump::{pump, pump_batched}` feed a stream into a model. `broadcast_stream` and `watch_stream` wrap tokio receivers. A broadcast lag arrives as `Broadcast::Lagged(n)`, on which a model resyncs.
- `bridge::call::{call, call_blocking}` run work on core's runtime, and dropping the returned task aborts it. `BlockingPool::TestExecutor` runs blocking port calls on GPUI's test executor in model tests.
- `bridge::open_intake`: paths from macOS's open-URLs callback and from a forwarded second launch are buffered until the install model attaches (start step 18), then handed over at once.
- `bridge::on_reopen`: a click on the running app in Finder or the Dock shows the launcher. One before the queue exists is dropped.
- Host services: directories are values, opener and clipboard run on the calling thread, quit and windows are posted, `emit` goes to a broadcast channel the models pump, and a gadget's global shortcut runs its handler on core's blocking pool.
- Quit (`app_state::shutdown`): closing state, the settings writer's last write, website metadata teardown, gadget disable, `control.sock` removal, single-instance endpoint release. It runs synchronously in the quit observer, so a slow gadget delays the quit (tested with 300 ms).
- Open edge: the console's log sink is not part of core start yet (LG1, LG2).

Settings model:

- `torchsnap-core/src/settings/keys.rs` lists the host's keys with type and default: `globalShortcut` ("CmdOrCtrl+Shift+Space"), `controlChannel.enabled` (false), `mascotMode` ("center"), `randomMascots` (true), `showNsfwMascots` (true), `frecency.enabled` (true), `websiteMetadata.cacheTtlDays` (30), `updates.automaticChecks`, `updates.lastCheck`, `updates.skippedVersion` (unset) and `devConsole.enabled` (false). `torchsnap_theme` stays out of the table since the theme follows the OS.
- At start the GPUI build writes the same defaults as 0.16 into missing keys (the first seven). The update keys and `devConsole.enabled` stay unset until set.
- A missing or `null` value reads as the default. A value of the wrong type reads as the default and is logged once per key. Setting an `Option` key to `None` removes the key from `settings.json`.
- `settings.json` keeps 0.16's format: one flat JSON object with dotted keys. A 0.16 profile opens unchanged and what the GPUI build writes opens in 0.16 (tests in `adapters/core.rs`).
- `SettingsModel` is the app's only writer. Writes are debounced by 150 ms (`QUIET_PERIOD`, see the todo "Replace the claim that the host deduplicates rapid setting writes with the 150 ms rule"). The launcher's mascot reads `mascotMode`, `randomMascots` and `showNsfwMascots` from the model, so a changed switch applies before it is saved. Gadget switches write `enabled.<id>`, and unset means on.
- Before: defaults were listed twice (Rust `SettingsInit` calls and the frontend). Users saw no difference.

## Where it goes

A contributor page for the GPUI architecture once it exists, or the module docs of `bridge` and `settings`. ADR 0090 already records the decision, so do not duplicate it.
