---
title: "Describe that a crashed gadget is turned off and the order of enable and disable"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Describe that a crashed gadget is turned off and the order of enable and disable

A gadget whose component crashes is turned off until the user turns it on again, and the host does not restart it. `development/interfaces/exports.mdx` ("Crashes") has that a panic or a call past a limit turns the gadget off, the switch staying off after a restart, the Settings and launcher texts, the fresh instance on turn-on, no `stop` on a crashed instance and that an `Err` is not a crash. What is left is below. Check each fact against the code.

## Crashes

- Any call the host answers with a failure that wasmtime counts as a trap turns the gadget off, not only a panic.

## What the user sees

The user-facing pages in `start/gadgets/` or the Settings page text say none of this yet.

- The launcher shows "N gadgets crashed and were turned off" when several crashed, with Gadget settings and Dismiss. Dismissing hides the notice until the gadget is turned on and crashes again.
- The gadget's own page shows the cause as a banner. There is no Retry button.
- The cause stays until the gadget is turned on again or Torchsnap restarts. After a restart the gadget is off without a cause.

## Order of enable and disable

- `enable()` and `disable()` of one gadget never run at the same time.
- A switch-off while the gadget starts cuts the start. The start ends with the error "the gadget was turned off while it started", and it does not run to its time limit. An older note said the switch-off waited for `enable()` to finish; that is superseded.
- At quit, windows close first and the tray menu items are hidden, then the host waits. It waits up to 10 seconds (`TEARDOWN_LIMIT`, one shared deadline) for calls that gadgets still run, and disables the gadgets side by side, one thread each. At that deadline it cuts the calls of every gadget that is still busy, all at once. An idle gadget is not cut, so its `disable()` still runs. A gadget whose running call is cut at the deadline still runs its own `disable()` with its own 10 seconds, so such a quit can take longer than 10 seconds (ADR 0060). Source: `disable_slots_within` and `QUIT_TIMEOUT` in `crates/torchsnap-gadget-host/src/lib.rs`.
- At quit, the host waits for a running `enable()` of a gadget that has a `disable()`, then calls `disable()`. A gadget that is not running gets no `disable()` call. Gadgets without a `disable()` are not waited for.
- Switching a gadget off and on again in quick succession cuts the running start only when no newer switch-on waits behind the off.
- A turn-off cuts a call blocked in a guest loop, a WASI wait or an SQL statement. A turn-off waits up to 10 seconds for a running call, plus the abort window after the cut (check the exact window against the code before writing). A call that has run more than 2 seconds is not waited for at quit or at a disable by the user. A call that ends after the turn-off has no effect.
- The exports page calls the entry points `start` and `stop`; check the old names `enable` and `disable` against the 0.12 SDK before writing.

## Done when

The lifecycle section of the exports page lists the order above, and a user page describes the launcher notice, the cause banner and the rule that there is no Retry.
