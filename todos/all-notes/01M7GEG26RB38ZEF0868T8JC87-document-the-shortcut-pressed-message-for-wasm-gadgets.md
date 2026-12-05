---
title: "Document the shortcut_pressed message for WASM gadgets"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the shortcut_pressed message for WASM gadgets

Valid for the GPUI build, written on 2026-11-15. On torchsnap's `gpui-rewrite` branch a press of a shortcut that a WASM gadget declares in `[shortcuts]` now reaches the gadget. The Shortcuts section of the manifest page still says it cannot. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source: torchsnap commits `fe630ff8` (register the shortcuts a WASM gadget declares in its manifest) and `98de2dec` (deliver a WASM gadget's shortcut press as the shortcut_pressed message), merged through `a9258f59` (branch `rw-wasm-shortcuts`); torchsnap ADR 0077, section "Shortcut presses". Not merged to `main` when written. Check the merged code before writing.

## What is true after the rewrite

- The host registers the shortcuts of `[shortcuts]` as system-wide hotkeys when the gadget is enabled. A press reaches the gadget as `handle-message` with the method `shortcut_pressed` and the payload `{"id": "<shortcut id>"}`.
- Method names that start with `shortcut_` are reserved for the host, as `settings_` is for settings calls. A gadget must not use such a name for its own messages.
- The reply is a JSON value the host ignores. A press does not return a `PostAction`. A gadget error is logged (it shows in the developer console when that is on). The WIT interface does not change.
- The combination in use is stored under the gadget setting `shortcut.<id>`, that is `gadgets.<gadget id>.shortcut.<shortcut id>`. The default from `[shortcuts]` applies until the user records another one. A `shortcut` item in the settings page declaration edits it and needs no `[settings]` entry.

## Pages that change

- `src/content/docs/development/manifest.mdx`, section "Shortcuts" (starts around line 759 on 2026-11-15): delete the MDX comment starting "TODO: WASM gadgets cannot currently handle shortcut activations" and the Aside titled "TODO: WASM shortcut support" (lines 781 to 790 on that date). Add the delivery: message name, payload, the reserved prefix, the ignored reply, the setting key, and a short Rust example of a `handle_message` arm that matches `"shortcut_pressed"` and reads the `id`.
- The same page, "Shortcuts" intro: it already says users can change the combination in settings. Keep it and name the settings key.
- `src/content/docs/development/interfaces/exports.mdx`: `handle-message` is documented there. Mention `shortcut_pressed` next to the other host-originated methods if any are listed, and the reserved `shortcut_` and `settings_` prefixes.
- `src/content/docs/start/gadgets/clipboard-manager.mdx` and `keyboard-shortcuts.mdx`: they describe the Clipboard Manager shortcut. Check that nothing there says WASM shortcuts are unsupported.

## Also outdated, in the torchsnap repo (not a site change)

`docs/Gadget-Architecture/06-settings-reactivity.md` in the torchsnap repository, lines 314 to 318 on `gpui-rewrite`, says the `WasmGadgetBridge` does not yet implement `shortcuts()` or `handle_shortcut()`, so WASM gadgets cannot register global shortcuts. Rewrite that paragraph for the delivery above (on the main branch the `WasmGadgetBridge` still lacks it, so do this on `gpui-rewrite` or when it merges). It is a change to the torchsnap repo, not to torchsnap-docs.

## Relations

- Relates to: [Document gadget settings declared in the manifest](01M7G8666ZTMXR44YCEHRPVHJV-document-gadget-settings-declared-in-the-manifest.md)
