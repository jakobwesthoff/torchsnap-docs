---
title: "Describe that a crashed gadget is turned off and the order of enable and disable"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Describe that a crashed gadget is turned off and the order of enable and disable

A gadget whose component crashes is turned off until the user turns it on again, and the host does not restart it. Gadget authors need to know which errors count as a crash, what the next enable runs on, and how enable and disable are ordered. The lifecycle is described in src/content/docs/development/interfaces/exports.mdx, and the user-facing notice on the start/gadgets pages.

## Crashes

- A panic in the gadget, and any call the host answers with a failure that wasmtime counts as a trap, turns the gadget off.
- An Err(string) that a gadget returns on purpose is not a crash.
- The host does not call disable() on a crashed instance. The next enable() runs on a new instance with fresh memory.

## What the user sees

- The Gadgets page shows the card "<gadget> crashed and was turned off: <cause>" under the gadget's switch. The gadget's own page shows the same text as a banner.
- The launcher shows "<gadget> crashed and was turned off" above the results, with Gadget settings and Dismiss. Several crashed gadgets show "N gadgets crashed and were turned off". Dismissing hides the notice until the gadget is turned on and crashes again.
- There is no Retry button. Turning the switch on starts the gadget with a fresh instance.
- The cause stays until the gadget is turned on again or Torchsnap restarts. After a restart the gadget is off without a cause.

## Order of enable and disable

- enable() and disable() of one gadget never run at the same time.
- A switch-off while the gadget starts cuts the start. The start ends with the error "the gadget was turned off while it started", and it does not run to its time limit. This is the current behaviour. An older note said the switch-off waited for enable() to finish, and that is superseded.
- At quit, the host waits up to 3 seconds for calls that gadgets still run. At that deadline it cuts the calls of every gadget that is still busy, all at once, then waits for them together. An idle gadget is not cut, so its disable() still runs. Source: crates/torchsnap-core/src/wasm/bridge.rs line 310 and the quit path.
- At quit, the host waits for a running enable() of a gadget that has a disable(), then calls disable(). A gadget that is not running gets no disable() call. Gadgets without a disable() are not waited for.
- Switching a gadget off and on again in quick succession cuts the running start only when no newer switch-on waits behind the off.

## Done when

The lifecycle section of the interface page lists the order above, and the start/gadgets page describes the crash notice and the card with the cause, with the rule that there is no Retry.
