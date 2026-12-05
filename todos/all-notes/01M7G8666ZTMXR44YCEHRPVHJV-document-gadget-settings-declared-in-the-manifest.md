---
title: "Document gadget settings declared in the manifest"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# Document gadget settings declared in the manifest

Valid for the GPUI build, written on 2026-11-15. In the rewrite a gadget declares its settings in its manifest and the host draws the form. Gadget authors no longer ship a React settings panel. The author docs need a new page for the declaration and the old settings panel page goes. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

## Decision this rests on

- 2026-11-15, Jakob (19:18 and 19:25): gadget settings are in scope, he likes gadgets declaring settings simply and the host rendering consistent, good-looking generic forms. At 19:25 he chose the full declarative schema (fields, actions, stats) with the three bundled gadgets migrated.

The schema is implemented on the experiment branch `rw-s0` (torchsnap commits `f4ea0d86 9d80ebd3 88cd0f4a d566c7d0`, ADR 0077, status "rough" when the note was written). Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-s0-gadget-settings-schema.md`. The section "What the manifest declares" below comes from it. ADR 0077 holds the full syntax, the item table and the rule list. The manifest page should reproduce them, and the table can be copied as is.

## What is true after the rewrite

- A gadget's manifest has a settings declaration with fields, actions and statistics. The host renders it as a form in the Settings window, in the same look as the host's own sections.
- Reads and writes go through the existing settings host functions, so the key scoping (`gadgets.<id>.*`) described in `development/interfaces/imports.mdx` is expected to stay. Verify.
- No bundle, no JS, no CSS is needed for settings.

## What the manifest declares

Settled by the S0 implementation (2026-11-15). Re-check against the merged code. Updated on 2026-11-24 from the batch-6 doc notes, for gadget API 0.11: stats and action items are identified by an `id` and no longer by a message name.

Structure:

- A gadget describes its settings page in `manifest.toml` under `[settings-page]`. No React settings bundle.
- `[settings]` still declares every key and its default. The page only refers to keys. So the existing "Settings defaults" section stays and the page declaration is new.
- Pages are `[[settings-page.section]]` tables with an optional `title`, each with one or more `[[settings-page.section.item]]` tables.
- Every item has a `type` and exactly the fields of that type. A field the type does not have is an error, not silently ignored.
- Item types: `toggle`, `slider`, `number`, `text`, `choice`, `shortcut`, `stats`, `action`, `note`.

Per type:

- Shortcut: `{ type = "shortcut", shortcut = "<id>" }`, where `<id>` is a key of `[shortcuts]`. Optional `label` (defaults to the `[shortcuts]` label) and `description`. No `[settings]` entry is needed. The value is stored at `gadgets.<gadget id>.shortcut.<id>`.
- Slider and number: a TOML integer default makes the item store integers, and its `min`, `max` and `step` must be whole numbers. A float default stores floats. State this explicitly, since a gadget that reads the key as `u32` relies on it. Slider `step` defaults to 1.
- Slider `format = { unit, plural, labels }`: `labels = { "365" = "1 year" }` shows fixed text for one value. Otherwise the display is "30 days": the unit for 1, the plural for anything else, the unit alone if there is no plural.
- Choice: `options = [{ value = "off", label = "Off" }, ...]`, at least two, string values, unique. The default must be one of them.
- Stats and actions: each item has an `id`, unique on the settings page. The id is what the gadget receives. The `settings_` prefix is no longer reserved for routing.
  - Stats: the gadget answers in `Gadget::stats(item)` with a rows reply built with `StatsReply::new().row(label, value)`. Label and value are strings the gadget formats. `refresh = true` shows a refresh button.
  - Action: the gadget gets `GadgetEvent::SettingsAction(id)` in `Gadget::update` and answers with `Cmd::none()` for success or `Cmd::show_message(text)` for a failure. Optional `style = "destructive"`, `button` (the caption, default "Run") and `confirm` (the question asked before the action runs).
  - An error from the gadget shows under the block. A settings action that takes longer than 10 seconds shows "The gadget did not answer in time".
- Note: `text` plus an optional `link = { label, url }`, `http` or `https` only.
- `enabled-when`: one table `{ key = "historyEnabled", is = true }` or an array of them. Each uses `is` or `is-not`, exactly one. All conditions must hold. Values are booleans, numbers or strings of the same type as the key's default. Numbers compare by value.

Errors, forward compatibility, write timing:

- A page error rejects the whole manifest, so the gadget does not load. Sections and items count from 1. The messages, verbatim from the tests:
  - `invalid settings page: section 2 "History", item 3: unknown item type "chart"`
  - `invalid settings page: section 1 "Main", item 1 (toggle "flag"): key "flag" is not declared in [settings]`
  - `invalid settings page: section 2 "History", item 2 (slider "retentionDays"): default 400 is outside min 1 and max 365`
  - `invalid settings page: section 1 "Keys", item 1 (shortcut "open-clipboard"): shortcut "open-clipboard" is not declared in [shortcuts]`
- An unknown item type is an error, not skipped. A gadget that uses a type from a newer Torchsnap does not load on an older one. Say so in the docs. A later minimum-host-version field in the manifest is a possible follow-up and is not decided.
- Write timing, for the user-facing settings docs: toggles and choices save on change, sliders on release or a keyboard step, text and number fields on Enter, on losing focus or on leaving the page. Escape restores the stored value. An invalid draft shows a note. A stored value of the wrong type reads as the default.
- Native gadgets: `Gadget::settings_page()` returns the same model. It is not part of the gadget author docs, since WASM authors only see the manifest.

Behaviour before (0.16.0): the docs describe `[frontend.settings]` and the `settings-bundle` React components for gadget settings. Those pages change once the React frontend is gone.

## Pages that change

All under `src/content/docs/`:

- `development/manifest.mdx`: new section for the settings declaration, with every field type, the actions and the stats, and a full example. Rework "Settings defaults" (the existing defaults section) if the declaration carries the defaults now. Delete the "Settings panel" part of "Frontend bundles".
- New page next to `development/manifest.mdx`, for example `development/settings.mdx`, that walks through declaring a gadget setting with a screenshot of the resulting form. Sidebar order to be set.
- `development/frontend/settings-panels.mdx`: deleted or replaced (see the todo on custom views).
- `development/packaging.mdx`: remove the `settings-bundle` and `settings-css` rows.
- `development/your-first-gadget.mdx`, `development/index.mdx`: check for steps that mention a settings panel.
- `development/interfaces/imports.mdx`: check the settings section against the final API.

## Screenshots

- At least one of a generic gadget form in the Settings window, light and dark, for the new page. Final look: no.

## Facts to verify before writing

- torchsnap: the manifest section and its parser (the manifest schema crate), the field types and actions as implemented, the three bundled gadgets' manifests as worked examples (`gadgets/bangs`, `gadgets/calculator`; no `gadgets/clipboard-manager` directory exists at 0.16.0, so find where the Clipboard Manager lives).
- ADR for the settings schema, once written (cite its number).

## Open edges

- Check the final renderer (the control chosen by option count, greyed rows when an `enabled-when` condition fails) against the settings-forms package before writing screenshots.
- ADR 0077 was marked rough in the note. Cite its final text.
- Whether old gadgets with a React settings panel keep working in any way. The custom views todo covers React frontends in general.

## How the generic form behaves (added 2026-11-15, from F3a and F3b)

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-f3a-component-set-and-focus.md`, `rw-f3b-component-set-and-focus-layout.md` (torchsnap branches `rw-f3a`, `rw-f3b`, commits `f0a4b4be`, `91959b1f`, `4197bc10`, `62c9f6a4`, `2b0bc4e3`, `09e8d72f`; merged into `gpui-rewrite`; status "rough"). They describe the controls the form is drawn with, so the new settings page can state:

- The F3a note says gadget authors with `choice` and `boolean` settings see the segmented control, switch and checkbox, and that the docs should say a `choice` has up to four options. ADR 0077 (line 97 on 2026-11-15) only requires at least two options and sets no upper limit, so check the settings renderer for how it draws more than four before the page states a limit.
- Groups are shown as sections: a rounded card with the group name as its title above it, rows separated by a 1 px hairline.
- A row is 44 px high (62 px with a one-line description): label and description left, control right. A click on the label or description acts like a click on the control; a disabled row ignores label clicks. Only the control is a tab stop.
- A stats row has a label left and the value right in tabular figures. The gadget formats the value as a string.
- Notes and errors appear as banners with an optional text action and dismiss button, both reachable with Tab and activated with Enter or Space.
- Switch and checkbox report the opposite of what they show, and the segmented control reports nothing when the shown segment is clicked again. This is how toggles save on change.
- Disclosure sections (a chevron header) keep their open state under the section's id while the window is open; they restart from their default after a restart.

Shortcut value and delivery (lead finding, 2026-11-15, torchsnap commits `fe630ff8`, `98de2dec`, ADR 0077 section "Shortcut presses"): the default combo of a declared shortcut is stored under the gadget setting `shortcut.<id>`, and the settings page's `shortcut` item edits it. The delivery of a press to the gadget is in its own todo (the Shortcuts section of the manifest page).

## Added on 2026-11-15 from the form renderer and its controls (batch 4)

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-s2-gadget-settings-forms.md` (torchsnap branch `rw-s2`, head `a2c54df2`, own branch only, not in `rw-f1-batch`), `rw-u1-slider.md` (branch `rw-u1`, head `62691bdf`) and `rw-u2-select-popover.md` (branch `rw-u2`, head `5350432c`), the last two merged into `gpui-rewrite`. Check against ADR 77 and the merged code. The page renderer note describes what authors and users see on a page drawn from a `SettingsPage`.

Item to control:

- `toggle` is a switch, `slider` a slider, `number` and `text` a text field, `choice` segments for up to four options and a select for more, `stats` a block of label and value rows, `action` a button, `note` text with an optional link button. A `shortcut` item is drawn by the shortcut section (see the recorder todo `Document which keys the shortcut recorder can capture`); until that section exists it shows its stored accelerator as text.
- `enabled-when` takes one condition or several. The item is enabled only while all of them hold. The renderer checks on every render, so a switch turned elsewhere enables or disables dependent items at once. A missing value fails `is` and passes `is-not`.
- Values live under `gadgets.<id>.<key>`, and the gadget hears a change through `on-setting-changed` (rapid changes are coalesced, see the todo about the 150 ms rule). Stats and action items reach the gadget by their `id`, not by a message name (gadget API 0.11).
- A stored value of the wrong type reads as the default the host seeded at gadget start, or when none exists as off, the slider's `min`, empty text or the first option.

When a value is written:

- `toggle` and `choice` on every change.
- `slider` when the mouse button comes up and on each arrow key step, never while dragging. An integer slider (the key's default is an integer) writes JSON integers. A drag that ends on the value the setting already has writes nothing.
- `text` and `number` keep a draft. It is written on Enter, when the field loses focus and when the page is left. Escape puts the stored value back and clears the note.
- A number draft that is not a number, not whole for an integer key or outside `min` and `max` shows a note under the field ("Enter a number from 1 to 30.") and is not written, not even on blur or leaving.

Slider: a track with a white thumb and the current value as text right of it. The text is the `format` of the manifest item (unit, plural unit, fixed text per value such as 365 as "1 year"), otherwise the plain number. Values snap to `min + n * step`. If `max - min` is not a multiple of `step`, the largest value is the last step below `max`, as in an HTML range input. With the slider focused (Tab or a click) the arrow keys step by `step`, Home and End jump to `min` and the last step at or below `max`. A disabled slider takes no focus and ignores pointer and keys. The manifest requires a `step` greater than 0.

Select (the `choice` control above four options): a button showing the chosen option's label, or a placeholder while nothing is chosen. A click opens a list below it, or above when the window has more room there. The list scrolls after eight rows. Keys: the button is a tab stop, Down or Up opens the list and then moves the highlight (no wrap), Home and End jump to the first and last row, Enter or Space chooses, Escape or a click outside closes without a change. The list opens with the chosen row highlighted. Choosing the option already shown closes the list and reports no change. A disabled select takes no focus and never opens. The Popover under it is a building block and needs no docs page.

Stats:

- The gadget answers `Gadget::stats(item)` with a rows reply (`StatsReply::new().row(label, value)`), both strings, formatted by the gadget. The block loads when the page appears, after every action (also a failed one) and when the optional refresh button is pressed. The old rows stay while a load runs. A failed load shows its error under the block and keeps the rows. A disabled gadget is not asked, and its blocks load once it is switched on.

Actions:

- The gadget receives `GadgetEvent::SettingsAction(id)` and answers with `Cmd::none()` or `Cmd::show_message(text)`. The button is disabled while the action runs. A failure shows under the row ("message: detail"). A returned message shows under the row for 6 s and fades for 0.3 s (not with Reduce Motion on). An action that gets no answer within 10 s fails with "The gadget did not answer in time". A `confirm` text becomes the label of the second button the user has to press (after the action button, before "Cancel"). The button's caption is the item's `button`, "Run" by default, and the row carries the item's `label`.

Whole page:

- A disabled gadget shows its page greyed and every control ignores input. Leaving the page drops its pending loads and actions, and a draft not written yet is written first.
- A `text` item with `secret = true` is masked: one bullet per character instead of its value. `secret` masks the field in Settings only and the stored value is the real text. Cmd+C and Cmd+X do nothing in a masked field, so a secret cannot be copied out of it, and pasting works. Screen readers announce a masked field as a password field and do not read its text.

## Added on 2026-11-17 from the 0.3.0 note, the gadget pages note and the accessibility pass (batch 5)

Source notes `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-wit03.md` (section "Settings page"), `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-s7-settings-pages-gadgets.md`, `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-tf-masked-field.md` and `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/qa1-accessibility.md`. Checked against `crates/torchsnap-core/src/wasm/manifest/settings_page.rs`, `gadget-sdk` and `CHANGELOG.md` on `gpui-rewrite` (2299f1bb). The `secret` sentence above is replaced by the masked field text.

- `action` items take an optional `button`, the caption of the button, default "Run". It is a non-blank string, and the button's accessible name is the same text. A gadget that sets `button` does not load on a Torchsnap without the field (unknown field).
- Rust SDK (gadget API 0.11): `StatsReply::new().row(label, value)` builds the reply of `Gadget::stats(item)`. An action answers with `Cmd::none()` or `Cmd::show_message(text)` from `Gadget::update`.
- A `shortcut` item draws the shared shortcut recorder. The shortcut is stored under `gadgets.<id>.shortcut.<shortcut id>`, the recorder shows why the host could not register it, and it is disabled while the gadget is off.
- Stats and actions reach the gadget by the `id` of the item. An error from the gadget becomes the inline error of the block or row.
- A `choice` with a few options is a segmented control that is one Tab stop. Arrow keys, Home and End move to another option and choose it.
- The gadget's page in Settings shows its name, description and "Enabled" switch above the declared page (see the todo on the bundled gadgets' screenshots).

## Relations

- Relates to: [Rewrite the gadget view docs once gadgets have their own UI again](01M7G85QPHCDY3NHXJP4NEE0Q2-rewrite-the-gadget-view-docs-once-gadgets-have-their-own-ui-again.md)
