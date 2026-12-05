---
title: "Update the torchsnap control API doc and test docs for window commands and test instances"
kind: docs
component: project
origin: implementation
tags: [gpui-rewrite]
---
# Update the torchsnap control API doc and test docs for window commands and test instances

Valid for the GPUI build, written on 2026-11-15. This is a change to the torchsnap repository, not to the site: `docs/control-api.md` describes the Tauri build's control channel and ADR 0069 the launcher state through it. The GPUI build adds window commands, test instances and a screenshot feature. Apply this when the GPUI release ships. The site side is the todo "Document the window commands, window screenshots and test instances of the GPUI control API".

Source notes in `/Users/jakob/playground/2026_11_15_torchsnap-gpui-launcher-experiment/plans/doc-notes/`: `control-api-windows.md`, `control-api-snapshot.md` (torchsnap branch `rw-f9a`, head `b15bcbfe`, in `rw-f1-batch`, not yet on `gpui-rewrite`).

## Facts to carry into the repository docs

- The window commands, `shownCount`, the launcher `ready` rule, the `windows` listing and `info.gitHash` are listed in the site todo above. `docs/control-api.md` gets the same list with the Tauri build marked as not supporting them.
- `just test-control` runs `crates/torchsnap-app/tests/control.rs` under a lock in `/tmp/torchsnap-test-control.lock`. It opens a launcher panel and status items on the real screen, so do not run it while working at the Mac. It also checks that the live window's screenshot decodes and has opaque pixels. Not verified: that the screenshot matches the pixels of the headless harness of `just test-visual`.
- Test instances use `TORCHSNAP_PROFILE_DIR` and `TORCHSNAP_TEST_INSTANCE=1` as in the site todo. Contributors need the reason for the `/tmp/torchsnap-<uid>-<hash>/` sockets (104 byte socket path limit) and the takeover rules for stale sockets.
- `window.screenshot` needs the Cargo feature `window-screenshot`. `crates/torchsnap-app/tests/architecture.rs` checks that no default feature or normal dependency enables it and that only `test-control` builds with it. Release builds answer `-1` naming the feature.
- `build.rs` of the app watches `HEAD`, the branch ref, `packed-refs` and the reflog so `info.gitHash` is right in debug builds too.

## Where it goes

torchsnap `docs/control-api.md`, a note in ADR 0069 or a new ADR if the window commands count as a decision (check what ADR 0069 and the F9a work already record), and torchsnap `CLAUDE.md` or README for the `just test-control` recipe and its lock. Do not duplicate the site page.
