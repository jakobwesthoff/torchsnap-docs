---
title: "Document the gadget install review window and the ways a gadget file reaches it"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the gadget install review window and the ways a gadget file reaches it

Valid for the GPUI build, written on 2026-11-17. The GPUI Settings window has its own install review (a modal) and four ways to start an install. `src/content/docs/start/gadgets/installing.mdx` describes the React review and its screenshots `install-review` and `install-review-replace`. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-s6-install-review.md`. Texts checked against `crates/torchsnap-app/src/windows/settings/install/{review,modal,bars}.rs` on `gpui-rewrite` (2299f1bb).

## Ways in

- Four ways put an archive into the install queue: the file picker and the drop zone on the Gadgets page ("Drop a .torchsnap file here, or" with a picker button), a `.torchsnap` file opened from Finder, and a launch with a file argument (first launch, or a second one while Torchsnap runs).
- The queue shows one review at a time, in arrival order. A request that arrives while none waits brings an open Settings window to the Gadgets page.
- A drop or pick that holds any file other than `.torchsnap` is rejected as a whole, with the banner "Only .torchsnap files can be installed as gadgets." and nothing queued. The picker cannot filter by extension, so the check runs after the choice. Files from Finder or the command line that are no archive are ignored and logged.

## The review

- A modal over the Settings window. Its title is "Reading gadget" while the file is copied, "This file can't be installed" with the reason for a broken archive, "<Name> can't be installed" with the reason and the technical detail for a refused gadget, and "Install <Name>?" or "Replace <Name>?" for a gadget that can go in.
- Failed and refused reviews offer "Copy details" and only Dismiss. Escape and Cancel drop the request without installing.
- It lists name, version, id, description, the path of the file and, when macOS recorded it, where the file was downloaded from and with which app. The origin of a file that arrives through the system intake is shown as "opened by the system", since the intake cannot tell Finder from the command line.
- Permissions are grouped as Runs programs, Network, Files, Opens links, Clipboard and Own data. Groups that reach beyond the gadget's own data carry "Broad access". Command rules show the folder and the variables as written, with the tags "Any arguments" and "Any value" where the rule leaves a value to the gadget. Entries that only apply to another operating system are set aside and not drawn yet.
- A replace says what it does: "Updates version A to B", "Reinstalls version B" or "Replaces version A with B", each with "Its data and settings are kept.", and for an older version a warning that the newer one may have changed data. A line "Adds: ... Drops: ..." summarises changed permissions, and entries carry "New" or "Removed".
- Confirming installs into `gadgets/<id>.torchsnap`. The gadget loads after the next start; until then the Gadgets page shows "Installs on restart" or the matching text and offers Undo.

## Pages that change

- `installing.mdx`: the review table, the ways in, the rejection banner. Compare the existing sentences row by row with the texts above.
- `development/packaging.mdx`, "Finder or passing its path on the command line": check it against the list of ways in.
- Screenshots `install-review` and `install-review-replace`: see the title bar screenshot todo.

## Open edges

- The note lists open checks without a running app: a real Finder drop, "Open With" of a `.torchsnap` file, a second launch with an archive argument and Restart now from an installed app. Do not claim them as tried.

## Relations

- Relates to: [Describe the restart marker and the end of undo in the gadget install docs](01M7GA52B8XWR4JTP719PQVCE4-describe-the-restart-marker-and-the-end-of-undo-in-the-gadget-install.md)
