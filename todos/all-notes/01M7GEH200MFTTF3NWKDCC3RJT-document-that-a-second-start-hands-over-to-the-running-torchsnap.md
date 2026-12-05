---
title: "Document that a second start hands over to the running Torchsnap"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document that a second start hands over to the running Torchsnap

Valid for the GPUI build, written on 2026-11-15. The rewrite brings its own single-instance guard: starting Torchsnap again hands the arguments to the running one. The docs mention the hand-over for gadget files only. Apply this when the GPUI release ships. Unreleased docs work goes to the `next` branch (ADR 0003); public wording stays unchanged until then (Jakob, 2026-11-15).

Source note: `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/rw-f8a-single-instance.md` (torchsnap branch `rw-f8a`, commits `f86159b8`, `af414969`, `88652d7a`, `9bad77c7`, merged into `gpui-rewrite`; status rough). Check against the merged code.

## What is true after the rewrite

- Only one Torchsnap runs per user. Starting it again (Finder, `open -a`, the command line) hands its arguments and working directory to the running one and exits with code 0.
- A second start without file arguments shows the launcher of the running instance. With file arguments (gadget archives) the running instance receives them as paths, relative ones resolved against the second process's directory. Arguments starting with `-` are not paths.
- The endpoint is a Unix socket `single-instance.sock` in `~/Library/Application Support/app.torchsnap/`, mode 0600. It is not the socket the 0.16 build used (`/tmp/app_torchsnap_si.sock`), so a 0.16 and a GPUI build do not see each other.
- With `TORCHSNAP_PROFILE_DIR` set, or when the data directory path would exceed a socket path (103 bytes), the socket lives in `/tmp/torchsnap-<uid>-<hash>/`, created 0700 and refused if another user owns it or others can enter it.
- A busy primary is retried for 5 s. A socket file nobody listens on (a crashed instance) is removed and taken over. A primary that accepts but does not answer for 5 s is taken over too.
- If the endpoint cannot be bound or locked, the start fails with an error on stderr and exit code 1. It never runs as a second instance.
- Launches that arrive while the app is still starting wait in a buffer and are handled in arrival order once the app is up.

## Pages that change

- `src/content/docs/start/gadgets/installing.mdx` (line 34 on 2026-11-15, "If Torchsnap is already running, the file is handed to the running app."): stays true. Check the neighbouring text on the command line.
- `src/content/docs/start/index.mdx` or `installation.mdx`: optional sentence that opening Torchsnap again shows the launcher instead of starting a second copy. Decide with the page owner whether users need it.
- `src/content/docs/control-api/` and `docs/documentation-writing-howto.md` / `README.md`: for test authors and screenshot makers, a socket path is limited to 104 bytes, so profile directories must be short or the fallback directory takes over. Check whether any page tells people to use a long `TORCHSNAP_PROFILE_DIR`.

## Open edges

- Whether the two builds living side by side (0.16 and GPUI, separate sockets) is something the docs have to warn about. It only matters while both are installed, which the update path avoids.

## Relations

- Relates to: [Describe the restart marker and the end of undo in the gadget install docs](01M7GA52B8XWR4JTP719PQVCE4-describe-the-restart-marker-and-the-end-of-undo-in-the-gadget-install.md)
