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

Settled by the S0 implementation (2026-11-15). Re-check against the merged code.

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
- Stats and actions: `message = "settings_<name>"`. The prefix `settings_` is required and reserved for these calls. The host calls the gadget's `handle-message` with that method name and `{}` as payload.
  - Stats reply: `{"rows": [{"label": "Entries", "value": "1,204"}]}`, strings the gadget formats. `refresh = true` shows a refresh button.
  - Action reply: `null`, `{}` or `{"message": "Cleared 1,204 entries."}`. Optional `style = "destructive"` and `confirm = "<question>"`.
  - An error from the gadget shows under the row. No answer after 10 seconds counts as a failure.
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

## Relations

- Relates to: [Decide how the docs treat gadget custom views that fall back to result rows](01M7G85QPHCDY3NHXJP4NEE0Q2-decide-how-the-docs-treat-gadget-custom-views-that-fall-back-to-result.md)
