---
title: "Describe the tray menu and the click behavior of the menu bar icon"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Describe the tray menu and the click behavior of the menu bar icon

Valid for the GPUI build, written on 2026-11-15. The menu bar icon of the rewrite no longer opens its menu on a plain click. The docs say "right-click the Torchsnap tray icon" in places and must keep saying exactly that, and must not say "click". Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-f8c-tray.md` (torchsnap branch `rw-f8c`, commits `91f35faf` and `ddbd4a8a`, merged into `gpui-rewrite` via `rw-f1-batch`; status rough). Check against the merged code.

## What is true after the rewrite

- The menu bar icon is a template image, so the menu bar tints it for light, dark and highlighted states. The tooltip is "Torchsnap".
- A left click toggles the launcher. A right click opens the menu.
- Menu items in order: Open Launcher, separator, Check for Updates..., Settings..., Developer Tools..., separator, Quit Torchsnap (Cmd+Q).
- While an update waits after **Later**, "Check for Updates..." reads "Update to X...". Both open the update window.
- "Developer Tools..." appears only while the developer console setting (`devConsole.enabled`) is on, and opens the console window.
- Quit Torchsnap shuts the gadgets down, then ends the app.

## Pages that change

- `src/content/docs/start/settings.mdx` (line 22 on 2026-11-15): "Open Settings by right-clicking the Torchsnap tray icon in the menu bar and choosing **Settings...**" stays true. Check the item name against the final menu.
- `src/content/docs/start/keyboard-shortcuts.mdx` (line 45): "open Settings from the tray icon" stays true.
- `src/content/docs/start/installation.mdx`, section "Updating" (line 72, "menu in the menu bar"): check the item names "Check for Updates..." and "Update to version..." against the list above.
- `src/content/docs/development/devtools.mdx`, "Opening the panel": the tray item "Developer Tools..." exists only with the console enabled.
- Optional new sentence in `start/index.mdx` or `installation.mdx` that a left click on the icon toggles the launcher.
- `src/content/docs/control-api/commands.mdx` (the `trayId` row, line 212): the rewrite reports the tray id through the control channel's info (torchsnap commit `68e1ccc4`). Check that the description `<pid>-1` still holds.

## Screenshots

None needed from this note.

## Relations

- Relates to: [Document the opt-in developer console and its host errors](01M7G87HDRXFPBDWJ0KSG3K11K-document-the-opt-in-developer-console-and-its-host-errors.md)
