---
title: "Describe the GPUI update window phase by phase"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Describe the GPUI update window phase by phase

Valid for the GPUI build, written on 2026-11-17. The update window is redrawn with one view per phase, new keys and a new snapshot for the control API. `src/content/docs/start/installation.mdx` ("Updating") describes the Tauri window. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/wu-update-window.md`. Checked against `crates/torchsnap-app/src/windows/update/{words.rs,mod.rs,tests.rs}` and `crates/torchsnap-core/src/updates/backend.rs` on `gpui-rewrite` (2299f1bb). The note's statement that Try Again always starts a new check is contradicted by the code and is replaced below.

## What users see

- The window is titled "Software Update", opens at 560x480 and shrinks to 460x360.
- One view per phase. The button names are the ones the code uses:
  - Idle: "Check for Updates", Close and Check Now.
  - Checking: "Checking for updates...", Close and a moving bar.
  - Up to date: "You're up to date" with the installed version, OK.
  - Available: "Torchsnap <version> is available", both versions, the notes of every release in between (newest first, with date), Skip This Version, Later, Install and Restart.
  - Unsupported: "Torchsnap <version> needs macOS <x>", with "This Mac cannot take the update. It needs macOS <x> or newer. The version you have keeps working." and OK.
  - Downloading: "Downloading Torchsnap <version>", a percent and a filled bar, or megabytes and a moving bar when the server sends no length. No buttons.
  - Installing: "Installing Torchsnap <version>" and "Torchsnap restarts as soon as the update is in place." No buttons.
  - Failed: a title that names the step ("The update check did not work", "The download did not work", "The update could not be verified", "The update could not be unpacked", "The update could not be installed", "The update is installed, but Torchsnap did not restart"), the reason in a box, Copy details, Close and Try Again.
- Try Again installs the offered update again after a failed download, verification, unpacking or install, and starts a new check after a failed check or a failed relaunch (after a failed relaunch the new app is already in place).
- Keys: Escape closes the window in every phase. Return presses the phase's last button (Check Now, Install and Restart, Download, Try Again, OK) while no button has focus, and the focused button when one has focus. Return does nothing while a check, download or install runs.
- Closing the window during a download or install does not cancel it. An offered update stays offered after Later or Escape, and the tray item reads "Update to X...". Tray "Check for Updates..." starts a check and opens the window.
- A copy that runs from a disk image or from an App Translocation path shows the reason in place of the gadget hint and offers Download, which opens the DMG page in the browser. Otherwise a pending gadget change count shows ("Restarting also applies 2 pending gadget changes.").
- Release notes are not selectable. "Copy release notes" copies every release as Markdown. Links open in the browser (http and https only).

## Control API

- `window.snapshot` for the update window returns `state`, `title`, `subtitle`, `choices`, `primary`, `releases` (the number of release notes shown) and `progress`. List it with the window's other snapshot objects in the control API page.

## Pages that change

- `start/installation.mdx`, "Updating": every button and sentence against the list above. Screenshots: see the update screenshots todo.

## Update window facts

Added 2026-11-24 from the batch-6 doc notes. A copy that runs from a read-only volume that is not a disk image (a network share) reads "Torchsnap runs from a read-only volume. Move it to Applications to update." The disk image keeps its own sentence.

Escape, Return and Tab keep working after a phase change, and focus returns to the window. Return presses the primary button of the new phase.

Release notes: only the first line of a wrapped link is the VoiceOver target. A link that takes focus scrolls its line into view when it is not fully visible. A link is clickable only with an http or https URL, and any other target leaves the text as plain text.

## Relations

- Relates to: [Describe the app's own updater in the installation docs](01M7G86Z67TFP2XTA1DTWTXC9R-describe-the-apps-own-updater-in-the-installation-docs.md)
