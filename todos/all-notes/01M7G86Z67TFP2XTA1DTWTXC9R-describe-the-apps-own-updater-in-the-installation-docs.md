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
