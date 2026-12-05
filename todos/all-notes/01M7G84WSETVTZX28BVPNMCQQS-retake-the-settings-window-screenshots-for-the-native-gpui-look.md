---
title: "Retake the Settings window screenshots for the native GPUI look"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# Retake the Settings window screenshots for the native GPUI look

Valid for the GPUI build, written on 2026-11-15. The rewrite gives the Settings window a new design that is closer to the native macOS look, in light and dark. Every Settings screenshot shows the old React window, so all of them are retaken once the final look is frozen. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); the public wording stays unchanged until then.

## Decision this rests on

- 2026-11-15, Jakob (rewrite ground rules, 19:18): the Settings design is free, closer to the native macOS look, light and dark, roughly the defined base colour scheme.
- 2026-11-15, lead, following from that answer: native macOS title bars in all windows (see the todo on window screenshots).

Only the fact of the redesign is settled. The pixels are not.

## What is true after the rewrite

- The Settings window is a native-looking window with a new layout. Section names, controls and their order can differ from today, so each page that describes a section must be checked against the new window, not only given a new picture.
- The gadget sections now show generic forms (see the todos on gadget settings), not per-gadget React panels.

## Screenshots to retake

Ten pairs (light and dark, 20 PNGs) in `src/assets/screenshots/`, with the pages that show them:

- `settings-general`, `settings-appearance`, `settings-frecency`, `settings-gadgets`, `settings-gadgets-pending`, `settings-gadgets-restart-bar`, `settings-control-api`: `src/content/docs/start/settings.mdx` (`settings-control-api` is also in `src/content/docs/control-api/index.mdx`; `settings-gadgets-pending` and `settings-gadgets-restart-bar` may also be used in `src/content/docs/start/gadgets/installing.mdx`, check the imports).
- `settings-bangs`, `settings-calculator`, `settings-clipboard`: gadget pages, see the todo on the three bundled gadgets' settings pages.

Check the `alt` text of every one, since it describes the old window. The `maxWidth="600px"` of the Screenshot component may no longer fit the new window size.

## Pages that change besides the pictures

- `src/content/docs/start/settings.mdx`: walk through every table (General, Appearance, Frecency, Gadgets) against the final window. Section names, labels and the order of controls are claims that must match.

## Open edges

- Retake only after the settings shell has landed and its look is frozen. Whether GPUI's in-process rendering (no window shadow, no window chrome) is acceptable as documentation image is a question for Jakob.

## Relations

- Relates to: [Document that the theme follows the operating system](01M7G848T6JF6CC36KYY7ZG5EJ-document-that-the-theme-follows-the-operating-system.md)
