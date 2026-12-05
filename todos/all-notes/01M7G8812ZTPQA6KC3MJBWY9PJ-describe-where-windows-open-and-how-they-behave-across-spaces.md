---
title: "Describe where windows open and how they behave across Spaces"
kind: docs
component: docs
status: needs-discussion
origin: discussion
tags: [gpui-rewrite]
---
# Describe where windows open and how they behave across Spaces

The window shortcuts, the Show in Dock behaviour and the text field keys are documented on `start/keyboard-shortcuts.mdx` and `start/settings.mdx` since 2026-12-03. What is left is the behaviour of the windows themselves. These facts come from the notes `rw-f7-window-behaviour.md` and `rw-f7-launcher-placement.md` of 2026-11-15 and were not read in the code again. Check each one against the app before writing it.

- Every window except the launcher opens centred in the visible area of the display the mouse is on and activates Torchsnap. Settings, the console, the update window and the welcome window therefore appear on the display you work on.
- Windows follow you between Spaces and can take their own Space in full screen.
- A window can refuse to close. The welcome window does until its last page: its close button is disabled and <kbd>Cmd</kbd>+<kbd>W</kbd> does nothing (already stated on the keyboard page).
- Open question for Jakob (`deactivate_app` still exists in `crates/torchsnap-platform/src/macos/window.rs`): after <kbd>Cmd</kbd>+<kbd>W</kbd> on the only open window, typing should go to the app that was frontmost before. The platform call `deactivate_app` exists if that does not happen on its own. Check it on a real Mac before the docs claim anything.
- Launcher placement and closing are done: `start/using-the-launcher.mdx` has "Where it opens" and "How it closes". No todo of that name exists any more.
