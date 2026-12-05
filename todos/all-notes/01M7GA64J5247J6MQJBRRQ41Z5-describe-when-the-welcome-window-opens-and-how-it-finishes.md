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

## Added on 2026-11-17 from the welcome window note (batch 5)

Source note `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/welcome-window.md`. Checked against `crates/torchsnap-app/src/windows/welcome/{mod,pages}.rs` and its tests on `gpui-rewrite` (2299f1bb). What users see and what `installation.mdx` ("First launch") can say:

- The welcome opens at start when the stored revision (`welcome.seenRevision`) is lower than 1. A missing or malformed value counts as never seen. Settings, General, "Show Welcome" opens it again. On an open window it only brings it forward.
- Four pages: Welcome (a still picture of the launcher with Snappy on it, a heading, one paragraph), Your shortcut (the recorder from Settings with its problem note), Startup and updates (two switches), You're set.
- The forward button sits centred below the content and names the next page: "Choose your shortcut", "Next: Startup and updates", "Next: Try it". The last page has none. A back arrow sits top left from page 2 on. Four dots show the page.
- Every page fades in over 280 ms and starts 6 points low. With Reduce Motion on, pages appear in place at once.
- Page 3: "Launch at login" shows the state of the login item and changes it at once. The switch is disabled until the login item answered, and a login item that refuses puts the switch back to its real state. "Check for updates automatically" starts on for someone never asked and shows a stored answer otherwise. The text says that once a day Torchsnap asks torchsnap.app for the newest version and that the request carries the IP address and nothing else about the user, then "Both can be changed later in Settings."
- Page 3 stores nothing. Reaching page 4 hands the update answer to the welcome state, and going back withdraws it.
- Page 4 shows Snappy, "Press [shortcut keys] now to open the launcher." and a small "Open the launcher" button. Pressing the launcher shortcut on this page, or the button, finishes the welcome: it stores `updates.automaticChecks` and `welcome.seenRevision`, closes the window, shows the launcher and, with checks on, lets the first automatic update check run 60 seconds later. The shortcut press is consumed and does not toggle the launcher a second time.
- The window cannot be closed before it finished: the close button is disabled and Cmd+W does nothing, on every page including the last. Quitting stores nothing, so the welcome returns at the next start.
- Size 640x520, minimum 560x480. Tab and Shift+Tab walk the buttons and switches.
- Differences the docs may mention: the shortcut keys on page 4 are drawn at normal size, and the picture on page 1 shows two results and no footer so the page fits the minimum height.

## Welcome window facts

Added 2026-11-24 from the batch-6 doc notes. On the third page, a red line "Launch at login could not be changed: <reason>" appears below the launch-at-login row when macOS refuses the change. The switch goes back to its earlier state, and the line goes with the next change of the switch.

The last page shows either "Press <shortcut> now to open the launcher." (the shortcut is stored and works), or, when the launcher shortcut has a problem or none is set, the same sentence the shortcut page shows for that problem, a button "Go back to choose another shortcut" (which leads to the shortcut page with focus on the recorder's Change button), and the "Open the launcher" link. The last page's heading is announced as a heading that Tab skips, so Tab reaches the buttons and a second Return does not finish the welcome. The last page is headed "Almost set" while the launcher shortcut has a problem or none is set, and "You're set" otherwise.

When the control with keyboard focus goes away in the welcome or the developer console, focus returns to the window. After a new combination is recorded on the shortcut page, a problem sentence of the earlier combination can stay until the system has registered the new one and reported.

## Relations

- Relates to: [Screenshots for updating and the welcome window](01M3A79BY72PDRSQTK5HBD4K77-screenshots-for-updating-and-the-welcome-window.md)
