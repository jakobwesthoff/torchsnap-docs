---
title: "Describe the time limits of gadget calls and the slow-call notes users see"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Describe the time limits of gadget calls and the slow-call notes users see

The GPUI build bounds every call of a gadget in time. `development/interfaces/exports.mdx` ("Limits") has the 60 and 120 second classes, 10 seconds for `stop` and a view's close at a turn-off, the slow notes after 2 and 10 seconds on the gadget's card and in its console, the 500 ms rule that skips a busy gadget in queries and the 256 MiB memory limit. `development/search.mdx` has the 3 and 12 second waits for an action and its two footer texts. What is left is below. Check each fact against the code, which is `crates/torchsnap-gadget-runtime/src/runtime/limits.rs` (`TEARDOWN_LIMIT`) and `crates/torchsnap-gadget-runtime/src/bridge.rs`; ADR 0060 records the rules below.

## What to add to the limits

- The time counts as wall time from the start of the call. A SQL statement, an opener call or a WASI wait counts like any other time. There is no compute clock and no ceiling above the limit. Only the limit stops a call. The slow time only writes the note.
- The 10 s teardown class (`stop` and a view's close at a turn-off) has no slow note. A call that runs past it is cut, and the gadget is turned off as after a crash.
- A turn-off waits up to those 10 s for a running call. Quit shares one 10 s deadline between all gadgets and disables them side by side, so a quit of idle gadgets lasts as long as the slowest `disable()`. A gadget whose running call is cut at the deadline still runs its own `disable()` with its own 10 s, so such a quit can last longer (ADR 0060).
- A turn-off or quit cuts a call that has run longer than 2 s at once, a search included.
- The slow note on the card reads for example "Its search has run for more than 2 s. Searches skip the gadget until the call ends, and Torchsnap turns the gadget off if the call runs longer than 60 s." It goes when the call ends, when the gadget is turned off and when it crashes.

## What the user sees

- When a late action answers, its footer line or dismiss still reaches the launcher if it is shown and nothing was done in it since. The effects `open_view` and `open_settings` are dropped then.
- A request started by a key press may show its footer line or dismiss the launcher up to 30 minutes after the press, only while the launcher is shown and nothing was typed or pressed since.
- The Settings window keeps its own 10 s wait for stats and settings actions, with the text "The gadget did not answer in time" (the settings page doc has it).

## Limits of other requests

- Migrations run for up to 5 minutes (`LONG_SQL_TIMEOUT`, and the gadget development doc says so). Turning the gadget off or quitting stops them. While they run, the developer console (target `gadget.cap.sql`) writes "Opening the database of <gadget>: its migrations have run for N s" after 2 s and every 30 s.
- An awaited HTTP request may ask for up to 5 minutes (the exports page has this). Without its own timeout it gets 10 s.

## Done when

The exports page says the time is wall time from the start of the call, that the 10 s teardown time is the same at a turn-off and at quit, and that only the limit stops a call. A user page describes the notes that come before a turn-off.
