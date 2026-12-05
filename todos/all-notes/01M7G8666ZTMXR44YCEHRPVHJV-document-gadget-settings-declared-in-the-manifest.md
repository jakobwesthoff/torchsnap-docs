---
title: "Document gadget settings declared in the manifest"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# Document gadget settings declared in the manifest

Valid for the GPUI build, first written on 2026-11-15. The declaration itself is documented: `development/frontend/settings-panels.mdx` ("Settings pages") has the item types, the rules Torchsnap checks, statistics, actions and the 150 ms write rule, and `development/manifest.mdx` links to it. What is left is how the host draws and saves the generic form, which neither a gadget author page nor a user page says yet. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until the GPUI release ships (Jakob, 2026-11-15).

## Decision this rests on

- 2026-11-15, Jakob (19:18 and 19:25): gadget settings are in scope, he likes gadgets declaring settings simply and the host rendering consistent, good-looking generic forms. He chose the full declarative schema (fields, actions, stats). Schema: torchsnap ADR 0077.

## Facts to place

Check each against the merged code (`crates/torchsnap-app` settings pages) before writing. The author page `settings-panels.mdx` fits the control and write facts; the user-facing parts fit the gadgets part of `start/settings.mdx`. Screenshots of the generic form are in the todo on the bundled gadgets' settings screenshots.

Control per item type:

- `toggle` is a switch, `slider` a slider, `number` and `text` a text field, `choice` segments for up to four options and a select for more, `stats` a block of label and value rows, `action` a button, `note` text with an optional link button, `shortcut` the shared shortcut recorder.
- A `choice` with segments is one Tab stop. Arrow keys, Home and End move to another option and choose it. The select opens with Down or Up, moves its highlight without wrapping, chooses with Enter or Space and closes with Escape or a click outside. It scrolls after eight rows.
- A stored value of the wrong type reads as the default the host seeded at gadget start, or when none exists as off, the slider's `min`, empty text or the first option.
- A missing value fails `is` and passes `is-not` in `enabled-when`. The renderer checks on every render, so a switch turned elsewhere enables or disables dependent items at once.
- Slider: the value shows as text right of the track, in the `format` of the item or as the plain number. Values snap to `min + n * step`, and when `max - min` is not a multiple of `step` the largest value is the last step below `max`. Arrow keys step, PageUp and PageDown move a tenth of the range in whole steps (at least one, at most ten), Home and End jump to `min` and the last step.
- A `text` item with `secret = true` shows one bullet per character. Cmd+C and Cmd+X do nothing in it, so a secret cannot be copied out, pasting works, and screen readers announce a password field. The stored value is the real text.
- A `shortcut` item stores its combination under `gadgets.<gadget id>.shortcut.<shortcut id>`, shows why the host could not register it, and is disabled while the gadget is off.

When a value is saved:

- `toggle` and `choice` on every change.
- `slider` when the mouse button comes up and on each key step, never while dragging. A drag that ends on the stored value writes nothing.
- `text` and `number` keep a draft that is written on Enter, when the field loses focus and when the page is left. Escape puts the stored value back.
- A number that is not a number, not whole for an integer key or outside `min` and `max` shows a note under the field ("Enter a number from 1 to 30.") and is not written, not even on blur.
- The write to the settings file after 150 ms is on the author page already.

Statistics, actions and the page as a whole:

- A statistics block loads when the page appears, after every action (also a failed one) and when the refresh button is pressed. The old rows stay while it loads, and a failed load shows its error under the block and keeps the rows.
- An action button is disabled while the action runs. A returned message shows under the row for 6 seconds and fades over 0.3 seconds (not with Reduce Motion on). A `confirm` text becomes the label of a second button the user has to press, between the action button and Cancel.
- A disabled gadget shows its page greyed and every control ignores input. Leaving the page drops pending loads and actions, and a draft not written yet is written first.
- The gadget's page shows its name, description and "Enabled" switch above the declared page.
- A gadget that uses an item type or an item field (such as `button`) from a newer Torchsnap does not load on an older one, since an unknown type or field is an error. A minimum-host-version field in the manifest is a possible follow-up and is not decided.
- Rows are 44 px high (62 px with a one-line description), a click on the label acts like a click on the control, groups are rounded cards with the group name as title, and disclosure sections keep their open state while the window is open. Say how much of this the user page needs.

## Relations

- Relates to: [Rewrite the gadget view docs once gadgets have their own UI again](01M7G85QPHCDY3NHXJP4NEE0Q2-rewrite-the-gadget-view-docs-once-gadgets-have-their-own-ui-again.md)
