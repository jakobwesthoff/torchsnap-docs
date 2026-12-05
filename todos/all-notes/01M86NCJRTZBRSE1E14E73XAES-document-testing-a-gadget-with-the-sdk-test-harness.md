---
title: "Document testing a gadget with the SDK test harness"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document testing a gadget with the SDK test harness

A gadget's unit tests run on the host target with fakes for every host service. The harness fails a test on the same things the host refuses or repairs, so a passing test means the gadget's answers are ones the host accepts. Pages: src/content/docs/development/your-first-gadget.mdx (or a new testing page next to it, in the development section; choose the one whose sidebar order fits and say so in the page's first sentence).

## One command per gadget

- `just test-gadget <name>` runs the tests of the gadget under gadgets/<name>/ on the host target. Further arguments go to cargo test, for example a test name filter or -- --nocapture. The command also accepts the SDK crate directory (gadget-sdk).
- A plain `cargo test` in gadgets/ builds for wasm32-wasip2, the workspace default, and runs none of the tests. Use the recipe.
- The recipe runs, from gadgets/: cargo test --manifest-path <name>/Cargo.toml --target "$(rustc -vV | sed -n 's|host: ||p')".

## Repairs fail a test

- A repair is anything the host's validator reports about a tree it accepts and shows: data cut or dropped (texts and lists past their limit, highlights outside their text, images past the cap, items with an unusable or repeated key, oversized actions), nodes or properties ignored or misplaced, values clamped, and content taller than its frame (clipped). Every kind counts.
- testing::search, testing::search_with_prefix, testing::catalog and every call of a view session (testing::open) fail the test on a repair. The failure names the tree ("the rows of the answer to ...", "the inline view of the answer to ...", "the catalog", "the tree of the view <name>"), each repair with its kind, path and detail, and "; and N more" past the 16 the validator keeps per tree.
- Opt-out: Fakes::current().allow_repairs(true), set after testing::start. A start or testing::fakes() begins a fresh state without it. testing::restart and testing::open keep it. allow_repairs(false) turns the check back on.
- testing::repairs() (or Fakes::current().repairs()) lists the repairs the drivers saw, oldest first, each with its tree and diagnostic. This works in a test that allows repairs too.
- testing::validate(&response) returns Validated with diagnostics (the first 16 per tree) and omitted (the rest).
- Access to validated values: ValidResults and ValidItem are read through accessors. rows.items() lists the rows, and a row has key(), title(), subtitle(), score(), title_highlights(), subtitle_highlights(), keywords(), icon() and actions(). The inline view has key(), title(), score(), actions() and content(). rows.into_items() and into_parts() give owned values. A valid node has key(), path() and kind(), and every ValidKind pattern needs `..`. No test can build a valid row, results tree, inline view or node by hand: build it with the ui:: builders and validate it.

## Inline view permission

- testing::search fails when the answer has an inline view and the loaded manifest does not grant inline-view = true under [permissions]. The host drops such a view with the warning "dropped the inline view: the gadget has no inline-view permission" on the gadget.ui target and keeps the rows. The check comes before validation, as on the host.
- Without a manifest (start_from a directory without one) the fakes limit nothing, as for every other permission.

## Fakes

- Fakes::current() holds the fakes: clipboard, opener, settings, frecency, filesystem, assets, platform (macOS on Apple silicon by default), path resolver, log records, website metadata results per domain, canned HTTP answers by URL prefix, and SQL. command is never faked and returns "not faked in this test". HTTP without a canned answer and website metadata without a result for the domain return an error of the same kind.
- Fake state belongs to the test's thread. testing::start and testing::fakes() begin a fresh state, and it lasts until the next one on that thread.
- The fakes keep the host's limits: a file read over 16 MiB fails with the host's io text. An HTTP body over the smaller of max-body-size and 16 MiB reaches the gadget as http-error::other with the host's text. The fake SQLite refuses a value over 16 MiB, a statement with more than 2 000 columns and a result over 16 MiB.
- The SQL fake applies the host's SQL rules: ATTACH and DETACH fail, pragmas outside the allowlist fail, functions outside the allowlist fail with "not authorized to use function", the dbstat table fails, a function takes at most 127 arguments, and triggers fire each other at most 16 levels deep. A denied function reached through a default, a CHECK or a trigger fails with "<name>() is not allowed in a gadget's SQL".
- What the fake does not do: no call deadline or abort, no 128 MiB memory budget, SQLite's own instr, replace, trim, ltrim, rtrim, like and glob (the host's replacements answer the same), and an in-memory database (journal_mode reads memory).
- testing::start reads the manifest of the crate under test (CARGO_MANIFEST_DIR). The [settings] table seeds the settings fake and the [storage.sql] migrations run in order on an in-memory SQLite database. start_with takes a closure that seeds the fakes first. start_from(dir) takes another manifest directory. restart stops and starts again on the same fakes.
- Drivers: testing::search, search_with_prefix, update, stats, with_gadget (read or change the value) and catalog. update returns the Cmd the host would act on and fails the test when the gadget asks for an effect the host drops at that entry point. search and update both fail a test whose message does not encode and decode again.

## Done when

The page gives the one-command recipe, the repair rule with its opt-out, the inline-view permission rule, the fakes list with the limits the fakes keep and do not keep, and the drivers.
