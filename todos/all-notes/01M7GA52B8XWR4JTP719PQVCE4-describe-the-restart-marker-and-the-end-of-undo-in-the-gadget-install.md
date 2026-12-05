---
title: "Describe the restart marker and the end of undo in the gadget install docs"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Describe the restart marker and the end of undo in the gadget install docs

Valid for the GPUI build, written on 2026-11-15. The core part of the gadget install flow (F10a) keeps install, replace, undo and uninstall as they behave in the Tauri app, so the install docs stay mostly true. Three facts need a check or a sentence. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-f10a-gadget-install-flow.md` (branch `rw-f10a`, not merged when written).

## What is true after the rewrite

- Restart to apply: **Restart now** writes a reopen marker, then relaunches. The next start consumes the marker once and opens Settings on the Gadgets section. If the marker cannot be written, Torchsnap still restarts but Settings does not reopen.
- Start order: uninstall markers are processed first, before settings and gadget initialisation. A gadget uninstalled in the last session loses its `gadget-home/<id>/` tree and its `enabled.<id>` and `gadgets.<id>.*` settings before anything loads. Then the reopen marker is read, stale `.<id>.torchsnap.prev` backups are deleted and the staging directory is swept.
- Undo works only until the restart. After it, the archive on disk is the one that runs and the backup of the replaced version is gone.
- The install review groups permissions as before: Runs programs, Network, Files, Opens links, Clipboard, Own data. Programs carry the sentence "Each program runs outside the gadget's sandbox, with your rights." A rule's folder and variables are listed as written, and open arguments or values are tagged "Any arguments" and "Any value". Paths for other operating systems are set aside. This matches ADR 0066 and the current page.
- Every entry point (picker, drop, Finder, command line, second launch) ends in one function. An input is a path or `file://` URL ending in `.torchsnap`. Relative paths resolve against the working directory of the launch. Anything else is ignored. The same file queued twice shows one review.
- The review window comes forward when the queue goes from empty to non-empty, not on every later change.

## Pages that change

All under `src/content/docs/start/gadgets/`:

- `installing.mdx`, "Apply changes with a restart": the text already says Torchsnap opens Settings on the Gadgets section after **Restart now**. Check that it stays true. Optionally add that a failed marker write still restarts without reopening Settings.
- `installing.mdx`, "Uninstall a gadget" and the Undo sentences: add that Undo works only until the restart, and that the uninstall deletes the gadget's data and settings at the next start before any gadget loads (the page already says so for data and settings).
- `installing.mdx`, review table ("Runs programs", "Any arguments", "Any value", "Own data"): compare against the GPUI review window row by row.
- Pages that explain opening a `.torchsnap` file (`installing.mdx` and `development/packaging.mdx`, "Finder or passing its path on the command line"): the note says they need no change. Verify only.

## Screenshots to retake

The install review, the pending-changes list (`settings-gadgets-pending`) and the restart bar (`settings-gadgets-restart-bar`) in light and dark, in the native look. See the todo on the Settings window screenshots.

## Further facts (added 2026-11-15, from F3b and F8a)

- Dropping a `.torchsnap` file from Finder onto the install drop zone: while files are over the zone its border turns accent with the selection tint; a disabled zone neither highlights nor accepts; the handler receives the paths in order (`DropZone`, torchsnap commit `2c05ddb8`, note `rw-f3b-component-set-and-focus-layout.md`). Not verified with a real Finder drag, only with simulated drop events. Check the "drop" wording of `installing.mdx` against a manual drag.
- Passing a file while Torchsnap already runs: only one Torchsnap runs per user and a second start hands its arguments to the running one (note `rw-f8a-single-instance.md`, torchsnap commits `f86159b8`, `af414969`; see the single-instance todo). File arguments reach the running instance as paths, relative ones resolved against the second process's directory, and arguments starting with `-` are not paths. This confirms the sentence "If Torchsnap is already running, the file is handed to the running app." in `installing.mdx` (line 34 on 2026-11-15).

## Added on 2026-11-17 from the restart bar note (batch 5)

Source note `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-s6-restart-bar.md`. Start-up cleanup that `installing.mdx` can state: before the gadget host starts, each launch finishes the uninstalls of the last session (the gadget's data folder and its `enabled.<id>` and `gadgets.<id>.*` settings are removed), deletes replace backups, so undo works only until the restart, and clears the staging folder of copies made for reviews. A step that fails is logged and does not stop the others. The restart bar and the failure banner are in the todo `Document the GPUI Gadgets settings page and its changes that wait for a restart`.

## Gadgets that no longer load

Added 2026-11-24 from the batch-6 doc notes, for gadget API 0.11.

- A gadget in the gadgets directory that does not load (for example a manifest version that is no semantic version) shows an error banner on the Gadgets page with an Uninstall button, when the file is `<gadgets directory>/<id>.torchsnap`.
- Uninstall keeps the archive as a backup until the restart. The gadget's data and settings are deleted at the next start. The page shows a row "Removed on restart" with Undo, and Undo restores the archive byte for byte and keeps the data.
- Installing a new version over such a gadget keeps its data and keeps the old archive as backup until the restart.
- Start-up cleanup at each launch: the uninstalls of the last session are finished before the gadget host starts, replace backups are deleted, and the staging folder of copies made for reviews is cleared. A step that fails is logged and does not stop the others.

## Relations

- Relates to: [Retake the Settings window screenshots for the native GPUI look](01M7G84WSETVTZX28BVPNMCQQS-retake-the-settings-window-screenshots-for-the-native-gpui-look.md)
