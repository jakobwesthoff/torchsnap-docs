---
title: "Document the window commands, window screenshots and test instances of the GPUI control API"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the window commands, window screenshots and test instances of the GPUI control API

Valid for the GPUI build, written on 2026-11-15. The GPUI build adds window commands and fields to the control API, and the Tauri build answers none of them. `src/content/docs/control-api/commands.mdx` and `control-api/index.mdx` list the old commands only. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `control-api-windows.md`, `control-api-snapshot.md` (torchsnap branch `rw-f9a`, head `b15bcbfe`, in `rw-f1-batch`, not yet on `gpui-rewrite`) and `rw-r8b-updating.md` (branch `rw-r8b`, own branch only). Verify each fact against the merged code before writing.

## What is true after the rewrite

Window commands:

- `window.open {id, params?}`, `window.close {id}`, `window.snapshot {id}` and `window.screenshot {id, path}`. `id` is a label from `windows` (`main`, `settings`, `devtools`, `update`, `welcome`) or the lower-case name (`launcher`, `console`). `params` is only read for `settings`: `{"section": "<id>"}`.
- `window.close` answers `{"closed": bool}`. A window that is not open counts as closed. Closing `main` through it does not keep the query, unlike `hide`.
- `snapshot` and `window.snapshot {id: "main"}` read the same function (the launcher's `WindowSpec::snapshot_in_window`), so they cannot differ. With no launcher window `snapshot` answers the state the next show starts from (the kept query, nothing else), and `window.snapshot` answers `-1` "not open". Other windows define their own snapshot object. The Settings snapshot is `{ "section": <id>, "sections": [<ids in sidebar order>] }`. List each window's object with the window's docs.
- `window.screenshot {id, path}` writes a PNG of the open window from GPUI's own renderer after drawing it once more. It is not a screen capture, so a covered window or a locked screen does not matter. `path` must be absolute.
- It works only in a build with the Cargo feature `window-screenshot` (GPUI `test-support`), built with `cargo build -p torchsnap-app --features window-screenshot`. Any other build, every release included, answers `-1` naming the feature. The docs' screenshots come from that build. `tests/architecture.rs` checks that no default feature or normal dependency enables it and that only `test-control` builds with it.

Changed fields and listings:

- `status` gains `shownCount` (launcher shows since the app started). `ready` is `false` until the launcher window is registered. Until then `show`, `hide`, `toggle`, `dismiss`, `query` and `snapshot` fail with `-1` ("the launcher is not ready yet").
- The launcher is listed in `windows` only while it is shown. Every title is empty.
- `info.gitHash` is the short hash of the checkout the binary was built from, also in a debug build.
- The update commands `update.check`, `update.install` and `update.status` answer `{"state": ...}` with fields per phase (idle, checking, upToDate, available, unsupported, downloading, installing, failed). `update.check` and `update.install` answer the phase at the moment they started the work, so poll `update.status`.
- The Tauri build answers none of the `window.*` methods and has no `shownCount`.

Test instances (script and test authors):

- `TORCHSNAP_PROFILE_DIR=<absolute dir>` puts config, data and cache of the instance below that directory. The control and single-instance sockets go to `/tmp/torchsnap-<uid>-<hash>/` because of the 104 byte limit.
- `TORCHSNAP_TEST_INSTANCE=1` turns the control channel on, registers no global shortcut and is refused without a profile. Seed `welcome.seenRevision` and `updates.automaticChecks: false` in `<profile>/data/app.torchsnap/settings.json` to keep the instance quiet.
- Socket takeover: a new instance binds over a control socket that still answers. A quitting predecessor removes its socket only if the file is still its own. A running instance rebinds a missing socket file within two seconds. A bind failure is logged as an error.

## Pages that change

- `src/content/docs/control-api/commands.mdx`: new commands and fields above, with the Tauri-only note. Line 170 lists window labels, so check it against the labels above.
- `src/content/docs/control-api/index.mdx`: the test instance variables, if the page is where scripts start.
- Whether the build with `window-screenshot` is something users can get is for Jakob to decide. As written the feature is for repository tests and the docs' own screenshots, so the site page may name it for developers only.

## Added on 2026-11-17 from the peer check and update window notes (batch 5)

Source notes `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-ctlpeer-peer-check.md` and `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/wu-update-window.md`. Checked against `crates/torchsnap-core/src/control/mod.rs` (`check_peer`) on `gpui-rewrite` (2299f1bb). Torchsnap's own `docs/control-api.md` already states the first point.

- The control socket (`control.sock`) serves only processes that run as the same user as Torchsnap (effective uid), on top of the socket's 0600 mode. A client of another user is closed right after connect, before its request is read: it sees the connection end with no response line (end of file, or a broken pipe on write). The refusal is logged at warn level: `control: refused a connection, its user <uid> is not the server's user <uid>`. The single-instance socket logs `single instance: refused a connection, ...`.
- The control API pages state that only the user running Torchsnap can connect. Tools that run under `sudo` or as another user cannot drive the launcher.
- The snapshot object of each window goes on the pages with the window: for the update window `state`, `title`, `subtitle`, `choices`, `primary`, `releases` (the number of release notes) and `progress` (see the update window todo).

## Added on 2026-11-17 from the launcher open fix (torchsnap gpui-rewrite 11462cfb)

- `window.open` for the launcher answers `{"ok": true}` once the open is scheduled, a turn of the app's event loop before the panel is on screen. Errors: unknown `id`, a window the build lacks or a non-string `section` answer `-1`; a window GPUI could not open answers `-3`. Opening `main` shows the launcher and counts in `status.shownCount`.
- A launcher panel whose native show is refused is removed and logged; the answer does not report it and `status.shownCount` does not rise. A client that needs a newly created launcher on screen waits for `status.shownCount` to rise. `show` and `toggle` are unchanged: they never reported a failed open.
- The app repository's `docs/control-api.md` (`window.open` section) holds the same text; the site page must say the same.

## Control API facts

Added 2026-11-24 from the batch-6 doc notes. windows always answers five entries, sorted by label: devtools, main, settings, update, welcome. Each has label, open, focused and title. visible is gone, and open replaces it. title is the window's title (Torchsnap, Torchsnap Settings, Developer Tools, Software Update, Welcome to Torchsnap) also while the window is closed. focused is false for a closed window. devtools is open false while the developer console is off. The status.visible field still says whether the launcher shows. A launcher that fades out after a dismiss is open false.

window.open for the launcher answers once the open is scheduled, a turn of the event loop before the panel is on screen. A panel whose native show is refused is removed and logged, the answer does not report it, and status.shownCount does not rise. A client that needs a newly created launcher on screen waits for status.shownCount to rise. status.shownCount rises by one on every show, also when the show brings back a launcher that is still fading out.

The socket of the control channel moved from /tmp/torchsnap-<uid>-<hash>/ to ts-<hash>/ below the user's temporary directory (the path of getconf DARWIN_USER_TEMP_DIR). This is used for TORCHSNAP_PROFILE_DIR and for a data folder path too long for a socket address. info.socketPath reports the real path. The old /tmp directory remains only when the system names no user temporary directory or the path is too long. A socket directory that is a symbolic link, belongs to another user, or lets group or others in is refused.
