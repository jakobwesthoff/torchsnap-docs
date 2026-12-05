---
title: "Document which keys the shortcut recorder can capture"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document which keys the shortcut recorder can capture

Valid for the GPUI build, written on 2026-11-15. The rewrite records a shortcut by physical key position and has fixed limits on what it can record. The keyboard shortcuts and settings pages describe recording only in general terms. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-f8b-shortcut-capture.md` (torchsnap branch `rw-f8b`, commit `98af4def` "Give the shortcut recorder a KeySource over the platform services", merged into `gpui-rewrite` via `rw-f1-batch`). Check against the merged code.

## What is true after the rewrite

- Shortcuts are recorded by physical key position. The same key (for example the one where A sits on a US keyboard) gives the same shortcut on every keyboard layout.
- Recordable names are the ones the shortcut parser knows: letters `A` to `Z`, digits `0` to `9`, `Space`, `Enter`, `Tab`, `Backspace`, `Delete`, `Escape`, `Insert`, `Home`, `End`, `PageUp`, `PageDown`, arrows, punctuation (`Backquote`, `Minus`, `Equal`, brackets, `Backslash`, `Semicolon`, `Quote`, `Comma`, `Period`, `Slash`), `F1` to `F20` and the keypad keys.
- A Mac keyboard has no F21 to F24, so those cannot be recorded. The extra ISO and JIS keys (international backslash, yen, underscore, keypad comma) cannot be recorded because the shortcut parser has no name for them.
- While a shortcut is being recorded, all global shortcuts are paused, so a combination that is already registered can be recorded again. They are registered again when the recording ends.
- Combinations the system takes first (Cmd+Space, Cmd+Tab, Ctrl+Space) never reach the recorder. The docs must not promise them.

## Pages that change

- `src/content/docs/start/settings.mdx`, General, row **Global Shortcut** (the row already lists the required modifiers and the default): add one sentence that the recorder follows key positions, so a shortcut means the same key on every layout, and that combinations the system uses itself (Cmd+Space, Cmd+Tab, Ctrl+Space) cannot be recorded.
- `src/content/docs/start/keyboard-shortcuts.mdx`, the part about registration errors ("If Torchsnap cannot register a shortcut..."): add the pause-while-recording fact and the keys that cannot be recorded, if the page lists limits.
- Check that no page promises Cmd+Space as a launcher shortcut. The default stays Cmd+Shift+Space.

## Relations

- Relates to: [Document the shortcut_pressed message for WASM gadgets](01M7GEG26RB38ZEF0868T8JC87-document-the-shortcut-pressed-message-for-wasm-gadgets.md)
