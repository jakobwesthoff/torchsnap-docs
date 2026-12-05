---
title: "Document the limits of the SDK test fakes and the test helpers"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document the limits of the SDK test fakes and the test helpers

Reduced on 2026-12-03. `development/your-first-gadget.mdx` ("Testing") now has the first test, `just test-gadget`, the drivers and what they fail on, and the fakes in outline. `development/search.mdx`, `development/frontend/inline-views.mdx` and `development/frontend/views.mdx` ("Testing a view") cover query, inline view and session tests. What is left is below. Check every name and number against `gadgets/gadget-sdk/src/testing/` first. Checked on 2026-12-05: every helper and setter name of the Helpers list exists there (`validate`, `dump`, `texts`, `published`, `Fakes::current` and the 17 setters and readers) and the repairs API is absent. The limits come from `torchsnap_gadget_ui::limits` (`MAX_HTTP_BODY_BYTES`, `MAX_FILE_READ_BYTES`, `MAX_SQL_RESULT_BYTES`) and `torchsnap_gadget_sql::failure`, used in `testing/host.rs`; 16 MiB is confirmed for a file read, an HTTP body and a SQL result (`gadgets/gadget-ui/src/limits.rs`); the 2 000 columns and the 16 level trigger depth are still to check.

Correction to the earlier version of this todo: the 0.12 SDK has no repairs API (`allow_repairs`, `repairs()`). The drivers fail a test where Torchsnap would refuse the answer.

## Fakes and their limits

- The fakes keep some of the host's limits. A file read over 16 MiB fails with the host's io text. An HTTP body over the smaller of `max-body-size` and 16 MiB reaches the gadget as `http-error::other`. The fake SQLite refuses a value over 16 MiB, a statement with more than 2 000 columns and a result over 16 MiB.
- The SQL fake applies the host's SQL rules: `ATTACH` and `DETACH` fail, pragmas and functions outside the allowlists fail, triggers fire at most 16 levels deep.
- What the fakes do not do: no call deadline or abort, no 128 MiB memory budget, SQLite's own `instr`, `replace`, `trim`, `ltrim`, `rtrim`, `like` and `glob` (the host's replacements answer the same), and an in-memory database (`journal_mode` reads `memory`).
- `command` is never faked and returns "not faked in this test". HTTP without a canned answer and website metadata without a result for the domain return an error of the same kind.
- Without a manifest (`start_from` a directory without one) the fakes limit nothing.

## Helpers

- `testing::validate(&response)` returns the rows and the inline view of a query answer as Torchsnap takes them, or its refusal. `testing::dump(&inline)` writes an inline view as indented JSON for snapshot tests. `testing::texts(&tree)` lists every text of a tree in tree order.
- `Fakes::current()` setters and readers by name: `clipboard_text`, `fail_clipboard`, `opened`, `fail_opener`, `set_setting`, `set_frecency`, `put_file`, `put_asset`, `set_platform`, `set_path_variable`, `http_requests`, `set_website`, `take_logs`, `set_log_level`, `refuse_next_start`, `fail_connection` and `fail_next_sql`.
- `published(&gadget)` counts how often the gadget published its catalog, and the catalog driver fails when the list differs from the one the SDK published last.

## Done when

A testing page or section lists the fakes with the limits they keep and do not keep, and the helpers.
