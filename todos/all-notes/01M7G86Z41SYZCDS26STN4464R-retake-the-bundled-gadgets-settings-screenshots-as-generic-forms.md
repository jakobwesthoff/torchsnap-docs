---
title: "Retake the bundled gadgets settings screenshots as generic forms"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# Retake the bundled gadgets settings screenshots as generic forms

Valid for the GPUI build, written on 2026-11-15. The settings of Bangs, Calculator and the Clipboard Manager become generic forms drawn by the host from a manifest declaration. The three settings screenshots and the prose around them describe hand-built React panels, so both change. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

## Decision this rests on

- 2026-11-15, Jakob (updater, gadget views, settings schema, 19:25): full declarative schema, the three bundled gadgets migrated.

The look of the forms is settled only when they are implemented.

## What is true after the rewrite

- The settings of each of the three gadgets appear in the Settings window as a host-drawn form: same controls, spacing and fonts as the host sections, not a panel with its own styling.
- Settings the gadget offers today (for example detection, history and retention options, shortcut, statistics and a refresh action) are rebuilt as fields, actions and stats. A control may look different or move. Each documented setting must be checked against the final form.

## Pages that change

- `src/content/docs/start/gadgets/bangs.mdx`, section "Settings": screenshot `settings-bangs` (alt text about "database statistics and refresh option") and the description of the controls.
- `src/content/docs/start/gadgets/calculator.mdx`, section "Settings": screenshot `settings-calculator` ("detection, history, and retention options") and its description.
- `src/content/docs/start/gadgets/clipboard-manager.mdx`, section "Settings": screenshot `settings-clipboard` ("shortcut, retention, and statistics") and its description. The sentence "has its own settings panel in Settings" no longer holds.
- Check `src/content/docs/start/gadgets/zerotier.mdx`, section "Settings" ("The settings panel has two sections"): ZeroTier is not one of the three migrated gadgets, so whether it keeps a panel depends on the custom views and settings decisions.

## Screenshots

`settings-bangs`, `settings-calculator`, `settings-clipboard`, light and dark each in `src/assets/screenshots/`. Same window framing as the retaken Settings screenshots, `maxWidth="600px"` unless the new window needs another. Final look: no.

## Open edges

- Which of today's controls survive the schema, as implemented.
- Calculator and clipboard may be reduced or not work in the first GPUI release (Jakob, 2026-11-15, 19:25). The gadget pages may need a note about that or may stay untouched until they work again. Ask Jakob.

## Added on 2026-11-17 from the gadget pages note (batch 5)

Source note `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-s7-settings-pages-gadgets.md` (torchsnap branch `rw-s7`). Checked against `gadgets/calculator/manifest.toml`, `gadgets/bangs/manifest.toml` and `CHANGELOG.md` on `gpui-rewrite` (2299f1bb).

- A gadget's page in Settings shows its name, its description, an "Enabled" switch, then the page the gadget declares. A gadget without a declared page shows the switch only. The failed-start card with Retry sits above the page.
- Calculator page: switches "Detect math expressions without prefix" and "Save calculation history", a retention slider "Keep entries for" from 1 to 365 days ("1 year" at 365, greyed while history is off), statistics with refresh, and "Clear history" with a confirmation ("Delete all calculation history?"). The slider text reads "30 days", not "30d".
- Bangs page: statistics with refresh (counts get thousands separators, the import date shows as UTC `YYYY-MM-DD HH:MM`), a "Refresh bang database" action (a failed download shows under the row) and the DuckDuckGo attribution note with its link.
- Clipboard manager: the page comes from the native gadget and answers statistics (total, formats by count, storage) and "Clear history".
- Stats and actions of a declared page are gadget messages whose names start with `settings_` (`settings_stats`, `settings_clear_history`, `settings_refresh`). The old names `stats`, `clear_history` and `refresh` are gone.

## Relations

- Relates to: [Document gadget settings declared in the manifest](01M7G8666ZTMXR44YCEHRPVHJV-document-gadget-settings-declared-in-the-manifest.md)
- Relates to: [Retake the Settings window screenshots for the native GPUI look](01M7G84WSETVTZX28BVPNMCQQS-retake-the-settings-window-screenshots-for-the-native-gpui-look.md)
