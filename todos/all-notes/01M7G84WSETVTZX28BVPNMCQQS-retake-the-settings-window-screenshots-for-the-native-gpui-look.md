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

## Added on 2026-11-15 from the Settings window package (batch 4)

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-s1-settings-pages-shell.md` (torchsnap branch `rw-s1`, merged into `gpui-rewrite`), `rw-s3-settings-pages-general.md` (branch `rw-s3`, in `rw-f1-batch`) and `rw-s5-gadgets-page.md` (branch `rw-s5`, own branch only). Page contents are described in the todos `Document the GPUI Settings window shell and General page` and `Document the GPUI Gadgets settings page and its changes that wait for a restart`.

- Window geometry for the shots: Settings opens at 720x520 and cannot be resized below 600x400. The title bar is transparent and the traffic lights sit in the sidebar.
- The sidebar order is General, Gadgets, a Customization group (Appearance, Frecency, Website Metadata), then one item per gadget. Shoot the pages only after the S3 to S7 packages replace the placeholders ("This page is not available yet").
- The General page shows the website link as a text button "torchsnap.app" until a full-colour emblem asset exists. Do not shoot the General page before the emblem lands, or retake it afterwards.
- The Gadgets page shows the fallback icon for gadgets whose manifest names an image icon, until the gadgets port can read the image from the archive. Take the shot with Heroicon icons only, or after that gap closes.
- Screenshots of the live window can come from a build with the Cargo feature `window-screenshot` (control command `window.screenshot`), see the control API todo.

## Relations

- Relates to: [Document that the theme follows the operating system](01M7G848T6JF6CC36KYY7ZG5EJ-document-that-the-theme-follows-the-operating-system.md)
