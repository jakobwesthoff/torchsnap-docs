---
title: "Describe the app's own updater in the installation docs"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# Describe the app's own updater in the installation docs

Valid for the GPUI build, written on 2026-11-15. The Tauri updater goes away with Tauri. The rewrite has its own update client in its own module and its own update window, reading the same feed with the same signing key. The user-facing flow should stay the same at parity, but the docs must be checked claim by claim against the new window and client. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

## Decisions this rests on

- 2026-11-15, Jakob (19:25): own updater module on the existing feed and key, "as you propose it". 19:34: confirmed after the Sparkle check, Sparkle only as a later option behind the updater seam.
- 2026-11-15, Jakob (19:18): users on 0.16.x are updated automatically, and keeping the infrastructure is preferred. If it had cost large duplicated code, a cleaner library plus a changelog note for a manual reinstall would have been accepted. The own-module decision keeps the feed.

## What is true after the rewrite

- The feed URL `https://torchsnap.app/updates/latest.json` and the key stay. ADR 0053 stays valid for the feed. The docs claim about the URL, the daily check and the request carrying only the IP address needs no change unless the client behaves differently. Verify.
- The update window is drawn by the new app and has a native title bar.
- The update archive format is whatever the new client expects. If a release changes it, the page about reinstalling by hand needs a sentence.

## Update behaviour settled by the core implementation

From the R8a note, `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/R8a-update-state-machine.md` (the update state machine of the core, written 2026-11-15, not merged then). Check each point against the merged code.

- Settings keys are unchanged from 0.16.x: `updates.automaticChecks` (only an explicit true enables automatic checks), `updates.lastCheck` (Unix seconds of the last successful check) and `updates.skippedVersion`. A profile moves between both generations.
- Automatic checks: the first one runs 10 seconds after start. Then the app asks every 15 minutes whether one is due. One is due 24 hours after the last success, with a one hour retry floor after a failure within the same process. A last check in the future counts as due. The environment variable `TORCHSNAP_UPDATE_INTERVAL` (seconds) overrides the 24 hours. The docs say "once a day", which stays true. The variable is a testing aid and needs a mention only if the docs list environment variables.
- A manual check opens the update window and reports every outcome, including "up to date", errors and a skipped version. An automatic check opens it only for an update that was not skipped. Failures of automatic checks only log.
- **Later** keeps the offer in memory, and the tray reads "Update to X...". Nothing survives a restart, so after a restart the offer comes back through the next check. **Skip This Version** stores the version.
- Install: downloading with progress about every percent, then installing (verify and swap), then a marker file `.show-launcher-after-update` is written and the relaunch arranged. The next start takes the marker once and shows the launcher. The docs do not say today that the launcher opens after an update. Add it.
- A copy that cannot replace itself (disk image, translocation, outside a bundle) gets the download link instead of the install button. The existing paragraph on this case should stay true. Check its wording against the window.
- New outcome: a release that needs a newer macOS than this Mac runs is shown to manual checks as its own phase and is never offered for install. See the todo on the minimum macOS version.

## Pages that change

- `src/content/docs/start/installation.mdx`, section "Updating": re-verify every button and sentence (**Install and Restart**, **Later**, **Skip This Version**, the menu item "Update to version...", the administrator password prompt, the DMG and translocation case, the note "Updating from 0.11 or earlier"). Add a note for 0.16.x users only if a manual step is needed.
- `src/content/docs/start/settings.mdx`, General: the rows **Check for updates automatically**, **Check for Updates** and **Show Welcome**.
- The update window screenshots planned by the existing todo below, taken from the new window.

## Facts to verify before writing

- torchsnap: the updater module and its update window, its use of `latest.json`, the verification of the signature, the replacement of the app bundle and the restart.
- Whether prereleases are still never offered.

## Open edges

- Whether a 0.16.x install can update straight to the first GPUI release (the plan is that it does, through the feed). If a step turns out manual, it goes into "Updating" and the changelog.

## Relations

- Relates to: [Screenshots for updating and the welcome window](01M3A79BY72PDRSQTK5HBD4K77-screenshots-for-updating-and-the-welcome-window.md)
