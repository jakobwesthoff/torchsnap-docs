---
title: "Describe what the update window leaves out: signing, slow downloads and the feed override"
kind: docs
component: docs
status: needs-discussion
origin: discussion
tags: [gpui-rewrite]
---
# Describe what the update window leaves out: signing, slow downloads and the feed override

`start/installation.mdx` ("Updating") describes the update window phase by phase since 2026-12-03: checking, the offer with its buttons and release notes, downloading, installing, the six failure titles with **Copy details** and **Try Again**, the needs-newer-macOS case, the five reasons a copy cannot update itself, the daily check and the launcher that opens once after the restart. What is left are the facts below. They come from the notes `rw-updater-updating.md`, `rw-r8b-updating.md`, `rw-sec-updater-hardening.md` and `R8a-update-state-machine.md` of 2026-11-15 and were not read in the code again, except the marker that shows the launcher. Check each against the merged code (`crates/torchsnap-updates/`) before it goes on the page. Whether they belong on a user page is Jakob's choice.

Checked against the code on 2026-12-05 (`crates/torchsnap-updates/src/`): the 512 MiB limit (`engine.rs`, `MAX_UPDATE_ARCHIVE_BYTES`), the 4 KiB/s floor after 120 s (`download.rs`), the 10 s start delay, 15 minute scheduler tick and 24 h interval with `TORCHSNAP_UPDATE_INTERVAL` (`schedule.rs`), `TORCHSNAP_UPDATE_FEED` (`engine.rs`), the three settings keys (`state.rs`) and the error texts of `backend.rs` match the list below. The download error also has a form without a host ("Torchsnap could not download the update. Check the internet connection and try again later."). Not yet checked: the archive layout rules, the designated requirement rule and the prerelease statement (no code in the crate mentions prereleases, so the feed alone decides).

- An update installs only when its signature verifies with the release key and was made for exactly the version the feed announces. The feed is `https://torchsnap.app/updates/latest.json`, the archive is `Torchsnap.app.tar.gz`.
- An update installs only when its code signature satisfies the running app's designated requirement (same bundle id, same signing team). An app signed ad hoc (signing identity `-`, the default without a Developer ID) or unsigned cannot update itself, since its requirement names one exact build. Say so where the docs explain self-update and builds you make yourself.
- Before anything installed is touched, the update is downloaded (at most 512 MiB), verified, unpacked into a staging folder on the app's volume and its code signature checked (`codesign --verify --deep --strict`). A failure leaves the installed app as it was.
- The archive may hold only plain files and folders under one `Name.app` folder. Symlinks, `..`, absolute paths or a second top folder fail the update with "The downloaded update could not be verified, so it was not installed."
- A download that averages under 4 KiB/s after two minutes fails with "the download is slower than 4096 bytes per second". Retrying later is the remedy. There is no cancel button.
- Error texts of the window, verbatim: "Torchsnap could not get update information from torchsnap.app. Check the internet connection and try again later." / "The update information on torchsnap.app is incomplete. Try again later." / "Torchsnap could not download the update from <host>. Check the internet connection and try again later." / "Torchsnap could not replace itself: <detail>" / "Torchsnap could not prepare the update: <detail>" / "The update is installed, but Torchsnap could not restart itself. Open Torchsnap again to use the new version." Compare with the final window text before copying any of them.
- Automatic checks run 10 s after start, then the clock is read every 15 minutes. A check runs when the last successful one is older than 24 h (a failed one waits an hour). The page says "once a day". `TORCHSNAP_UPDATE_INTERVAL` (seconds) changes the 24 h. `TORCHSNAP_UPDATE_FEED` replaces the feed URL and accepts only https. Both are testing aids and need a mention only if the docs list environment variables.
- A manual check opens the update window and reports every outcome. An automatic check opens it only for an update that was not skipped. Failures of automatic checks only log. **Later** keeps the offer in memory and nothing survives a restart, so after a restart the offer comes back through the next check. **Skip This Version** stores the version.
- Settings keys: `updates.automatic_checks` (only an explicit true enables automatic checks), `updates.last_check` (Unix seconds of the last successful check) and `updates.skipped_version`.
- Whether prereleases are still never offered: the page says so, from the 0.16 text. Verify.
