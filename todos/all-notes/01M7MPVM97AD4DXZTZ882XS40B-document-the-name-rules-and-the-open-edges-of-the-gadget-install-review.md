---
title: "Document the name rules and the open edges of the gadget install review"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the name rules and the open edges of the gadget install review

Reduced on 2026-12-03. `start/gadgets/installing.mdx` now has the ways in, the groups of the review (the seventh group "Shows content in the launcher" and the markers "on this Mac" and "on your local network" included), the limits line of a program, the refusal of another gadget API and of a file over its size limit, and the crash section. What is left is below. Check each against `crates/torchsnap-app/src/windows/settings/install/{review,modal,bars}.rs` and `crates/torchsnap-install/`; the earlier text of this todo was checked on `gpui-rewrite` 2299f1bb.

- The review refuses a gadget whose name has control or invisible characters, is longer than 40 characters, or reads like Torchsnap, a native gadget or a bundled gadget.
- A file read the gadget can use on this Mac is always listed. The "+N for other systems" count holds only grants that cannot exist on macOS (Windows drive paths, `/proc`, `/sys`, `/run`). `/etc`, `/var/lib` and `/usr/share` are listed on macOS. The page says only that paths that cannot exist on the system are collapsed.
- The origin of a file that arrives through the system intake is shown as "opened by the system", since the intake cannot tell Finder from the command line.
- Failed and refused reviews offer "Copy details" and only Dismiss. Escape and Cancel drop the request.
- Open checks without a running app, not to be claimed as tried: a real Finder drop, "Open With" of a `.torchsnap` file, a second launch with an archive argument and Restart now from an installed app.
- Screenshots `install-review` and `install-review-replace`: see the title bar screenshot todo.
