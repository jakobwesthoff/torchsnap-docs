---
title: "Describe keyboard navigation and screen reader support of the GPUI windows without promising VoiceOver"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Describe keyboard navigation and screen reader support of the GPUI windows without promising VoiceOver

Valid for the GPUI build, written on 2026-11-17. The GPUI windows can be walked with the keyboard and tell screen readers what controls are, but accessibility is best effort (torchsnap ADR 0085) and nobody has checked the build with VoiceOver yet. The docs have no accessibility text today. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then.

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/qa1-accessibility.md`, checked against torchsnap `gpui-rewrite` (2299f1bb). The note is older than several keyboard changes; the points below are the code state, and `CHANGELOG.md` `[Unreleased]` of torchsnap lists them.

## What the docs must say

- Accessibility is best effort. The docs promise no screen reader or VoiceOver support. A VoiceOver pass is planned before the release and has not happened.
- Keyboard: Tab and Shift+Tab walk the controls of every window except the launcher. The launcher keeps focus in its search field and Tab does nothing there. Escape clears the query, a second Escape hides the launcher. Only a modal (the gadget install review) traps focus.
- A choice with a few options (a segmented control) is one Tab stop on the shown option. Arrow keys, Home and End move to another option and choose it.
- The Settings sidebar is one Tab stop on the shown page. Up, Down, Home and End move between entries, Enter or Space opens the focused one.
- An action with a confirmation question moves focus to its confirm button when the question appears. Enter or Space answers it, Escape takes it back.
- Links in the update window's release notes are Tab stops, and Enter or Space opens one.
- What a screen reader gets: controls are named by their label. Text fields give their text, caret or selection and placeholder, except a masked field, which gives none and reads as a password field. Settings statistics, notes, descriptions and permission lines, the welcome pages, the update notes and the install review are read as text, and titles are headings. Errors are announced as alerts.

## Pages that change

- `src/content/docs/start/keyboard-shortcuts.mdx`: the section "In every window" planned by the standard shortcuts todo gets the Tab, arrow and Escape rules above.
- A short accessibility statement on the same page or in `start/settings.mdx`: best effort, no promise. Decide the place with the page owner.
- Contributor rules (`Accessible::labelled`, `Button::aria_label`, text ids) are already in torchsnap `docs/development.md`, "Accessibility". Nothing to add on the site.

## Open edges

- Re-check every sentence against the final windows before writing. Several keyboard rules changed on 2026-11-16 and the VoiceOver pass may change more.

## Keyboard and focus facts

Added 2026-11-24 from the batch-6 doc notes.

- After a footer button that had focus goes away with a phase change in the update window, Escape, Return and Tab keep working, and focus returns to the window.
- In Settings, Tab keeps working after Retry turns into the Retrying notice and after the restart bar goes.
- Closing the install review returns focus to the control that had it.
- An open select closes when focus leaves it or when it is disabled.
- Every slider takes PageUp and PageDown next to the arrows, Home and End. A page is a tenth of the range in whole steps, at least one and at most ten. Examples: 1 to 90 by 1 moves 8 steps, 0 to 1000 by 1 moves 10, 0 to 100 by 25 moves 1.
- Focus rings stand 2 px outside the control with the surface in the gap. The ring is #9c3900 in the light theme and #ffb86a in the dark theme, and only keyboard focus shows it. A text field has no ring of its own.
- Muted text is darker in the light theme (#6e7787).
- In the VoiceOver and Zoom case, the cursor box and magnifier follow the caret in the launcher query, the console filter and the settings text and number fields. Password fields expose none of this.
- Only the first line of a wrapped link in the update window's release notes is the VoiceOver target. A link that takes focus scrolls its line into view.
- A failed settings save is announced when the bar or notice first appears, again after each failed Retry, and again for a later failed change at most once every 30 seconds. The launcher's notice is read in full.
- Do not claim VoiceOver behaviour beyond these.

## Relations

- Relates to: [Document the standard shortcuts in every window and the Accessory app behavior](01M7G8812ZTPQA6KC3MJBWY9PJ-document-the-standard-shortcuts-in-every-window-and-the-accessory-app.md)
