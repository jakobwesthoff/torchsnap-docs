---
title: "Document how a gadget's SQL writes behave at the size bound"
kind: docs
component: docs
origin: implementation
tags: [gpui-rewrite]
---
# Document how a gadget's SQL writes behave at the size bound

Reduced on 2026-12-03. `development/interfaces/imports.mdx` ("Time", "Memory and size") and `development/manifest.mdx` ("SQL storage", "Migration limits") now carry the time bound, the 250 ms give-up, the memory bound, the statement size, the `max-size` rules and the migration bounds. What is left is below, from the SDK before gadget API 0.12 and not verified against the code (`crates/torchsnap-storage/src/guest_sql/`):

- Temporary tables: the first version said they may take 256 MiB beyond `max-size`. The code says otherwise (checked 2026-12-05): the temporary schema has a pager of its own and gets the same bound in bytes as the main schema, `max-size` (`gadgets/gadget-sql/src/size.rs`, `bound`; `crates/torchsnap-storage/src/guest_sql/size.rs`). So a gadget can hold up to `max-size` in temporary tables on top of `max-size` of data. Say that, and do not write the 256 MiB.
- A write past the size bound inside a transaction (confirmed by `crates/torchsnap-storage/src/guest_sql/size/tests.rs`: a single-row write ends the transaction and the `COMMIT` fails with "cannot commit - no transaction is active", a many-row write fails alone): a statement that writes many rows fails alone and the transaction goes on. Any other write past the bound, and a `COMMIT` past it, rolls back the whole transaction. The gadget's `COMMIT` then fails with "cannot commit - no transaction is active", so a gadget checks the result of `COMMIT`.
- A database whose `user_version` is negative does not open, as one larger than the number of listed migrations does not (the manifest page names only the larger case).
- A statement SQLite stops in time returns "the statement ran past the call's time limit" and the connection keeps working. A statement without a loop can run past the limit, and the host then gives it up. Both are on the page. The card text while a given-up statement still runs is on the page too.
