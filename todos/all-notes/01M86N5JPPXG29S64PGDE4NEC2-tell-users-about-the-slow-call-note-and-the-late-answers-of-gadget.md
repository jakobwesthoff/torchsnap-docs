---
title: "Tell users about the slow-call note and the late answers of gadget actions"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Tell users about the slow-call note and the late answers of gadget actions

Reduced on 2026-12-03. `development/interfaces/exports.mdx` ("Limits") now carries the time classes, wall time, the slow-call note with its text, the teardown time, the quit and the turn-off wait. `development/search.mdx` has the 3 and 12 second waits of an action and `development/manifest.mdx` the 5 minute migrations. What is left is the user side and the late-answer rule below. Check each fact against `crates/torchsnap-gadget-runtime/src/runtime/limits.rs`, `bridge.rs` and ADR 0060 before writing; none of it is verified against the code yet.

## User pages

- The slow-call note on a gadget's card in Settings and what it means for a user: searches skip the gadget until the call ends, and Torchsnap turns the gadget off at the limit. It goes when the call ends, when the gadget is turned off and when it crashes. No user page in `start/gadgets/` says it. `start/gadgets/installing.mdx` has a section on crashes and is the nearest place.
- The Settings window waits 10 seconds for stats and settings actions and then shows "The gadget did not answer in time".

## Late answers of actions

Add to `development/search.mdx` ("What an action answers"), after the 3 and 12 second waits:

- When a late action answers, its footer line or dismiss still reaches the launcher if it is shown and nothing was done in it since. The effects `open_view` and `open_settings` are dropped then.
- A request started by a key press may show its footer line or dismiss the launcher up to 30 minutes after the press, under the same condition. `exports.mdx` ("Effects of a task's message") has the 30 minutes for tasks.
