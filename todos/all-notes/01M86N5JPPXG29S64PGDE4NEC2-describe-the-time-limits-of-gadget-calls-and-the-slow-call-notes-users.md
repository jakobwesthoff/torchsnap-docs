---
title: "Describe the time limits of gadget calls and the slow-call notes users see"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Describe the time limits of gadget calls and the slow-call notes users see

The GPUI build bounds every call of a gadget in time. Gadget authors need the two times of each call kind, the time after which a call is reported slow and the time after which the gadget is turned off. Users see the notes that come before a turn-off. The pages are src/content/docs/development/interfaces/exports.mdx (call classes) and development/manifest.mdx (migrations and HTTP timeouts), plus the start/gadgets pages for what users see.

## Limits per call kind

- Search, view and UI calls (the quick class): a note after 2 s, the gadget is turned off after 60 s.
- Start, update, settings stats and the description of a gadget (the long class): a note after 10 s, the gadget is turned off after 120 s.
- Disable and the close at a turn-off (the teardown class): 2 s, no slow note, and running past it is not a crash. Source: crates/torchsnap-core/src/wasm/runtime/limits.rs, defaults around lines 58 to 66 and the class table around line 272.
- The time counts from when the call holds the gadget's store. A SQL statement or a WASI wait counts. Only the limit stops a call. The slow time only writes the note.
- A turn-off or quit cuts a call that has run longer than 2 s, search included.

## What the user sees

- While a call runs past its slow time, the gadget's card in Settings shows a note, for example "Its search has run for more than 2 s. Searches skip the gadget until the call ends, and Torchsnap turns the gadget off if the call runs longer than 60 s." The note goes when the call ends, when the gadget is turned off, and when it crashes.
- After one call has run for more than 500 ms, and while the gadget starts, the launcher shows no rows of that gadget for the query. When the call or the start ends, the gadget is searched again for the query on screen and its rows appear.
- An action that has not answered after about 12 s (3 s to start, then 10 s and a 2 s margin) shows "the gadget is still working on it" in the launcher. An action that never started shows "the gadget did not answer in time" (wording in crates/torchsnap-core/src/wasm/bridge.rs around line 1318). When a late action answers, its footer line or dismiss still reaches the launcher if it is shown and nothing was done in it since. The effects open-view and open-settings are dropped then. The Settings window keeps its own 10 s wait for stats and settings actions, with the text "The gadget did not answer in time".
- A request started by a key press may show its footer line or dismiss the launcher up to 30 minutes after the press. Only while the launcher is shown and nothing was typed or pressed since.

## Limits of other requests

- Migrations may run for 5 minutes. Turning the gadget off or quitting stops them. While they run, the developer console (target gadget.cap.sql) writes "Opening the database of <gadget>: its migrations have run for N s" after 2 s and every 30 s.
- An awaited HTTP request may ask for up to 5 minutes. Without its own timeout it gets 10 s.
- The 2 s and 10 s figures of the older bounds note are the turn-off times of that time and are superseded by the figures above.

## Done when

The page for each call kind names the slow time and the limit, says the time is wall time from when the call holds the gadget's store, and says that only the limit stops a call. The user-facing notes are described on the start/gadgets page that covers searches.
