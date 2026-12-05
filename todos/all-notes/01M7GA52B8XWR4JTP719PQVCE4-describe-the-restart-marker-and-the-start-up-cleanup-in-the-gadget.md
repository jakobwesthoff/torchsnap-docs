---
title: "Describe the restart marker and the start-up cleanup in the gadget install docs"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Describe the restart marker and the start-up cleanup in the gadget install docs

Valid for the GPUI build, written on 2026-11-15 and corrected on 2026-12-05 against `docs/adr/0018` and `crates/torchsnap-install/`. Two things of the first version were wrong and are gone: the rewrite has no undo (ADR 0018, "The restart is deferred, and there is no undo"; `start/gadgets/installing.mdx` already says "A change that waits cannot be taken back" and tells users to install the old file again), and it keeps no `.<id>.torchsnap.prev` backups. What is left is a few facts to check or add. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-f10a-gadget-install-flow.md` (branch `rw-f10a`, not merged when written; a path on the Mac).

## What is true after the rewrite

- Restart to apply: **Restart now** writes a reopen marker (`<app data dir>/.reopen-gadget-settings`), then relaunches. The next start consumes the marker once and opens Settings on the Gadgets section. If the marker cannot be written, Torchsnap still restarts but Settings does not reopen (`GadgetInstaller::restart_to_apply` in `crates/torchsnap-install/src/lib.rs`, checked 2026-12-05).
- Start order: uninstall markers are processed first, before settings and gadget initialisation. A gadget uninstalled in the last session loses its `gadget-home/<id>/` tree and its `enabled.<id>` and `gadgets.<id>.*` settings before anything loads (ADR 0018, "Uninstall cleanup"; `archive_ops::process_uninstall_markers`). Then the reopen marker is read and the staging directory is swept (`StagingArea::sweep`). An uninstall followed by an install of the same id keeps the marker, so the restart deletes the old data and loads the new archive on empty data; a replace keeps the data. The page already words the two differently ("Reinstalls ... on restart").
- The install review groups permissions as before: Runs programs, Network, Files, Opens links, Clipboard, Own data. Programs carry the sentence "Each program runs outside the gadget's sandbox, with your rights." A rule's folder and variables are listed as written, and open arguments or values are tagged "Any arguments" and "Any value". Paths for other operating systems are set aside. This matches ADR 0021 and the page (`installing.mdx` line 51 has the sentence and both tags).
- Every entry point (picker, drop, Finder, command line, second launch) ends in one function. An input is a path or `file://` URL ending in `.torchsnap`. Relative paths resolve against the working directory of the launch. Anything else is ignored. The same file queued twice shows one review.
- The review window comes forward when the queue goes from empty to non-empty, not on every later change.

## Pages that change

All under `src/content/docs/start/gadgets/`:

- `installing.mdx`, "Apply changes with a restart": the text already says Torchsnap opens Settings on the Gadgets section after **Restart now**. Optionally add that a failed marker write still restarts without reopening Settings.
- `installing.mdx`, "Uninstall a gadget": already says the data and settings are deleted at the next start before any gadget loads. Nothing to add about undo.
- `installing.mdx`, review table ("Runs programs", "Any arguments", "Any value", "Own data"): compare against the GPUI review window row by row.
- Pages that explain opening a `.torchsnap` file (`installing.mdx` and `development/packaging.mdx`, "Finder or passing its path on the command line"): the note says they need no change. Verify only.

## Further facts (added 2026-11-15, from F3b and F8a)

- Dropping a `.torchsnap` file from Finder onto the install drop zone: while files are over the zone its border turns accent with the selection tint; a disabled zone neither highlights nor accepts; the handler receives the paths in order (`DropZone`, torchsnap commit `aefd83fb`, note `rw-f3b-component-set-and-focus-layout.md`). Not verified with a real Finder drag, only with simulated drop events. Check the "drop" wording of `installing.mdx` against a manual drag.
- Passing a file while Torchsnap already runs: only one Torchsnap runs per user and a second start hands its arguments to the running one (note `rw-f8a-single-instance.md`, torchsnap commits `4477e4be`, `f7adc607`; see the single-instance todo). File arguments reach the running instance as paths, relative ones resolved against the second process's directory, and arguments starting with `-` are not paths. This confirms the sentence "If Torchsnap is already running, the file is handed to the running app." in `installing.mdx` (line 34 on 2026-11-15).

## Gadgets that no longer load

A gadget in the gadgets directory that does not load (for example a manifest version that is no semantic version) shows an error banner on its row of the Gadgets page with an **Uninstall** button, when the file is `<gadgets directory>/<id>.torchsnap` (`crates/torchsnap-app/src/windows/settings/pages/gadgets.rs`, around line 313). The uninstall then behaves as any other: the row shows "Removed on restart" and the data goes at the next start. The earlier note's backup, "Removed on restart" with Undo and byte-for-byte restore do not exist (ADR 0018). Check that the Gadgets section of `start/settings.mdx` describes the banner.

## Relations

- Relates to: [Retake the Settings window screenshots for the native GPUI look](01M7G84WSETVTZX28BVPNMCQQS-retake-the-settings-window-screenshots-for-the-native-gpui-look.md)
