---
title: "Document the shortcut-pressed export for WASM gadgets"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the shortcut-pressed export for WASM gadgets

Valid for the GPUI build, written on 2026-11-15 and rewritten on 2026-11-17. On torchsnap's `gpui-rewrite` branch a press of a shortcut that a WASM gadget declares in `[shortcuts]` reaches the gadget as a call of the guest export `lifecycle.shortcut-pressed(id)`. The Shortcuts section of the manifest page still says WASM gadgets cannot receive it. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Sources: torchsnap commits `fe630ff8` (register the shortcuts a WASM gadget declares) and `98de2dec` (first delivery as a message, replaced by the export), ADR 0077 section "Shortcut presses", and the note `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-wit03.md` (branch `rw-wit03`, section "Shortcut presses"). Checked against `gadgets/gadget-sdk/wit/torchsnap-gadget.wit`, `gadgets/gadget-sdk/src/lifecycle.rs`, `crates/torchsnap-core/src/gadget_host.rs` and `CHANGELOG.md` on `gpui-rewrite` (2299f1bb). The message `shortcut_pressed` of the earlier version of this todo no longer exists.

## What is true after the rewrite

- The host registers the shortcuts of `[shortcuts]` as system-wide hotkeys when the gadget is enabled. A press calls the guest export `lifecycle.shortcut-pressed(id) -> result<post-action, string>`, with the shortcut's id from `[shortcuts]`. It does not arrive as a `handle-message` call any more.
- Method names that start with `shortcut_` are no longer reserved. `settings_` stays reserved for settings calls.
- The host carries out the returned post action. `open-settings` opens the gadget's section in Settings. `nothing`, `dismiss` and `keep-open` do nothing, since a press has no open launcher. An `err` is logged as an error record (target `gadget.shortcut`) and shows in the developer console when that is on.
- `post-action` is defined in the WIT interface `types`. The `lifecycle` and `search` interfaces use it.
- The combination in use is stored under the gadget setting `gadgets.<gadget id>.shortcut.<shortcut id>`. The default from `[shortcuts]` applies until the user records another one. A `shortcut` item in the settings page declaration edits it and needs no `[settings]` entry.
- Rust SDK: a gadget implements the new `Lifecycle` trait (`enable`, `disable`, `on_setting_changed` and the optional `shortcut_pressed`, whose default returns an error naming the id) instead of the generated `LifecycleGuest`. The prelude exports `Lifecycle`, not `LifecycleGuest`, and a type cannot implement both.

## Pages that change

- `src/content/docs/development/manifest.mdx`, section "Shortcuts": delete the MDX comment starting "TODO: WASM gadgets cannot currently handle shortcut activations" and the Aside titled "TODO: WASM shortcut support". Add the delivery (export name, the returned post action, the logged error, the setting key) and a short Rust example of a `Lifecycle` impl with `shortcut_pressed`. The intro already says users can change the combination in settings. Keep it and name the settings key.
- `src/content/docs/development/interfaces/exports.mdx`: the lifecycle exports get `shortcut-pressed` and the `Lifecycle` trait replaces `LifecycleGuest` in every example. The messaging text names only the `settings_` prefix as reserved.
- `src/content/docs/start/gadgets/clipboard-manager.mdx` and `keyboard-shortcuts.mdx`: check that nothing says WASM shortcuts are unsupported.
- The `lifecycle` examples in `your-first-gadget.mdx` use `LifecycleGuest`; check them.

## Relations

- Relates to: [Document gadget settings declared in the manifest](01M7G8666ZTMXR44YCEHRPVHJV-document-gadget-settings-declared-in-the-manifest.md)
