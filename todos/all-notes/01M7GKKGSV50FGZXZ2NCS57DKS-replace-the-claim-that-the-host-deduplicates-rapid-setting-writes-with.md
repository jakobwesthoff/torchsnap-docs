---
title: "Replace the claim that the host deduplicates rapid setting writes with the 150 ms rule"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Replace the claim that the host deduplicates rapid setting writes with the 150 ms rule

Valid for the GPUI build, written on 2026-11-15. The gadget author docs say "the host deduplicates rapid writes to the same key". Version 0.16 delivers every write (its frontend debounce stayed parked on torchsnap branch `parked/debounce-setting-writes`). The GPUI build coalesces. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-f6-settings-write-debounce.md` (torchsnap branch `rw-f6`, commits `5b5b3b05`, `fc5075df`, ADR 0090, merged into `gpui-rewrite`).

## What is true after the rewrite

- Every settings change in the GPUI app goes through `SettingsModel`, the app's only settings writer (`crates/torchsnap-app/src/models/settings.rs`).
- The control shows the new value at once. The store, other subscribers and the gadget get it after 150 ms without a further change of any setting (`QUIET_PERIOD`).
- Changes of one key within that quiet period are coalesced: the gadget's `on_setting_changed` is called once, with the last value.
- A value that holds longer than 150 ms reaches the gadget each time, so expensive per-change work must still tolerate repeated calls.
- Closing any window writes pending changes at once. Quit writes them on the main thread before gadgets are disabled.
- A change made less than 150 ms before a crash is lost.
- A failed save keeps the value in the app and in the host's memory. The error is logged and reported through `SettingsSaveFailed`, and no UI shows it yet. Do not promise an on-screen message.

## Pages that change

- `src/content/docs/development/interfaces/exports.mdx` (line 144, the Aside on `on_setting_changed`): replace the dedup claim with the 150 ms rule above.
- `src/content/docs/development/frontend/settings-panels.mdx` (line 68): same claim. The page goes with the React settings panels, so only the sentence matters if the page stays.
- The parked commit `f45b7d4` on torchsnap-docs `parked/debounce-setting-writes` has text for the same rule. Reuse it and delete the branch afterwards.

## Facts to verify before writing

`QUIET_PERIOD` in `models/settings.rs`, and the tests `two_sets_of_one_key_end_on_the_second_value_with_two_emits`, `a_hundred_rapid_writes_end_on_the_last_value_with_few_saves` and `a_closing_window_writes_without_waiting_for_the_quiet_period`.

## Open edges

The parked frontend debounce in the torchsnap repo is obsolete for the GPUI build. Jakob decides whether that todo closes with the Tauri removal or earlier.
