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

## Updater facts from the implementation (added 2026-11-15)

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-updater-updating.md` (branch `rw-updater`, torchsnap commits `b2f3651a..HEAD` of that branch, ADR 0079 and ADR 0089) and `rw-r7-bundle-installer.md` (branch `rw-r7`, commit `8a82e7bd`). Both merged into torchsnap `gpui-rewrite`. Status of both notes was "rough"; re-check against the merged code.

Same feed, same key, same archive:

- Feed `https://torchsnap.app/updates/latest.json`, minisign key `98AE138837DF1AC`, archive `Torchsnap.app.tar.gz` with a `version:<x>` trusted comment. Installed 0.16.x apps and the GPUI app read the same release, which answers the open edge on updating 0.16.x directly: no manual step. The docs may stop naming `tauri-plugin-updater` where they do.
- An update installs only when its signature verifies with the release key and was made for exactly the version the feed announces.
- `TORCHSNAP_UPDATE_FEED` still replaces the feed URL in every build; only https is accepted.

What the user sees:

- Before anything installed is touched, the update is downloaded (at most 512 MiB), verified, unpacked into a staging folder on the app's volume and its code signature checked (`codesign --verify --deep --strict`). A failure leaves the installed app as it was.
- The archive may hold only plain files and folders under one `Name.app` folder. Symlinks, `..`, absolute paths or a second top folder fail the update with "The downloaded update could not be verified, so it was not installed." The 0.16 plugin unpacked without these checks.
- A release that needs a newer macOS than the Mac runs (feed field `min_macos`) is reported as "needs macOS X" and never offered for install.
- A copy running from the mounted disk image, from an App Translocation path or outside an app bundle cannot update itself and the window offers the download (texts as in 0.16.0, plus "Torchsnap is not running from an app bundle and cannot update itself. Download the new version instead.").
- Installing replaces `Torchsnap.app` in place. When the app's folder is not writable by the user (an app in `/Applications` installed by another account), macOS asks for an administrator password; the dialog names `osascript`, as in 0.15 and 0.16. Cancelling leaves the app untouched and the window says no password was given.
- If an install fails part way and the previous version could not be put back, it is kept as `Torchsnap (previous version).app` next to the app, else in the home folder, else in the update's staging folder, and the window names the place. Nothing is kept after a successful install.
- After the install Torchsnap quits and starts again. A helper waits up to 30 s for the old process to exit, then runs `open <bundle>`.
- Error texts, verbatim: "Torchsnap could not get update information from torchsnap.app. Check the internet connection and try again later." / "The update information on torchsnap.app is incomplete. Try again later." / "Torchsnap could not download the update from <host>. Check the internet connection and try again later." / "Installing the update needs an administrator password, and none was given." / "Torchsnap could not replace itself: <detail>" (plus "The previous version is kept at <path>." when the old app could not be put back) / "Torchsnap could not prepare the update: <detail>" / "The update is installed, but Torchsnap could not restart itself. Open Torchsnap again to use the new version." The last three are new. The window wording is owned by the update window package, so compare with the final window text before copying any of this.
- Untested until the release rehearsal (R11 in the experiment plan): the real administrator prompt and the relaunch. The prompt is checked by hand only.

Developer docs (torchsnap README "Releasing" and `docs/development.md`): the public key now lives in `packaging/updater/pubkey.txt` (a tool test keeps it equal to `tauri.conf.json` while that exists). Local update rehearsals need a build with the core feature `test-update-trust`, which trusts `TORCHSNAP_UPDATE_PUBKEY` and an http feed on 127.0.0.1. Release builds never have it (ADR 0089).

## Added on 2026-11-15 from the updater follow-up packages (batch 4)

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-r8b-updating.md` (torchsnap branch `rw-r8b`, head `3f35ab4a`, own branch only, not yet in `rw-f1-batch`), `rw-sec-updater-hardening.md` (branch `rw-sec`, head `76537ae0`, merged into `gpui-rewrite`) and `rw-sec2-root-install-checks.md` (branch `rw-sec2`, head `92914a83`, in `rw-f1-batch`, not yet on `gpui-rewrite`). Check each against the merged code and ADRs 0079, 0080 and 0089.

Installation page ("Updating") and its troubleshooting:

- After an update the new version starts and shows the launcher once. The marker `.show-launcher-after-update` in the app data directory is removed at start whether or not the launcher shows, so a stale marker cannot pop it up on every start. Say it once, in the update chapter.
- Automatic checks run 10 s after start, then the clock is read every 15 minutes. A check runs when the last successful one is older than 24 h (a failed one waits an hour). `TORCHSNAP_UPDATE_INTERVAL` (seconds) changes the 24 h. Checks only run after the user answered yes (Welcome or Settings, `updates.automaticChecks`).
- An update installs only when its code signature satisfies the running app's designated requirement (same bundle id, same signing team). An app signed ad hoc (the signing identity `-`, the default without a Developer ID) or unsigned cannot update itself, since its requirement names one exact build. Say so where the docs explain self-update and unsigned or ad-hoc builds.
- Installing into a folder the user cannot write (non-admin account, `/Applications` owned by another account): the password prompt still appears once. Afterwards root installs a copy it made and checked itself, and the installed app gets the owner and group of the app it replaces. Nothing changes in what the user sees on success.
- The administrator install installs only the version the update window offered. If another release takes its place while the password prompt is open, the install fails and the installed app stays.
- If an install fails so that neither the new nor the old app is in place, the previous version is at `<Name> (previous version).app` next to the app, or in a hidden `.torchsnap-update.XXXXXX` folder next to it, which the error names. The troubleshooting section names both places.
- A run that was killed (power loss, force quit of the prompt) can leave a hidden `.torchsnap-update.XXXXXX` folder next to the app, readable only by root. The next privileged update removes it. The troubleshooting section can say it is safe to delete with administrator rights.
- An update download that averages under 4 KiB/s after two minutes fails with "the download is slower than 4096 bytes per second". Retrying later is the remedy. There is still no cancel button.
- If the feed override `TORCHSNAP_UPDATE_FEED` is not an https URL, the app still starts and the update window reports an incomplete feed.

Maintainer-facing facts (release rehearsals, `verify-update`, archive limits) are in the torchsnap README, "Releasing", and in the module documentation of `crates/torchsnap-core/src/updates/`. The control commands `update.check`, `update.install` and `update.status` are in the control API todo.

## Relations

- Relates to: [Screenshots for updating and the welcome window](01M3A79BY72PDRSQTK5HBD4K77-screenshots-for-updating-and-the-welcome-window.md)
