---
title: "Document the Rust SDK Gadget trait: state, effects by entry point, tasks and subscriptions"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the Rust SDK Gadget trait: state, effects by entry point, tasks and subscriptions

A gadget in the GPUI build is a Rust type that holds its state and implements the Gadget trait, wired with define_gadget!. The host keeps the value while the gadget is enabled and passes it to every call. Pages: src/content/docs/development/interfaces/exports.mdx and src/content/docs/development/your-first-gadget.mdx.

## Verify first

The facts below come from the SDK before gadget API 0.11, and the 0.11 SDK gives each capability its own module with SDK-owned types. Before the page is written, check every name in the 0.11 SDK, in particular the request types and the effect names.

## The gadget is one value

- Gadget is implemented on the type that holds the state, and define_gadget!(MyGadget) wires it. Gadget::start(StartContext) returns the value and a Cmd. The SDK keeps the value while the host has the gadget enabled and passes it to every call. Gadget::stop(self) takes it back. No thread_local! is needed.
- Only start is required. Msg is the type of the messages that actions on result rows carry, as JSON on the wire.
- const PREFIXES lists the search prefixes. It must equal the manifest's [gadget] prefixes, and testing::start fails when they differ.
- search(&self, query, matched_prefix) takes &self. A gadget that must change state while it searches keeps that state behind a RefCell.
- update(&mut self, GadgetEvent<Msg>) receives Msg (the user ran an action on a result), Setting { key, value }, Shortcut(id) and Scheduled(task id).
- stats(&self, item) answers a settings stats item, and an action item arrives as GadgetEvent::SettingsAction(id), where id is the item's id.

## What a Cmd does, by entry point

- An action on a result honours dismiss, open-view, open-settings, show-message, refresh-search and report-problem.
- A shortcut honours open-view, open-settings, refresh-search and report-problem.
- A settings action honours show-message (a red error under the item, kept until the next run), refresh-search and report-problem. open-settings does nothing, since the user is already in Settings. The first show-message counts and a later one is dropped. A blank text shows "The settings action failed". An action that worked returns Cmd::none(). An id the gadget does not declare gets Cmd::show_message("unknown settings action: <id>") and a warning record.
- A background call without a stamp (a scheduled task, a timer tick, a setting change, a task message) honours refresh-search and report-problem. With a live user stamp it also honours dismiss and show-message.
- close, set-query and select are dropped at gadget scope. Every dropped effect writes one warning record naming the effect and the entry point. The test harness fails a test that asks for a dropped effect.
- Cmd is not Clone. Several messages in one Cmd are allowed, and the effects apply in order.

## Problem notes

- Cmd::report_problem(text) puts a note under the gadget's switch in Settings. The cleaned text is cut at 500 characters. A blank text shows "The gadget did not say what is wrong" and does not clear.
- Cmd::clear_problem() removes the note the gadget reported. Nothing happens when no note shows. It does not remove a crash note or a failed start. Effects apply in order: report then clear leaves no note, clear then report leaves the report. The note also goes when the gadget is turned off, crashes or starts again.
- Typical use: report when a background job fails, clear when the same job next succeeds.

## Tasks, timers and requests

- Cmd::task(key, future) and Cmd::run(key, future) run work outside update. A task holds no borrow of the model. It moves what it needs in and returns a message, which reaches update in a later call. A task started under a running key replaces it and drops the old one, which cancels its request. Cmd::cancel(key) cancels a task. Cmd::refresh_search() asks search again.
- Awaitables: http::fetch_async, command::run_async, website_metadata::lookup_async, time::sleep. Their errors are RequestError, which is Rejected(String) or Failed(E). website_metadata::lookup answers from the cache only and never fetches.
- Network and command requests need their manifest permission. time::sleep needs none.
- Caps per gadget: 4 running and 32 waiting HTTP, command or metadata requests. 16 sleeps. A sleep answers after at least 50 ms. An awaited HTTP request defaults to a 10 second timeout. A response is capped at 16 MiB. Outcomes not yet taken are capped at 32 MiB.
- A request inherits the stamp of the call that starts it, through awaits. A sleep, a timer or a setting change breaks the chain.
- Pattern: Cmd::task plus a message plus Cmd::refresh_search() for work that takes time, while search answers from the model. Guard search with a flag when a task must not restart on every keystroke.

## Subscriptions

- fn subscriptions(&self) -> Sub<Self::Msg>, default none. Sub::every(key, duration, message) makes a timer: at least 50 ms, at most 16 per gadget, a duplicate key keeps the first, and a list without a key stops its timer. Sub::selection and Sub::setting are dropped with a warning at gadget scope.

## Prefixes

- The shape rules: 1 to 8 characters after cleaning, at most 16 bytes, not blank, the first and last characters are neither letters nor digits, no duplicates. A gadget that does not ship with Torchsnap may not claim a prefix that starts with a prefix a bundled gadget claims. Two gadgets with the same prefix: a bundled gadget owns it, otherwise the one that started first, and the other still enables with its other prefixes.

## Turn-off

- A turn-off cuts a call blocked in a guest loop, a WASI wait or an SQL statement. A user disable waits at most 3 seconds plus one tick plus 1 second. A call that has run more than 2 seconds is not waited for at quit or at a disable by the user. A call that ends after the turn-off has no effect.

## Done when

The interface page has the trait, the effect table by entry point with the drops, the problem note rules, the task and timer rules and the caps.
