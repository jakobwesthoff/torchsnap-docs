---
title: "Document how a WASM gadget receives its shortcut presses"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document how a WASM gadget receives its shortcut presses

Valid for the GPUI build, written on 2026-11-15 and rewritten on 2026-11-17. The Shortcuts section of the manifest page still says WASM gadgets cannot receive shortcut presses. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003), and public wording stays unchanged until then (Jakob, 2026-11-15). Rewritten 2026-11-24 for gadget API 0.11.

The export `lifecycle.shortcut-pressed` of the earlier versions of this todo no longer exists in the GPUI build.

## What is true after the rewrite

- A press of a shortcut that a gadget declares in `[shortcuts]` is delivered as the event `shortcut(id)` of the `gadget-events` export (`update`), with the shortcut's id from `[shortcuts]`.
- The host registers the declared shortcuts as system-wide hotkeys when the gadget is enabled.
- The combination in use is stored under the gadget setting `gadgets.<gadget id>.shortcut.<shortcut id>`. The default from `[shortcuts]` applies until the user records another combination.
- A `shortcut` item on the gadget's settings page edits it and needs no `[settings]` entry.
- The effects the gadget returns from that update are carried out like the effects of any update. Effects that do not apply to a press are dropped with a warn record.
- The user can change the combination in Settings.
- Method names that start with `shortcut_` are no longer reserved.

## Pages that change

- `src/content/docs/development/manifest.mdx`, section "Shortcuts": delete the MDX comment "TODO: WASM gadgets cannot currently handle shortcut activations" and the Aside "TODO: WASM shortcut support". Then describe the delivery and name the setting key.
- `src/content/docs/development/interfaces/exports.mdx`: describe the `shortcut(id)` event in the `gadget-events` export.

Done when the manifest Shortcuts section describes the `shortcut(id)` event and the setting key, and no page says WASM gadgets cannot receive shortcuts.

## Relations

- Relates to: [Document gadget settings declared in the manifest](01M7G8666ZTMXR44YCEHRPVHJV-document-gadget-settings-declared-in-the-manifest.md)
