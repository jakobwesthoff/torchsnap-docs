---
title: "Document the window commands, window screenshots and test instances of the GPUI control API"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the window commands, window screenshots and test instances of the GPUI control API

Valid for the GPUI build, first written on 2026-11-15. `control-api/commands.mdx` is brought up to date for `status` (`ready`, `shownCount`), `windows` (five entries with `open`, `focused` and `title`), `snapshot`, `info` (`gitHash`) and the error codes. What is left is the `window.*` and `update.*` methods, the same-user rule and the test instances. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until the GPUI release ships (Jakob, 2026-11-15).

Sources: torchsnap `docs/control-api.md` and `crates/torchsnap-core/src/control/mod.rs` (`check_peer`). Verify each fact against the merged code before writing.

## Window commands

- `window.open {id, params?}`, `window.close {id}`, `window.snapshot {id}` and `window.screenshot {id, path}`. `id` is a label from `windows` (`main`, `settings`, `devtools`, `update`, `welcome`) or the lower-case name (`launcher`, `console`). `params` is only read for `settings`: `{"section": "<id>"}`.
- `window.open` for the launcher answers `{"ok": true}` once the open is scheduled, a turn of the app's event loop before the panel is on screen. An unknown `id`, a window the build lacks or a non-string `section` answer `-1`; a window GPUI could not open answers `-3`. Opening `main` shows the launcher and counts in `status.shownCount`. A launcher panel whose native show is refused is removed and logged; the answer does not report it and `shownCount` does not rise, so a client that needs the launcher on screen waits for `shownCount` to rise. `show` and `toggle` never reported a failed open.
- `window.close` answers `{"closed": bool}`. A window that is not open counts as closed. Closing `main` through it does not keep the query, unlike `hide`.
- `window.snapshot {id: "main"}` and `snapshot` read the same function, so they cannot differ. With no launcher window `snapshot` answers the state the next show starts from (the kept query, nothing else), and `window.snapshot` answers `-1` "not open". Other windows define their own snapshot object. Settings: `{ "section": <id>, "sections": [<ids in sidebar order>] }`. The update window: `state`, `title`, `subtitle`, `choices`, `primary`, `releases` (the number of release notes) and `progress`. List each window's object with the window's docs.
- `window.screenshot {id, path}` writes a PNG of the open window from GPUI's own renderer after drawing it once more. It is not a screen capture, so a covered window or a locked screen does not matter. `path` must be absolute. It works only in a build with the Cargo feature `window-screenshot` (GPUI `test-support`), built with `cargo build -p torchsnap-app --features window-screenshot`. Every other build, every release included, answers `-1` naming the feature. `tests/architecture.rs` checks that no default feature or normal dependency enables it. Whether users can get that build is for Jakob to decide; as written the site page may name it for developers only. The docs' own screenshots come from that build.
- The Tauri build answers none of the `window.*` methods.

## Update commands

- `update.check`, `update.install` and `update.status` answer `{"state": ...}` with fields per phase (idle, checking, upToDate, available, unsupported, downloading, installing, failed). `update.check` and `update.install` answer the phase at the moment they started the work, so poll `update.status`.

## Who may connect, and test instances

- The control socket serves only processes that run as the same user as Torchsnap (effective uid), on top of the socket's 0600 mode. A client of another user is closed right after connect, before its request is read, and sees the connection end with no response line (end of file, or a broken pipe on write). The refusal is logged at warn level. Tools run under `sudo` or as another user cannot drive the launcher. `control-api/index.mdx` names only the 0600 mode.
- `TORCHSNAP_PROFILE_DIR=<absolute dir>` puts config, data and cache of the instance below that directory. `TORCHSNAP_TEST_INSTANCE=1` turns the control channel on, registers no global shortcut and is refused without a profile. Seed `welcome.seenRevision` and `updates.automaticChecks: false` in `<profile>/data/app.torchsnap/settings.json` to keep the instance quiet.
- The control socket moved from `/tmp/torchsnap-<uid>-<hash>/` to `ts-<hash>/` below the user's temporary directory (`getconf DARWIN_USER_TEMP_DIR`), used for `TORCHSNAP_PROFILE_DIR` and for a data folder path too long for a socket address (104 bytes). `info.socketPath` reports the real path, and `commands.mdx` shows a path in the data folder. A socket directory that is a symbolic link, belongs to another user or lets group or others in is refused.
- Socket takeover: a new instance binds over a control socket that still answers. A quitting predecessor removes its socket only if the file is still its own. A running instance rebinds a missing socket file within two seconds. A bind failure is logged as an error.

## Wording to check

- `hide` in `commands.mdx` ("Hide the launcher window without resetting state"): check it against the code, including the contrast with `window.close` of `main` and with a launcher that fades out after a dismiss (`open` is false then, while `status.visible` says whether the launcher shows).
- `status.shownCount` rises by one on every show, also when the show brings back a launcher that is still fading out.
