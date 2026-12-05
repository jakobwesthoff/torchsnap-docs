---
title: "Describe the switch-off and switch-on in quick succession of a gadget"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Describe the switch-off and switch-on in quick succession of a gadget

Reduced on 2026-12-03. `development/interfaces/exports.mdx` now has the crash causes, the two notices users see, the serial calls of one gadget, the cut of a start at turn-off, the turn-off wait and the quit order. `start/gadgets/installing.mdx` has "When a gadget crashes". One fact is left. Checked against the code on 2026-12-05, it holds: `cut_start_for_pending_off` in `crates/torchsnap-gadget-host/src/lib.rs` (around line 713) cuts the running start only when the dispatcher holds no newer switch back on behind the off, and the cut start fails with "the gadget was turned off while it started" (`crates/torchsnap-gadget-runtime/src/bridge.rs`, `TURNED_OFF_WHILE_STARTING`). What is left is to write it into the lifecycle section of the exports page, which has the error text at line 164 but not this condition:

- Switching a gadget off and on again in quick succession cuts the running start only when no newer switch-on waits behind the off. Check it in `crates/torchsnap-gadget-host/src/lib.rs` and `crates/torchsnap-gadget-runtime/src/bridge.rs` (`TURNED_OFF_WHILE_STARTING`) before it goes into the lifecycle section of the exports page.
