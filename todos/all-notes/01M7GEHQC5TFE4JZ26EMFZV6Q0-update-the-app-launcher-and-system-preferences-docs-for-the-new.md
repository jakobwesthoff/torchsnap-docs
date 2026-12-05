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

- `src/content/docs/start/gadgets/app-launcher.mdx`, "How it works" and the macOS tab of "Technical details" (lines 20 to 45 on 2026-11-15): add the Spotlight requirement and the keep-the-old-list behaviour. Verify these existing claims, which the note does not confirm: that only bundles under an `/Applications/` directory are included (`/Applications/`, `/System/Applications/`, `~/Applications/`), the background refresh every five minutes, the display-name order `CFBundleDisplayName`, `CFBundleName`, file name, and the icon call `NSWorkspace.iconForFile()`. The note says the rewrite uses Spotlight plus `Info.plist` and a settings-pane icon call through `Icons::file_icon_png`.
- `src/content/docs/start/gadgets/system-preferences.mdx`, macOS tab (lines 18 to 45): add the language order of the names and keep the `allowsXAppleSystemPreferencesURLScheme` and URL claims only if the code still does so.
- Pane names follow the system language, so check which language the screenshots of both pages show.
