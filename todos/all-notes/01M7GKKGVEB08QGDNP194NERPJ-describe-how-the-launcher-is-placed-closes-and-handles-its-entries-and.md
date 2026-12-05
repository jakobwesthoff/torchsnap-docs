---
title: "Describe how the launcher is placed, closes and handles its entries and footer errors"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Describe how the launcher is placed, closes and handles its entries and footer errors

Valid for the GPUI build, written on 2026-11-15. The GPUI launcher keeps the Tauri placement rule and adds behaviour users can observe: closing rules, Settings and Developer Tools entries, footer errors and pointer selection. The launcher pages (`src/content/docs/start/index.mdx` and `keyboard-shortcuts.mdx`; find others with `rg -il launcher src/content/docs/start`) do not state them. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-f7-launcher-placement.md` (torchsnap branch `rw-f7`, merged into `gpui-rewrite`), `rw-l3-launcher-actions.md` and `rw-l3-gadget-views.md` (branch `rw-l3`, head `1a9f4d5d`, merged into `gpui-rewrite`). The note says one app run for the launcher finding an app and a system settings pane is still pending, so keep that part out until it ran.

## What is true after the rewrite

- The launcher opens on the screen the mouse is on, centred horizontally on that screen's work area (without menu bar and Dock), with the card a quarter of the work area's height below its top edge and never above the top. This is unchanged from the Tauri build, so state the rule as it is.
- Showing the launcher does not activate Torchsnap, so the app you came from stays active and keeps its selection.
- The launcher closes when it loses key status (you click another window) and when you click the transparent area around the card. Both clear the query. Cmd+W dismisses it too and clears the query.
- Running "Settings" in the launcher, or any entry's Cmd+, "open settings" action, closes the launcher and opens Settings. A gadget's Cmd+, opens Settings on that gadget's page.
- "Developer Tools" shows in the launcher only while `devConsole.enabled` is on. With it off a search never lists the entry, and a gadget asking for the console gets nothing.
- The footer error shows the whole message as a tooltip when the line is cut to one row. A press of Shift, Cmd, Alt or Ctrl on its own keeps the footer error. Any other key clears it, as does hiding the launcher.
- An entry that asks for a gadget view shows "<entry title>: view not available yet" in the footer until gadget views return (see the custom views todo).
- A mouse pointer selects a row only when it arrives on that row. After arrow keys moved the selection off the row under a resting pointer, a small pointer move inside that row leaves the selection where the keys put it.
- Icons are decoded per pixel size, so a window on a screen with another scale factor draws sharp icons.
- A hidden launcher is no window at all. The docs need nothing about that, and the memory note belongs to the performance page.
- The search field keys (readline keys, Option+arrows, Cmd+Backspace) are in the keyboard todos.
