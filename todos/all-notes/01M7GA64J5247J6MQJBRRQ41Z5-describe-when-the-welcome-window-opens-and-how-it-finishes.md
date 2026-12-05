---
title: "Describe when the welcome window opens and how it finishes"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Describe when the welcome window opens and how it finishes

Valid for the GPUI build, written on 2026-11-15. The welcome state of the rewrite is settled: a revision number decides whether it opens, and only its last step finishes it. The installation page already says the welcome stays open until its last page, but not what happens on quitting early or when the welcome changes. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-small-welcome-state.md` (branch `rw-small`, not merged when written).

## What is true after the rewrite

- The welcome opens at startup while the setting `welcome.seenRevision` in `settings.json` is missing, malformed (not a non-negative whole number) or lower than the current revision, which is 1. A changed welcome is therefore shown again to everyone who saw an older one.
- The welcome finishes only from its last step: by pressing the launcher shortcut, or with the **Open the launcher** fallback. Finishing stores the answer for `updates.automaticChecks` and `welcome.seenRevision`.
- Quitting before that stores nothing, and the welcome returns at the next start. A reopened welcome starts over from the first step.
- While the last step shows, the launcher shortcut finishes the welcome instead of toggling the launcher. Going back from the last step restores the normal shortcut.
- With automatic checks on, the first check runs 60 seconds after finishing, so an update window does not appear as the launcher opens.
- The window cannot be closed before the last step. The state refuses the close until finishing began.

## Pages that change

- `src/content/docs/start/installation.mdx`, "First launch" (the paragraph "The welcome window stays open until its last page ..."): keep the existing claims, add that the window cannot be closed earlier, that quitting early brings it back at the next start, and that a changed welcome appears again after an update. The welcome sets the answer for automatic checks, so the sentence about the first check ("Updating") may gain "about a minute after the welcome finishes". Check it with the updater todo.
- `src/content/docs/start/settings.mdx`, General, row **Show Welcome**: no change needed unless the final behaviour differs. Check that a manually reopened welcome behaves the same.
- `src/content/docs/control-api/commands.mdx` (line 170 lists the welcome window as a window label): check whether the label stays.

## Screenshots to retake

The welcome window, first page and last page, in the GPUI look. These are the screenshots that the existing todo below plans. Take them from the GPUI build instead.

## Added on 2026-11-15 from the update schedule and the General page (batch 4)

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `rw-r8b-updating.md` (torchsnap branch `rw-r8b`, own branch only) and `rw-s3-settings-pages-general.md` (branch `rw-s3`, in `rw-f1-batch`). The first check after finishing the welcome is not started by the update schedule. The welcome window code calls `UpdateModel::check_if_due` after `FIRST_CHECK_DELAY` (60 s), so the 60 s claim above depends on that call being in the merged welcome package, check it there. Settings, General, "Show Welcome" reopens the welcome window and "Check for updates automatically" is off until the user answers, here or in Settings. The sentence under the switch says the request carries the IP address and nothing else.

## Relations

- Relates to: [Screenshots for updating and the welcome window](01M3A79BY72PDRSQTK5HBD4K77-screenshots-for-updating-and-the-welcome-window.md)
