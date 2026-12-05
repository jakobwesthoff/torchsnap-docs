---
title: "Document testing a gadget with the SDK test harness"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document testing a gadget with the SDK test harness

A gadget's unit tests run on the host target with fakes for every host service. The harness fails a test on the same things the host refuses or repairs, so a passing test means the gadget's answers are ones the host accepts. `development/your-first-gadget.mdx` ("Testing") has the first test, `just test-gadget <name>` and why a plain `cargo test` in `gadgets/` runs nothing. `development/search.mdx`, `development/frontend/inline-views.mdx` and `development/frontend/views.mdx` ("Testing a view") say that `testing::query` and a view session fail on a repair, that the inline-view permission is checked and what the session methods do. What is left is below, from the SDK before 0.12 where `testing::query` was `testing::search`: check every name and signature in the 0.12 SDK first. Pages: a testing section in `your-first-gadget.mdx` or a new testing page in the development section (choose by sidebar order and say so in its first sentence).

## Repairs fail a test

- A repair is anything the host's validator reports about a tree it accepts and shows: data cut or dropped (texts and lists past their limit, highlights outside their text, images past the cap, items with an unusable or repeated key, oversized actions), nodes or properties ignored or misplaced, values clamped, and content taller than its frame (clipped). Every kind counts.
- The failure names the tree ("the rows of the answer to ...", "the inline view of the answer to ...", "the catalog", "the tree of the view <name>"), each repair with its kind, path and detail, and "; and N more" past the 16 the validator keeps per tree.
- Opt-out: `Fakes::current().allow_repairs(true)`, set after `testing::start`. A start or `testing::fakes()` begins a fresh state without it. `testing::restart` and `testing::open` keep it. `allow_repairs(false)` turns the check back on.
- `testing::repairs()` (or `Fakes::current().repairs()`) lists the repairs the drivers saw, oldest first, each with its tree and diagnostic. This works in a test that allows repairs too.
- `testing::validate(&response)` returns `Validated` with diagnostics (the first 16 per tree) and `omitted` (the rest).
- Valid values are read through accessors. `rows.items()` lists the rows, and a row has `key()`, `title()`, `subtitle()`, `score()`, `title_highlights()`, `subtitle_highlights()`, `keywords()`, `icon()` and `actions()`. The inline view has `key()`, `title()`, `score()`, `actions()` and `content()`. `into_items()` and `into_parts()` give owned values. A valid node has `key()`, `path()` and `kind()`, and every `ValidKind` pattern needs `..`. No test can build a valid row, results tree, inline view or node by hand: build it with the `ui::` builders and validate it.
- Without a manifest (`start_from` a directory without one) the fakes limit nothing, as for every other permission.

## Fakes

- `Fakes::current()` holds the fakes: clipboard, opener, settings, frecency, filesystem, assets, platform (macOS on Apple silicon by default), path resolver, log records, website metadata results per domain, canned HTTP answers by URL prefix, and SQL. `command` is never faked and returns "not faked in this test". HTTP without a canned answer and website metadata without a result for the domain return an error of the same kind.
- Fake state belongs to the test's thread. `testing::start` and `testing::fakes()` begin a fresh state, and it lasts until the next one on that thread.
- The fakes keep the host's limits: a file read over 16 MiB fails with the host's io text. An HTTP body over the smaller of `max-body-size` and 16 MiB reaches the gadget as `http-error::other` with the host's text. The fake SQLite refuses a value over 16 MiB, a statement with more than 2 000 columns and a result over 16 MiB.
- The SQL fake applies the host's SQL rules: `ATTACH` and `DETACH` fail, pragmas outside the allowlist fail, functions outside the allowlist fail with "not authorized to use function", the `dbstat` table fails, a function takes at most 127 arguments, and triggers fire each other at most 16 levels deep. A denied function reached through a default, a CHECK or a trigger fails with "<name>() is not allowed in a gadget's SQL".
- What the fake does not do: no call deadline or abort, no 128 MiB memory budget, SQLite's own `instr`, `replace`, `trim`, `ltrim`, `rtrim`, `like` and `glob` (the host's replacements answer the same), and an in-memory database (`journal_mode` reads `memory`).
- `testing::start` seeds the settings fake from the manifest's `[settings]` and runs the `[storage.sql]` migrations in order on an in-memory SQLite database. `start_with` takes a closure that seeds the fakes first. `start_from(dir)` takes another manifest directory. `restart` stops and starts again on the same fakes.

## Drivers

`testing::query`, `query_with_prefix`, `update`, `stats`, `with_gadget` (read or change the value) and `catalog`. `update` returns the `Cmd` the host would act on and fails the test when the gadget asks for an effect the host drops at that entry point. `query` and `update` both fail a test whose message does not encode and decode again.

## Done when

The page lists the fakes with the limits they keep and do not keep, the repair rule with its opt-out and accessors, and the drivers.
