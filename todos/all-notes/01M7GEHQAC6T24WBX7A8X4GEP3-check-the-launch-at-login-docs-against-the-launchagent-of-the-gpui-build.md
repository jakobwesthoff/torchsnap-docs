---
title: "Check the launch at login docs against the LaunchAgent of the GPUI build"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Check the launch at login docs against the LaunchAgent of the GPUI build

Valid for the GPUI build, written on 2026-11-15. Launch at login keeps its format from the Tauri build, so users keep their setting. The docs need a check and, at most, a sentence. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-f8d-launch-at-login.md` (torchsnap branch `rw-f8d`, commit `9cc75f7e`, merged into `gpui-rewrite` via `rw-f1-batch`). Check against the merged code.

## What is true after the rewrite

- Launch at login is a LaunchAgent: `~/Library/LaunchAgents/Torchsnap.plist`, label `Torchsnap`, running the bundle's executable with `RunAtLoad`.
- File and format match the Tauri build's. Users who enabled it before the rewrite see the setting on, and turning it off in either build removes the same file. The executable path stays `Contents/MacOS/torchsnap` in `Torchsnap.app`, which is why the bundle layout keeps that name (torchsnap README and `docs/development.md`, "Bundle and release files").
- The setting counts as on whenever that plist exists, whatever executable it names.
- Turning it off when it is already off succeeds. Turning it on rewrites the plist.
- A binary that runs outside a bundle registers its own path, which suits only development.

## Pages that change

- `src/content/docs/start/settings.mdx`, General, row **Launch at login** ("Start Torchsnap automatically when you log in."): stays true. Optionally name the file for people who look for it.
- `src/content/docs/start/installation.mdx` (line 46, the `--zap` sentence about "the login item that starts Torchsnap when you log in"): stays true as the file name is unchanged. Verify against the cask's zap list in the homebrew tap, which is not part of this repository.
- `src/content/docs/start/installation.mdx`, "First launch": the welcome window offers launch at login. Check the welcome window text.

## Added on 2026-11-15 from the General page (batch 4)

Source note `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-s3-settings-pages-general.md` (torchsnap branch `rw-s3`, head `150587ee`, in `rw-f1-batch`, not yet on `gpui-rewrite`). The Launch at login switch reads its state from the system (the LaunchAgent `~/Library/LaunchAgents/Torchsnap.plist`), not from `settings.json`. The switch takes no input until the system answered. A change shows at once. If the system refuses it, the switch goes back and a red line says "Launch at login could not be changed: <reason>". If the state cannot be read, the switch starts off and stays usable. The docs say the setting lives in the system, so turning it off in System Settings shows in Torchsnap the next time the General page opens.
