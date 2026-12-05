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

## Added on 2026-11-15 from the recorder component and the shortcut row (batch 4)

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-u4-shortcut-recorder.md` (torchsnap branch `rw-u4`, head `299a1d4b`, merged into `gpui-rewrite`) and `rw-sh1-shortcut-capture.md` (branch `rw-sh1`, head `d5092102`, merged into `gpui-rewrite`). Check against the merged code.

How a user records (settings and keyboard shortcut pages):

- A shortcut row shows a label, the current combination as key caps and a Change button. Change starts a recording. The caps show the modifiers currently held ("waiting..." while none are), then the key once one is pressed.
- A combination needs Ctrl, Alt or Cmd plus a key, or an F-key (F1 to F24 by the recorder's rule) alone. Shift does not count, since Shift plus a letter is how capitals are typed. A rejected combination keeps the recording going and the hint becomes "Add ⌃, ⌥ or ⌘. Without one, the key would stop working in every other app." The default hint is "Hold ⌃, ⌥ or ⌘ and press a key. F-keys work on their own. Esc cancels." (The F21 to F24 limit of the section above still holds for what a Mac keyboard can send.)
- A combination commits when its key is released, or when the held modifiers change next. macOS may not report the key release while Cmd is held, so letting go of Cmd commits.
- Esc, the cancel button, or clicking elsewhere (focus leaving the recorder) cancels and keeps the old shortcut.
- While recording, the registered global shortcuts are paused, so pressing the current launcher shortcut records it instead of toggling the launcher. They come back when the recording ends, however it ends, also when the window closes.
- Combinations macOS takes first (Cmd+Space, Cmd+Tab, Ctrl+Space and similar) never reach the app. The recorder then shows only the modifiers and keeps waiting. The docs must not promise any of them, and must say a combo the system takes first never arrives at the recorder.
- The stored string is the accelerator syntax the shortcut parser reads: modifiers in the order Control, Alt, Shift, Super, then the key name, joined by `+` (`Control+Alt+Space`, `Shift+Super+V`, `F5`). Stored `CmdOrCtrl` spellings display as Cmd.
- A recorded combo shows at once and is saved after a short quiet period (the 150 ms rule of the settings model). If saving `settings.json` fails after a recording, the row shows the error text until the next recording.
- A row can be disabled (a gadget that is switched off) and then cannot record.

The problem note under the row (settings page): a red sentence says why the shortcut does not work, and nothing shows while it works. The four sentences are: not set, not a valid shortcut (names the combo), already used by another Torchsnap shortcut (names it), and not accepted by the system (another app may use it, with the system's reason). The note follows the registration: after any shortcut setting changes and the host registers again, the note updates without reopening the window. The note names the other holder only for Torchsnap's own shortcuts, never for another app.

Developer-facing facts are in the module documentation of `crates/torchsnap-ui/src/controls/shortcut_recorder.rs` and `shortcut_combo.rs`.

## Recording and registration

Added 2026-11-24 from the batch-6 doc notes. While a shortcut is being recorded in Settings or in the welcome window, every global shortcut is off. When the recording ends, each one registers again on its own. A combination that another app took meanwhile shows the refusal reason next to that shortcut in Settings, and the shortcuts after it in the list stay active. A gadget's shortcut item behaves the same.

When the app does not answer a shortcut registration in time, Settings keeps the state of every shortcut whose combination did not change. A shortcut whose combination was just changed, or that is new, shows "the app did not answer in time" as its problem, and the app tries the registration once more at once. If that fails too, the shown state can differ from what the system holds until the next change of a shortcut setting.

Note: the relation to the welcome page's Almost set text is in its own todo.

## Relations

- Relates to: [Document the shortcut-pressed export for WASM gadgets](01M7GEG26RB38ZEF0868T8JC87-document-how-a-wasm-gadget-receives-its-shortcut-presses.md)
