---
title: "Document the standard shortcuts in every window and the Accessory app behavior"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# Document the standard shortcuts in every window and the Accessory app behavior

Valid for the GPUI build, written on 2026-11-15. The rewritten Torchsnap stays an Accessory app, with no Dock icon, as today. Every window gets the standard macOS shortcuts, and the lead decides how much further keyboard support goes. The keyboard shortcuts page covers only the global shortcut, the launcher and gadgets, so the window-level shortcuts are new content. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

## Decisions this rests on

- 2026-11-15, Jakob (round 2c, confirmed default): stay an Accessory app.
- 2026-11-15, Jakob (round 2c): keyboard support beyond the macOS standard is the lead's decision, in realistic complexity. Text editing should offer word moves, Shift selection and undo and redo, and GPUI Kit may inspire it (that part belongs to the todo on text editing shortcuts when it is filed).

Not settled: which shortcuts exist beyond the standard ones. Only the principle (standard macOS shortcuts work in every window) is settled.

## What is true after the rewrite

- No Dock icon and no application menu in the Dock, as in 0.16.0. Windows are reached from the tray and the launcher.
- In every window the standard macOS shortcuts work. The final list is what the implementation binds, for example closing a window with <kbd>Cmd</kbd>+<kbd>W</kbd>, quitting with <kbd>Cmd</kbd>+<kbd>Q</kbd> where that applies, and Tab and Shift+Tab to move focus. Verify each against the app.

## Pages that change

- `src/content/docs/start/keyboard-shortcuts.mdx`: new section (for example "In every window") after "In-launcher shortcuts", with the table of the final shortcuts. The existing "Text editing" table (Emacs-style: <kbd>Ctrl</kbd>+<kbd>W</kbd>, <kbd>U</kbd>, <kbd>K</kbd>, <kbd>A</kbd>, <kbd>E</kbd>) is rechecked against the new text field, which is covered by a later todo on text editing shortcuts.
- Pages that tell the user how to reach a window (`start/settings.mdx`, "Open Settings by right-clicking the Torchsnap tray icon") stay true as long as the tray stays; verify against the final tray.

## Facts to verify before writing

- torchsnap: the key bindings per window and the activation policy of the app (Accessory).

## Open edges

- The list of shortcuts beyond the standard ones. Ask Jakob if the implementation reveals a decision he has not seen.

## Relations

- Relates to: [Retake window screenshots for native title bars](01M7G854YQRNZ78T9BVYEZSYME-retake-window-screenshots-for-native-title-bars.md)
