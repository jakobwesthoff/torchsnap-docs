---
title: "Document the name rules and the open edges of the gadget install review"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the name rules and the open edges of the gadget install review

Reduced on 2026-12-03. `start/gadgets/installing.mdx` now has the ways in, the groups of the review (the seventh group "Shows content in the launcher" and the markers "on this Mac" and "on your local network" included), the limits line of a program, the refusal of another gadget API and of a file over its size limit, and the crash section. What is left is below. Check each against `crates/torchsnap-app/src/windows/settings/install/{review,modal,bars}.rs` and `crates/torchsnap-install/`; the earlier text of this todo was checked on `gpui-rewrite` ebcd4e2e. Checked again on 2026-12-05 (HEAD `d4fd36494`): the points below marked as found hold, the others are noted.

- The review refuses a gadget whose name has control or invisible characters, is longer than 40 characters, or reads like Torchsnap, a native gadget or a bundled gadget. The refusal text and the bundled and native names are in `crates/torchsnap-install/src/decision.rs` (`name_problem`, `check_display_name`); the 40 character and control character limits were not found there and are still to check in the manifest crate.
- A file read the gadget can use on this Mac is always listed. The "+N for other systems" count holds only grants that cannot exist on macOS (Windows drive paths, `/proc`, `/sys`, `/run`). `/etc`, `/var/lib` and `/usr/share` are listed on macOS. The page says only that paths that cannot exist on the system are collapsed. The rule is `is_for_other_system` in `crates/torchsnap-base/src/paths.rs` (`MACOS_ONLY`, `LINUX_ONLY`, `UNIX_ONLY`), used by `permission_groups.rs`, and the count text is "+N for other systems" (`install/modal.rs`). The lists are per platform (this is a Linux port concern: on Linux the macOS prefixes count as foreign).
- The origin of a file that arrives through the system intake is shown as "opened by the system", since the intake cannot tell Finder from the command line. The text "opened by the system" is not in the code at HEAD: the review shows only "Downloaded from <host> with <app>" from the macOS download attributes (`install/review.rs`, `provenance_text`), and nothing when there are none. Decide what the page may claim.
- Failed and refused reviews offer "Copy details" and only Dismiss (found: `install/modal.rs`, `install/review.rs`). Escape and Cancel drop the request.
- Open checks without a running app, not to be claimed as tried: a real Finder drop, "Open With" of a `.torchsnap` file, a second launch with an archive argument and Restart now from an installed app.
- Screenshots `install-review` and `install-review-replace`: see the title bar screenshot todo.
