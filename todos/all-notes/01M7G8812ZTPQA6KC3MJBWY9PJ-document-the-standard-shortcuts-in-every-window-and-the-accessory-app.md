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

- No Dock icon and no application menu in the Dock, as in 0.16.0. Windows are reached from the tray and the launcher. The app shows itself as a regular app for 100 ms during startup and then returns to Accessory, so the Dock icon may show for a moment at launch (torchsnap ADR 0096, a fix for tiling window managers such as yabai).
- In every window the standard macOS shortcuts work. The final list is what the implementation binds, for example closing a window with <kbd>Cmd</kbd>+<kbd>W</kbd>, quitting with <kbd>Cmd</kbd>+<kbd>Q</kbd> where that applies, and Tab and Shift+Tab to move focus. Verify each against the app.

## Pages that change

- `src/content/docs/start/keyboard-shortcuts.mdx`: new section (for example "In every window") after "In-launcher shortcuts", with the table of the final shortcuts. The existing "Text editing" table (Emacs-style: <kbd>Ctrl</kbd>+<kbd>W</kbd>, <kbd>U</kbd>, <kbd>K</kbd>, <kbd>A</kbd>, <kbd>E</kbd>) is rechecked against the new text field, which is covered by a later todo on text editing shortcuts.
- Pages that tell the user how to reach a window (`start/settings.mdx`, "Open Settings by right-clicking the Torchsnap tray icon") stay true as long as the tray stays; verify against the final tray.

## Facts to verify before writing

- torchsnap: the key bindings per window and the activation policy of the app (Accessory).

## Open edges

- The list of shortcuts beyond the standard ones. Ask Jakob if the implementation reveals a decision he has not seen.

## Focus and keyboard in the controls (added 2026-11-15, from F3a)

Source note `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-f3a-component-set-and-focus.md` (torchsnap branch `rw-f3a`, commits `7c3fcd0d`, `238cb476`, `877df073`, `84c8c9f3`, `70b63cc0`; merged into `gpui-rewrite`; status "rough"; verify against the final windows). These facts belong in the new "In every window" section and in the keyboard parts of the settings and console pages:

- Every interactive control is a tab stop. Tab and Shift+Tab move between them, Space and Enter activate the focused one, a mouse click does the same.
- A control focused from the keyboard gets a 2 px accent ring; one focused by a click does not.
- A disabled control cannot take focus and fires nothing.
- A button with a confirmation step (`ConfirmButton`): the first press shows "confirm" and "cancel" in its place and only "confirm" runs the action. After arming from the keyboard the focus is gone, so Tab then lands on "confirm".
- A copy button copies its text and shows its "copied" label for 1.5 s; a second copy restarts the 1.5 s.
- Accessibility is best effort (ADR 0085). Roles are Button, Switch, CheckBox, RadioGroup with RadioButton segments and ProgressIndicator. Do not promise VoiceOver support in the docs.
- The window-level shortcuts the app binds beyond these (Cmd+W, Cmd+Q) are still to be read from the implementation; the F3a note does not list them.

## Added on 2026-11-15 from the keyboard, window and launcher notes (batch 4)

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-f7-keyboard-standard.md`, `rw-f7-window-behaviour.md`, `rw-f7-launcher-placement.md` (torchsnap branch `rw-f7`, head `d61af504`, merged into `gpui-rewrite`), `rw-s1-settings-pages-shell.md` (branch `rw-s1`, merged into `gpui-rewrite`) and `rw-l3-launcher-actions.md` (branch `rw-l3`, head `1a9f4d5d`, merged into `gpui-rewrite`). Check against the merged code.

Keys, as built:

- Global keys: Cmd+Q quits, Cmd+W closes the window, Cmd+M minimizes, Cmd+, opens Settings from every Torchsnap window. The tray menu shows Quit with the same key because it reads the same key table. Keymaps are not editable.
- The launcher keeps readline keys in the search field: Ctrl+A and Ctrl+E (line start and end), Ctrl+U and Ctrl+K (delete to start and end), Ctrl+W (delete word backward). List them in the launcher's keyboard table.
- Cmd+W in the launcher dismisses it and clears the query.
- Tab and Shift+Tab move focus in every window except the launcher, which keeps focus in the search field. In Settings the sidebar is one Tab stop on the shown page, and Up, Down, Home and End move between its entries.
- Escape, Return and the arrow keys belong to the window or component that takes them and are documented with it.
- A window can refuse to close (the welcome window until its last page). While it refuses, its close button is disabled and Cmd+W does nothing.
- In the launcher a Cmd+, "open settings" action closes the launcher and opens Settings (on a gadget's page when a gadget's entry carries it). Cmd+Backspace deletes the selected entry when it has a delete action and edits the query otherwise.
- A press of Shift, Cmd, Alt or Ctrl on its own keeps the launcher's footer error. Any other key clears it.

Windows (put once under a window behaviour heading):

- Every window except the launcher opens centred in the visible area of the display the mouse is on and activates Torchsnap. Say that Settings, the console, the update window and the welcome window appear on the display you work on.
- Windows follow you between Spaces and can take their own Space in full screen. Mention once.
- Open question, deferred to Jakob: after Cmd+W on the only open window, typing should go to the app that was frontmost before. The platform call `deactivate_app` exists if that does not happen on its own. Check on a real Mac before writing any claim.

Launcher placement and closing are in the launcher behaviour todo (`Describe how the launcher is placed, closes and handles its entries and footer errors`).

## Show in Dock

Added 2026-11-24 from the batch-6 doc notes.

- Settings, General, Startup has a Show in Dock switch, off by default, stored as `showInDock` in `settings.json`.
- Off: Torchsnap is an Accessory app (no Dock icon, no Cmd-Tab entry, no menu bar), reached through the shortcut and the tray icon.
- On: a regular app with a Dock icon, a Cmd-Tab entry and a menu bar. The switch applies at once without a restart.
- With the switch on and no Torchsnap window visible, a click on the Dock icon shows the launcher. With a window visible it brings that window forward.
- The Dock menu lists Open Launcher and Settings, and Developer Tools while the developer console is on.
- With the switch on, the menu bar has the Torchsnap menu (About Torchsnap, Settings, Check for Updates, Services, Hide, Hide Others, Show All, Quit), a Launcher menu (Open Launcher, and Developer Tools while the console is on), Edit and Window.
- Cmd-H hides Torchsnap and Opt-Cmd-H hides the other apps, both only with the switch on.
- The launcher shows even while Torchsnap is hidden.

## Relations

- Relates to: [Retake window screenshots for native title bars](01M7G854YQRNZ78T9BVYEZSYME-retake-window-screenshots-for-native-title-bars.md)
