---
title: "Update the app launcher and system preferences docs for the new discovery"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Update the app launcher and system preferences docs for the new discovery

Valid for the GPUI build, written on 2026-11-15. The GPUI platform crate rediscovers applications and System Settings panes with new code and adds failure handling the docs do not describe. Several existing claims need a check against it. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-f8e-discovery.md` (torchsnap branch `rw-f8e`, commits `5dcd96e7` "Discover installed applications through Spotlight", `250ef314` "Discover system settings panes from ExtensionKit bundles", `84c4a6fd` "Read the OS version and locale from NSProcessInfo and NSLocale"; merged into `gpui-rewrite` via `rw-f1-batch`). Check against the merged code.

## What is true after the rewrite

Applications:

- The app list comes from Spotlight (`mdfind` for application bundles) plus each bundle's `Info.plist`. Apps must be indexed by Spotlight to appear. Menu bar and background apps are listed. Helpers and login items inside another app are not. An app in a folder named `Applications` inside another app (Xcode's Instruments) is.
- A Spotlight run longer than 30 seconds fails and is killed. A run that finds no app at all is an error, so the launcher keeps its old list and icons instead of wiping them. If Spotlight is off or its index is rebuilding, the app list stays as it was.

Settings panes:

- Found in `/System/Library/ExtensionKit/Extensions`, only panes that allow the `x-apple.systempreferences:` URL scheme. Names follow the system language (first subtag of the preferred language), then English, then the plain `Info.plist` names, then the file name.

For platform authors (torchsnap `docs/development.md`, "Platform services"): `SettingsPane` carries `id`, `name`, `url` and the `.appex` `bundle` path, icons come from `Icons::file_icon_png`. `SystemInfo::os_version` returns `(major, minor, patch)`; `locale` is the first entry of the macOS preferred languages as a BCP 47 tag.

## Pages that change

Checked on 2026-12-05 against `crates/torchsnap-platform/src/macos/app_discovery.rs` and `settings_discovery.rs` and against the pages. `start/gadgets/app-launcher.mdx` ("Technical details") already names Spotlight, the helper and nested-app rule and menu bar apps, and has the **Rescan now** button. The macOS code confirms the 30 second `mdfind` limit and the error on an empty result (`MDFIND_TIMEOUT`, module comment). What is left:

- `app-launcher.mdx`: add that Spotlight must have indexed an app for it to appear, and that a failed or empty Spotlight run keeps the old list and icons. Correct the sentence "Only bundles under an `/Applications/` directory are included, covering `/Applications/`, `/System/Applications/`, and `~/Applications/`": the code admits a path that contains `/Applications/` (app_discovery.rs, around line 98 to 104), which also covers `/System/Library/CoreServices/Applications/` (Keychain Access). Verify the background refresh every five minutes (the builtin-gadgets README says 5 minutes), the display-name order `CFBundleDisplayName`, `CFBundleName`, file name, and the `NSWorkspace.iconForFile()` icons (`crates/torchsnap-platform/src/macos/icons.rs` confirms the icon call).
- `system-preferences.mdx`, macOS tab: add the language order of the names (first subtag of the preferred language, then English, then the plain `Info.plist` names, then the file name; read from `InfoPlist.loctable`, `settings_discovery.rs`). The `allowsXAppleSystemPreferencesURLScheme` and URL claims hold. The page says the name is read from "the bundle's localized `Info.plist`".
- Pane names follow the system language, so check which language the screenshots of both pages show.

