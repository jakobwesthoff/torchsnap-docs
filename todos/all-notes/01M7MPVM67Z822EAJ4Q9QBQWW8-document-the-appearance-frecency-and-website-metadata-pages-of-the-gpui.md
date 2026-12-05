---
title: "Document the Appearance, Frecency and Website Metadata pages of the GPUI Settings window"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the Appearance, Frecency and Website Metadata pages of the GPUI Settings window

Valid for the GPUI build, written on 2026-11-17. The three pages under "Customization" in the GPUI Settings window replace the React ones. `src/content/docs/start/settings.mdx` describes Appearance with two mascot switches and a Theme row, describes Frecency, and has no section for Website Metadata. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `settings-pages-appearance.md`, `settings-pages-frecency.md`, `settings-pages-website-metadata.md`. Checked against `crates/torchsnap-app/src/windows/settings/pages/host_pages.rs` on `gpui-rewrite` (2299f1bb).

## Appearance

- One choice, "Show Snappy", with the options Off, Full and Sidekick. It replaces the switches "Show Snappy mascot" and "Snappy is only a Sidekick". The docs call the middle option Full, never center.
- The stored value is still the `mascotMode` string: Off is `off`, Full is `center`, Sidekick is `sidekick`. A `settings.json` from 0.16 needs no migration.
- "Let Snappy do Cosplay" (`randomMascots`) is greyed while Show Snappy is Off. Its description reads "Show a different Snappy each time the launcher opens".
- "Enable non family-friendly mascots" (`showNsfwMascots`) is greyed while Show Snappy is Off or Cosplay is off.
- A key missing from `settings.json` counts as its start value: Full, cosplay on, non family-friendly on.
- The page has no theme row. The theme follows the system (see the theme todo). Do not describe a theme setting.

## Frecency

- The switch "Enable frecency tracking" (`frecency.enabled`), a statistics block with a Refresh button, and "Clear history".
- Statistics: Total events, Unique items, one row per gadget with its event count (most events first, equal counts by gadget id), and Oldest event as a relative age: "today", "1 day ago", "N days ago" up to 29 days, then "1 month ago" and "N months ago" (a month is 30 days). A store without events shows no Oldest event row. The numbers load when the page opens, on Refresh and after a clear.
- Clear history is a "Clear" button that asks "Delete all frecency data?" on the button itself, then deletes every frecency event. A failure shows its reason under the row.
- The per-gadget rows are no longer indented.

## Website Metadata

- This page has no section in `settings.mdx` today and needs one. The page caches website favicons and metadata (title, description).
- A slider "Keep entries for" from 1 to 90 days in steps of 1 (`websiteMetadata.cacheTtlDays`, stored as an integer). The value reads "1 day", "30 days". The slider writes when a drag ends and on each arrow key step.
- Statistics with Refresh: Cached domains and Favicon storage. The size uses the largest unit it reaches (B, KB, MB, GB, 1024 based, one decimal from KB up).
- "Clear cache" asks "Delete the cached metadata and favicons?" on the button, then deletes every cached entry and favicon file. A failure shows its reason under the row.

## Pages that change

- `src/content/docs/start/settings.mdx`: the "Appearance" table (rows replaced by the three above; the Theme row is removed by the theme todo), the "Frecency" section, a new "Website Metadata" section, and the screenshots of the first two.
- The "Snappy the mascot" paragraph on sidekick mode (lines 60 to 63 on 2026-11-17) is checked against the Sidekick option.

## Relations

- Relates to: [Document the live mascot settings and the mascot info easter egg](01M7GKKGX4ZRZYGK9HQHPGCKJ2-document-the-live-mascot-settings-and-the-mascot-info-easter-egg.md)
- Relates to: [Document the GPUI Settings window shell and General page](01M7GKKGPKZF81YB0NHQH00SDQ-document-the-gpui-settings-window-shell-and-general-page.md)
